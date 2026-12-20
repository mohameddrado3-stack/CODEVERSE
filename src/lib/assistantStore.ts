// Assistant conversations live in IndexedDB, not localStorage. localStorage is what the backup
// carries (progress and settings); the learner's private threads with the assistant stay on the
// device. Consent and the opaque device id live here too, for the same reason.
export type StoredMessage = { role: 'user' | 'assistant'; content: string; at: number; bookPages?: number[] }
type ThreadRecord = { key: string; messages: StoredMessage[]; updatedAt: number; bytes: number }

const DB_NAME = 'codeverse-assistant'
const THREADS = 'threads'
const META = 'meta'
export const MAX_TOTAL_BYTES = 4 * 1024 * 1024
export const MAX_THREAD_MESSAGES = 200
const LEGACY_PREFIX = 'codeverse-assistant-thread-v1:'

const memory = { threads: new Map<string, ThreadRecord>(), meta: new Map<string, unknown>() }
let dbPromise: Promise<IDBDatabase | null> | null = null
export const resetStoreForTests = () => { void dbPromise?.then(db => db?.close()); dbPromise = null; memory.threads.clear(); memory.meta.clear() }

const openDb = (): Promise<IDBDatabase | null> => {
  if (dbPromise) return dbPromise
  dbPromise = new Promise(resolve => {
    try {
      if (typeof indexedDB === 'undefined') { resolve(null); return }
      const request = indexedDB.open(DB_NAME, 1)
      request.onupgradeneeded = () => {
        request.result.createObjectStore(THREADS, { keyPath: 'key' })
        request.result.createObjectStore(META)
      }
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => resolve(null)
      request.onblocked = () => resolve(null)
    } catch { resolve(null) }
  })
  return dbPromise
}

const wrap = <T,>(request: IDBRequest<T>) => new Promise<T>((resolve, reject) => {
  request.onsuccess = () => resolve(request.result)
  request.onerror = () => reject(request.error)
})

const sizeOf = (messages: StoredMessage[]) => JSON.stringify(messages).length * 2

const cleanMessages = (value: unknown): StoredMessage[] => {
  if (!Array.isArray(value)) return []
  return value
    .filter((item): item is StoredMessage => !!item && typeof item === 'object'
      && ((item as StoredMessage).role === 'user' || (item as StoredMessage).role === 'assistant')
      && typeof (item as StoredMessage).content === 'string' && (item as StoredMessage).content.trim().length > 0
      && typeof (item as StoredMessage).at === 'number' && Number.isFinite((item as StoredMessage).at))
    .slice(-MAX_THREAD_MESSAGES)
    .map(item => ({
      role: item.role, content: item.content.slice(0, 24000), at: item.at,
      ...(Array.isArray(item.bookPages) ? { bookPages: item.bookPages.filter(page => Number.isInteger(page)).slice(0, 20) } : {}),
    }))
}

const allRecords = async (): Promise<ThreadRecord[]> => {
  const db = await openDb()
  if (!db) return [...memory.threads.values()]
  return await wrap(db.transaction(THREADS).objectStore(THREADS).getAll()) as ThreadRecord[]
}
const putRecord = async (record: ThreadRecord) => {
  const db = await openDb()
  if (!db) { memory.threads.set(record.key, record); return }
  await wrap(db.transaction(THREADS, 'readwrite').objectStore(THREADS).put(record))
}
const removeRecord = async (key: string) => {
  const db = await openDb()
  if (!db) { memory.threads.delete(key); return }
  await wrap(db.transaction(THREADS, 'readwrite').objectStore(THREADS).delete(key))
}

export async function loadThread(key: string): Promise<StoredMessage[] | null> {
  try {
    const db = await openDb()
    const record = db
      ? await wrap(db.transaction(THREADS).objectStore(THREADS).get(key)) as ThreadRecord | undefined
      : memory.threads.get(key)
    const messages = cleanMessages(record?.messages)
    if (messages.length) return messages
    return await migrateLegacy(key)
  } catch { return null }
}

// Older builds kept the thread in localStorage. Move it once: copy, confirm it reads back, then
// remove the old copy so it stops riding the backup.
async function migrateLegacy(key: string): Promise<StoredMessage[] | null> {
  try {
    const raw = localStorage.getItem(LEGACY_PREFIX + key)
    if (!raw) return null
    const messages = cleanMessages(JSON.parse(raw))
    if (!messages.length) { localStorage.removeItem(LEGACY_PREFIX + key); return null }
    await putRecord({ key, messages, updatedAt: Date.now(), bytes: sizeOf(messages) })
    const back = await loadThreadRaw(key)
    if (back.length === messages.length) localStorage.removeItem(LEGACY_PREFIX + key)
    return messages
  } catch { return null }
}
async function loadThreadRaw(key: string): Promise<StoredMessage[]> {
  const db = await openDb()
  const record = db
    ? await wrap(db.transaction(THREADS).objectStore(THREADS).get(key)) as ThreadRecord | undefined
    : memory.threads.get(key)
  return cleanMessages(record?.messages)
}

export async function saveThread(key: string, input: StoredMessage[]): Promise<void> {
  try {
    let messages = cleanMessages(input)
    while (messages.length > 2 && sizeOf(messages) > MAX_TOTAL_BYTES) messages = messages.slice(1)
    await putRecord({ key, messages, updatedAt: Date.now(), bytes: sizeOf(messages) })
    // Over the total cap: the oldest other conversations go first.
    let records = (await allRecords()).sort((a, b) => a.updatedAt - b.updatedAt)
    let total = records.reduce((sum, record) => sum + record.bytes, 0)
    for (const record of records) {
      if (total <= MAX_TOTAL_BYTES) break
      if (record.key === key) continue
      await removeRecord(record.key)
      total -= record.bytes
    }
    records = []
  } catch { /* the thread stays in memory for this session */ }
}

export async function deleteThread(key: string): Promise<void> {
  try { await removeRecord(key) } catch { /* nothing stored */ }
  try { localStorage.removeItem(LEGACY_PREFIX + key) } catch { /* nothing stored */ }
}

export async function deleteAllThreads(): Promise<void> {
  try {
    for (const record of await allRecords()) await removeRecord(record.key)
  } catch { /* nothing stored */ }
  try {
    for (const name of Object.keys(localStorage)) if (name.startsWith(LEGACY_PREFIX)) localStorage.removeItem(name)
  } catch { /* nothing stored */ }
}

/** Clear every local assistant record, including consent/device metadata and legacy thread copies. */
export async function clearAllAssistantData(): Promise<void> {
  const db = await openDb()
  if (!db && typeof indexedDB !== 'undefined') {
    throw new Error('The assistant database could not be opened, so its data was not confirmed cleared.')
  }
  if (db) {
    await new Promise<void>((resolve, reject) => {
      try {
        const transaction = db.transaction([THREADS, META], 'readwrite')
        transaction.objectStore(THREADS).clear()
        transaction.objectStore(META).clear()
        transaction.oncomplete = () => resolve()
        transaction.onerror = () => reject(transaction.error ?? new Error('Could not clear assistant data'))
        transaction.onabort = () => reject(transaction.error ?? new Error('Assistant data clear was aborted'))
      } catch (error) { reject(error) }
    })
  }
  memory.threads.clear()
  memory.meta.clear()
  try {
    const keys: string[] = []
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i)
      if (key?.startsWith(LEGACY_PREFIX)) keys.push(key)
    }
    for (const key of keys) localStorage.removeItem(key)
  } catch {
    throw new Error('Legacy assistant conversations could not be fully cleared.')
  }
}

export async function storageUsage(): Promise<{ bytes: number; threads: number; limit: number }> {
  const records = await allRecords().catch(() => [])
  return { bytes: records.reduce((sum, record) => sum + record.bytes, 0), threads: records.length, limit: MAX_TOTAL_BYTES }
}

export async function exportThreads(): Promise<string> {
  const records = (await allRecords().catch(() => [])).sort((a, b) => a.updatedAt - b.updatedAt)
  return JSON.stringify({
    app: 'CODEVERSE',
    kind: 'assistant-conversations',
    exportedAt: new Date().toISOString(),
    threads: records.map(record => ({ key: record.key, updatedAt: new Date(record.updatedAt).toISOString(), messages: record.messages })),
  }, null, 2)
}

export async function getMeta<T>(name: string): Promise<T | undefined> {
  try {
    const db = await openDb()
    if (!db) return memory.meta.get(name) as T | undefined
    return await wrap(db.transaction(META).objectStore(META).get(name)) as T | undefined
  } catch { return undefined }
}
export async function setMeta(name: string, value: unknown): Promise<void> {
  try {
    const db = await openDb()
    if (!db) { memory.meta.set(name, value); return }
    await wrap(db.transaction(META, 'readwrite').objectStore(META).put(value, name))
  } catch { /* kept for this session only */ }
}

// An opaque random id so the Worker can count a day's messages per device. It is not derived
// from anything about the device or the learner.
export async function deviceId(): Promise<string> {
  const existing = await getMeta<string>('device-id')
  if (typeof existing === 'string' && /^[A-Za-z0-9_-]{8,64}$/.test(existing)) return existing
  const bytes = new Uint8Array(18)
  crypto.getRandomValues(bytes)
  const id = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('')
  await setMeta('device-id', id)
  return id
}

export type Consent = { version: 1; pageText: boolean; at: number }
export const getConsent = async (): Promise<Consent | undefined> => {
  const value = await getMeta<Consent>('consent')
  return value && value.version === 1 && typeof value.pageText === 'boolean' ? value : undefined
}
export const setConsent = (pageText: boolean) => setMeta('consent', { version: 1, pageText, at: Date.now() } satisfies Consent)

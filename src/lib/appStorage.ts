// One storage layer for everything the learner has done: progress, exam history, activity days,
// spaced repetition, mastered knowledge, drafts, the book position and the rest.
//
// How it works, and why:
//  - The durable copy is IndexedDB. At start-up, before the first screen, everything is loaded into
//    memory, so the rest of the app keeps its synchronous reads (no flash of empty progress, no
//    rewrite of every screen into async code). Writes go to memory at once and to IndexedDB right after.
//  - The old home was localStorage. Each old key is read once, copied into IndexedDB, READ BACK and
//    compared byte for byte, and only then removed from localStorage. Anything that does not verify is
//    left exactly where it was. A migration can be interrupted at any point and run again.
//  - Each key has a stored schema version and a shape check on read. A key that fails it is moved
//    to a quarantine store (the raw text is kept, nothing is deleted) and the app sees "no data" for
//    that key only. One bad key never takes the app down, and the learner is told.
//  - If IndexedDB is not available the layer passes straight through to localStorage and never
//    deletes anything.
export const STORAGE_SCHEMA_VERSION = 1
const DB_NAME = 'codeverse-app'
const KV = 'kv'
const QUARANTINE = 'quarantine'
const META = 'meta'
const PREFIX = 'codeverse'

// Not moved: the theme (needs a synchronous first paint and has its own durable copy) and the
// assistant threads (already in their own IndexedDB database).
const isMoved = (key: string) => key.startsWith(PREFIX) && key !== 'codeverse-theme-v1' && !key.startsWith('codeverse-assistant-thread-v1:')

type Shape = 'array' | 'object' | 'objectOrNull' | 'number' | 'any'
// What the stored text must parse to. Each screen still checks its own fields; this catches a key
// that is not even the right kind of thing, and isolates it.
const SHAPES: Record<string, Shape> = {
  'codeverse-exam-history-v1': 'array',
  'codeverse-activity-days-v1': 'array',
  'codeverse-recent-question-ids-v1': 'array',
  'codeverse-learning-progress-v1': 'array',
  'codeverse-exam-records-v1': 'array',
  'codeverse-knowledge-mastered-v1': 'array',
  'codeverse-studio-projects-v1': 'array',
  'codeverse-studio-revisions-v1': 'array',
  'codeverse-cyber-academy-progress-v1': 'array',
  'codeverse-mistakes-v1': 'array',
  'codeverse-spaced-repetition-v1': 'object',
  'codeverse-flashcards-v1': 'object',
  'codeverse-custom-flashcards-v1': 'object',
  'codeverse-flashcard-review-v1': 'object',
  'codeverse-exam-selfmark-ticks-v1': 'object',
  'codeverse-completion-signals-v1': 'object',
  'codeverse-resume-v1': 'object',
  'codeverse-flashcards-position-v1': 'objectOrNull',
  'codeverse-review-plan-v1': 'objectOrNull',
  'codeverse-exam-session-v1': 'objectOrNull',
  'codeverse-local-profile-v1': 'objectOrNull',
  'codeverse-bac-exam-draft-v1': 'objectOrNull',
  'codeverse-notification-settings-v1': 'objectOrNull',
  'codeverse-exam-window-v1': 'array',
  'codeverse-book-last-page-v1': 'number',
  'codeverse-book-bookmark-v1': 'number',
  'codeverse-weekly-study-goal-v1': 'number',
}

export const checkShape = (key: string, raw: string): string | null => {
  const shape = SHAPES[key] ?? 'any'
  if (shape === 'any') return null
  if (shape === 'number') return Number.isFinite(Number(raw)) && raw.trim() !== '' ? null : 'not a number'
  let parsed: unknown
  try { parsed = JSON.parse(raw) } catch { return 'unreadable JSON' }
  if (shape === 'array') return Array.isArray(parsed) ? null : 'not a list'
  if (shape === 'object') return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? null : 'not an object'
  return parsed === null || (typeof parsed === 'object' && !Array.isArray(parsed)) ? null : 'not an object'
}

// FNV-1a over UTF-16 code units, plus the length. A guard against a bad copy, not a security feature.
export const checksum = (value: string): string => {
  let hash = 0x811c9dc5
  for (let i = 0; i < value.length; i += 1) { hash ^= value.charCodeAt(i); hash = Math.imul(hash, 0x01000193) >>> 0 }
  return hash.toString(16) + ':' + value.length
}

type Entry = { key: string; value: string; sum: string; v: number; at: number }
type Quarantined = { key: string; value: string; reason: string; at: number }

export type StorageReport = {
  backend: 'indexeddb' | 'localStorage'
  schemaVersion: number
  migrated: string[]
  /** Keys whose stored text failed its check; the raw text is kept in quarantine. */
  corrupt: { key: string; reason: string }[]
  /** Keys that exist in both places with different text: the IndexedDB copy is used, the old copy is left untouched. */
  conflicts: string[]
  /** Keys that could not be copied and verified: left in localStorage, still readable this session. */
  failed: string[]
}
let report: StorageReport = { backend: 'localStorage', schemaVersion: STORAGE_SCHEMA_VERSION, migrated: [], corrupt: [], conflicts: [], failed: [] }
const memory = new Map<string, string>()
let db: IDBDatabase | null = null
let writeFailures = 0
const pending = new Set<Promise<unknown>>()

const wrap = <T,>(request: IDBRequest<T>) => new Promise<T>((resolve, reject) => {
  request.onsuccess = () => resolve(request.result)
  request.onerror = () => reject(request.error)
})
const openDb = (): Promise<IDBDatabase | null> => new Promise(resolve => {
  try {
    if (typeof indexedDB === 'undefined') { resolve(null); return }
    const request = indexedDB.open(DB_NAME, STORAGE_SCHEMA_VERSION)
    request.onupgradeneeded = () => {
      request.result.createObjectStore(KV, { keyPath: 'key' })
      request.result.createObjectStore(QUARANTINE, { keyPath: 'key' })
      request.result.createObjectStore(META)
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => resolve(null)
    request.onblocked = () => resolve(null)
  } catch { resolve(null) }
})

const ls = (): Storage | null => { try { return typeof localStorage === 'undefined' ? null : localStorage } catch { return null } }
const legacyKeys = (): string[] => {
  const store = ls()
  if (!store) return []
  const keys: string[] = []
  try { for (let i = 0; i < store.length; i += 1) { const key = store.key(i); if (key) keys.push(key) } } catch { /* unreadable */ }
  return keys.filter(isMoved)
}

const putEntry = async (entry: Entry) => { await wrap(db!.transaction(KV, 'readwrite').objectStore(KV).put(entry)) }
const getEntry = async (key: string) => await wrap(db!.transaction(KV).objectStore(KV).get(key)) as Entry | undefined

/** Load everything into memory and move the old localStorage keys across, verified. Safe to run again. */
export async function hydrateStorage(): Promise<StorageReport> {
  memory.clear(); writeFailures = 0
  report = { backend: 'localStorage', schemaVersion: STORAGE_SCHEMA_VERSION, migrated: [], corrupt: [], conflicts: [], failed: [] }
  db?.close(); db = await openDb()
  if (!db) return report
  report.backend = 'indexeddb'
  try {
    // 1. What is already in IndexedDB, each key checked on its own.
    const entries = await wrap(db.transaction(KV).objectStore(KV).getAll()) as Entry[]
    for (const entry of entries) {
      const problem = typeof entry.value !== 'string' ? 'not text' : checksum(entry.value) !== entry.sum ? 'checksum mismatch' : checkShape(entry.key, entry.value)
      if (problem) await quarantine(entry.key, typeof entry.value === 'string' ? entry.value : JSON.stringify(entry.value) ?? '', problem, true)
      else memory.set(entry.key, entry.value)
    }
    // 2. Old localStorage keys, one at a time.
    const store = ls()
    for (const key of legacyKeys()) {
      let raw: string | null = null
      try { raw = store!.getItem(key) } catch { raw = null }
      if (raw === null) continue
      if (memory.has(key)) {
        if (memory.get(key) === raw) { try { store!.removeItem(key) } catch { /* left; harmless */ } } else report.conflicts.push(key)
        continue
      }
      const problem = checkShape(key, raw)
      if (problem) {
        if (await quarantine(key, raw, problem, false)) { try { store!.removeItem(key) } catch { /* left */ } } else { report.failed.push(key); memory.set(key, raw) }
        continue
      }
      try {
        await putEntry({ key, value: raw, sum: checksum(raw), v: STORAGE_SCHEMA_VERSION, at: Date.now() })
        const back = await getEntry(key)
        if (back && back.value === raw && back.sum === checksum(raw)) {
          memory.set(key, raw)
          try { store!.removeItem(key) } catch { /* left; the next run sees equal copies and removes it */ }
          report.migrated.push(key)
        } else { report.failed.push(key); memory.set(key, raw) }
      } catch { report.failed.push(key); memory.set(key, raw) }
    }
    await wrap(db.transaction(META, 'readwrite').objectStore(META).put(STORAGE_SCHEMA_VERSION, 'schemaVersion'))
  } catch {
    // Anything unexpected: fall back to the old store completely, and touch nothing.
    memory.clear(); report.backend = 'localStorage'
  }
  return report
}

async function quarantine(key: string, value: string, reason: string, fromKv: boolean): Promise<boolean> {
  try {
    const record: Quarantined = { key, value, reason, at: Date.now() }
    await wrap(db!.transaction(QUARANTINE, 'readwrite').objectStore(QUARANTINE).put(record))
    const back = await wrap(db!.transaction(QUARANTINE).objectStore(QUARANTINE).get(key)) as Quarantined | undefined
    if (!back || back.value !== value) return false
    if (fromKv) await wrap(db!.transaction(KV, 'readwrite').objectStore(KV).delete(key))
    report.corrupt.push({ key, reason })
    return true
  } catch { return false }
}

const track = (job: Promise<unknown>) => { pending.add(job); void job.finally(() => pending.delete(job)) }
/** Resolves when every write started so far is in IndexedDB. */
export const flushStorage = async () => { await Promise.allSettled([...pending]) }

export const appStorage = {
  getItem(key: string): string | null {
    if (report.backend === 'indexeddb' && isMoved(key)) return memory.get(key) ?? null
    try { return ls()?.getItem(key) ?? null } catch { return null }
  },
  setItem(key: string, value: string): void {
    if (report.backend === 'indexeddb' && isMoved(key)) {
      memory.set(key, value)
      track(putEntry({ key, value, sum: checksum(value), v: STORAGE_SCHEMA_VERSION, at: Date.now() }).catch(() => { writeFailures += 1 }))
      return
    }
    ls()?.setItem(key, value)
  },
  removeItem(key: string): void {
    if (report.backend === 'indexeddb' && isMoved(key)) {
      memory.delete(key)
      track(wrap(db!.transaction(KV, 'readwrite').objectStore(KV).delete(key)).catch(() => { writeFailures += 1 }))
      return
    }
    try { ls()?.removeItem(key) } catch { /* nothing to remove */ }
  },
}

/** Every moved key and its text, for export and backup. Quarantined text is included, labelled. */
export async function allEntries(): Promise<{ entries: Record<string, string>; quarantined: Quarantined[] }> {
  const entries: Record<string, string> = {}
  if (report.backend === 'indexeddb') for (const [key, value] of memory) entries[key] = value
  else for (const key of legacyKeys()) { const value = ls()?.getItem(key); if (value != null) entries[key] = value }
  let quarantined: Quarantined[] = []
  if (db) { try { quarantined = await wrap(db.transaction(QUARANTINE).objectStore(QUARANTINE).getAll()) as Quarantined[] } catch { quarantined = [] } }
  return { entries, quarantined }
}

export type StorageStatus = StorageReport & { persisted: boolean | null; usageBytes: number | null; quotaBytes: number | null; writeFailures: number }
export async function storageStatus(): Promise<StorageStatus> {
  let persisted: boolean | null = null
  let usageBytes: number | null = null
  let quotaBytes: number | null = null
  try {
    persisted = (await navigator.storage?.persisted?.()) ?? null
    const estimate = await navigator.storage?.estimate?.()
    usageBytes = estimate?.usage ?? null; quotaBytes = estimate?.quota ?? null
  } catch { /* an older WebView cannot say */ }
  return { ...report, persisted, usageBytes, quotaBytes, writeFailures }
}
/** Ask the browser not to evict this data. Called after the first successful load. */
export async function requestPersistence(): Promise<boolean | null> {
  try { return (await navigator.storage?.persist?.()) ?? null } catch { return null }
}
/** Permanently clear app-owned local data, including the main KV store and quarantined raw values. */
export async function clearAllLocalData(): Promise<void> {
  await flushStorage()
  if (db) {
    await new Promise<void>((resolve, reject) => {
      try {
        const transaction = db!.transaction([KV, QUARANTINE, META], 'readwrite')
        transaction.objectStore(KV).clear()
        transaction.objectStore(QUARANTINE).clear()
        transaction.objectStore(META).clear()
        transaction.oncomplete = () => resolve()
        transaction.onerror = () => reject(transaction.error ?? new Error('Could not clear local app storage'))
        transaction.onabort = () => reject(transaction.error ?? new Error('Local app storage clear was aborted'))
      } catch (error) { reject(error) }
    })
  }
  memory.clear()
  const store = ls()
  if (!store) return
  const owned: string[] = []
  try {
    for (let i = 0; i < store.length; i += 1) {
      const key = store.key(i)
      if (key?.startsWith(PREFIX)) owned.push(key)
    }
    for (const key of owned) store.removeItem(key)
  } catch {
    throw new Error('Not all CODEVERSE localStorage keys could be cleared')
  }
}

export const currentReport = () => report
export const resetStorageForTests = () => { db?.close(); db = null; memory.clear(); pending.clear(); writeFailures = 0; report = { backend: 'localStorage', schemaVersion: STORAGE_SCHEMA_VERSION, migrated: [], corrupt: [], conflicts: [], failed: [] } }

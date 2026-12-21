import { checkShape, checksum } from '../features/storage/logic/schema'
export { checkShape, checksum } from '../features/storage/logic/schema'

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
export const STORAGE_SCHEMA_KEY = 'codeverse-schema-version'
const DB_NAME = 'codeverse-app'
const KV = 'kv'
const QUARANTINE = 'quarantine'
const META = 'meta'
const PREFIX = 'codeverse'

// Not moved: the theme (needs a synchronous first paint and has its own durable copy) and the
// assistant threads (already in their own IndexedDB database).
const isMoved = (key: string) => key.startsWith(PREFIX) && key !== 'codeverse-theme-v1' && !key.startsWith('codeverse-assistant-thread-v1:')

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
      // A version upgrade must not recreate stores that already exist.
      if (!request.result.objectStoreNames.contains(KV)) request.result.createObjectStore(KV, { keyPath: 'key' })
      if (!request.result.objectStoreNames.contains(QUARANTINE)) request.result.createObjectStore(QUARANTINE, { keyPath: 'key' })
      if (!request.result.objectStoreNames.contains(META)) request.result.createObjectStore(META)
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
    await wrap(db.transaction(META, 'readwrite').objectStore(META).put(STORAGE_SCHEMA_VERSION, STORAGE_SCHEMA_KEY))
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
export const currentReport = () => report
export const resetStorageForTests = () => { db?.close(); db = null; memory.clear(); pending.clear(); writeFailures = 0; report = { backend: 'localStorage', schemaVersion: STORAGE_SCHEMA_VERSION, migrated: [], corrupt: [], conflicts: [], failed: [] } }

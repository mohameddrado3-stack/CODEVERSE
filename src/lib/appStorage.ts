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
export const STORAGE_SCHEMA_VERSION = 2
export const STORAGE_SCHEMA_KEY = 'codeverse-schema-version'
const DB_NAME = 'codeverse-app'
const KV = 'kv'
const QUARANTINE = 'quarantine'
const META = 'meta'
const PREFIX = 'codeverse'

// Not moved: the theme (needs a synchronous first paint and has its own durable copy) and the
// assistant threads (already in their own IndexedDB database).
const PROFILE_SEPARATOR = '::'
export const DEFAULT_PROFILE_ID = 'default'
export const PROFILE_REGISTRY_KEY = 'codeverse-profiles-v1'
export const ACTIVE_PROFILE_KEY = 'codeverse-active-profile-v1'
let activeProfileId = DEFAULT_PROFILE_ID
const isMoved = (key: string) => key.startsWith(PREFIX) && !key.includes(PROFILE_SEPARATOR) && key !== 'codeverse-theme-v1' && key !== PROFILE_REGISTRY_KEY && key !== ACTIVE_PROFILE_KEY && key !== 'codeverse-device-id-v1' && !key.startsWith('codeverse-assistant-thread-v1:')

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
      // Do not recreate object stores that already exist during a version upgrade.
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
const validProfileId = (value: string): boolean => /^[a-z0-9-]{1,48}$/.test(value)
const scopedKey = (profileId: string, key: string): string => profileId + PROFILE_SEPARATOR + key
const splitScopedKey = (key: string): { profileId: string; logicalKey: string; legacy: boolean } => {
  const index = key.indexOf(PROFILE_SEPARATOR)
  if (index < 1) return { profileId: DEFAULT_PROFILE_ID, logicalKey: key, legacy: true }
  const profileId = key.slice(0, index)
  if (!validProfileId(profileId)) return { profileId: DEFAULT_PROFILE_ID, logicalKey: key, legacy: true }
  return { profileId, logicalKey: key.slice(index + PROFILE_SEPARATOR.length), legacy: false }
}
export const getActiveProfileId = (): string => {
  try {
    const stored = ls()?.getItem(ACTIVE_PROFILE_KEY)
    activeProfileId = stored && validProfileId(stored) ? stored : DEFAULT_PROFILE_ID
  } catch { activeProfileId = DEFAULT_PROFILE_ID }
  return activeProfileId
}
export const setActiveProfileId = (profileId: string): boolean => {
  if (!validProfileId(profileId)) return false
  try {
    const store = ls()
    if (!store) return false
    store.setItem(ACTIVE_PROFILE_KEY, profileId)
    activeProfileId = profileId
    return true
  } catch { return false }
}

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
  activeProfileId = getActiveProfileId()
  report = { backend: 'localStorage', schemaVersion: STORAGE_SCHEMA_VERSION, migrated: [], corrupt: [], conflicts: [], failed: [] }
  db?.close(); db = await openDb()
  if (!db) return report
  report.backend = 'indexeddb'
  try {
    // Existing unscoped records belong to the original/default learner. Copy them into
    // the default namespace, verify the destination, then and only then remove the old key.
    const entries = await wrap(db.transaction(KV).objectStore(KV).getAll()) as Entry[]
    for (const entry of entries) {
      const scope = splitScopedKey(entry.key)
      if (!isMoved(scope.logicalKey)) continue
      const problem = typeof entry.value !== 'string' ? 'not text' : checksum(entry.value) !== entry.sum ? 'checksum mismatch' : checkShape(scope.logicalKey, entry.value)
      if (problem) {
        if (scope.legacy || scope.profileId === activeProfileId) await quarantine(entry.key, typeof entry.value === 'string' ? entry.value : JSON.stringify(entry.value) ?? '', problem, true)
        continue
      }
      if (scope.legacy) {
        const destinationKey = scopedKey(DEFAULT_PROFILE_ID, scope.logicalKey)
        const existing = await getEntry(destinationKey)
        if (existing) {
          const existingProblem = typeof existing.value !== 'string' ? 'not text' : checksum(existing.value) !== existing.sum ? 'checksum mismatch' : checkShape(scope.logicalKey, existing.value)
          if (existingProblem) {
            await quarantine(destinationKey, typeof existing.value === 'string' ? existing.value : JSON.stringify(existing.value) ?? '', existingProblem, true)
          } else if (existing.value === entry.value && existing.sum === entry.sum) {
            await wrap(db.transaction(KV, 'readwrite').objectStore(KV).delete(entry.key))
            if (activeProfileId === DEFAULT_PROFILE_ID) memory.set(scope.logicalKey, existing.value)
            continue
          } else {
            report.conflicts.push(scope.logicalKey)
            if (activeProfileId === DEFAULT_PROFILE_ID) memory.set(scope.logicalKey, existing.value)
            continue
          }
        }
        try {
          await putEntry({ ...entry, key: destinationKey, v: STORAGE_SCHEMA_VERSION, at: Date.now() })
          const back = await getEntry(destinationKey)
          if (back && back.value === entry.value && back.sum === entry.sum) {
            await wrap(db.transaction(KV, 'readwrite').objectStore(KV).delete(entry.key))
            if (activeProfileId === DEFAULT_PROFILE_ID) memory.set(scope.logicalKey, entry.value)
            report.migrated.push(scope.logicalKey)
          } else {
            report.failed.push(scope.logicalKey)
            if (activeProfileId === DEFAULT_PROFILE_ID) memory.set(scope.logicalKey, entry.value)
          }
        } catch {
          report.failed.push(scope.logicalKey)
          if (activeProfileId === DEFAULT_PROFILE_ID) memory.set(scope.logicalKey, entry.value)
        }
      } else if (scope.profileId === activeProfileId) {
        memory.set(scope.logicalKey, entry.value)
      }
    }

    // Old localStorage keys are also part of the default profile, never whichever
    // profile happens to be active while the upgrade runs.
    const store = ls()
    for (const key of legacyKeys()) {
      let raw: string | null = null
      try { raw = store!.getItem(key) } catch { raw = null }
      if (raw === null) continue
      const destinationKey = scopedKey(DEFAULT_PROFILE_ID, key)
      const existing = await getEntry(destinationKey)
      if (existing) {
        const valid = typeof existing.value === 'string' && checksum(existing.value) === existing.sum && !checkShape(key, existing.value)
        if (valid) {
          if (existing.value === raw) {
            try { store!.removeItem(key) } catch { /* equal copies are safe to clean next time */ }
            if (activeProfileId === DEFAULT_PROFILE_ID) memory.set(key, raw)
          } else {
            report.conflicts.push(key)
            if (activeProfileId === DEFAULT_PROFILE_ID) memory.set(key, existing.value)
          }
          continue
        }
        await quarantine(destinationKey, typeof existing.value === 'string' ? existing.value : JSON.stringify(existing.value) ?? '', 'invalid existing scoped copy', true)
      }
      const problem = checkShape(key, raw)
      if (problem) {
        if (await quarantine(key, raw, problem, false)) { try { store!.removeItem(key) } catch { /* left */ } }
        else { report.failed.push(key); if (activeProfileId === DEFAULT_PROFILE_ID) memory.set(key, raw) }
        continue
      }
      try {
        await putEntry({ key: destinationKey, value: raw, sum: checksum(raw), v: STORAGE_SCHEMA_VERSION, at: Date.now() })
        const back = await getEntry(destinationKey)
        if (back && back.value === raw && back.sum === checksum(raw)) {
          if (activeProfileId === DEFAULT_PROFILE_ID) memory.set(key, raw)
          try { store!.removeItem(key) } catch { /* next launch sees equal copies */ }
          report.migrated.push(key)
        } else {
          report.failed.push(key)
          if (activeProfileId === DEFAULT_PROFILE_ID) memory.set(key, raw)
        }
      } catch {
        report.failed.push(key)
        if (activeProfileId === DEFAULT_PROFILE_ID) memory.set(key, raw)
      }
    }

    // A previous no-IndexedDB session may have written namespaced fallbacks to
    // localStorage. Promote those into IndexedDB with read-back verification too.
    if (store) {
      const prefix = activeProfileId + PROFILE_SEPARATOR
      const scopedFallbacks: { storedKey: string; logicalKey: string; value: string }[] = []
      for (let i = 0; i < store.length; i += 1) {
        const storedKey = store.key(i)
        if (!storedKey || !storedKey.startsWith(prefix)) continue
        const logicalKey = storedKey.slice(prefix.length)
        const value = store.getItem(storedKey)
        if (isMoved(logicalKey) && value !== null) scopedFallbacks.push({ storedKey, logicalKey, value })
      }
      for (const fallback of scopedFallbacks) {
        const existing = await getEntry(fallback.storedKey)
        if (existing) {
          const valid = typeof existing.value === 'string' && checksum(existing.value) === existing.sum && !checkShape(fallback.logicalKey, existing.value)
          if (valid) {
            memory.set(fallback.logicalKey, existing.value)
            if (existing.value === fallback.value) {
              try { store.removeItem(fallback.storedKey) } catch { /* keep the identical fallback copy */ }
            } else report.conflicts.push(fallback.logicalKey)
            continue
          }
          await quarantine(fallback.storedKey, typeof existing.value === 'string' ? existing.value : JSON.stringify(existing.value) ?? '', 'invalid existing IndexedDB copy', true)
        }
        const problem = checkShape(fallback.logicalKey, fallback.value)
        if (problem) {
          if (await quarantine(fallback.storedKey, fallback.value, problem, false)) {
            try { store.removeItem(fallback.storedKey) } catch { /* the raw value remains recoverable in quarantine */ }
          } else report.failed.push(fallback.logicalKey)
          continue
        }
        try {
          await putEntry({ key: fallback.storedKey, value: fallback.value, sum: checksum(fallback.value), v: STORAGE_SCHEMA_VERSION, at: Date.now() })
          const back = await getEntry(fallback.storedKey)
          if (back && back.value === fallback.value && back.sum === checksum(fallback.value)) {
            memory.set(fallback.logicalKey, fallback.value)
            try { store.removeItem(fallback.storedKey) } catch { /* next launch will confirm the identical copy */ }
            report.migrated.push(fallback.logicalKey)
          } else {
            report.failed.push(fallback.logicalKey)
            memory.set(fallback.logicalKey, fallback.value)
          }
        } catch {
          report.failed.push(fallback.logicalKey)
          memory.set(fallback.logicalKey, fallback.value)
        }
      }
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
    const scope = splitScopedKey(key)
    if (scope.profileId === activeProfileId) report.corrupt.push({ key: scope.logicalKey, reason })
    return true
  } catch { return false }
}

const track = (job: Promise<unknown>) => { pending.add(job); void job.finally(() => pending.delete(job)) }
/** Resolves when every write started so far is in IndexedDB. */
export const flushStorage = async () => { await Promise.allSettled([...pending]) }

export const appStorage = {
  getItem(key: string): string | null {
    if (isMoved(key)) {
      if (report.backend === 'indexeddb') return memory.get(key) ?? null
      try {
        const store = ls()
        return store?.getItem(scopedKey(activeProfileId, key)) ?? (activeProfileId === DEFAULT_PROFILE_ID ? store?.getItem(key) ?? null : null)
      } catch { return null }
    }
    try { return ls()?.getItem(key) ?? null } catch { return null }
  },
  setItem(key: string, value: string): void {
    if (isMoved(key)) {
      const storedKey = scopedKey(activeProfileId, key)
      if (report.backend === 'indexeddb' && db) {
        memory.set(key, value)
        track(putEntry({ key: storedKey, value, sum: checksum(value), v: STORAGE_SCHEMA_VERSION, at: Date.now() }).catch(() => { writeFailures += 1 }))
        return
      }
      try { ls()?.setItem(storedKey, value) } catch { writeFailures += 1 }
      return
    }
    try { ls()?.setItem(key, value) } catch { /* a blocked preference remains unchanged */ }
  },
  removeItem(key: string): void {
    if (isMoved(key)) {
      const storedKey = scopedKey(activeProfileId, key)
      if (report.backend === 'indexeddb' && db) {
        memory.delete(key)
        track(wrap(db.transaction(KV, 'readwrite').objectStore(KV).delete(storedKey)).catch(() => { writeFailures += 1 }))
        return
      }
      try {
        const store = ls()
        store?.removeItem(storedKey)
        if (activeProfileId === DEFAULT_PROFILE_ID) store?.removeItem(key)
      } catch { /* nothing to remove */ }
      return
    }
    try { ls()?.removeItem(key) } catch { /* nothing to remove */ }
  },
}

/** Every moved key and its text, for export and backup. Quarantined text is included, labelled. */
export async function allEntries(): Promise<{ entries: Record<string, string>; quarantined: Quarantined[] }> {
  const entries: Record<string, string> = {}
  if (report.backend === 'indexeddb') for (const [key, value] of memory) entries[key] = value
  else {
    const store = ls()
    if (store) {
      const prefix = activeProfileId + PROFILE_SEPARATOR
      for (let i = 0; i < store.length; i += 1) {
        const storedKey = store.key(i)
        if (storedKey?.startsWith(prefix)) {
          const logicalKey = storedKey.slice(prefix.length)
          if (isMoved(logicalKey)) { const value = store.getItem(storedKey); if (value != null) entries[logicalKey] = value }
        } else if (activeProfileId === DEFAULT_PROFILE_ID && storedKey && isMoved(storedKey)) {
          const value = store.getItem(storedKey); if (value != null && !(storedKey in entries)) entries[storedKey] = value
        }
      }
    }
  }
  let quarantined: Quarantined[] = []
  if (db) {
    try {
      const records = await wrap(db.transaction(QUARANTINE).objectStore(QUARANTINE).getAll()) as Quarantined[]
      quarantined = records.filter(record => {
        const scope = splitScopedKey(record.key)
        return scope.profileId === activeProfileId
      })
    } catch { quarantined = [] }
  }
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
export const resetStorageForTests = () => { db?.close(); db = null; memory.clear(); pending.clear(); writeFailures = 0; activeProfileId = DEFAULT_PROFILE_ID; report = { backend: 'localStorage', schemaVersion: STORAGE_SCHEMA_VERSION, migrated: [], corrupt: [], conflicts: [], failed: [] } }

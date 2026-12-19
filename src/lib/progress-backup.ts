// Export and import of everything the learner has done.
//
// Export is one JSON file: every moved key, as the exact text the app stores. Import never
// replaces. It merges, item by item, and the newest item wins; where an item has no timestamp the
// copy already on the device is kept and the conflict is counted in the preview. Nothing is written
// until the learner has seen the preview and applied it. Merging the same file twice changes nothing.
export const BACKUP_KIND = 'progress-backup'
export const BACKUP_SCHEMA = 1

export type BackupFile = { app: 'CODEVERSE'; kind: typeof BACKUP_KIND; schema: number; exportedAt: string; entries: Record<string, string> }
export type KeyPlan = { key: string; added: number; updated: number; kept: number; unreadable: boolean }
export type ImportPlan = { merged: Record<string, string>; keys: KeyPlan[]; totalAdded: number; totalUpdated: number; totalKept: number; ignored: string[] }

export const buildBackup = (entries: Record<string, string>, now = new Date()): BackupFile => ({ app: 'CODEVERSE', kind: BACKUP_KIND, schema: BACKUP_SCHEMA, exportedAt: now.toISOString(), entries })

export function parseBackup(text: string): BackupFile | null {
  try {
    const value = JSON.parse(text) as Partial<BackupFile>
    if (!value || value.app !== 'CODEVERSE' || value.kind !== BACKUP_KIND || typeof value.schema !== 'number' || value.schema > BACKUP_SCHEMA) return null
    if (!value.entries || typeof value.entries !== 'object' || Array.isArray(value.entries)) return null
    const entries: Record<string, string> = {}
    for (const [key, raw] of Object.entries(value.entries)) if (key.startsWith('codeverse') && typeof raw === 'string') entries[key] = raw
    return { app: 'CODEVERSE', kind: BACKUP_KIND, schema: value.schema, exportedAt: String(value.exportedAt ?? ''), entries }
  } catch { return null }
}

type Json = unknown
const parse = (raw: string | undefined): Json | undefined => { if (raw === undefined) return undefined; try { return JSON.parse(raw) } catch { return undefined } }
const isObj = (v: Json): v is Record<string, Json> => !!v && typeof v === 'object' && !Array.isArray(v)
const num = (v: Json) => (typeof v === 'number' && Number.isFinite(v) ? v : 0)

type Result = { value: Json; added: number; updated: number; kept: number }
const unionStrings = (a: Json, b: Json, sort = false): Result => {
  const local = Array.isArray(a) ? a.filter((x): x is string => typeof x === 'string') : []
  const set = new Set(local)
  let added = 0
  for (const x of Array.isArray(b) ? b : []) if (typeof x === 'string' && !set.has(x)) { set.add(x); added += 1 }
  const out = [...set]
  return { value: sort ? out.sort() : out, added, updated: 0, kept: local.length }
}
// A list of records with an id: union by id; for the same id the one with the larger stamp wins, on a tie the local one.
const byId = (a: Json, b: Json, stamp: (r: Record<string, Json>) => number, order?: (x: Record<string, Json>, y: Record<string, Json>) => number, cap?: number): Result => {
  const map = new Map<string, Record<string, Json>>()
  const local = Array.isArray(a) ? a.filter(isObj) : []
  for (const r of local) if (typeof r.id === 'string') map.set(r.id, r)
  let added = 0, updated = 0, kept = 0
  for (const r of Array.isArray(b) ? b.filter(isObj) : []) {
    if (typeof r.id !== 'string') continue
    const mine = map.get(r.id)
    if (!mine) { map.set(r.id, r); added += 1 } else if (stamp(r) > stamp(mine)) { map.set(r.id, r); updated += 1 } else kept += 1
  }
  let out = [...map.values()]
  if (order) out = out.sort(order)
  if (cap) out = out.slice(0, cap)
  return { value: out, added, updated, kept }
}
const mergeCards = (a: Json, b: Json): Result => {
  const out: Record<string, Json> = isObj(a) ? { ...a } : {}
  let added = 0, updated = 0, kept = 0
  for (const [id, card] of Object.entries(isObj(b) ? b : {})) {
    if (!isObj(card)) continue
    const mine = out[id]
    if (!isObj(mine)) { out[id] = card; added += 1; continue }
    const theirs = [num(card.reviews), num(card.lastReviewedAt), num(card.dueAt)]
    const ours = [num(mine.reviews), num(mine.lastReviewedAt), num(mine.dueAt)]
    const newer = theirs[1] !== ours[1] ? theirs[1] > ours[1] : theirs[0] > ours[0]
    if (newer) { out[id] = card; updated += 1 } else kept += 1
  }
  return { value: out, added, updated, kept }
}
const mergeNested = (a: Json, b: Json): Result => {
  // lesson -> term -> mark. No timestamps, so what is on the device stays, and what is missing is added.
  const out: Record<string, Record<string, Json>> = {}
  for (const [k, v] of Object.entries(isObj(a) ? a : {})) if (isObj(v)) out[k] = { ...v }
  let added = 0, kept = 0
  for (const [k, v] of Object.entries(isObj(b) ? b : {})) {
    if (!isObj(v)) continue
    out[k] ??= {}
    for (const [t, mark] of Object.entries(v)) { if (t in out[k]) kept += 1; else { out[k][t] = mark; added += 1 } }
  }
  return { value: out, added, updated: 0, kept }
}
const mergeCustomFlashcards = (a: Json, b: Json): Result => {
  const out: Record<string, Json[]> = {}
  let added = 0, kept = 0
  const addDeck = (lessonId: string, raw: Json, incoming: boolean) => {
    if (!Array.isArray(raw)) return
    out[lessonId] ??= []
    const existing = new Set(out[lessonId].filter(isObj).map(item => typeof item.term === 'string' ? item.term.trim().toLocaleLowerCase() : '').filter(Boolean))
    for (const value of raw) {
      if (!isObj(value) || typeof value.term !== 'string' || typeof value.meaning !== 'string') continue
      const term = value.term.trim(), meaning = value.meaning.trim()
      const key = term.toLocaleLowerCase()
      if (!term || !meaning || existing.has(key) || out[lessonId].length >= 100) { if (incoming) kept += 1; continue }
      out[lessonId].push({ ...value, term, meaning })
      existing.add(key)
      if (incoming) added += 1
    }
  }
  for (const [lessonId, deck] of Object.entries(isObj(a) ? a : {})) addDeck(lessonId, deck, false)
  for (const [lessonId, deck] of Object.entries(isObj(b) ? b : {})) addDeck(lessonId, deck, true)
  return { value: out, added, updated: 0, kept }
}

const mergeSignals = (a: Json, b: Json): Result => {
  const la = isObj(a) ? a : {}, lb = isObj(b) ? b : {}
  const opened: Record<string, number> = {}
  const answers: Record<string, string[]> = {}
  for (const src of [la, lb]) {
    if (isObj(src.opened)) for (const [k, t] of Object.entries(src.opened)) if (typeof t === 'number' && (!(k in opened) || t < opened[k])) opened[k] = t   // earliest first open
    if (isObj(src.answers)) for (const [k, ids] of Object.entries(src.answers)) if (Array.isArray(ids)) answers[k] = [...new Set([...(answers[k] ?? []), ...ids.filter((x): x is string => typeof x === 'string')])]
  }
  const before = Object.keys(isObj(la.opened) ? la.opened : {}).length + Object.values(isObj(la.answers) ? la.answers : {}).reduce((n: number, v) => n + (Array.isArray(v) ? v.length : 0), 0)
  const after = Object.keys(opened).length + Object.values(answers).reduce((n, v) => n + v.length, 0)
  return { value: { opened, answers }, added: Math.max(0, after - before), updated: 0, kept: before }
}

type Merger = (a: Json, b: Json) => Result
const MERGERS: Record<string, Merger> = {
  'codeverse-learning-progress-v1': (a, b) => unionStrings(a, b),
  'codeverse-knowledge-mastered-v1': (a, b) => unionStrings(a, b),
  'codeverse-cyber-academy-progress-v1': (a, b) => unionStrings(a, b),
  'codeverse-recent-question-ids-v1': (a, b) => unionStrings(a, b),
  'codeverse-activity-days-v1': (a, b) => unionStrings(a, b, true),
  'codeverse-exam-history-v1': (a, b) => byId(a, b, r => num(r.completedAt), (x, y) => num(y.completedAt) - num(x.completedAt), 100),
  'codeverse-exam-records-v1': (a, b) => byId(a, b, r => num(r.at) || num(r.completedAt) || num(r.createdAt), (x, y) => (num(y.at) || num(y.completedAt) || num(y.createdAt)) - (num(x.at) || num(x.completedAt) || num(x.createdAt))),
  'codeverse-mistakes-v1': (a, b) => byId(a, b, r => num(r.at) || num(r.updatedAt)),
  'codeverse-studio-projects-v1': (a, b) => byId(a, b, r => num(r.updatedAt)),
  'codeverse-spaced-repetition-v1': mergeCards,
  'codeverse-flashcards-v1': mergeNested,
  'codeverse-custom-flashcards-v1': mergeCustomFlashcards,
  'codeverse-flashcard-review-v1': mergeCards,
  'codeverse-completion-signals-v1': mergeSignals,
}

/** Work out what applying `incoming` on top of `local` would do. Pure: nothing is written. */
export function planImport(local: Record<string, string>, incoming: Record<string, string>): ImportPlan {
  const merged: Record<string, string> = { ...local }
  const keys: KeyPlan[] = []
  const ignored: string[] = []
  for (const [key, rawIn] of Object.entries(incoming)) {
    const rawLocal = local[key]
    if (rawLocal === undefined) { merged[key] = rawIn; keys.push({ key, added: 1, updated: 0, kept: 0, unreadable: false }); continue }
    if (rawLocal === rawIn) { keys.push({ key, added: 0, updated: 0, kept: 1, unreadable: false }); continue }
    const merge = MERGERS[key]
    const a = parse(rawLocal), b = parse(rawIn)
    if (!merge) { keys.push({ key, added: 0, updated: 0, kept: 1, unreadable: false }); ignored.push(key); continue }   // a single value: the one on the device stays
    if (b === undefined) { keys.push({ key, added: 0, updated: 0, kept: 1, unreadable: true }); continue }              // the file's copy is unreadable: never applied
    if (a === undefined) { merged[key] = rawIn; keys.push({ key, added: 1, updated: 0, kept: 0, unreadable: false }); continue }  // the device's copy is unreadable: the file's is better than nothing
    const result = merge(a, b)
    const text = JSON.stringify(result.value)
    if (text !== JSON.stringify(a)) merged[key] = text
    keys.push({ key, added: result.added, updated: result.updated, kept: result.kept, unreadable: false })
  }
  return {
    merged, keys, ignored,
    totalAdded: keys.reduce((n, k) => n + k.added, 0), totalUpdated: keys.reduce((n, k) => n + k.updated, 0), totalKept: keys.reduce((n, k) => n + k.kept, 0),
  }
}

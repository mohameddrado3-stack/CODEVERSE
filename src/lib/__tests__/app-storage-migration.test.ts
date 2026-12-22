import 'fake-indexeddb/auto'
import { IDBFactory } from 'fake-indexeddb'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { allEntries, appStorage, checksum, flushStorage, hydrateStorage, resetStorageForTests, setActiveProfileId, storageStatus, STORAGE_SCHEMA_KEY, STORAGE_SCHEMA_VERSION } from '../appStorage'

const fakeLocalStorage = () => {
  const data = new Map<string, string>()
  return {
    data,
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => { data.set(k, String(v)) },
    removeItem: (k: string) => { data.delete(k) },
    key: (i: number) => [...data.keys()][i] ?? null,
    get length() { return data.size },
  }
}
let ls: ReturnType<typeof fakeLocalStorage>
const readKv = async (): Promise<Record<string, string>> => {
  const db: IDBDatabase = await new Promise(res => { const r = indexedDB.open('codeverse-app'); r.onsuccess = () => res(r.result) })
  const all: { key: string; value: string }[] = await new Promise(res => { const r = db.transaction('kv').objectStore('kv').getAll(); r.onsuccess = () => res(r.result) })
  db.close()
  return Object.fromEntries(all.filter(e => e.key.startsWith('default::') || !e.key.includes('::')).map(e => [e.key.startsWith('default::') ? e.key.slice('default::'.length) : e.key, e.value]))
}

const readMetaValue = async (key: string): Promise<unknown> => {
  const db: IDBDatabase = await new Promise(res => { const r = indexedDB.open('codeverse-app'); r.onsuccess = () => res(r.result) })
  const value = await new Promise<unknown>(res => { const r = db.transaction('meta').objectStore('meta').get(key); r.onsuccess = () => res(r.result) })
  db.close()
  return value
}

const readQuarantine = async (): Promise<Record<string, string>> => {
  const db: IDBDatabase = await new Promise(res => { const r = indexedDB.open('codeverse-app'); r.onsuccess = () => res(r.result) })
  const all: { key: string; value: string }[] = await new Promise(res => { const r = db.transaction('quarantine').objectStore('quarantine').getAll(); r.onsuccess = () => res(r.result) })
  db.close()
  return Object.fromEntries(all.map(e => { const key = e.key.startsWith('default::') ? e.key.slice('default::'.length) : e.key; return [key, e.value] }))
}

beforeEach(() => {
  resetStorageForTests()
  vi.stubGlobal('indexedDB', new IDBFactory())
  ls = fakeLocalStorage()
  vi.stubGlobal('localStorage', ls)
})

const j = (v: unknown) => JSON.stringify(v)
const days = (n: number) => Array.from({ length: n }, (_, i) => new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10))
const lessons = (n: number) => Array.from({ length: n }, (_, i) => 'lesson-' + i)

// Realistic profiles built from the real key names and shapes the app writes.
const medium = (): Record<string, string> => ({
  'codeverse-learning-progress-v1': j(lessons(40)),
  'codeverse-exam-history-v1': j(Array.from({ length: 12 }, (_, i) => ({ id: 'e' + i, at: 1700000000000 + i, score: 60 + i, total: 100 }))),
  'codeverse-activity-days-v1': j(days(30)),
  'codeverse-spaced-repetition-v1': j(Object.fromEntries(lessons(20).map((id, i) => [id, { box: i % 5, due: 1700000000000 + i * 86400000 }]))),
  'codeverse-knowledge-mastered-v1': j(lessons(15)),
  'codeverse-flashcards-v1': j({ 'lesson-1': { known: ['a', 'b'], unknown: ['c'] } }),
  'codeverse-mistakes-v1': j(Array.from({ length: 25 }, (_, i) => ({ id: 'm' + i, question: 'سؤال ' + i, at: i }))),
  'codeverse-exam-records-v1': j([{ id: 'r1', score: 17, max: 20, at: 5 }]),
  'codeverse-resume-v1': j({ screen: 'lessons', lessonId: 'lesson-7' }),
  'codeverse-local-profile-v1': j({ name: 'محمد', createdAt: 1 }),
  'codeverse-book-last-page-v1': '37',
  'codeverse-book-bookmark-v1': '12',
  'codeverse-review-plan-v1': j({ targetDate: '2027-01-10', subject: 'برمجة', dailyMinutes: 45, done: ['a'] }),
  'codeverse-studio-projects-v1': j([{ id: 'p1', name: 'مشروعي', files: [{ name: 'index.html', code: '<h1>مرحبا</h1>' }] }]),
  'codeverse-studio-active-project-v1': 'p1',
  'codeverse-completion-signals-v1': j({ 'lesson-1': { quiz: true } }),
  'codeverse-recent-question-ids-v1': j(['q1', 'q2']),
  'codeverse-cyber-academy-progress-v1': j(['lab-1']),
  'codeverse-exam-selfmark-ticks-v1': j({ 'r1:1': true }),
})
const large = (): Record<string, string> => ({
  ...medium(),
  'codeverse-learning-progress-v1': j(lessons(2000)),
  'codeverse-activity-days-v1': j(days(365)),
  'codeverse-exam-history-v1': j(Array.from({ length: 100 }, (_, i) => ({ id: 'e' + i, at: i, score: i % 100, total: 100, answers: 'x'.repeat(2000) }))),
  'codeverse-mistakes-v1': j(Array.from({ length: 500 }, (_, i) => ({ id: 'm' + i, question: 'س'.repeat(400), at: i }))),
  'codeverse-studio-projects-v1': j(Array.from({ length: 30 }, (_, i) => ({ id: 'p' + i, name: 'مشروع ' + i, files: [{ name: 'a.js', code: 'x'.repeat(60000) }] }))),
})

const expectAllSurvive = async (profile: Record<string, string>) => {
  for (const [k, v] of Object.entries(profile)) ls.setItem(k, v)
  const report = await hydrateStorage()
  expect(report.backend).toBe('indexeddb')
  for (const [k, v] of Object.entries(profile)) {
    expect(appStorage.getItem(k), k).toBe(v)
    expect(ls.getItem(k), 'old copy removed after verification: ' + k).toBeNull()
  }
  const kv = await readKv()
  for (const [k, v] of Object.entries(profile)) { expect(kv[k]).toBe(v) }
  // a restart: nothing in memory, nothing in localStorage, everything still there
  resetStorageForTests(); vi.stubGlobal('indexedDB', indexedDB)
  await hydrateStorage()
  for (const [k, v] of Object.entries(profile)) expect(appStorage.getItem(k), 'after restart: ' + k).toBe(v)
  return report
}

describe('migration from 0.1.202: five scenarios', () => {
  it('1. empty profile: nothing to move, nothing invented', async () => {
    const report = await hydrateStorage()
    expect(report.migrated).toEqual([]); expect(report.corrupt).toEqual([])
    expect(await readKv()).toEqual({})
    expect(appStorage.getItem('codeverse-learning-progress-v1')).toBeNull()
  })

  it('2. medium profile: every key identical, parsed data deep-equal', async () => {
    const profile = medium()
    const report = await expectAllSurvive(profile)
    expect(report.migrated.sort()).toEqual(Object.keys(profile).sort())
    expect(JSON.parse(appStorage.getItem('codeverse-exam-history-v1')!)).toEqual(JSON.parse(profile['codeverse-exam-history-v1']))
  })

  it('3. large profile (2000 lessons, 365 days, 100 exams, 500 mistakes, 30 big projects)', async () => {
    const profile = large()
    expect(Object.values(profile).join('').length).toBeGreaterThan(2_000_000)
    await expectAllSurvive(profile)
  })

  it('4. partially corrupt profile: bad keys are isolated and kept, good keys are untouched', async () => {
    const profile = medium()
    const bad: Record<string, string> = {
      'codeverse-exam-history-v1': '[{"id":"e1","score":',          // cut off mid-write
      'codeverse-learning-progress-v1': '{"not":"a list"}',         // wrong kind of value
      'codeverse-book-last-page-v1': 'seven',                       // not a number
    }
    for (const [k, v] of Object.entries({ ...profile, ...bad })) ls.setItem(k, v)
    const report = await hydrateStorage()
    expect(report.corrupt.map(c => c.key).sort()).toEqual(Object.keys(bad).sort())
    const quarantined = await readQuarantine()
    for (const [k, v] of Object.entries(bad)) {
      expect(appStorage.getItem(k), 'the app sees no data for the corrupt key').toBeNull()
      expect(quarantined[k], 'raw text kept, not deleted').toBe(v)
      expect(ls.getItem(k)).toBeNull()
    }
    for (const [k, v] of Object.entries(profile)) if (!(k in bad)) expect(appStorage.getItem(k), k).toBe(v)
    // every key is accounted for: migrated or quarantined, none lost
    expect(report.migrated.length + report.corrupt.length).toBe(Object.keys(profile).length)
    expect((await storageStatus()).corrupt).toHaveLength(3)
  })

  it('5. very old data: old key names, bare values, unknown keys, no version marker', async () => {
    const old: Record<string, string> = {
      'codeverse-progress-v1': '["1","2","3"]',            // the earliest progress key
      'codeverse-offline-book-v1': 'true',
      'codeverse-learning-packs-v1': '{"packs":[]}',
      'codeverse-future-feature-v9': 'something this build has never heard of',
      'codeverse-flashcards-position-v1': 'null',
      'codeverse-local-profile-v1': 'null',
      'codeverse-book-last-page-v1': '37',
    }
    const report = await expectAllSurvive(old)
    expect(report.corrupt).toEqual([])
  })

  it('leaves the theme and the assistant threads where they are', async () => {
    ls.setItem('codeverse-theme-v1', 'light'); ls.setItem('codeverse-assistant-thread-v1:default', '[]'); ls.setItem('somebody-elses-key', 'x')
    await hydrateStorage()
    expect(ls.getItem('codeverse-theme-v1')).toBe('light')
    expect(ls.getItem('codeverse-assistant-thread-v1:default')).toBe('[]')
    expect(ls.getItem('somebody-elses-key')).toBe('x')
  })
})

describe('migration safety', () => {
  it('persists the schema version under the explicit codeverse-schema-version key', async () => {
    await hydrateStorage()
    expect(await readMetaValue(STORAGE_SCHEMA_KEY)).toBe(STORAGE_SCHEMA_VERSION)
  })

  it('an interrupted migration (copy exists, old key still there) finishes on the next start', async () => {
    const profile = medium()
    for (const [k, v] of Object.entries(profile)) ls.setItem(k, v)
    await hydrateStorage()
    for (const [k, v] of Object.entries(profile)) ls.setItem(k, v)   // as if the removals never happened
    resetStorageForTests(); vi.stubGlobal('indexedDB', indexedDB)
    const report = await hydrateStorage()
    expect(report.conflicts).toEqual([])
    for (const k of Object.keys(profile)) expect(ls.getItem(k)).toBeNull()
    for (const [k, v] of Object.entries(profile)) expect(appStorage.getItem(k)).toBe(v)
  })

  it('a key that exists in both places with different text keeps both: nothing is overwritten or deleted', async () => {
    ls.setItem('codeverse-mistakes-v1', '[{"id":"new"}]'); await hydrateStorage()
    ls.setItem('codeverse-mistakes-v1', '[{"id":"stale-copy"}]')
    resetStorageForTests(); vi.stubGlobal('indexedDB', indexedDB)
    const report = await hydrateStorage()
    expect(report.conflicts).toEqual(['codeverse-mistakes-v1'])
    expect(appStorage.getItem('codeverse-mistakes-v1')).toBe('[{"id":"new"}]')
    expect(ls.getItem('codeverse-mistakes-v1')).toBe('[{"id":"stale-copy"}]')
  })

  it('if a copy cannot be written, the old key stays and the app still reads it', async () => {
    ls.setItem('codeverse-mistakes-v1', '[{"id":"a"}]'); ls.setItem('codeverse-resume-v1', '{"screen":"home"}')
    const put = IDBObjectStore.prototype.put
    const spy = vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(function (this: IDBObjectStore, value: unknown, key?: IDBValidKey) {
      if ((value as { key?: string })?.key === 'default::codeverse-mistakes-v1') throw new DOMException('quota', 'QuotaExceededError')
      return put.call(this, value, key)
    })
    const report = await hydrateStorage()
    spy.mockRestore()
    expect(report.failed).toEqual(['codeverse-mistakes-v1'])
    expect(ls.getItem('codeverse-mistakes-v1')).toBe('[{"id":"a"}]')
    expect(appStorage.getItem('codeverse-mistakes-v1')).toBe('[{"id":"a"}]')
    expect(ls.getItem('codeverse-resume-v1')).toBeNull()
  })

  it('a copy that does not read back identical is not trusted: old key stays', async () => {
    ls.setItem('codeverse-mistakes-v1', '[{"id":"a"}]')
    const get = IDBObjectStore.prototype.get
    const spy = vi.spyOn(IDBObjectStore.prototype, 'get').mockImplementation(function (this: IDBObjectStore, key: IDBValidKey | IDBKeyRange) {
      const request = get.call(this, key)
      if (key === 'default::codeverse-mistakes-v1' && this.name === 'kv') {
        const fake = { result: { key, value: 'tampered', sum: 'x:1' }, onsuccess: null as null | (() => void), onerror: null }
        setTimeout(() => fake.onsuccess?.(), 0)
        return fake as unknown as IDBRequest
      }
      return request
    })
    const report = await hydrateStorage()
    spy.mockRestore()
    expect(report.failed).toEqual(['codeverse-mistakes-v1'])
    expect(ls.getItem('codeverse-mistakes-v1')).toBe('[{"id":"a"}]')
  })

  it('without IndexedDB the layer passes through to localStorage and deletes nothing', async () => {
    vi.stubGlobal('indexedDB', undefined)
    ls.setItem('codeverse-mistakes-v1', '[{"id":"a"}]')
    const report = await hydrateStorage()
    expect(report.backend).toBe('localStorage')
    expect(appStorage.getItem('codeverse-mistakes-v1')).toBe('[{"id":"a"}]')
    appStorage.setItem('codeverse-resume-v1', '{}')
    expect(ls.getItem('default::codeverse-resume-v1')).toBe('{}')
    expect(ls.getItem('codeverse-mistakes-v1')).toBe('[{"id":"a"}]')
  })

  it('promotes a profile-scoped localStorage fallback into IndexedDB without losing it', async () => {
    vi.stubGlobal('indexedDB', undefined)
    await hydrateStorage()
    appStorage.setItem('codeverse-learning-progress-v1', '["fallback"]')
    expect(ls.getItem('default::codeverse-learning-progress-v1')).toBe('["fallback"]')
    vi.stubGlobal('indexedDB', new IDBFactory())
    resetStorageForTests(); vi.stubGlobal('indexedDB', indexedDB)
    await hydrateStorage()
    expect(appStorage.getItem('codeverse-learning-progress-v1')).toBe('["fallback"]')
    expect(ls.getItem('default::codeverse-learning-progress-v1')).toBeNull()
    expect((await readKv())['codeverse-learning-progress-v1']).toBe('["fallback"]')
  })

  it('writes after the move survive a restart, and removals do too', async () => {
    await hydrateStorage()
    appStorage.setItem('codeverse-learning-progress-v1', '["a","b"]')
    appStorage.setItem('codeverse-resume-v1', '{"screen":"x"}')
    appStorage.removeItem('codeverse-resume-v1')
    await flushStorage()
    resetStorageForTests(); vi.stubGlobal('indexedDB', indexedDB)
    await hydrateStorage()
    expect(appStorage.getItem('codeverse-learning-progress-v1')).toBe('["a","b"]')
    expect(appStorage.getItem('codeverse-resume-v1')).toBeNull()
  })

  it('a stored copy that fails its checksum is quarantined on its own', async () => {
    await hydrateStorage()
    appStorage.setItem('codeverse-learning-progress-v1', '["a"]'); appStorage.setItem('codeverse-mistakes-v1', '[1]')
    await flushStorage()
    const db: IDBDatabase = await new Promise(res => { const r = indexedDB.open('codeverse-app'); r.onsuccess = () => res(r.result) })
    await new Promise<void>(res => { const tx = db.transaction('kv', 'readwrite'); tx.objectStore('kv').put({ key: 'default::codeverse-mistakes-v1', value: '[1,2,3]', sum: checksum('[1]'), v: 1, at: 0 }); tx.oncomplete = () => res() })
    db.close()
    resetStorageForTests(); vi.stubGlobal('indexedDB', indexedDB)
    const report = await hydrateStorage()
    expect(report.corrupt).toEqual([{ key: 'codeverse-mistakes-v1', reason: 'checksum mismatch' }])
    expect(appStorage.getItem('codeverse-learning-progress-v1')).toBe('["a"]')
    expect(appStorage.getItem('codeverse-mistakes-v1')).toBeNull()
  })
})


describe('local profile storage isolation', () => {
  it('migrates the old single-user data to default and keeps new profiles separate', async () => {
    const key = 'codeverse-learning-progress-v1'
    ls.setItem(key, j(['legacy-default']))
    await hydrateStorage()
    expect(appStorage.getItem(key)).toBe(j(['legacy-default']))
    expect(ls.getItem(key)).toBeNull()
    await flushStorage()

    expect(setActiveProfileId('p-secondary')).toBe(true)
    resetStorageForTests(); vi.stubGlobal('indexedDB', indexedDB)
    await hydrateStorage()
    expect(appStorage.getItem(key)).toBeNull()
    appStorage.setItem(key, j(['secondary']))
    await flushStorage()
    await expect(allEntries()).resolves.toMatchObject({ entries: { [key]: j(['secondary']) } })

    expect(setActiveProfileId('default')).toBe(true)
    resetStorageForTests(); vi.stubGlobal('indexedDB', indexedDB)
    await hydrateStorage()
    expect(appStorage.getItem(key)).toBe(j(['legacy-default']))

    expect(setActiveProfileId('p-secondary')).toBe(true)
    resetStorageForTests(); vi.stubGlobal('indexedDB', indexedDB)
    await hydrateStorage()
    expect(appStorage.getItem(key)).toBe(j(['secondary']))
  })
})

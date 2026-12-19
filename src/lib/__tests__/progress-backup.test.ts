import { describe, expect, it } from 'vitest'
import { buildBackup, parseBackup, planImport } from '../progress-backup'

const j = JSON.stringify
const phone = () => ({
  'codeverse-learning-progress-v1': j(['html-01', 'css-01']),
  'codeverse-activity-days-v1': j(['2026-12-10', '2026-12-11']),
  'codeverse-exam-history-v1': j([{ id: 'a', courseId: 'c', score: 5, total: 10, completedAt: 100 }, { id: 'b', courseId: 'c', score: 7, total: 10, completedAt: 200 }]),
  'codeverse-spaced-repetition-v1': j({ x: { interval: 3, dueAt: 5, reviews: 2, lastReviewedAt: 50 } }),
  'codeverse-flashcards-v1': j({ l1: { t1: 'known' } }),
  'codeverse-custom-flashcards-v1': j({ '1-1': [{ term: 'API', meaning: 'Local API meaning' }] }),
  'codeverse-flashcard-review-v1': j({ 'flashcard:1-1:API': { interval: 1, dueAt: 1000, reviews: 1, lastReviewedAt: 200 } }),
  'codeverse-completion-signals-v1': j({ opened: { 'academy:html-01': 900 }, answers: { 'bac:1-1': ['q1'] } }),
  'codeverse-book-last-page-v1': '37',
})
const tablet = () => ({
  'codeverse-learning-progress-v1': j(['css-01', 'js-01']),
  'codeverse-activity-days-v1': j(['2026-12-11', '2026-12-12']),
  'codeverse-exam-history-v1': j([{ id: 'b', courseId: 'c', score: 9, total: 10, completedAt: 300 }, { id: 'c', courseId: 'c', score: 4, total: 10, completedAt: 400 }]),
  'codeverse-spaced-repetition-v1': j({ x: { interval: 9, dueAt: 9, reviews: 3, lastReviewedAt: 80 }, y: { interval: 1, dueAt: 1, reviews: 1, lastReviewedAt: 1 } }),
  'codeverse-flashcards-v1': j({ l1: { t1: 'review', t2: 'known' } }),
  'codeverse-custom-flashcards-v1': j({ '1-1': [{ term: 'api', meaning: 'Tablet duplicate' }, { term: 'HTTP', meaning: 'Protocol meaning' }] }),
  'codeverse-flashcard-review-v1': j({ 'flashcard:1-1:API': { interval: 3, dueAt: 3000, reviews: 2, lastReviewedAt: 400 }, 'flashcard:1-1:HTTP': { interval: 1, dueAt: 4000, reviews: 1, lastReviewedAt: 300 } }),
  'codeverse-completion-signals-v1': j({ opened: { 'academy:html-01': 500, 'academy:css-01': 700 }, answers: { 'bac:1-1': ['q2'] } }),
  'codeverse-book-last-page-v1': '12',
})

describe('import merges, never replaces', () => {
  it('on an empty device the file is applied exactly: every key byte-identical', () => {
    const file = phone()
    const plan = planImport({}, file)
    expect(plan.merged).toEqual(file)
    expect(plan.totalAdded).toBe(Object.keys(file).length)
  })
  it('sets are unioned, lists by id keep the newest, cards keep the more recent review', () => {
    const { merged } = planImport(phone(), tablet())
    expect(JSON.parse(merged['codeverse-learning-progress-v1'])).toEqual(['html-01', 'css-01', 'js-01'])
    expect(JSON.parse(merged['codeverse-activity-days-v1'])).toEqual(['2026-12-10', '2026-12-11', '2026-12-12'])
    const exams = JSON.parse(merged['codeverse-exam-history-v1'])
    expect(exams.map((e: { id: string }) => e.id)).toEqual(['c', 'b', 'a'])               // newest first
    expect(exams.find((e: { id: string }) => e.id === 'b').score).toBe(9)                 // the newer attempt of b won
    const cards = JSON.parse(merged['codeverse-spaced-repetition-v1'])
    expect(cards.x.interval).toBe(9); expect(cards.y).toBeDefined()
  })
  it('an item with no timestamp keeps the device copy and the preview says so; missing items are added', () => {
    const { merged, keys } = planImport(phone(), tablet())
    expect(JSON.parse(merged['codeverse-flashcards-v1']).l1).toEqual({ t1: 'known', t2: 'known' })
    expect(keys.find(k => k.key === 'codeverse-flashcards-v1')).toMatchObject({ added: 1, kept: 1 })
    expect(merged['codeverse-book-last-page-v1']).toBe('37')      // a single value on the device stays
  })
  it('completion signals: earliest open wins, answers are unioned', () => {
  it('custom flashcards merge by lesson and term, while the newest review schedule wins', () => {
    const { merged } = planImport(phone(), tablet())
    const custom = JSON.parse(merged['codeverse-custom-flashcards-v1'])
    expect(custom['1-1']).toEqual([
      { term: 'API', meaning: 'Local API meaning' },
      { term: 'HTTP', meaning: 'Protocol meaning' },
    ])
    const schedules = JSON.parse(merged['codeverse-flashcard-review-v1'])
    expect(schedules['flashcard:1-1:API'].reviews).toBe(2)
    expect(schedules['flashcard:1-1:HTTP']).toBeDefined()
  })

    const s = JSON.parse(planImport(phone(), tablet()).merged['codeverse-completion-signals-v1'])
    expect(s.opened).toEqual({ 'academy:html-01': 500, 'academy:css-01': 700 })
    expect(s.answers['bac:1-1'].sort()).toEqual(['q1', 'q2'])
  })
  it('importing the same file twice changes nothing the second time', () => {
    const once = planImport(phone(), tablet()).merged
    const twice = planImport(once, tablet())
    expect(twice.merged).toEqual(once)
    expect(twice.totalAdded + twice.totalUpdated).toBe(0)
  })
  it('both directions end with the same progress (device A + B equals B + A) for sets and by-id lists', () => {
    const ab = planImport(phone(), tablet()).merged, ba = planImport(tablet(), phone()).merged
    for (const key of ['codeverse-learning-progress-v1', 'codeverse-activity-days-v1', 'codeverse-exam-history-v1', 'codeverse-spaced-repetition-v1'])
      expect(JSON.parse(ab[key]).length ?? Object.keys(JSON.parse(ab[key])).length).toBe(JSON.parse(ba[key]).length ?? Object.keys(JSON.parse(ba[key])).length)
    expect(new Set(JSON.parse(ab['codeverse-learning-progress-v1']))).toEqual(new Set(JSON.parse(ba['codeverse-learning-progress-v1'])))
  })
  it('an unreadable key in the file is never applied over a good local one', () => {
    const plan = planImport({ 'codeverse-mistakes-v1': j([{ id: 'm', at: 1 }]) }, { 'codeverse-mistakes-v1': '[{"id":' })
    expect(plan.merged['codeverse-mistakes-v1']).toBe(j([{ id: 'm', at: 1 }]))
    expect(plan.keys[0].unreadable).toBe(true)
  })
  it('the preview is pure: nothing in the inputs is modified', () => {
    const local = phone(), copy = { ...local }
    planImport(local, tablet())
    expect(local).toEqual(copy)
  })
})

describe('the file', () => {
  it('round-trips and refuses anything that is not a CODEVERSE backup, or is from a newer format', () => {
    const file = buildBackup(phone(), new Date('2026-12-16T10:00:00Z'))
    expect(parseBackup(JSON.stringify(file))?.entries).toEqual(phone())
    expect(parseBackup('not json')).toBeNull()
    expect(parseBackup(JSON.stringify({ app: 'other', kind: 'progress-backup', schema: 1, entries: {} }))).toBeNull()
    expect(parseBackup(JSON.stringify({ ...file, schema: 99 }))).toBeNull()
  })
  it('keeps only codeverse keys that are text, so a file cannot write anything else', () => {
    const parsed = parseBackup(JSON.stringify({ ...buildBackup({}), entries: { 'codeverse-resume-v1': '{}', 'other-app-key': 'x', 'codeverse-bad': 5 } }))
    expect(Object.keys(parsed!.entries)).toEqual(['codeverse-resume-v1'])
  })
})

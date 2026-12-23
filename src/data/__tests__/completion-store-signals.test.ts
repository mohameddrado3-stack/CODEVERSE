import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { appStorage } from '../../lib/appStorage'
import {
  lessonKey,
  noteLessonOpened,
  noteLessonQuestionAnswered,
  noteStudioTaskPassed,
  readCompletedAcademyLessons,
  readCompletionSignals,
  readFlashcardMarks,
  loadCompletionReport,
} from '../completion-store'

const SIGNALS = 'codeverse-completion-signals-v1'
const FLASHCARDS = 'codeverse-flashcards-v1'
const ACADEMY = 'codeverse-learning-progress-v1'
let values: Map<string, string>

beforeEach(() => {
  values = new Map()
  vi.spyOn(appStorage, 'getItem').mockImplementation(key => values.get(key) ?? null)
  vi.spyOn(appStorage, 'setItem').mockImplementation((key, value) => { values.set(key, value) })
  vi.stubGlobal('window', undefined)
})
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals() })

describe('completion signal persistence', () => {
  it('creates stable keys for both curriculum groups', () => {
    expect(lessonKey.baccalaureate('1-2')).toBe('bac:1-2')
    expect(lessonKey.academy('html-01')).toBe('academy:html-01')
  })

  it('records each open and editor pass only once', () => {
    noteLessonOpened('bac:one', 100)
    noteLessonOpened('bac:one', 200)
    noteStudioTaskPassed('academy:two', 300)
    noteStudioTaskPassed('academy:two', 400)
    expect(readCompletionSignals()).toEqual({
      opened: { 'bac:one': 100 },
      answers: {},
      studio: { 'academy:two': 300 },
    })
  })

  it('ignores blank and duplicate question IDs but keeps different answers', () => {
    noteLessonQuestionAnswered('bac:one', '')
    noteLessonQuestionAnswered('bac:one', 'q1')
    noteLessonQuestionAnswered('bac:one', 'q1')
    noteLessonQuestionAnswered('bac:one', 'q2')
    expect(readCompletionSignals().answers).toEqual({ 'bac:one': ['q1', 'q2'] })
  })

  it('sanitizes stored signals, removes duplicate IDs and limits history to the newest 400', () => {
    values.set(SIGNALS, JSON.stringify({
      opened: { good: 7, zero: 0, bad: 'x', infinity: null },
      answers: { good: ['q1', 'q1', '', 2, ...Array.from({ length: 405 }, (_, i) => 'q' + (i + 2))], bad: 'q2' },
      studio: { good: 8, bad: -1, text: '9' },
    }))
    const signals = readCompletionSignals()
    expect(signals.opened).toEqual({ good: 7 })
    expect(signals.studio).toEqual({ good: 8 })
    expect(signals.answers.good).toHaveLength(400)
    expect(signals.answers.bad).toBeUndefined()
    expect(signals.answers.good.at(-1)).toBe('q406')
  })

  it('returns empty signals for invalid roots and unreadable JSON', () => {
    values.set(SIGNALS, 'not-json')
    expect(readCompletionSignals()).toEqual({ opened: {}, answers: {}, studio: {} })
    values.set(SIGNALS, '[]')
    expect(readCompletionSignals()).toEqual({ opened: {}, answers: {}, studio: {} })
    values.set(SIGNALS, JSON.stringify({ opened: [], answers: [], studio: [] }))
    expect(readCompletionSignals()).toEqual({ opened: {}, answers: {}, studio: {} })
  })

  it('swallows a blocked storage write and still allows the caller to continue', () => {
    vi.mocked(appStorage.setItem).mockImplementation(() => { throw new Error('quota') })
    expect(() => noteLessonOpened('bac:one', 99)).not.toThrow()
  })
})

describe('completion source readers', () => {
  it('keeps only valid flashcard marks and ignores malformed decks and terms', () => {
    values.set(FLASHCARDS, JSON.stringify({
      lesson1: { term1: 'known', term2: 'review', term3: 'unknown', term4: 1 },
      empty: {},
      invalid: null,
      array: ['known'],
      badDeck: 'known',
    }))
    expect(readFlashcardMarks()).toEqual({ lesson1: { term1: 'known', term2: 'review' } })
  })

  it('returns empty flashcard marks for invalid JSON or a non-object root', () => {
    values.set(FLASHCARDS, '{')
    expect(readFlashcardMarks()).toEqual({})
    values.set(FLASHCARDS, '[]')
    expect(readFlashcardMarks()).toEqual({})
  })

  it('filters completed academy IDs and rejects malformed saved data', () => {
    values.set(ACADEMY, JSON.stringify(['html-01', '', null, 4, 'css-02']))
    expect(readCompletedAcademyLessons()).toEqual(['html-01', 'css-02'])
    values.set(ACADEMY, 'not-json')
    expect(readCompletedAcademyLessons()).toEqual([])
    values.set(ACADEMY, JSON.stringify({ html: true }))
    expect(readCompletedAcademyLessons()).toEqual([])
  })

  it('loads the real code-split curriculum into a completion report', async () => {
    const report = await loadCompletionReport()
    expect(report.overall.lessonCount).toBeGreaterThan(0)
    expect(report.lessons.length).toBe(report.overall.lessonCount)
    expect(report.rule).toContain('فتح الدرس لوحده')
  })
})

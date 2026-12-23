import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { appStorage } from '../../lib/appStorage'
import { clearExamSession, readExamSession, saveExamSession, type ExamSession } from '../exam-session'

const KEY = 'codeverse-exam-session-v1'
const question = {
  id: 'q1',
  courseId: 'javascript',
  difficulty: 'medium' as const,
  question: 'ما ناتج هذا التعبير؟',
  options: ['1', '2', '3', '4'],
  answer: 1,
  explanation: 'التفسير',
}

const validSession: ExamSession = {
  courseId: 'javascript',
  questions: [question],
  answers: [1],
  questionIndex: 0,
  savedAt: 100,
}

let values: Map<string, string>

beforeEach(() => {
  values = new Map()
  vi.spyOn(appStorage, 'getItem').mockImplementation(key => values.get(key) ?? null)
  vi.spyOn(appStorage, 'setItem').mockImplementation((key, value) => { values.set(key, value) })
  vi.spyOn(appStorage, 'removeItem').mockImplementation(key => { values.delete(key) })
})

afterEach(() => vi.restoreAllMocks())

describe('exam session persistence', () => {
  it('returns null for an absent or malformed session', () => {
    expect(readExamSession()).toBeNull()
    values.set(KEY, '{not-json')
    expect(readExamSession()).toBeNull()
    values.set(KEY, '[]')
    expect(readExamSession()).toBeNull()
  })

  it('rejects empty, oversized and malformed question lists', () => {
    values.set(KEY, JSON.stringify({ questions: [], answers: [] }))
    expect(readExamSession()).toBeNull()
    values.set(KEY, JSON.stringify({ questions: Array.from({ length: 31 }, () => question), answers: [] }))
    expect(readExamSession()).toBeNull()
    values.set(KEY, JSON.stringify({ questions: [{ ...question, difficulty: 'expert' }], answers: [] }))
    expect(readExamSession()).toBeNull()
    values.set(KEY, JSON.stringify({ questions: [{ ...question, answer: 4 }], answers: [] }))
    expect(readExamSession()).toBeNull()
    values.set(KEY, JSON.stringify({ questions: [{ ...question, options: ['only one'] }], answers: [] }))
    expect(readExamSession()).toBeNull()
    values.set(KEY, JSON.stringify({ questions: [{ ...question, id: '' }], answers: [] }))
    expect(readExamSession()).toBeNull()
  })

  it('filters invalid answers, bounds the index and normalizes optional fields', () => {
    values.set(KEY, JSON.stringify({
      questions: [question],
      answers: [0, -1, 2.5, '1', 3],
      questionIndex: 99,
      courseId: '',
      savedAt: Number.POSITIVE_INFINITY,
    }))
    expect(readExamSession()).toEqual({
      courseId: 'all',
      questions: [question],
      answers: [0, 3],
      questionIndex: 1,
      savedAt: 0,
    })
  })

  it('uses defaults when answers, index and savedAt have the wrong shapes', () => {
    values.set(KEY, JSON.stringify({
      questions: [question],
      answers: 'invalid',
      questionIndex: -1,
      courseId: 'python',
      savedAt: 'not-a-time',
    }))
    expect(readExamSession()).toEqual({
      courseId: 'python',
      questions: [question],
      answers: [],
      questionIndex: 0,
      savedAt: 0,
    })
  })

  it('caps valid answers to the question count', () => {
    values.set(KEY, JSON.stringify({
      questions: [question],
      answers: [0, 1, 2],
      questionIndex: 0,
      savedAt: 7,
      courseId: 'javascript',
    }))
    expect(readExamSession()?.answers).toEqual([0])
  })

  it('persists a fresh timestamp and clears the saved session', () => {
    vi.spyOn(Date, 'now').mockReturnValue(123456)
    saveExamSession(validSession)
    expect(JSON.parse(values.get(KEY) || '{}')).toEqual({ ...validSession, savedAt: 123456 })
    clearExamSession()
    expect(values.has(KEY)).toBe(false)
  })

  it('does not interrupt an exam when storage writes or deletion fail', () => {
    vi.mocked(appStorage.setItem).mockImplementation(() => { throw new Error('quota') })
    vi.mocked(appStorage.removeItem).mockImplementation(() => { throw new Error('blocked') })
    expect(() => saveExamSession(validSession)).not.toThrow()
    expect(() => clearExamSession()).not.toThrow()
  })
})

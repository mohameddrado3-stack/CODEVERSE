// An exam in progress survives the app being closed.
//
// The questions in الاختبارات are drawn once per exam; without a saved session
// a cold start hands him a different paper and his answers are gone. This keeps
// the paper, the answers and the question he reached.

import type { AssessmentQuestion } from './assessment-bank'
import { appStorage } from '../lib/appStorage'

export type ExamSession = {
  courseId: string
  questions: AssessmentQuestion[]
  answers: number[]
  questionIndex: number
  savedAt: number
}

const KEY = 'codeverse-exam-session-v1'
const MAX_QUESTIONS = 30

const isQuestion = (item: unknown): item is AssessmentQuestion => {
  if (!item || typeof item !== 'object') return false
  const value = item as Record<string, unknown>
  return typeof value.id === 'string' && value.id.length > 0 &&
    typeof value.courseId === 'string' &&
    (value.difficulty === 'easy' || value.difficulty === 'medium' || value.difficulty === 'hard') &&
    typeof value.question === 'string' && value.question.trim().length > 0 &&
    Array.isArray(value.options) && value.options.length >= 2 && value.options.length <= 6 &&
    value.options.every(option => typeof option === 'string') &&
    typeof value.answer === 'number' && Number.isInteger(value.answer) && value.answer >= 0 && value.answer < (value.options as unknown[]).length &&
    typeof value.explanation === 'string'
}

export function readExamSession(): ExamSession | null {
  try {
    const value: unknown = JSON.parse(appStorage.getItem(KEY) ?? 'null')
    if (!value || typeof value !== 'object' || Array.isArray(value)) return null
    const session = value as Record<string, unknown>
    if (!Array.isArray(session.questions) || !session.questions.length || session.questions.length > MAX_QUESTIONS) return null
    if (!session.questions.every(isQuestion)) return null
    const questions = session.questions as AssessmentQuestion[]
    const answers = Array.isArray(session.answers)
      ? session.answers.filter((item): item is number => typeof item === 'number' && Number.isInteger(item) && item >= 0)
      : []
    const questionIndex = typeof session.questionIndex === 'number' && Number.isInteger(session.questionIndex) && session.questionIndex >= 0
      ? Math.min(session.questionIndex, questions.length)
      : 0
    return {
      courseId: typeof session.courseId === 'string' && session.courseId ? session.courseId : 'all',
      questions,
      answers: answers.slice(0, questions.length),
      questionIndex,
      savedAt: typeof session.savedAt === 'number' && Number.isFinite(session.savedAt) ? session.savedAt : 0,
    }
  } catch {
    return null
  }
}

export function saveExamSession(session: ExamSession): void {
  try {
    appStorage.setItem(KEY, JSON.stringify({ ...session, savedAt: Date.now() }))
  } catch {
    /* The exam still runs; only the resume across restarts is lost. */
  }
}

export function clearExamSession(): void {
  try {
    appStorage.removeItem(KEY)
  } catch {
    /* Nothing to clear. */
  }
}

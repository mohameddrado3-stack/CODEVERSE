import { appStorage } from '../lib/appStorage'
// Every question answered wrong, with his answer and the right one, kept in one
// list so he can re-attempt only those.

export type MistakeEntry = {
  questionId: string
  courseId: string
  question: string
  options: string[]
  chosen: number
  correct: number
  explanation: string
  lessonId?: string
  at: number
}

const KEY = 'codeverse-mistakes-v1'
const MAX_ENTRIES = 300

const isEntry = (item: unknown): item is MistakeEntry => {
  if (!item || typeof item !== 'object') return false
  const value = item as Record<string, unknown>
  return typeof value.questionId === 'string' && value.questionId.length > 0 &&
    typeof value.courseId === 'string' &&
    typeof value.question === 'string' && value.question.trim().length > 0 &&
    Array.isArray(value.options) && value.options.length >= 2 && value.options.length <= 6 &&
    value.options.every(option => typeof option === 'string') &&
    typeof value.chosen === 'number' && Number.isInteger(value.chosen) && value.chosen >= -1 && value.chosen < (value.options as unknown[]).length &&
    typeof value.correct === 'number' && Number.isInteger(value.correct) && value.correct >= 0 && value.correct < (value.options as unknown[]).length &&
    typeof value.explanation === 'string' &&
    typeof value.at === 'number' && Number.isFinite(value.at) &&
    (!('lessonId' in value) || typeof value.lessonId === 'string')
}

export function readMistakes(): MistakeEntry[] {
  try {
    const value: unknown = JSON.parse(appStorage.getItem(KEY) ?? '[]')
    if (!Array.isArray(value)) return []
    return value.filter(isEntry).sort((left, right) => right.at - left.at).slice(0, MAX_ENTRIES)
  } catch {
    return []
  }
}

const write = (entries: MistakeEntry[]) => {
  try {
    appStorage.setItem(KEY, JSON.stringify(entries.slice(0, MAX_ENTRIES)))
  } catch {
    /* Losing the list is better than breaking the exam screen. */
  }
}

// Newest answer for a question wins: if he got it wrong again later, the later
// attempt is the one he needs to see.
export function recordMistakes(entries: MistakeEntry[]): MistakeEntry[] {
  if (!entries.length) return readMistakes()
  const byId = new Map<string, MistakeEntry>()
  for (const entry of readMistakes()) byId.set(entry.questionId, entry)
  for (const entry of entries) byId.set(entry.questionId, entry)
  const merged = Array.from(byId.values()).sort((left, right) => right.at - left.at).slice(0, MAX_ENTRIES)
  write(merged)
  return merged
}

// A question answered correctly on a re-attempt leaves the list.
export function resolveMistakes(questionIds: string[]): MistakeEntry[] {
  if (!questionIds.length) return readMistakes()
  const drop = new Set(questionIds)
  const remaining = readMistakes().filter(entry => !drop.has(entry.questionId))
  write(remaining)
  return remaining
}

export function clearMistakes(): void {
  write([])
}

import { appStorage } from './appStorage'
// Exam records live on the device, one key, and every read is defended: a corrupted
// or half-written list must come back as no records rather than break the screen.

export type ExamRecordQuestion = {
  id: string
  type: 'mcq' | 'essay'
  prompt: string
  answer: string
  marks: number
  maxMarks: number
  feedback: string
  why: string
  graded: boolean
  // A mark the learner gave himself against the question's own rubric, when the AI
  // grade is unavailable or he chose to mark it himself. It is stored in its own
  // field so a self-marked paper can never be read as an AI-marked one.
  selfMarked?: boolean
  selfMarks?: number
  // The rubric he marked himself against, kept with the paper so the record still
  // explains its own marks after the exam is gone.
  rubric?: Array<{ criterion: string; marks: number }>
}

export type ExamRecord = {
  id: string
  title: string
  completedAt: number
  score: number
  total: number
  incomplete: boolean
  // The paper went up but grading failed: the essay section carries no marks, and
  // that is not the same thing as an abandoned paper.
  ungraded: boolean
  // Kept so an ungraded paper can be sent for grading again later, from the record.
  lessonText: string
  questions: ExamRecordQuestion[]
}

export const EXAM_RECORDS_KEY = 'codeverse-exam-records-v1'
export const EXAM_RECORDS_LIMIT = 100

const isNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value)

const readQuestion = (value: unknown): ExamRecordQuestion | null => {
  if (!value || typeof value !== 'object') return null
  const item = value as Record<string, unknown>
  if (typeof item.id !== 'string' || !item.id) return null
  if (item.type !== 'mcq' && item.type !== 'essay') return null
  if (typeof item.prompt !== 'string') return null
  if (typeof item.answer !== 'string') return null
  if (!isNumber(item.marks) || !isNumber(item.maxMarks) || item.maxMarks <= 0) return null
  if (typeof item.feedback !== 'string') return null
  if (typeof item.why !== 'string') return null
  if (typeof item.graded !== 'boolean') return null
  const rubric = Array.isArray(item.rubric)
    ? item.rubric
      .filter((point): point is { criterion: string; marks: number } => !!point && typeof point === 'object' &&
        typeof (point as { criterion?: unknown }).criterion === 'string' &&
        isNumber((point as { marks?: unknown }).marks) && (point as { marks: number }).marks > 0)
      .map(point => ({ criterion: point.criterion, marks: point.marks }))
    : []
  return {
    id: item.id,
    type: item.type,
    prompt: item.prompt,
    answer: item.answer,
    marks: item.marks,
    maxMarks: item.maxMarks,
    feedback: item.feedback,
    why: item.why,
    graded: item.graded,
    ...(typeof item.selfMarked === 'boolean' ? { selfMarked: item.selfMarked } : {}),
    ...(isNumber(item.selfMarks) && item.selfMarks >= 0 && item.selfMarks <= item.maxMarks ? { selfMarks: item.selfMarks } : {}),
    ...(rubric.length ? { rubric } : {}),
  }
}

const readRecord = (value: unknown): ExamRecord | null => {
  if (!value || typeof value !== 'object') return null
  const item = value as Record<string, unknown>
  if (typeof item.id !== 'string' || !item.id) return null
  if (typeof item.title !== 'string') return null
  if (!isNumber(item.completedAt)) return null
  if (!isNumber(item.score) || !isNumber(item.total) || item.total <= 0) return null
  if (typeof item.incomplete !== 'boolean') return null
  if (typeof item.ungraded !== 'boolean') return null
  if (!Array.isArray(item.questions)) return null
  const questions = item.questions.map(readQuestion)
  if (questions.some(question => question === null)) return null
  return {
    id: item.id,
    title: item.title,
    completedAt: item.completedAt,
    score: item.score,
    total: item.total,
    incomplete: item.incomplete,
    ungraded: item.ungraded,
    // Records written before this field existed have no context to retry with; they
    // still open and read correctly, they just cannot be re-graded.
    lessonText: typeof item.lessonText === 'string' ? item.lessonText : '',
    questions: questions as ExamRecordQuestion[],
  }
}

export const readExamRecords = (): ExamRecord[] => {
  try {
    const raw: unknown = JSON.parse(appStorage.getItem(EXAM_RECORDS_KEY) ?? '[]')
    if (!Array.isArray(raw)) return []
    return raw
      .map(readRecord)
      .filter((record): record is ExamRecord => record !== null)
      .sort((a, b) => b.completedAt - a.completedAt)
      .slice(0, EXAM_RECORDS_LIMIT)
  } catch {
    return []
  }
}

const writeExamRecords = (records: ExamRecord[]) => {
  try {
    appStorage.setItem(EXAM_RECORDS_KEY, JSON.stringify(records.slice(0, EXAM_RECORDS_LIMIT)))
  } catch {
    // A full or blocked store must not take the exam screen down with it.
  }
}

export const addExamRecord = (record: ExamRecord): ExamRecord[] => {
  const next = [record, ...readExamRecords().filter(item => item.id !== record.id)].slice(0, EXAM_RECORDS_LIMIT)
  writeExamRecords(next)
  return next
}

// Re-grading updates the paper in place: one exam is one record, never a second copy.
export const updateExamRecord = (record: ExamRecord): ExamRecord[] => {
  const next = readExamRecords().map(item => (item.id === record.id ? record : item))
  writeExamRecords(next)
  return next
}

export const deleteExamRecord = (id: string): ExamRecord[] => {
  const next = readExamRecords().filter(item => item.id !== id)
  writeExamRecords(next)
  return next
}

export const createExamRecordId = () =>
  'exam-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8)

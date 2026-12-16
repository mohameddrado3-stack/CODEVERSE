// Grading happens on the Worker: the paper goes up, marks and feedback come back.
// The route and the field names live here, and nowhere else in the app.

import { serviceFailure } from './service-errors'

const proxyUrl = ((import.meta as ImportMeta & { env: Record<string, string | undefined> }).env.VITE_AI_PROXY_URL ?? 'https://codeverse-ai-proxy.mohameddrado3.workers.dev').trim().replace(/\/+$/, '')

export const EXAM_GRADE_PATH = '/chat'

// A grade that never comes back is worse than a grade that failed: the paper stays
// open and can be sent again, so the wait is bounded here and nowhere else.
export const GRADE_TIMEOUT_MS = 60000

export const gradeAbortController = () => {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), GRADE_TIMEOUT_MS)
  return { controller, clear: () => window.clearTimeout(timer) }
}

export type GradeItem = {
  question: string
  maxMarks: number
  studentAnswer: string
}

export type GradedItem = {
  marks: number
  feedback: string
  why: string
}

export type GradeOutcome =
  | { status: 'graded'; total: number; maxTotal: number; results: GradedItem[] }
  | { status: 'failed'; reason: string }

const isNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value)

// Results carry no id and no index: results[n] belongs to items[n]. A length that
// does not match means the whole grade is unusable, never a partial mark.
const readGraded = (payload: Record<string, unknown>, count: number): GradeOutcome | null => {
  const total = payload.total
  const maxTotal = payload.max_total
  const results = payload.results
  if (!isNumber(total) || !isNumber(maxTotal) || maxTotal <= 0) return null
  if (!Array.isArray(results) || results.length !== count) return null
  const graded: GradedItem[] = []
  for (const raw of results) {
    if (!raw || typeof raw !== 'object') return null
    const item = raw as Record<string, unknown>
    if (!isNumber(item.marks)) return null
    if (typeof item.feedback !== 'string') return null
    graded.push({
      marks: item.marks,
      feedback: item.feedback,
      why: typeof item.why === 'string' ? item.why : '',
    })
  }
  return { status: 'graded', total, maxTotal, results: graded }
}

export const gradeExam = async (lessonTitle: string, lessonText: string, items: GradeItem[], signal?: AbortSignal): Promise<GradeOutcome> => {
  try {
    const response = await fetch(proxyUrl + EXAM_GRADE_PATH, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      cache: 'no-store',
      signal,
      body: JSON.stringify({
        mode: 'grade',
        lesson_title: lessonTitle,
        lesson_text: lessonText,
        items: items.map(item => ({ question: item.question, max_marks: item.maxMarks, student_answer: item.studentAnswer })),
        history: [],
      }),
    })
    const raw = await response.text()
    let payload: unknown = null
    try { payload = raw ? JSON.parse(raw) : null } catch { payload = null }
    if (!response.ok && (!payload || typeof payload !== 'object')) {
      return { status: 'failed', reason: serviceFailure(response.status, undefined, 'خدمة التصحيح مش بترد دلوقتي. المشكلة عندنا مش في النت عندك. جرّب تاني بعد شويّة.') }
    }
    if (payload === null) return { status: 'failed', reason: 'استجابة التصحيح غير مفهومة.' }
    if (!payload || typeof payload !== 'object') return { status: 'failed', reason: 'استجابة التصحيح غير مفهومة.' }
    const body = payload as Record<string, unknown>
    if (body.ok !== true) {
      return { status: 'failed', reason: typeof body.reason === 'string' && body.reason ? body.reason : 'تعذر التحقق من التصحيح.' }
    }
    const graded = readGraded(body, items.length)
    return graded ?? { status: 'failed', reason: 'التصحيح رجع ناقص أو مش مطابق للأسئلة.' }
  } catch {
    if (signal?.aborted) return { status: 'failed', reason: 'التصحيح خد وقت أطول من دقيقة. ورقتك زي ما هي، جرّب التسليم تاني.' }
    return { status: 'failed', reason: 'مقدرناش نوصل لخدمة التصحيح.' }
  }
}

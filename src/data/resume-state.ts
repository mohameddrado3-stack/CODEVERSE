import { appStorage } from '../lib/appStorage'
// Where the learner stopped, remembered per subject rather than per route.
//
// Opening the app on "الرئيسية" says nothing about what he was doing: a lesson
// in a track, a page of the ministry book, or question 7 of a cumulative exam.
// Each subject keeps its own entry so resuming one never overwrites another.

export type ResumeSubject = 'academy' | 'baccalaureate' | 'book' | 'challenges'

export type ResumeEntry = {
  subject: ResumeSubject
  label: string
  updatedAt: number
  trackId?: string
  lessonId?: string
  page?: number
  courseId?: string
  questionIndex?: number
}

const KEY = 'codeverse-resume-v1'
const SUBJECTS: ResumeSubject[] = ['academy', 'baccalaureate', 'book', 'challenges']

const text = (value: unknown, limit: number) => typeof value === 'string' ? value.trim().slice(0, limit) : ''

const readEntry = (subject: ResumeSubject, raw: unknown): ResumeEntry | null => {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const value = raw as Record<string, unknown>
  const label = text(value.label, 160)
  const updatedAt = typeof value.updatedAt === 'number' && Number.isFinite(value.updatedAt) ? value.updatedAt : 0
  if (!label || !updatedAt) return null
  const entry: ResumeEntry = { subject, label, updatedAt }
  const trackId = text(value.trackId, 80)
  const lessonId = text(value.lessonId, 80)
  const courseId = text(value.courseId, 80)
  if (trackId) entry.trackId = trackId
  if (lessonId) entry.lessonId = lessonId
  if (courseId) entry.courseId = courseId
  if (typeof value.page === 'number' && Number.isInteger(value.page) && value.page >= 1 && value.page <= 500) entry.page = value.page
  if (typeof value.questionIndex === 'number' && Number.isInteger(value.questionIndex) && value.questionIndex >= 0 && value.questionIndex <= 99) entry.questionIndex = value.questionIndex
  return entry
}

export function readResumeState(): Partial<Record<ResumeSubject, ResumeEntry>> {
  try {
    const value: unknown = JSON.parse(appStorage.getItem(KEY) ?? '{}')
    if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
    const state: Partial<Record<ResumeSubject, ResumeEntry>> = {}
    for (const subject of SUBJECTS) {
      const entry = readEntry(subject, (value as Record<string, unknown>)[subject])
      if (entry) state[subject] = entry
    }
    return state
  } catch {
    return {}
  }
}

export function saveResumeEntry(entry: ResumeEntry): void {
  try {
    const state = readResumeState()
    state[entry.subject] = { ...entry, updatedAt: entry.updatedAt || Date.now() }
    appStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* Resuming is a convenience; a full or blocked storage must not break the screen. */
  }
}

export function clearResumeEntry(subject: ResumeSubject): void {
  try {
    const state = readResumeState()
    if (!(subject in state)) return
    delete state[subject]
    appStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* Same as above. */
  }
}

/** The resume card's stable ordering: newest saved position first. */
export function orderResumeEntries(entries: Partial<Record<ResumeSubject, ResumeEntry>>): ResumeEntry[] {
  return (Object.keys(entries) as ResumeSubject[])
    .map(subject => entries[subject])
    .filter((entry): entry is ResumeEntry => Boolean(entry))
    .sort((left, right) => right.updatedAt - left.updatedAt)
}

export const RESUME_SUBJECT_TITLES: Record<ResumeSubject, string> = {
  academy: 'أكاديمية البرمجة',
  baccalaureate: 'منهج البكالوريا',
  book: 'كتاب الوزارة',
  challenges: 'الاختبارات',
}

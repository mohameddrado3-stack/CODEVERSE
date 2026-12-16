import { appStorage } from '../lib/appStorage'
// What he has actually worked through, not what he has scrolled past.
//
// A lesson counts when he opened it AND finished something inside it: its
// flashcards (every term marked) or its question bank (every multiple-choice
// question answered). Opening a lesson on its own never counts, and the report
// carries the rule with it so the percentage never stands alone.
//
// Everything here is local. No network, no model, and the two signals nothing
// else recorded (that a lesson was opened, and which of its questions he has
// answered) are written to localStorage so the figure survives a reload.

export type CurriculumGroup = 'baccalaureate' | 'academy'

export type LessonProgress = {
  /** Stable key across both curricula: 'bac:1-1' or 'academy:html-01'. */
  key: string
  group: CurriculumGroup
  subjectId: string
  subjectTitle: string
  lessonId: string
  title: string
  opened: boolean
  openedAt: number | null
  quizDone: boolean
  quizAnswered: number
  quizTotal: number
  flashcardsDone: boolean
  flashcardKnown: number
  flashcardReview: number
  flashcardTotal: number
  completed: boolean
  /** What it counts for, or what is still missing, in his words. */
  reason: string
}

export type SubjectProgress = {
  id: string
  group: CurriculumGroup
  subjectId: string
  title: string
  lessonCount: number
  completed: number
  percent: number
}

export type GroupProgress = {
  group: CurriculumGroup
  title: string
  lessonCount: number
  completed: number
  percent: number
}

export type CompletionReport = {
  overall: { lessonCount: number; completed: number; started: number; percent: number }
  groups: GroupProgress[]
  subjects: SubjectProgress[]
  lessons: LessonProgress[]
  /** The sentence that says what the percentage counts. */
  rule: string
}

export type CompletionSignals = {
  opened: Record<string, number>
  answers: Record<string, string[]>
  // A lesson's editor task, when it passed: same weight as its cards and its questions.
  studio: Record<string, number>
}

export const COMPLETION_RULE =
  'الدرس بيتحسب لما تفتحه وتخلّص اللي جواه: كل بطاقات مصطلحاته معلّمة، أو كل أسئلته الاختيارية متحلّة، أو مهمة المحرر بتاعته نجحت. فتح الدرس لوحده مش إنجاز.'

const SIGNALS_KEY = 'codeverse-completion-signals-v1'
const FLASHCARDS_KEY = 'codeverse-flashcards-v1'
const ACADEMY_PROGRESS_KEY = 'codeverse-learning-progress-v1'
export const COMPLETION_CHANGED_EVENT = 'codeverse:completion-changed'

const readSignals = (): CompletionSignals => {
  try {
    const value: unknown = JSON.parse(appStorage.getItem(SIGNALS_KEY) ?? '{}')
    if (!value || typeof value !== 'object' || Array.isArray(value)) return { opened: {}, answers: {}, studio: {} }
    const raw = value as Record<string, unknown>
    const opened: Record<string, number> = {}
    const answers: Record<string, string[]> = {}
    if (raw.opened && typeof raw.opened === 'object' && !Array.isArray(raw.opened)) {
      for (const [key, at] of Object.entries(raw.opened as Record<string, unknown>)) {
        if (typeof at === 'number' && Number.isFinite(at) && at > 0) opened[key] = at
      }
    }
    if (raw.answers && typeof raw.answers === 'object' && !Array.isArray(raw.answers)) {
      for (const [key, ids] of Object.entries(raw.answers as Record<string, unknown>)) {
        if (!Array.isArray(ids)) continue
        const clean = Array.from(new Set(ids.filter((id): id is string => typeof id === 'string' && id.length > 0)))
        if (clean.length) answers[key] = clean.slice(-400)
      }
    }
    const studio: Record<string, number> = {}
    if (raw.studio && typeof raw.studio === 'object' && !Array.isArray(raw.studio)) {
      for (const [key, at] of Object.entries(raw.studio as Record<string, unknown>)) {
        if (typeof at === 'number' && Number.isFinite(at) && at > 0) studio[key] = at
      }
    }
    return { opened, answers, studio }
  } catch {
    return { opened: {}, answers: {}, studio: {} }
  }
}

const writeSignals = (signals: CompletionSignals) => {
  try {
    appStorage.setItem(SIGNALS_KEY, JSON.stringify(signals))
  } catch {
    /* A full or blocked store must never break a lesson. */
  }
}

const announce = () => {
  try {
    window.dispatchEvent(new CustomEvent(COMPLETION_CHANGED_EVENT))
  } catch {
    /* Older WebViews: the screen re-reads whenever it mounts. */
  }
}

export const lessonKey = {
  baccalaureate: (lessonId: string) => 'bac:' + lessonId,
  academy: (lessonId: string) => 'academy:' + lessonId,
}

// Opening is recorded once, at the first open: the figure is about coverage,
// not about how many times he came back.
export function noteLessonOpened(key: string, at = Date.now()): void {
  const signals = readSignals()
  if (signals.opened[key]) return
  signals.opened[key] = at
  writeSignals(signals)
  announce()
}

// The lesson's editor task passed: its automatic checks all agree. Recorded once.
export function noteStudioTaskPassed(key: string, at = Date.now()): void {
  const signals = readSignals()
  if (signals.studio[key]) return
  signals.studio[key] = at
  writeSignals(signals)
  announce()
}

export function noteLessonQuestionAnswered(key: string, questionId: string): void {
  if (!questionId) return
  const signals = readSignals()
  const answered = signals.answers[key] ?? []
  if (answered.includes(questionId)) return
  signals.answers[key] = [...answered, questionId].slice(-400)
  writeSignals(signals)
  announce()
}

export const readCompletionSignals = readSignals

// The flashcard marks the flashcards screen already keeps: lesson id -> term -> mark.
export function readFlashcardMarks(): Record<string, Record<string, 'known' | 'review'>> {
  try {
    const value: unknown = JSON.parse(appStorage.getItem(FLASHCARDS_KEY) ?? '{}')
    if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
    const marks: Record<string, Record<string, 'known' | 'review'>> = {}
    for (const [lessonId, deck] of Object.entries(value as Record<string, unknown>)) {
      if (!deck || typeof deck !== 'object' || Array.isArray(deck)) continue
      const clean: Record<string, 'known' | 'review'> = {}
      for (const [term, mark] of Object.entries(deck as Record<string, unknown>)) {
        if (mark === 'known' || mark === 'review') clean[term] = mark
      }
      if (Object.keys(clean).length) marks[lessonId] = clean
    }
    return marks
  } catch {
    return {}
  }
}

// A programming-track lesson is marked complete in this list only after he
// answered its question correctly, so the list is already "opened and finished".
export function readCompletedAcademyLessons(): string[] {
  try {
    const value: unknown = JSON.parse(appStorage.getItem(ACADEMY_PROGRESS_KEY) ?? '[]')
    return Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string' && id.length > 0) : []
  } catch {
    return []
  }
}

export type CompletionBuildInput = {
  baccalaureate: Array<{
    id: string
    title: string
    chapter: number
    terms: Array<{ term: string }>
    mcq: Array<{ id: string }>
  }>
  chapters: Array<{ id: number; title: string }>
  academy: Array<{ id: string; name: string; lessons: Array<{ id: string; title: string }> }>
  signals: CompletionSignals
  flashcardMarks: Record<string, Record<string, 'known' | 'review'>>
  completedAcademyLessons: string[]
}

const percentOf = (completed: number, total: number) => (total > 0 ? Math.round((completed / total) * 100) : 0)

const baccalaureateReason = (state: {
  opened: boolean
  flashcardsDone: boolean
  quizDone: boolean
  flashcardTotal: number
  flashcardKnown: number
  flashcardReview: number
  quizTotal: number
  quizAnswered: number
}): string => {
  if (!state.opened) return 'لسه ما فتحتوش'
  if (state.flashcardsDone && state.quizDone) return 'خلصت بطاقاته وأسئلته'
  if (state.flashcardsDone) return 'خلصت كل بطاقاته'
  if (state.quizDone) return 'حلّيت كل أسئلته'
  const parts: string[] = []
  if (state.flashcardTotal > 0) parts.push((state.flashcardKnown + state.flashcardReview) + ' من ' + state.flashcardTotal + ' بطاقة')
  if (state.quizTotal > 0) parts.push(state.quizAnswered + ' من ' + state.quizTotal + ' سؤال')
  return parts.length ? 'فتحته ولسه ' + parts.join(' و') : 'فتحته، ومفيش فيه بطاقات ولا أسئلة لسه'
}

export function buildCompletionReport(input: CompletionBuildInput): CompletionReport {
  const lessons: LessonProgress[] = []

  for (const lesson of input.baccalaureate) {
    const key = lessonKey.baccalaureate(lesson.id)
    const chapter = input.chapters.find(item => item.id === lesson.chapter)
    const marks = input.flashcardMarks[lesson.id] ?? {}
    const known = lesson.terms.filter(item => marks[item.term] === 'known').length
    const review = lesson.terms.filter(item => marks[item.term] === 'review').length
    const flashcardTotal = lesson.terms.length
    const flashcardsDone = flashcardTotal > 0 && known + review >= flashcardTotal
    const answered = new Set(input.signals.answers[key] ?? [])
    const quizTotal = lesson.mcq.length
    const quizAnswered = lesson.mcq.filter(item => answered.has(item.id)).length
    const quizDone = quizTotal > 0 && quizAnswered >= quizTotal
    const opened = Boolean(input.signals.opened[key])
    lessons.push({
      key,
      group: 'baccalaureate',
      subjectId: String(lesson.chapter),
      subjectTitle: 'الفصل ' + lesson.chapter + (chapter ? ' — ' + chapter.title : ''),
      lessonId: lesson.id,
      title: lesson.title,
      opened,
      openedAt: input.signals.opened[key] ?? null,
      quizDone,
      quizAnswered,
      quizTotal,
      flashcardsDone,
      flashcardKnown: known,
      flashcardReview: review,
      flashcardTotal,
      completed: opened && (flashcardsDone || quizDone || Boolean(input.signals.studio[key])),
      reason: baccalaureateReason({ opened, flashcardsDone, quizDone, flashcardTotal, flashcardKnown: known, flashcardReview: review, quizTotal, quizAnswered }),
    })
  }

  for (const course of input.academy) {
    for (const lesson of course.lessons) {
      const key = lessonKey.academy(lesson.id)
      const finished = input.completedAcademyLessons.includes(lesson.id)
      const opened = finished || Boolean(input.signals.opened[key])
      lessons.push({
        key,
        group: 'academy',
        subjectId: course.id,
        subjectTitle: course.name,
        lessonId: lesson.id,
        title: lesson.title,
        opened,
        openedAt: input.signals.opened[key] ?? null,
        quizDone: finished,
        quizAnswered: finished ? 1 : 0,
        quizTotal: 1,
        flashcardsDone: false,
        flashcardKnown: 0,
        flashcardReview: 0,
        flashcardTotal: 0,
        completed: finished || Boolean(input.signals.studio[key]),
        reason: finished ? 'حلّيت سؤاله وسجّلته كمكتمل' : input.signals.studio[key] ? 'مهمة المحرر بتاعته نجحت' : opened ? 'فتحته ولسه ما حلّيتش سؤاله' : 'لسه ما فتحتوش',
      })
    }
  }

  const subjects: SubjectProgress[] = []
  const bySubject = new Map<string, SubjectProgress>()
  for (const lesson of lessons) {
    const id = lesson.group + ':' + lesson.subjectId
    let entry = bySubject.get(id)
    if (!entry) {
      entry = { id, group: lesson.group, subjectId: lesson.subjectId, title: lesson.subjectTitle, lessonCount: 0, completed: 0, percent: 0 }
      bySubject.set(id, entry)
      subjects.push(entry)
    }
    entry.lessonCount += 1
    if (lesson.completed) entry.completed += 1
  }
  for (const subject of subjects) subject.percent = percentOf(subject.completed, subject.lessonCount)

  const groups: GroupProgress[] = (['baccalaureate', 'academy'] as CurriculumGroup[]).map(group => {
    const subset = lessons.filter(lesson => lesson.group === group)
    const completed = subset.filter(lesson => lesson.completed).length
    return {
      group,
      title: group === 'baccalaureate' ? 'منهج البكالوريا' : 'أكاديمية البرمجة',
      lessonCount: subset.length,
      completed,
      percent: percentOf(completed, subset.length),
    }
  }).filter(group => group.lessonCount > 0)

  const completed = lessons.filter(lesson => lesson.completed).length
  return {
    overall: {
      lessonCount: lessons.length,
      completed,
      started: lessons.filter(lesson => lesson.opened).length,
      percent: percentOf(completed, lessons.length),
    },
    groups,
    subjects,
    lessons,
    rule: COMPLETION_RULE,
  }
}

// The curricula are code-split everywhere else in the app, so they are imported
// on demand here too: the home card must not pull the whole curriculum into the
// first paint.
export async function loadCompletionReport(): Promise<CompletionReport> {
  const [curriculum, extensions, languages] = await Promise.all([
    import('./baccalaureate-curriculum'),
    import('./baccalaureate-curriculum-extensions'),
    import('./language-curriculum'),
  ])
  const enriched = extensions.enrichBaccalaureateLessons(curriculum.baccalaureateLessons)
  return buildCompletionReport({
    baccalaureate: enriched.map(lesson => ({
      id: lesson.id,
      title: lesson.title,
      chapter: lesson.chapter,
      terms: lesson.terms.map(term => ({ term: term.term })),
      mcq: lesson.mcq.map(question => ({ id: question.id })),
    })),
    chapters: curriculum.schoolChapters.map(chapter => ({ id: chapter.id, title: chapter.title })),
    academy: languages.languageCourses.map(course => ({
      id: course.id,
      name: course.name,
      lessons: course.lessons.map(lesson => ({ id: lesson.id, title: lesson.title })),
    })),
    signals: readSignals(),
    flashcardMarks: readFlashcardMarks(),
    completedAcademyLessons: readCompletedAcademyLessons(),
  })
}

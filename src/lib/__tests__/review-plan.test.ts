import { describe, expect, it } from 'vitest'
import type { CompletionReport, LessonProgress } from '../../data/completion-store'
import type { MistakeEntry } from '../../data/mistakes-store'
import {
  buildReviewPlan,
  cairoToday,
  dayLabel,
  daysBetween,
  shiftDay,
  weekdayName,
} from '../review-plan'

const makeLesson = (
  id: string,
  options: Partial<LessonProgress> = {},
): LessonProgress => ({
  key: 'academy:' + id,
  group: 'academy',
  subjectId: 'javascript',
  subjectTitle: 'JavaScript',
  lessonId: id,
  title: 'درس ' + id,
  opened: false,
  openedAt: null,
  quizDone: false,
  quizAnswered: 0,
  quizTotal: 1,
  flashcardsDone: false,
  flashcardKnown: 0,
  flashcardReview: 0,
  flashcardTotal: 0,
  completed: false,
  reason: 'لسه ما فتحتوش',
  ...options,
})

const makeReport = (lessons: LessonProgress[]): CompletionReport => ({
  overall: {
    lessonCount: lessons.length,
    completed: lessons.filter(lesson => lesson.completed).length,
    started: lessons.filter(lesson => lesson.opened).length,
    percent: lessons.length ? Math.round(lessons.filter(lesson => lesson.completed).length / lessons.length * 100) : 0,
  },
  groups: [{
    group: 'academy',
    title: 'أكاديمية البرمجة',
    lessonCount: lessons.length,
    completed: lessons.filter(lesson => lesson.completed).length,
    percent: lessons.length ? Math.round(lessons.filter(lesson => lesson.completed).length / lessons.length * 100) : 0,
  }],
  subjects: [
    { id: 'academy:javascript', group: 'academy', subjectId: 'javascript', title: 'JavaScript', lessonCount: lessons.filter(lesson => lesson.subjectId === 'javascript').length, completed: lessons.filter(lesson => lesson.subjectId === 'javascript' && lesson.completed).length, percent: 0 },
    { id: 'academy:python', group: 'academy', subjectId: 'python', title: 'Python', lessonCount: lessons.filter(lesson => lesson.subjectId === 'python').length, completed: lessons.filter(lesson => lesson.subjectId === 'python' && lesson.completed).length, percent: 0 },
  ],
  lessons,
  rule: 'الدرس يتحسب بعد إكمال ما بداخله.',
})

const makeMistake = (questionId: string, courseId = 'javascript', at = 100): MistakeEntry => ({
  questionId,
  courseId,
  question: 'سؤال ' + questionId,
  options: ['أ', 'ب', 'ج', 'د'],
  chosen: 0,
  correct: 1,
  explanation: 'التفسير',
  at,
})

const input = (overrides: Partial<Parameters<typeof buildReviewPlan>[0]> = {}) => ({
  report: makeReport([]),
  mistakes: [],
  flashcardMarks: {},
  today: '2026-12-21',
  targetDate: '2026-12-27',
  dailyMinutes: 60,
  subject: 'all',
  ...overrides,
})

describe('review-plan date helpers', () => {
  it('shifts dates across month and year boundaries', () => {
    expect(shiftDay('2026-12-31', 1)).toBe('2027-01-01')
    expect(shiftDay('2027-01-01', -1)).toBe('2026-12-31')
    expect(daysBetween('2026-12-21', '2026-12-27')).toBe(6)
    expect(daysBetween('2026-12-27', '2026-12-21')).toBe(-6)
  })

  it('formats weekday and day labels without depending on the host timezone', () => {
    expect(weekdayName('2026-12-21')).toBeTruthy()
    expect(dayLabel('2026-12-21')).toContain('21')
    expect(cairoToday(new Date('2026-12-21T21:30:00.000Z'))).toBe('2026-12-21')
  })
})

describe('buildReviewPlan', () => {
  it('returns a clear empty state when there are no mistakes, cards, or unfinished lessons', () => {
    const plan = buildReviewPlan(input())
    expect(plan.empty).toBe(true)
    expect(plan.days).toEqual([])
    expect(plan.daysAvailable).toBe(6)
    expect(plan.demandMinutes).toBe(0)
    expect(plan.capacityMinutes).toBeGreaterThan(0)
    expect(plan.notes[0]).toContain('مفيش بيانات كفاية')
    expect(plan.counts).toEqual({ mistakes: 0, reviewCards: 0, unfinished: 0, unopened: 0 })
  })

  it('combines mistakes, marked cards, unfinished lessons, unopened lessons, and a final sweep', () => {
    const lessons = [
      makeLesson('js-open', { opened: true, openedAt: 10, reason: 'فتحت الدرس ولسه ناقص' }),
      makeLesson('js-done', { opened: true, completed: true, quizDone: true, reason: 'مكتمل' }),
      makeLesson('js-new'),
      makeLesson('py-new', { subjectId: 'python', subjectTitle: 'Python' }),
    ]
    const plan = buildReviewPlan(input({
      report: makeReport(lessons),
      mistakes: [makeMistake('q1'), makeMistake('q2', 'javascript', 200)],
      flashcardMarks: { 'js-open': { term1: 'review', term2: 'known', term3: 'review' } },
    }))

    expect(plan.empty).toBe(false)
    expect(plan.counts).toEqual({ mistakes: 2, reviewCards: 2, unfinished: 1, unopened: 2 })
    const tasks = plan.days.flatMap(day => day.tasks)
    expect(tasks.some(task => task.kind === 'mistakes' && task.id === 'mistakes:javascript')).toBe(true)
    expect(tasks.some(task => task.kind === 'flashcards' && task.id === 'cards:academy:js-open')).toBe(true)
    expect(tasks.some(task => task.id === 'finish:academy:js-open')).toBe(true)
    expect(tasks.some(task => task.id === 'open:academy:js-new')).toBe(true)
    expect(tasks.some(task => task.id === 'open:academy:py-new')).toBe(true)
    expect(plan.days.at(-1)?.tasks.some(task => task.kind === 'sweep')).toBe(true)
    expect(plan.days.every(day => day.minutes === day.tasks.reduce((sum, task) => sum + task.minutes, 0))).toBe(true)
  })

  it('filters every unit by the selected subject', () => {
    const report = makeReport([
      makeLesson('js-open', { opened: true }),
      makeLesson('py-open', { subjectId: 'python', subjectTitle: 'Python', opened: true }),
      makeLesson('py-new', { subjectId: 'python', subjectTitle: 'Python' }),
    ])
    const plan = buildReviewPlan(input({
      report,
      mistakes: [makeMistake('js-q')],
      flashcardMarks: { 'js-open': { term: 'review' }, 'py-open': { term: 'review' } },
      subject: 'academy:python',
    }))
    const tasks = plan.days.flatMap(day => day.tasks)
    expect(plan.counts.mistakes).toBe(0)
    expect(plan.counts.reviewCards).toBe(1)
    expect(plan.counts.unfinished).toBe(1)
    expect(tasks.every(task => task.id.includes('py-open') || task.id.includes('py-new') || task.kind === 'sweep')).toBe(true)
  })

  it('clamps daily study time and reports a one-day plan that exceeds capacity', () => {
    const plan = buildReviewPlan(input({
      report: makeReport([]),
      mistakes: Array.from({ length: 10 }, (_, index) => makeMistake('q' + index)),
      targetDate: '2026-12-22',
      dailyMinutes: 1,
    }))
    expect(plan.daysAvailable).toBe(1)
    expect(plan.capacityMinutes).toBe(15)
    expect(plan.demandMinutes).toBe(30)
    expect(plan.notes.some(note => note.includes('الوقت مش كفاية'))).toBe(true)
    expect(plan.notes.some(note => note.includes('فاضل يوم واحد'))).toBe(true)
    expect(plan.days).toHaveLength(1)
    expect(plan.days[0].level).toBe('تقيل')
  })

  it('limits first-read tasks to the available share and explains skipped lessons', () => {
    const report = makeReport(Array.from({ length: 10 }, (_, index) => makeLesson('new-' + index)))
    const plan = buildReviewPlan(input({
      report,
      mistakes: [makeMistake('one-question')],
      targetDate: '2026-12-23',
      dailyMinutes: 15,
    }))
    expect(plan.counts.unopened).toBe(10)
    expect(plan.notes.some(note => note.includes('بره الخطة'))).toBe(true)
    expect(plan.days.flatMap(day => day.tasks).filter(task => task.id.startsWith('open:')).length).toBeLessThan(10)
  })

  it('uses stable task identifiers and a fixed schedule for the same input', () => {
    const report = makeReport([makeLesson('js-open', { opened: true })])
    const value = input({ report, mistakes: [makeMistake('q1')] })
    const first = buildReviewPlan(value)
    const second = buildReviewPlan(value)
    expect(first).toEqual(second)
    expect(first.days.map(day => day.date)).toEqual(['2026-12-21', '2026-12-22', '2026-12-23', '2026-12-24', '2026-12-25', '2026-12-26'])
    expect(first.days.every(day => ['خفيف', 'متوسط', 'تقيل'].includes(day.level))).toBe(true)
  })
})

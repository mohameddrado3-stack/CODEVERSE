import { describe, expect, it } from 'vitest'
import { buildCompletionReport, COMPLETION_RULE } from '../../data/completion-store'
import type { CompletionBuildInput } from '../../data/completion-store'

const input: CompletionBuildInput = {
  baccalaureate: [
    { id: 'cards-done', title: 'بطاقات مكتملة', chapter: 1, terms: [{ term: 'أ' }, { term: 'ب' }], mcq: [{ id: 'q1' }, { id: 'q2' }] },
    { id: 'opened-only', title: 'مجرد فتح', chapter: 1, terms: [{ term: 'ج' }], mcq: [{ id: 'q3' }] },
    { id: 'studio-done', title: 'مهمة المحرر', chapter: 1, terms: [], mcq: [] },
  ],
  chapters: [{ id: 1, title: 'الفصل الأول' }],
  academy: [{ id: 'html', name: 'HTML', lessons: [{ id: 'html-01', title: 'الدرس الأول' }, { id: 'html-02', title: 'الدرس الثاني' }] }],
  signals: {
    opened: { 'bac:cards-done': 10, 'bac:opened-only': 20, 'bac:studio-done': 30, 'academy:html-02': 40 },
    answers: { 'bac:cards-done': ['q1'] },
    studio: { 'bac:studio-done': 50, 'academy:html-02': 60 },
  },
  flashcardMarks: { 'cards-done': { 'أ': 'known', 'ب': 'review' } },
  completedAcademyLessons: ['html-01'],
}

describe('lesson completion characterization', () => {
  it('counts completed cards, passed editor tasks and completed academy lessons, but not opening alone', () => {
    const report = buildCompletionReport(input)
    const byId = Object.fromEntries(report.lessons.map(lesson => [lesson.lessonId, lesson]))

    expect(byId['cards-done'].completed).toBe(true)
    expect(byId['cards-done'].flashcardsDone).toBe(true)
    expect(byId['cards-done'].quizDone).toBe(false)
    expect(byId['opened-only'].opened).toBe(true)
    expect(byId['opened-only'].completed).toBe(false)
    expect(byId['studio-done'].completed).toBe(true)
    expect(byId['html-01'].completed).toBe(true)
    expect(byId['html-02'].completed).toBe(true)
  })

  it('keeps the aggregate counts and the stated completion rule stable', () => {
    const report = buildCompletionReport(input)
    expect(report.overall).toEqual({ lessonCount: 5, completed: 4, started: 5, percent: 80 })
    expect(report.rule).toBe(COMPLETION_RULE)
    expect(report.groups).toMatchObject([
      { group: 'baccalaureate', lessonCount: 3, completed: 2, percent: 67 },
      { group: 'academy', lessonCount: 2, completed: 2, percent: 100 },
    ])
  })

  it('counts a lesson as complete when all its questions have been answered', () => {
    const report = buildCompletionReport({
      ...input,
      signals: { ...input.signals, answers: { ...input.signals.answers, 'bac:opened-only': ['q3'] } },
    })
    expect(report.lessons.find(lesson => lesson.lessonId === 'opened-only')?.completed).toBe(true)
  })
})

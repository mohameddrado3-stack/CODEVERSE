import { describe, expect, it } from 'vitest'
import { examProgress, isRecordFinished, recordPoints, SELF_MARK_WEIGHT } from '../exam-progress'
import type { ExamRecord } from '../examRecords'
import type { ExamAttempt } from '../../components/ProgressCenter'

const paper = (overrides: Partial<ExamRecord> = {}): ExamRecord => ({
  id: 'r1', title: 'امتحان', completedAt: 1, score: 3, total: 5, incomplete: false, ungraded: true, lessonText: '',
  questions: [
    { id: 'q1', type: 'mcq', prompt: 'p', answer: 'a', marks: 1, maxMarks: 1, feedback: '', why: '', graded: true },
    { id: 'q2', type: 'essay', prompt: 'e', answer: 'a', marks: 0, maxMarks: 6, feedback: '', why: '', graded: false },
  ],
  ...overrides,
})

describe('recordPoints', () => {
  it('counts only the marked half of a half-marked paper', () => {
    expect(recordPoints(paper())).toBe(1)
  })

  it('counts a self-mark at half weight', () => {
    const selfMarked = paper({ questions: [paper().questions[0], { ...paper().questions[1], selfMarked: true, selfMarks: 4 }] })
    expect(recordPoints(selfMarked)).toBe(1 + 4 * SELF_MARK_WEIGHT)
  })

  it('counts a graded essay in full', () => {
    const graded = paper({ questions: [paper().questions[0], { ...paper().questions[1], graded: true, marks: 5 }] })
    expect(recordPoints(graded)).toBe(1 + 5)
  })
})

describe('isRecordFinished', () => {
  it('is false while a question is unmarked', () => {
    expect(isRecordFinished(paper())).toBe(false)
  })

  it('is true once every question is graded or self-marked', () => {
    const done = paper({ questions: [paper().questions[0], { ...paper().questions[1], selfMarked: true, selfMarks: 3 }] })
    expect(isRecordFinished(done)).toBe(true)
  })
})

describe('examProgress', () => {
  const attempt = (courseId: string, score: number): ExamAttempt => ({ id: courseId + score, courseId, score, total: 10, completedAt: 1 })

  it('does not count a half-marked paper as finished', () => {
    const result = examProgress([paper()], [])
    expect(result.finishedPapers).toBe(0)
    expect(result.submittedPapers).toBe(1)
  })

  it('counts a finished paper and keeps a challenge attempt', () => {
    const done = paper({ questions: [paper().questions[0], { ...paper().questions[1], selfMarked: true, selfMarks: 6 }] })
    const result = examProgress([done], [attempt('html', 7)])
    expect(result.finishedPapers).toBe(2)
    expect(result.submittedPapers).toBe(0)
    expect(result.examPoints).toBe(7 + 1 + 6 * SELF_MARK_WEIGHT)
  })

  it('does not let a re-take of the same paper farm XP', () => {
    const once = examProgress([paper({ id: 'a' })], [])
    const twice = examProgress([paper({ id: 'a' }), paper({ id: 'b' })], [])
    expect(twice.examPoints).toBe(once.examPoints)
  })
})

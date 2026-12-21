import { describe, expect, it } from 'vitest'
import assessmentBankJson from '../../../content/questions/bank.json'
import type { AssessmentQuestion } from '../../data/assessment-bank'
import { selectExamQuestions } from '../exam-selection'

// Unit tests can inspect the authored source directly; production loads its compressed local asset.
const assessmentQuestions = assessmentBankJson as unknown as AssessmentQuestion[]

// The complaint: the same questions came back in cumulative exams. Draw consecutive papers from the real
// bank the way the app now does (window of the last three papers, recorded when a paper is answered).
describe('cumulative exams on the real bank', () => {
  it('no question repeats within the last three papers, for every course and for all courses', () => {
    const courses = ['all', ...new Set(assessmentQuestions.map(q => q.courseId))]
    for (const courseId of courses) {
      let window: string[][] = []
      const eligible = courseId === 'all' ? assessmentQuestions.length : assessmentQuestions.filter(q => q.courseId === courseId).length
      for (let paper = 0; paper < 12; paper += 1) {
        const draw = selectExamQuestions({ bank: assessmentQuestions, courseId, window })
        const earlier = new Set(window.flat())
        const repeats = draw.questions.filter(q => earlier.has(q.id))
        // A repeat is only allowed when the bank cannot fill a paper without one: the pool minus the window is smaller than a paper.
        if (eligible - earlier.size >= draw.questions.length) expect(repeats.map(q => q.id), courseId + ' paper ' + paper).toEqual([])
        expect(new Set(draw.questions.map(q => q.id)).size).toBe(draw.questions.length)
        window = [draw.questions.map(q => q.id), ...window].slice(0, 3)
      }
    }
  })
})

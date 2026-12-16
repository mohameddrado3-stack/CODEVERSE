import { describe, expect, it } from 'vitest'
import type { AssessmentQuestion } from '../../data/assessment-bank'
import {
  EXAM_SIZE,
  EXAM_WINDOW_SIZE,
  pushExamToWindow,
  selectExamQuestions,
  type ExamWindow,
} from '../exam-selection'

const makeQuestion = (id: string, skill: string, difficulty: AssessmentQuestion['difficulty'], courseId = skill): AssessmentQuestion => ({
  id,
  courseId,
  difficulty,
  topic: skill + '-topic',
  skill,
  lessonIds: [],
  origin: 'base',
  question: 'سؤال ' + id,
  options: ['أ', 'ب', 'ج', 'د'],
  answer: 1,
  explanation: 'شرح ' + id,
})

const bankOf = (skills: string[], perSkill: number): AssessmentQuestion[] => {
  const bank: AssessmentQuestion[] = []
  const difficulties: Array<AssessmentQuestion['difficulty']> = ['easy', 'medium', 'hard']
  for (const skill of skills) {
    for (let index = 0; index < perSkill; index += 1) {
      bank.push(makeQuestion(skill + '-' + index, skill, difficulties[index % 3]))
    }
  }
  return bank
}

// A fixed generator keeps the draw reproducible; the point of these tests is the
// rule, not the shuffle.
const seeded = (seed = 1) => () => {
  seed = (seed * 1103515245 + 12345) % 2147483648
  return seed / 2147483648
}

describe('selectExamQuestions', () => {
  it('draws a full paper of distinct questions', () => {
    const bank = bankOf(['html', 'css', 'js', 'python'], 12)
    const draw = selectExamQuestions({ bank, random: seeded(7) })
    expect(draw.questions).toHaveLength(EXAM_SIZE)
    expect(new Set(draw.questions.map(question => question.id)).size).toBe(EXAM_SIZE)
    expect(draw.repeated).toEqual([])
    expect(draw.short).toBe(false)
  })

  it('never repeats a question asked in the last three exams while the pool allows it', () => {
    const bank = bankOf(['html', 'css', 'js', 'python'], 20)
    const random = seeded(3)
    let window: ExamWindow = []
    const seen: string[][] = []
    for (let exam = 0; exam < 4; exam += 1) {
      const draw = selectExamQuestions({ bank, window, random })
      expect(draw.repeated).toEqual([])
      for (const previous of seen.slice(-EXAM_WINDOW_SIZE)) {
        for (const question of draw.questions) expect(previous).not.toContain(question.id)
      }
      seen.push(draw.questions.map(question => question.id))
      window = pushExamToWindow(window, draw.questions.map(question => question.id))
    }
  })

  it('repeats only when the pool cannot fill the paper, and takes the oldest exam first', () => {
    const bank = bankOf(['html'], 12)
    const ids = bank.map(question => question.id)
    const newest = ids.slice(0, 4)
    const oldest = ids.slice(4, 8)
    const free = ids.slice(8)
    // Eight of the twelve are inside the window and four are outside it, so a
    // paper of ten takes the four outside first and then repeats six: every one of
    // the oldest exam's questions, and only then two of the newest exam's.
    const draw = selectExamQuestions({
      bank,
      size: 10,
      window: [newest, oldest],
      random: seeded(11),
    })
    expect(draw.questions).toHaveLength(10)
    const chosen = draw.questions.map(question => question.id)
    expect(free.every(id => chosen.includes(id))).toBe(true)
    expect(draw.repeated).toHaveLength(6)
    expect(oldest.every(id => draw.repeated.includes(id))).toBe(true)
    expect(draw.repeated.filter(id => newest.includes(id))).toHaveLength(2)
  })

  it('fills what it can from outside the window and the rest from the oldest exam', () => {
    const bank = bankOf(['html'], 10)
    const window: ExamWindow = [bank.slice(0, 4).map(question => question.id)]
    const draw = selectExamQuestions({ bank, size: 10, window, random: seeded(5) })
    expect(draw.questions).toHaveLength(10)
    expect([...new Set(draw.repeated)].sort()).toEqual(bank.slice(0, 4).map(question => question.id).sort())
    // The four repeats are the oldest (and only) exam, which is the whole window.
    expect(draw.short).toBe(false)
  })

  it('keeps the 30/40/30 difficulty mix when the pool allows it', () => {
    const bank = bankOf(['html', 'css', 'js', 'python'], 20)
    const draw = selectExamQuestions({ bank, random: seeded(9) })
    const counts = { easy: 0, medium: 0, hard: 0 }
    for (const question of draw.questions) counts[question.difficulty] += 1
    expect(counts).toEqual({ easy: 3, medium: 4, hard: 3 })
  })

  it('spreads a paper across skills instead of stacking the biggest one', () => {
    const bank = [
      ...bankOf(['html'], 30),
      makeQuestion('css-only', 'css', 'medium'),
      makeQuestion('python-only', 'python', 'medium'),
    ]
    const draw = selectExamQuestions({ bank, random: seeded(13) })
    const skills = new Set(draw.questions.map(question => question.skill))
    expect(skills.has('css')).toBe(true)
    expect(skills.has('python')).toBe(true)
  })

  it('gives the questions from «أخطائي» a share of the paper', () => {
    const bank = bankOf(['html', 'css', 'js', 'python'], 20)
    const weak = ['html-1', 'css-1', 'js-1']
    const draw = selectExamQuestions({ bank, weakQuestionIds: weak, random: seeded(17) })
    const chosenWeak = draw.questions.filter(question => weak.includes(question.id))
    expect(chosenWeak.length).toBe(3)
  })

  it('only draws questions of the course asked for', () => {
    const bank = [...bankOf(['html'], 12), ...bankOf(['python'], 12).map(question => ({ ...question, courseId: 'python' }))]
    const draw = selectExamQuestions({ bank, courseId: 'html', random: seeded(19) })
    expect(draw.questions).toHaveLength(EXAM_SIZE)
    expect(draw.questions.every(question => question.courseId === 'html')).toBe(true)
  })

  it('drops a question whose answer points past its options', () => {
    const bank = [
      ...bankOf(['html'], 12),
      { ...makeQuestion('broken', 'html', 'easy'), answer: 9 },
      { ...makeQuestion('single-option', 'html', 'easy'), options: ['أ'] },
    ]
    const draw = selectExamQuestions({ bank, random: seeded(23) })
    const ids = draw.questions.map(question => question.id)
    expect(ids).not.toContain('broken')
    expect(ids).not.toContain('single-option')
  })

  it('reports a short paper when the pool is smaller than the exam', () => {
    const bank = bankOf(['html'], 3)
    const draw = selectExamQuestions({ bank, random: seeded(29) })
    expect(draw.questions).toHaveLength(3)
    expect(draw.short).toBe(true)
  })

  it('returns an empty draw for a course with no questions', () => {
    const draw = selectExamQuestions({ bank: bankOf(['html'], 5), courseId: 'cobol' })
    expect(draw).toEqual({ questions: [], repeated: [], short: true })
  })
})

describe('pushExamToWindow', () => {
  it('puts the newest exam first and keeps only the window size', () => {
    let window: ExamWindow = []
    for (let index = 0; index < 5; index += 1) window = pushExamToWindow(window, ['q' + index])
    expect(window).toEqual([['q4'], ['q3'], ['q2']])
    expect(window).toHaveLength(EXAM_WINDOW_SIZE)
  })

  it('ignores an exam with no questions', () => {
    const window: ExamWindow = [['q1']]
    expect(pushExamToWindow(window, [])).toBe(window)
  })
})

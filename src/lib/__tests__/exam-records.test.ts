import { beforeEach, describe, expect, it } from 'vitest'
import { addExamRecord, deleteExamRecord, readExamRecords, updateExamRecord, type ExamRecord } from '../examRecords'
import { describeRecordScore, recordHasSelfMark } from '../exam-score'

class MemoryStorage {
  private data = new Map<string, string>()
  getItem(key: string) { return this.data.has(key) ? this.data.get(key)! : null }
  setItem(key: string, value: string) { this.data.set(key, value) }
  removeItem(key: string) { this.data.delete(key) }
  clear() { this.data.clear() }
}

const record = (overrides: Partial<ExamRecord> = {}): ExamRecord => ({
  id: 'exam-1',
  title: 'امتحان',
  completedAt: 1000,
  score: 3,
  total: 5,
  incomplete: false,
  ungraded: true,
  lessonText: 'نص الدرس',
  questions: [
    { id: 'q1', type: 'mcq', prompt: 'سؤال', answer: 'أ', marks: 1, maxMarks: 1, feedback: 'صح', why: '', graded: true },
    { id: 'q2', type: 'essay', prompt: 'مقالي', answer: 'إجابة', marks: 0, maxMarks: 4, feedback: '', why: '', graded: false },
  ],
  ...overrides,
})

describe('exam records', () => {
  beforeEach(() => { globalThis.localStorage = new MemoryStorage() as unknown as Storage })

  it('keeps a paper whose essays were never marked, so grading can fail without losing it', () => {
    addExamRecord(record())
    const stored = readExamRecords()
    expect(stored).toHaveLength(1)
    expect(stored[0].ungraded).toBe(true)
    expect(stored[0].questions[1].graded).toBe(false)
    expect(stored[0].lessonText).toBe('نص الدرس')
  })

  it('re-grading updates the paper in place instead of making a second one', () => {
    addExamRecord(record())
    updateExamRecord(record({ ungraded: false, score: 6, total: 9 }))
    const stored = readExamRecords()
    expect(stored).toHaveLength(1)
    expect(stored[0].ungraded).toBe(false)
    expect(stored[0].score).toBe(6)
  })

  it('returns no records rather than throwing when the store is corrupt', () => {
    localStorage.setItem('codeverse-exam-records-v1', '{not json')
    expect(readExamRecords()).toEqual([])
  })

  it('drops a record that does not match the shape instead of rendering it', () => {
    localStorage.setItem('codeverse-exam-records-v1', JSON.stringify([{ id: 'x' }, record()]))
    expect(readExamRecords()).toHaveLength(1)
  })

  it('deletes one paper and keeps the rest', () => {
    addExamRecord(record())
    addExamRecord(record({ id: 'exam-2', completedAt: 2000 }))
    expect(deleteExamRecord('exam-1')).toHaveLength(1)
    expect(readExamRecords()[0].id).toBe('exam-2')
  })
})

describe('self-marked papers', () => {
  beforeEach(() => { globalThis.localStorage = new MemoryStorage() as unknown as Storage })

  it('keeps a self-mark beside the AI mark instead of replacing it', () => {
    addExamRecord(record({
      questions: [
        { id: 'q1', type: 'mcq', prompt: 'سؤال', answer: 'أ', marks: 1, maxMarks: 1, feedback: 'صح', why: '', graded: true },
        {
          id: 'q2', type: 'essay', prompt: 'مقالي', answer: 'إجابة', marks: 0, maxMarks: 4, feedback: '', why: '', graded: false,
          selfMarked: true, selfMarks: 3, rubric: [{ criterion: 'فكرة', marks: 2 }, { criterion: 'أسلوب', marks: 2 }],
        },
      ],
    }))
    const stored = readExamRecords()[0]
    const essay = stored.questions[1]
    expect(essay.graded).toBe(false)
    expect(essay.selfMarked).toBe(true)
    expect(essay.selfMarks).toBe(3)
    expect(essay.rubric).toHaveLength(2)
  })

  it('reads a record written before self-marking existed without inventing a self mark', () => {
    addExamRecord(record())
    const essay = readExamRecords()[0].questions[1]
    expect(essay.selfMarked).toBeUndefined()
    expect(essay.selfMarks).toBeUndefined()
    expect(essay.graded).toBe(false)
  })

  it('refuses a self mark above the question maximum rather than storing a lie', () => {
    addExamRecord(record({
      questions: [
        { id: 'q1', type: 'mcq', prompt: 'سؤال', answer: 'أ', marks: 1, maxMarks: 1, feedback: '', why: '', graded: true },
        { id: 'q2', type: 'essay', prompt: 'مقالي', answer: '', marks: 0, maxMarks: 4, feedback: '', why: '', graded: false, selfMarked: true, selfMarks: 9 },
      ],
    }))
    expect(readExamRecords()[0].questions[1].selfMarks).toBeUndefined()
  })
})

describe('describeRecordScore', () => {
  it('writes one figure for a paper with no essay section', () => {
    expect(describeRecordScore(record({ questions: record().questions.slice(0, 1), total: 1 }))).toBe('3 من 1')
  })

  it('never writes one figure when the paper has essays', () => {
    expect(describeRecordScore(record())).toBe('3 من 5 اختيار')
  })

  it('writes one figure once the essays carry real marks, because the score includes them', () => {
    const graded = record({
      score: 7, total: 10,
      questions: [
        record().questions[0],
        { ...record().questions[1], graded: true, marks: 6, feedback: 'تصحيح', maxMarks: 6 },
      ],
    })
    expect(describeRecordScore(graded)).toBe('7 من 10')
  })

  it('adds the self-marked half once he has marked it himself', () => {
    const selfMarked = record({
      questions: [
        record().questions[0],
        { ...record().questions[1], selfMarked: true, selfMarks: 4 },
      ],
    })
    expect(describeRecordScore(selfMarked)).toBe('3 من 5 اختيار + 4 من 4 مقالي')
    expect(recordHasSelfMark(selfMarked)).toBe(true)
  })
})

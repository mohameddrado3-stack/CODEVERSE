// One rule for how a paper's score is written, in one place, so the record list,
// the record header and anything that renders a score later (the share card) cannot
// disagree about it. A baccalaureate paper is marked in two halves - multiple choice
// by the app, essays by the Worker or by the learner himself - and a single figure
// would claim a mark the paper does not have.
import type { ExamRecord } from './examRecords'

export const essayMaximum = (record: ExamRecord): number =>
  record.questions.filter(question => question.type === 'essay').reduce((sum, question) => sum + question.maxMarks, 0)

export const selfMarkedTotal = (record: ExamRecord): number =>
  record.questions.reduce((sum, question) => sum + (question.selfMarks ?? 0), 0)

export const recordHasSelfMark = (record: ExamRecord): boolean =>
  record.questions.some(question => question.selfMarked === true)

export function describeRecordScore(record: ExamRecord): string {
  const essayMax = essayMaximum(record)
  const selfTotal = selfMarkedTotal(record)
  if (!essayMax) return record.score + ' من ' + record.total
  const base = record.score + ' من ' + record.total + ' اختيار'
  return selfTotal > 0 ? base + ' + ' + selfTotal + ' من ' + essayMax + ' مقالي' : base
}

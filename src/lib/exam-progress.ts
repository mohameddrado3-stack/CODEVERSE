// XP and the finished-paper count, computed from what is actually marked.
//
// A baccalaureate paper used to award XP from its multiple-choice score alone, as if
// the paper were finished, so a mostly unmarked paper fed his level and his exam
// count. Nothing about the stored record changes here: this only decides what the
// app computes from records that already exist.
//
// Policy, set by the owner for tonight: a self-mark earns XP at half weight, because
// he did the work and marked it against the real rubric, but it is not an independent
// check.
import { readExamRecords, type ExamRecord } from './examRecords'
import type { ExamAttempt } from '../components/ProgressCenter'

export const SELF_MARK_WEIGHT = 0.5

const questionPoints = (question: ExamRecord['questions'][number]): number => {
  if (question.graded) return question.marks
  if (question.selfMarked) return (question.selfMarks ?? 0) * SELF_MARK_WEIGHT
  return 0
}

export const recordPoints = (record: ExamRecord): number =>
  record.questions.reduce((total, question) => total + questionPoints(question), 0)

export const isRecordFinished = (record: ExamRecord): boolean =>
  record.questions.length > 0 && record.questions.every(question => question.graded || question.selfMarked)

// Re-taking the same paper does not farm XP: the best attempt at each paper counts.
const bestPerTitle = (records: ExamRecord[]): number => {
  const best = new Map<string, number>()
  for (const record of records) best.set(record.title, Math.max(best.get(record.title) ?? 0, recordPoints(record)))
  return Array.from(best.values()).reduce((sum, points) => sum + points, 0)
}

export type ExamProgress = { examPoints: number; finishedPapers: number; submittedPapers: number }

export function examProgress(records: ExamRecord[], history: ExamAttempt[]): ExamProgress {
  const challenges = history.filter(attempt => attempt.courseId !== 'baccalaureate')
  const challengeBest = new Map<string, number>()
  for (const attempt of challenges) challengeBest.set(attempt.courseId, Math.max(challengeBest.get(attempt.courseId) ?? 0, attempt.score))
  const challengePoints = Array.from(challengeBest.values()).reduce((sum, score) => sum + score, 0)
  const finishedPapers = challenges.length + records.filter(isRecordFinished).length
  return {
    examPoints: challengePoints + bestPerTitle(records),
    finishedPapers,
    submittedPapers: records.filter(record => !isRecordFinished(record)).length,
  }
}

export const readExamProgress = (history: ExamAttempt[]): ExamProgress => examProgress(readExamRecords(), history)

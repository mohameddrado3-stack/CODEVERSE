// A baccalaureate paper is marked here on its multiple-choice half only; the essays
// come back from the Worker as a separate score. A partial paper cannot earn an
// accuracy badge, so it is left out of this number.
import type { ExamAttempt } from '../components/ProgressCenter'

export const bestAccuracyPercentage = (history: ExamAttempt[]): number =>
  history
    .filter(attempt => attempt.courseId !== 'baccalaureate')
    .reduce((best, attempt) => Math.max(best, attempt.total ? Math.round((attempt.score / attempt.total) * 100) : 0), 0)

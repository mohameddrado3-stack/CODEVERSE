export type LearningLevel = { xp: number; level: number; levelXp: number }

/** The existing progress-panel formula, kept pure so its boundaries can be tested. */
export function calculateLearningLevel(completedLessons: number, examPoints: number): LearningLevel {
  const xp = completedLessons * 40 + Math.round(examPoints * 5)
  return { xp, level: Math.floor(xp / 300) + 1, levelXp: xp % 300 }
}

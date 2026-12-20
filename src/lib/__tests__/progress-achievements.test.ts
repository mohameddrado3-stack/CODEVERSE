import { describe, expect, it } from 'vitest'
import { DEFAULT_WEEKLY_GOAL, getProgressAchievements, normaliseWeeklyGoal } from '../progress-achievements'

describe('progress goals and achievement rules', () => {
  it('accepts only weekly goals from three through seven days', () => {
    expect(normaliseWeeklyGoal(3)).toBe(3)
    expect(normaliseWeeklyGoal(7)).toBe(7)
    expect(normaliseWeeklyGoal(2)).toBe(DEFAULT_WEEKLY_GOAL)
    expect(normaliseWeeklyGoal(8)).toBe(DEFAULT_WEEKLY_GOAL)
    expect(normaliseWeeklyGoal(4.5)).toBe(DEFAULT_WEEKLY_GOAL)
    expect(normaliseWeeklyGoal('5')).toBe(DEFAULT_WEEKLY_GOAL)
  })

  it('exposes twenty stable achievement ids', () => {
    const badges = getProgressAchievements({
      completedLessons: 0, streak: 0, longestStreak: 0, finishedPapers: 0,
      totalActiveDays: 0, bestAccuracy: 0, perfectAccuracy: false, stableCards: 0, clearedMistakesAfterHavingSome: false,
      weeklyDays: 0, weeklyGoal: DEFAULT_WEEKLY_GOAL,
    })
    expect(badges).toHaveLength(20)
    expect(new Set(badges.map(badge => badge.id)).size).toBe(20)
    expect(badges.every(badge => badge.earned === false)).toBe(true)
  })

  it('requires a truly perfect result for the perfect-score badge', () => {
    const badges = getProgressAchievements({
      completedLessons: 0, streak: 0, longestStreak: 0, finishedPapers: 1,
      totalActiveDays: 1, bestAccuracy: 100, perfectAccuracy: false, stableCards: 0,
      clearedMistakesAfterHavingSome: false, weeklyDays: 0, weeklyGoal: DEFAULT_WEEKLY_GOAL,
    })
    expect(badges.find(badge => badge.id === 'accuracy-100')?.earned).toBe(false)
  })

  it('unlocks milestones only when the supplied evidence reaches each threshold', () => {
    const badges = getProgressAchievements({
      completedLessons: 25, streak: 4, longestStreak: 7, finishedPapers: 5,
      totalActiveDays: 12, bestAccuracy: 90, perfectAccuracy: false, stableCards: 5, clearedMistakesAfterHavingSome: true,
      weeklyDays: 5, weeklyGoal: 5,
    })
    const earned = new Set(badges.filter(badge => badge.earned).map(badge => badge.id))
    expect(earned).toEqual(new Set([
      'lesson-1', 'lesson-10', 'lesson-25', 'exam-1', 'exam-5',
      'accuracy-90', 'streak-3', 'streak-7', 'active-7', 'cards-5',
      'mistakes-cleared', 'weekly-goal',
    ]))
  })
})

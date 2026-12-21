import { describe, expect, it } from 'vitest'
import { calculateLearningLevel } from '../learning-level'

describe('calculateLearningLevel', () => {
  it('starts at level one and adds forty XP per completed lesson', () => {
    expect(calculateLearningLevel(0, 0)).toEqual({ xp: 0, level: 1, levelXp: 0 })
    expect(calculateLearningLevel(1, 0)).toEqual({ xp: 40, level: 1, levelXp: 40 })
  })

  it('rounds exam-derived XP before calculating the level', () => {
    expect(calculateLearningLevel(0, 1.1)).toEqual({ xp: 6, level: 1, levelXp: 6 })
    expect(calculateLearningLevel(0, 1.9)).toEqual({ xp: 10, level: 1, levelXp: 10 })
  })

  it('advances exactly at each 300 XP boundary and resets the level remainder', () => {
    expect(calculateLearningLevel(7, 4)).toEqual({ xp: 300, level: 2, levelXp: 0 })
    expect(calculateLearningLevel(15, 0)).toEqual({ xp: 600, level: 3, levelXp: 0 })
  })
})

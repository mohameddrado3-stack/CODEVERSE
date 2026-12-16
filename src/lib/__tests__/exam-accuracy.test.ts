import { describe, expect, it } from 'vitest'
import { bestAccuracyPercentage } from '../exam-accuracy'
import type { ExamAttempt } from '../../components/ProgressCenter'

const attempt = (courseId: string, score: number, total: number): ExamAttempt => ({
  id: courseId + score, courseId, score, total, completedAt: 1,
})

describe('bestAccuracyPercentage', () => {
  it('counts a full paper', () => {
    expect(bestAccuracyPercentage([attempt('html', 9, 10)])).toBe(90)
  })

  it('never counts a baccalaureate paper, which is marked on its MCQ half only', () => {
    expect(bestAccuracyPercentage([attempt('baccalaureate', 5, 5)])).toBe(0)
  })

  it('keeps the best of several full papers', () => {
    expect(bestAccuracyPercentage([attempt('html', 4, 10), attempt('css', 8, 10)])).toBe(80)
  })

  it('ignores an attempt with no questions instead of dividing by zero', () => {
    expect(bestAccuracyPercentage([attempt('html', 0, 0)])).toBe(0)
  })

  it('does not let a partial paper raise the badge over a real one', () => {
    expect(bestAccuracyPercentage([attempt('baccalaureate', 10, 10), attempt('html', 6, 10)])).toBe(60)
  })
})

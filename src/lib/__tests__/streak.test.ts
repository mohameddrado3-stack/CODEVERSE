import { describe, expect, it } from 'vitest'
import { computeStreak, weeklySummary } from '../streak'

const run = (start: string, n: number) => Array.from({ length: n }, (_, i) => { const d = new Date(start + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + i); return d.toISOString().slice(0, 10) })

describe('streak', () => {
  it('counts consecutive days, and yesterday still counts while today is not over', () => {
    expect(computeStreak(run('2026-12-10', 3), '2026-12-12').current).toBe(3)
    expect(computeStreak(run('2026-12-10', 3), '2026-12-13').current).toBe(3)   // last active yesterday
    expect(computeStreak(run('2026-12-10', 3), '2026-12-15').current).toBe(0)   // gone for two days
  })
  it('one missing day is covered by the freeze and the streak carries on', () => {
    const days = [...run('2026-12-01', 3), ...run('2026-12-05', 3)]             // 4th missing
    const s = computeStreak(days, '2026-12-07')
    expect(s.current).toBe(6); expect(s.coveredDays).toEqual(['2026-12-04']); expect(s.freezeAvailable).toBe(false)
  })
  it('a second gap with no freeze left breaks it, and two missing days in a row always break it', () => {
    const second = [...run('2026-12-01', 2), ...run('2026-12-04', 2), ...run('2026-12-07', 2)]
    expect(computeStreak(second, '2026-12-08').current).toBe(2)
    const twoDays = [...run('2026-12-01', 3), ...run('2026-12-06', 2)]
    expect(computeStreak(twoDays, '2026-12-07').current).toBe(2)
  })
  it('a freeze is earned back after seven real days; the covered day itself is not counted as activity', () => {
    const days = [...run('2026-12-01', 2), ...run('2026-12-04', 9)]              // the 3rd is covered, then 9 real days
    const s = computeStreak(days, '2026-12-12')
    expect(s.freezeAvailable).toBe(true); expect(s.current).toBe(11); expect(s.coveredDays).toEqual(['2026-12-03'])
  })
  it('empty and malformed input are safe; today alone is a streak of one', () => {
    expect(computeStreak([], '2026-12-12')).toMatchObject({ current: 0, longest: 0 })
    expect(computeStreak(['bad', '2026-12-12'], '2026-12-12').current).toBe(1)
  })
})

describe('weekly summary', () => {
  it('counts the last seven days only', () => {
    const dayOf = (at: number) => new Date(at).toISOString().slice(0, 10)
    const s = weeklySummary({
      today: '2026-12-12', activityDays: ['2026-12-05', '2026-12-06', '2026-12-12'], dayOf,
      exams: [{ completedAt: Date.parse('2026-12-10T10:00:00Z'), score: 8, total: 10 }, { completedAt: Date.parse('2026-12-11T10:00:00Z'), score: 6, total: 10 }, { completedAt: Date.parse('2026-11-01T10:00:00Z'), score: 1, total: 10 }],
      lessonsCompletedThisWeek: 3, dueReviews: 2, mistakesFixed: 4,
    })
    expect(s).toEqual({ days: 2, lessons: 3, examsTaken: 2, averagePercent: 70, dueReviews: 2, mistakesFixed: 4 })
  })
})

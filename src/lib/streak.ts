// The streak: consecutive days with activity, with one forgiveness day, and the weekly summary.
//
// A day counts when it is in the activity list. A single missing day does not break the streak if
// the learner has an unused freeze: the freeze is spent, the streak carries on, and the missing day
// is shown as covered. Two missing days in a row, or a second gap with no freeze left, break it.
// One freeze is earned back after 7 consecutive real days, and at most one is held.
// Days are calendar days (see spaced-repetition.ts): no clock arithmetic, so no daylight-saving drift.
import { addDays } from './spaced-repetition'

export type StreakResult = { current: number; longest: number; freezeAvailable: boolean; coveredDays: string[]; activeToday: boolean }

export function computeStreak(activityDays: string[], today: string): StreakResult {
  const days = [...new Set(activityDays.filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d)))].sort()
  const set = new Set(days)
  if (!days.length) return { current: 0, longest: 0, freezeAvailable: true, coveredDays: [], activeToday: false }
  // Walk forward from the first day, spending and earning the freeze exactly as it happened.
  let freeze = true, run = 0, longest = 0, real = 0
  const covered: string[] = []
  let cursor = days[0]
  while (cursor <= today) {
    if (set.has(cursor)) { run += 1; real += 1; if (real >= 7 && !freeze) { freeze = true; real = 0 } }
    else if (cursor === today) { /* today is not over: it neither extends nor breaks the streak yet */ }
    else if (freeze && run > 0 && set.has(addDays(cursor, 1))) { freeze = false; real = 0; covered.push(cursor) }
    else { run = 0; real = 0 }
    longest = Math.max(longest, run)
    cursor = addDays(cursor, 1)
  }
  // A streak that ends yesterday is still alive today; one that ended before that is over.
  const yesterday = addDays(today, -1)
  const alive = set.has(today) || set.has(yesterday) || covered.includes(yesterday)
  return { current: alive ? run : 0, longest, freezeAvailable: freeze, coveredDays: covered, activeToday: set.has(today) }
}

export type WeeklySummary = { days: number; lessons: number; examsTaken: number; averagePercent: number | null; dueReviews: number; mistakesFixed: number }
export function weeklySummary(input: { today: string; activityDays: string[]; exams: { completedAt: number; score: number; total: number }[]; lessonsCompletedThisWeek: number; dueReviews: number; mistakesFixed: number; dayOf: (at: number) => string }): WeeklySummary {
  const from = addDays(input.today, -6)
  const inWeek = (d: string) => d >= from && d <= input.today
  const exams = input.exams.filter(e => inWeek(input.dayOf(e.completedAt)) && e.total > 0)
  return {
    days: new Set(input.activityDays.filter(inWeek)).size,
    lessons: input.lessonsCompletedThisWeek,
    examsTaken: exams.length,
    averagePercent: exams.length ? Math.round(exams.reduce((n, e) => n + (e.score / e.total) * 100, 0) / exams.length) : null,
    dueReviews: input.dueReviews,
    mistakesFixed: input.mistakesFixed,
  }
}

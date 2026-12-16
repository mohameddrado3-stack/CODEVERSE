import { appStorage } from './appStorage'
import { applyNotifications, planNotifications, readNotificationSettings } from './notifications'
import { dayKey } from './spaced-repetition'
import { computeStreak } from './streak'
import { dueTodayCount } from '../data/review-cards'

/** Recompute the reminders from what he has done and schedule them. Safe to call as often as needed. */
export async function refreshNotifications(now: number = Date.now()): Promise<void> {
  const settings = readNotificationSettings()
  let days: string[] = []
  try { const raw: unknown = JSON.parse(appStorage.getItem('codeverse-activity-days-v1') ?? '[]'); if (Array.isArray(raw)) days = raw.filter((d): d is string => typeof d === 'string') } catch { /* none */ }
  const today = dayKey(now, 'Africa/Cairo')
  const streak = computeStreak(days, today)
  await applyNotifications(planNotifications(settings, { dueCount: dueTodayCount(now), streak: streak.current, studiedToday: streak.activeToday }, now))
}

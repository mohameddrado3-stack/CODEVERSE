// Local reminders. Three kinds, all off until he turns the master switch on:
//   daily    at a time he chooses
//   due      "cards are waiting", sent once a day at 17:00 if any are due
//   streak   a gentle heads-up at 20:30 when he has a streak and has not studied today
// Nothing exact: the app asks for no exact-alarm permission, so a reminder may land a few minutes late.
// The notification permission is asked for when he flips the switch, in the screen that explains it.
// Texts are plain Egyptian Arabic and never guilt him.
import { appStorage } from './appStorage'
import { isNative } from './native'
import { addDays, dayKey } from './spaced-repetition'

export type NotificationSettings = { enabled: boolean; dailyTime: string; dailyReminder: boolean; dueReminder: boolean; streakWarning: boolean }
export const DEFAULT_SETTINGS: NotificationSettings = { enabled: false, dailyTime: '19:00', dailyReminder: true, dueReminder: true, streakWarning: true }
const KEY = 'codeverse-notification-settings-v1'

export function readNotificationSettings(): NotificationSettings {
  try {
    const raw: unknown = JSON.parse(appStorage.getItem(KEY) ?? 'null')
    if (!raw || typeof raw !== 'object') return { ...DEFAULT_SETTINGS }
    const r = raw as Record<string, unknown>
    return {
      enabled: r.enabled === true,
      dailyTime: typeof r.dailyTime === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(r.dailyTime) ? r.dailyTime : DEFAULT_SETTINGS.dailyTime,
      dailyReminder: r.dailyReminder !== false, dueReminder: r.dueReminder !== false, streakWarning: r.streakWarning !== false,
    }
  } catch { return { ...DEFAULT_SETTINGS } }
}
export const writeNotificationSettings = (settings: NotificationSettings) => appStorage.setItem(KEY, JSON.stringify(settings))

export type Planned = { id: number; title: string; body: string; at: Date; kind: 'daily' | 'due' | 'streak' }
export type PlanState = { dueCount: number; streak: number; studiedToday: boolean }

const at = (day: string, time: string, timeZone?: string): Date => {
  // The wall-clock time on that calendar day in the learner's zone.
  const [h, m] = time.split(':').map(Number)
  const [y, mo, d] = day.split('-').map(Number)
  const guess = Date.UTC(y, mo - 1, d, h, m)
  const zone = timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone
  const shown = new Intl.DateTimeFormat('en-GB', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(new Date(guess))
  const v = Object.fromEntries(shown.map(p => [p.type, Number(p.value)]))
  const asUtc = Date.UTC(v.year, v.month - 1, v.day, v.hour, v.minute)
  return new Date(guess - (asUtc - guess))
}

/** What to schedule from now on. Pure: the same inputs give the same list. */
export function planNotifications(settings: NotificationSettings, state: PlanState, now: number, timeZone?: string): Planned[] {
  if (!settings.enabled) return []
  const out: Planned[] = []
  const today = dayKey(now, timeZone)
  const future = (day: string, time: string) => { const when = at(day, time, timeZone); return when.getTime() > now ? when : at(addDays(day, 1), time, timeZone) }
  if (settings.dailyReminder) {
    const skipToday = state.studiedToday
    const first = at(today, settings.dailyTime, timeZone).getTime() > now && !skipToday ? today : addDays(today, 1)
    for (let i = 0; i < 7; i += 1) out.push({ id: 100 + i, kind: 'daily', at: at(addDays(first, i), settings.dailyTime, timeZone), title: 'وقت مذاكرتك', body: 'عشر دقايق النهارده كفاية تفضل ماشي في طريقك.' })
  }
  if (settings.dueReminder && state.dueCount > 0) {
    out.push({ id: 200, kind: 'due', at: future(today, '17:00'), title: 'عندك بطاقات مراجعة', body: state.dueCount + (state.dueCount === 1 ? ' بطاقة' : ' بطاقات') + ' مستنياك، ودقايق قليلة بتكفي.' })
  }
  if (settings.streakWarning && state.streak > 0 && !state.studiedToday) {
    const when = at(today, '20:30', timeZone)
    if (when.getTime() > now) out.push({ id: 300, kind: 'streak', at: when, title: 'استمراريتك لسه معاك', body: 'لو ذاكرت دقايق قبل آخر النهار هتفضل محفوظة. ولو مش النهارده، عندك يوم إعفاء.' })
  }
  return out.sort((a, b) => a.at.getTime() - b.at.getTime())
}

export type PermissionOutcome = 'granted' | 'denied' | 'unavailable'
/** Called when he turns reminders on, from the screen that explains them. Never at first open. */
export async function askForNotificationPermission(): Promise<PermissionOutcome> {
  if (!isNative()) return 'unavailable'
  try {
    const { LocalNotifications } = await import('@capacitor/local-notifications')
    const current = await LocalNotifications.checkPermissions()
    if (current.display === 'granted') return 'granted'
    const asked = await LocalNotifications.requestPermissions()
    return asked.display === 'granted' ? 'granted' : 'denied'
  } catch { return 'unavailable' }
}

/** Cancel what is pending and schedule the plan. Called on open, on pause and when a setting changes. */
export async function applyNotifications(planned: Planned[]): Promise<void> {
  if (!isNative()) return
  try {
    const { LocalNotifications } = await import('@capacitor/local-notifications')
    const pending = await LocalNotifications.getPending()
    if (pending.notifications.length) await LocalNotifications.cancel({ notifications: pending.notifications.map(n => ({ id: n.id })) })
    if (!planned.length) return
    const permission = await LocalNotifications.checkPermissions()
    if (permission.display !== 'granted') return
    await LocalNotifications.schedule({ notifications: planned.map(p => ({ id: p.id, title: p.title, body: p.body, schedule: { at: p.at, allowWhileIdle: false } })) })
  } catch { /* a reminder that cannot be scheduled must never break the app */ }
}

// Spaced repetition: a simplified SM-2. Documented here, in one place.
//
// A card has: ease (how fast its interval grows, 1.3 to 3.0, starts at 2.5), interval (days until the
// next review), dueDay (the calendar day it is due, 'YYYY-MM-DD' in the learner's time zone), reviews
// (how many times it was graded) and lapses (how many times he forgot it, i.e. graded "again").
//
// Grades:
//   again  forgot it. lapses + 1, ease - 0.20 (never below 1.3), interval 1 day.
//   hard   ease - 0.15, interval = max(1, round(interval * 1.2)).
//   good   interval = 1 day on the first review, 3 on the second, then round(interval * ease).
//   easy   ease + 0.15 (never above 3.0), interval = 4 days on the first review, then round(interval * ease * 1.3).
// Intervals are capped at 365 days.
//
// "Due" is about the calendar, not the clock: a card reviewed at 23:30 and scheduled for tomorrow is
// due from 00:00 tomorrow, not 24 hours later. The due day is stored as a calendar day, so a change of
// time zone moves nothing: the card is due when the learner's local date reaches that day.
export type Grade = 'again' | 'hard' | 'good' | 'easy'
export type CardState = { ease: number; interval: number; dueDay: string; dueAt: number; reviews: number; lapses: number; lastReviewedAt: number }

export const MIN_EASE = 1.3
export const MAX_EASE = 3.0
export const START_EASE = 2.5
export const MAX_INTERVAL_DAYS = 365
const DAY_MS = 86400000

export const dayKey = (at: number, timeZone: string = Intl.DateTimeFormat().resolvedOptions().timeZone): string => {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date(at))
  const v = Object.fromEntries(parts.map(p => [p.type, p.value]))
  return v.year + '-' + v.month + '-' + v.day
}
/** Calendar arithmetic on a day key. Pure date maths, so it cannot be moved by a daylight-saving change. */
export const addDays = (key: string, days: number): string => {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10)
}

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value))
const round2 = (value: number) => Math.round(value * 100) / 100

export function review(previous: CardState | undefined, grade: Grade, now: number, timeZone?: string): CardState {
  const base = previous ?? { ease: START_EASE, interval: 0, dueDay: '', dueAt: 0, reviews: 0, lapses: 0, lastReviewedAt: 0 }
  let { ease, interval, lapses } = base
  const first = base.reviews === 0
  const second = base.reviews === 1
  if (grade === 'again') { lapses += 1; ease = clamp(ease - 0.2, MIN_EASE, MAX_EASE); interval = 1 }
  else if (grade === 'hard') { ease = clamp(ease - 0.15, MIN_EASE, MAX_EASE); interval = Math.max(1, Math.round(interval * 1.2)) }
  else if (grade === 'good') { interval = first ? 1 : second ? 3 : Math.round(interval * ease) }
  else { ease = clamp(ease + 0.15, MIN_EASE, MAX_EASE); interval = first ? 4 : Math.round(interval * ease * 1.3) }
  interval = clamp(interval, 1, MAX_INTERVAL_DAYS)
  const today = dayKey(now, timeZone)
  return { ease: round2(ease), interval, dueDay: addDays(today, interval), dueAt: now + interval * DAY_MS, reviews: base.reviews + 1, lapses, lastReviewedAt: now }
}

export const isDue = (card: CardState | undefined, now: number, timeZone?: string): boolean =>
  !card || !card.dueDay || card.dueDay <= dayKey(now, timeZone)

export const dueCount = (ids: string[], cards: Record<string, CardState>, now: number, timeZone?: string): number =>
  ids.filter(id => isDue(cards[id], now, timeZone)).length

/** Read a stored record of any age. The old scheme kept only interval, dueAt and reviews: they are kept, nothing is reset. */
export function normaliseCard(raw: unknown, timeZone?: string): CardState | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const r = raw as Record<string, unknown>
  const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null)
  const dueAt = num(r.dueAt)
  const interval = num(r.interval)
  const reviews = num(r.reviews)
  if (dueAt === null || interval === null || reviews === null || interval < 0 || reviews < 0) return null
  const dueDay = typeof r.dueDay === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.dueDay) ? r.dueDay : dayKey(dueAt, timeZone)
  return {
    ease: clamp(num(r.ease) ?? START_EASE, MIN_EASE, MAX_EASE), interval: Math.min(Math.round(interval), MAX_INTERVAL_DAYS), dueDay, dueAt,
    reviews: Math.round(reviews), lapses: Math.max(0, Math.round(num(r.lapses) ?? 0)), lastReviewedAt: num(r.lastReviewedAt) ?? 0,
  }
}
export function normaliseCards(raw: unknown, timeZone?: string): Record<string, CardState> {
  const out: Record<string, CardState> = {}
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out
  for (const [id, value] of Object.entries(raw as Record<string, unknown>)) { const card = normaliseCard(value, timeZone); if (card) out[id] = card }
  return out
}

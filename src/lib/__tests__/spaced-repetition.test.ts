import { describe, expect, it } from 'vitest'
import { START_EASE, MIN_EASE, MAX_EASE, MAX_INTERVAL_DAYS, addDays, dayKey, dueCount, isDue, normaliseCard, normaliseCards, review } from '../spaced-repetition'

const CAIRO = 'Africa/Cairo'
const at = (iso: string) => Date.parse(iso)

describe('intervals', () => {
  it('first reviews: good 1 then 3 days, then grows by ease', () => {
    const t = at('2026-03-10T10:00:00Z')
    const a = review(undefined, 'good', t, CAIRO); expect(a.interval).toBe(1); expect(a.dueDay).toBe('2026-03-11')
    const b = review(a, 'good', t, CAIRO); expect(b.interval).toBe(3)
    const c = review(b, 'good', t, CAIRO); expect(c.interval).toBe(Math.round(3 * START_EASE))
  })
  it('again resets to a day, counts a lapse and lowers ease, never below the floor', () => {
    let card = review(undefined, 'good', at('2026-03-10T10:00:00Z'), CAIRO)
    for (let i = 0; i < 20; i += 1) card = review(card, 'again', at('2026-03-10T10:00:00Z'), CAIRO)
    expect(card.ease).toBe(MIN_EASE); expect(card.interval).toBe(1); expect(card.lapses).toBe(20)
  })
  it('easy raises ease but never above the ceiling, and intervals stop at a year', () => {
    let card = review(undefined, 'easy', at('2026-03-10T10:00:00Z'), CAIRO); expect(card.interval).toBe(4)
    for (let i = 0; i < 30; i += 1) card = review(card, 'easy', at('2026-03-10T10:00:00Z'), CAIRO)
    expect(card.ease).toBe(MAX_EASE); expect(card.interval).toBe(MAX_INTERVAL_DAYS)
  })
  it('hard never shrinks the interval below one day and grows a long one only a little', () => {
    expect(review(undefined, 'hard', 0, CAIRO).interval).toBe(1)
    const long = { ease: 2.5, interval: 10, dueDay: '2026-01-01', dueAt: 0, reviews: 4, lapses: 0, lastReviewedAt: 0 }
    expect(review(long, 'hard', at('2026-03-10T10:00:00Z'), CAIRO).interval).toBe(12)
  })
})

describe('due dates are calendar days', () => {
  it('a card scheduled for tomorrow is due from local midnight, not 24 hours later', () => {
    const reviewed = at('2026-03-10T21:30:00Z') // 23:30 in Cairo
    const card = review(undefined, 'good', reviewed, CAIRO)
    expect(card.dueDay).toBe('2026-03-11')
    expect(isDue(card, at('2026-03-10T21:59:00Z'), CAIRO)).toBe(false) // 23:59 Cairo, still the 10th
    expect(isDue(card, at('2026-03-10T22:00:01Z'), CAIRO)).toBe(true)  // 00:00 on the 11th in Cairo
  })
  it('a new card, or one with no due day, is due', () => {
    expect(isDue(undefined, 0, CAIRO)).toBe(true)
  })
  it('crossing a daylight-saving change does not shift the due day', () => {
    expect(addDays('2026-03-07', 1)).toBe('2026-03-08')
    expect(addDays('2026-03-08', 1)).toBe('2026-03-09')
    expect(addDays('2026-10-31', 3)).toBe('2026-11-03')
    const card = review({ ease: 2.5, interval: 2, dueDay: '', dueAt: 0, reviews: 2, lapses: 0, lastReviewedAt: 0 }, 'good', at('2026-03-07T20:00:00Z'), 'America/Los_Angeles')
    expect(card.dueDay).toBe(addDays(dayKey(at('2026-03-07T20:00:00Z'), 'America/Los_Angeles'), card.interval))
  })
  it('a change of time zone moves nothing stored: the card is due when the local date reaches its day', () => {
    const card = review(undefined, 'good', at('2026-03-10T10:00:00Z'), CAIRO) // due 2026-03-11
    const instant = at('2026-03-11T03:00:00Z')
    expect(isDue(card, instant, CAIRO)).toBe(true)                    // 05:00 on the 11th in Cairo
    expect(isDue(card, instant, 'Pacific/Auckland')).toBe(true)       // already the 11th there
    expect(isDue(card, instant, 'America/Los_Angeles')).toBe(false)   // still the evening of the 10th there
    expect(card.dueDay).toBe('2026-03-11')
  })
  it('counts due cards for the "due today" surface', () => {
    const now = at('2026-03-12T08:00:00Z')
    const cards = { a: review(undefined, 'good', at('2026-03-10T08:00:00Z'), CAIRO), b: review(undefined, 'easy', at('2026-03-10T08:00:00Z'), CAIRO) }
    expect(dueCount(['a', 'b', 'never-seen'], cards, now, CAIRO)).toBe(2) // a due 11th, new card; b due 14th
  })
})

describe('older records are kept, not reset', () => {
  it('reads the old {interval, dueAt, reviews} shape and adds the new fields', () => {
    const old = { interval: 5, dueAt: at('2026-03-10T10:00:00Z'), reviews: 3 }
    const card = normaliseCard(old, CAIRO)!
    expect(card).toMatchObject({ interval: 5, reviews: 3, ease: START_EASE, lapses: 0, dueDay: '2026-03-10' })
    expect(card.dueAt).toBe(old.dueAt)
  })
  it('drops only the records that are not records, and clamps wild values', () => {
    const cards = normaliseCards({ ok: { interval: 3, dueAt: 5, reviews: 1 }, bad1: null, bad2: 'x', bad3: { interval: 'a' }, wild: { interval: 9999, dueAt: 1, reviews: 2, ease: 99, lapses: -4 } }, CAIRO)
    expect(Object.keys(cards).sort()).toEqual(['ok', 'wild'])
    expect(cards.wild).toMatchObject({ interval: MAX_INTERVAL_DAYS, ease: MAX_EASE, lapses: 0 })
  })
})

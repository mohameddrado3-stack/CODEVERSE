import { describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS, planNotifications } from '../notifications'

const CAIRO = 'Africa/Cairo'
const on = { ...DEFAULT_SETTINGS, enabled: true }
const noon = Date.parse('2026-12-16T10:00:00Z') // 12:00 in Cairo (UTC+2)
const local = (d: Date) => new Intl.DateTimeFormat('en-GB', { timeZone: CAIRO, hourCycle: 'h23', dateStyle: 'short', timeStyle: 'short' }).format(d)

describe('reminders', () => {
  it('master switch off schedules nothing', () => {
    expect(planNotifications({ ...on, enabled: false }, { dueCount: 5, streak: 5, studiedToday: false }, noon, CAIRO)).toEqual([])
  })
  it('daily reminder is at the chosen local time, seven days ahead, starting today if it has not passed', () => {
    const plan = planNotifications({ ...on, dueReminder: false, streakWarning: false, dailyTime: '19:00' }, { dueCount: 0, streak: 0, studiedToday: false }, noon, CAIRO)
    expect(plan).toHaveLength(7)
    expect(local(plan[0].at)).toBe('16/12/2026, 19:00')
    expect(local(plan[6].at)).toBe('22/12/2026, 19:00')
  })
  it('if he already studied today the daily reminder starts tomorrow; if the time passed, also tomorrow', () => {
    const base = { ...on, dueReminder: false, streakWarning: false }
    expect(local(planNotifications(base, { dueCount: 0, streak: 0, studiedToday: true }, noon, CAIRO)[0].at)).toBe('17/12/2026, 19:00')
    expect(local(planNotifications({ ...base, dailyTime: '09:00' }, { dueCount: 0, streak: 0, studiedToday: false }, noon, CAIRO)[0].at)).toBe('17/12/2026, 09:00')
  })
  it('cards-due reminder only when cards are due; streak warning only with a streak not yet studied today', () => {
    const none = planNotifications(on, { dueCount: 0, streak: 0, studiedToday: false }, noon, CAIRO).map(p => p.kind)
    expect(none).not.toContain('due'); expect(none).not.toContain('streak')
    const some = planNotifications(on, { dueCount: 3, streak: 4, studiedToday: false }, noon, CAIRO)
    expect(some.map(p => p.kind)).toEqual(expect.arrayContaining(['due', 'streak']))
    expect(local(some.find(p => p.kind === 'streak')!.at)).toBe('16/12/2026, 20:30')
    expect(planNotifications(on, { dueCount: 0, streak: 4, studiedToday: true }, noon, CAIRO).map(p => p.kind)).not.toContain('streak')
  })
  it('stays correct across a daylight-saving change and a different zone', () => {
    const plan = planNotifications({ ...on, dueReminder: false, streakWarning: false, dailyTime: '19:00' }, { dueCount: 0, streak: 0, studiedToday: false }, Date.parse('2026-03-06T12:00:00Z'), 'America/New_York')
    const fmt = (d: Date) => new Intl.DateTimeFormat('en-GB', { timeZone: 'America/New_York', hourCycle: 'h23', timeStyle: 'short' }).format(d)
    expect(plan.map(p => fmt(p.at))).toEqual(Array(7).fill('19:00'))      // 19:00 every day, before and after 8 March
  })
  it('no text pressures him or carries a number the app did not compute', () => {
    for (const p of planNotifications(on, { dueCount: 2, streak: 3, studiedToday: false }, noon, CAIRO)) expect(p.title + p.body).not.toMatch(/ستخسر|هتخسر|فشل|!{2,}/)
  })
})

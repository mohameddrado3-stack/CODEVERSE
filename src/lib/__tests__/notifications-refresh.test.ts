import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  getItem: vi.fn(),
  readSettings: vi.fn(),
  plan: vi.fn(),
  apply: vi.fn(),
  dayKey: vi.fn(),
  streak: vi.fn(),
  dueCount: vi.fn(),
}))

vi.mock('../appStorage', () => ({ appStorage: { getItem: mocks.getItem } }))
vi.mock('../notifications', () => ({
  readNotificationSettings: mocks.readSettings,
  planNotifications: mocks.plan,
  applyNotifications: mocks.apply,
}))
vi.mock('../spaced-repetition', () => ({ dayKey: mocks.dayKey }))
vi.mock('../streak', () => ({ computeStreak: mocks.streak }))
vi.mock('../../data/review-cards', () => ({ dueTodayCount: mocks.dueCount }))

import { refreshNotifications } from '../notifications-refresh'

beforeEach(() => {
  mocks.getItem.mockReset().mockReturnValue('["2026-12-20"]')
  mocks.readSettings.mockReset().mockReturnValue({ enabled: true })
  mocks.plan.mockReset().mockReturnValue([{ id: 1 }])
  mocks.apply.mockReset().mockResolvedValue(undefined)
  mocks.dayKey.mockReset().mockReturnValue('2026-12-21')
  mocks.streak.mockReset().mockReturnValue({ current: 4, activeToday: false })
  mocks.dueCount.mockReset().mockReturnValue(3)
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('refreshNotifications', () => {
  it('rebuilds and applies reminders from stored activity and current progress', async () => {
    await refreshNotifications(1234)
    expect(mocks.readSettings).toHaveBeenCalledOnce()
    expect(mocks.getItem).toHaveBeenCalledWith('codeverse-activity-days-v1')
    expect(mocks.dayKey).toHaveBeenCalledWith(1234, 'Africa/Cairo')
    expect(mocks.streak).toHaveBeenCalledWith(['2026-12-20'], '2026-12-21')
    expect(mocks.dueCount).toHaveBeenCalledWith(1234)
    expect(mocks.plan).toHaveBeenCalledWith(
      { enabled: true },
      { dueCount: 3, streak: 4, studiedToday: false },
      1234,
    )
    expect(mocks.apply).toHaveBeenCalledWith([{ id: 1 }])
  })

  it('uses an empty activity list when stored JSON is malformed', async () => {
    mocks.getItem.mockReturnValue('{broken')
    await refreshNotifications(9000)
    expect(mocks.streak).toHaveBeenCalledWith([], '2026-12-21')
    expect(mocks.plan).toHaveBeenCalledWith(
      { enabled: true },
      { dueCount: 3, streak: 4, studiedToday: false },
      9000,
    )
  })

  it('filters invalid stored activity values and allows an empty plan to cancel reminders', async () => {
    mocks.getItem.mockReturnValue('["2026-12-19", 7, null, "2026-12-20"]')
    mocks.plan.mockReturnValue([])
    await refreshNotifications(600)
    expect(mocks.streak).toHaveBeenCalledWith(['2026-12-19', '2026-12-20'], '2026-12-21')
    expect(mocks.apply).toHaveBeenCalledWith([])
  })
})

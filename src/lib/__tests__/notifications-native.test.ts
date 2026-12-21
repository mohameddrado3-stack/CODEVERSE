import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  native: false,
  checkPermissions: vi.fn(),
  requestPermissions: vi.fn(),
  getPending: vi.fn(),
  cancel: vi.fn(),
  schedule: vi.fn(),
}))

vi.mock('../native', () => ({ isNative: () => mocks.native }))
vi.mock('@capacitor/local-notifications', () => ({
  LocalNotifications: {
    checkPermissions: mocks.checkPermissions,
    requestPermissions: mocks.requestPermissions,
    getPending: mocks.getPending,
    cancel: mocks.cancel,
    schedule: mocks.schedule,
  },
}))

const localStore = () => {
  const values = new Map<string, string>()
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value) },
    removeItem: (key: string) => { values.delete(key) },
  }
}

beforeEach(() => {
  vi.resetModules()
  mocks.native = false
  mocks.checkPermissions.mockReset().mockResolvedValue({ display: 'granted' })
  mocks.requestPermissions.mockReset().mockResolvedValue({ display: 'granted' })
  mocks.getPending.mockReset().mockResolvedValue({ notifications: [] })
  mocks.cancel.mockReset().mockResolvedValue(undefined)
  mocks.schedule.mockReset().mockResolvedValue(undefined)
  vi.stubGlobal('localStorage', localStore())
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('notification settings and native scheduling', () => {
  it('returns safe defaults when there is no stored setting or stored JSON is invalid', async () => {
    const notifications = await import('../notifications')
    expect(notifications.readNotificationSettings()).toEqual(notifications.DEFAULT_SETTINGS)
    localStorage.setItem('codeverse-notification-settings-v1', '{broken')
    expect(notifications.readNotificationSettings()).toEqual(notifications.DEFAULT_SETTINGS)
  })

  it('validates the stored time and treats only explicit false as an opt-out', async () => {
    const notifications = await import('../notifications')
    localStorage.setItem('codeverse-notification-settings-v1', JSON.stringify({
      enabled: true,
      dailyTime: '25:90',
      dailyReminder: 0,
      dueReminder: false,
      streakWarning: true,
    }))
    expect(notifications.readNotificationSettings()).toEqual({
      enabled: true,
      dailyTime: '19:00',
      dailyReminder: true,
      dueReminder: false,
      streakWarning: true,
    })
  })

  it('writes notification settings in their durable app storage key', async () => {
    const notifications = await import('../notifications')
    const settings = { enabled: true, dailyTime: '08:45', dailyReminder: false, dueReminder: true, streakWarning: false }
    notifications.writeNotificationSettings(settings)
    expect(JSON.parse(localStorage.getItem('codeverse-notification-settings-v1') ?? 'null')).toEqual(settings)
  })

  it('does not request OS notification permission from the web app', async () => {
    const notifications = await import('../notifications')
    expect(await notifications.askForNotificationPermission()).toBe('unavailable')
    expect(mocks.checkPermissions).not.toHaveBeenCalled()
  })

  it('returns granted without requesting permission when already granted', async () => {
    mocks.native = true
    const notifications = await import('../notifications')
    mocks.checkPermissions.mockResolvedValue({ display: 'granted' })
    expect(await notifications.askForNotificationPermission()).toBe('granted')
    expect(mocks.requestPermissions).not.toHaveBeenCalled()
  })

  it('requests permission when needed and maps a denial accurately', async () => {
    mocks.native = true
    const notifications = await import('../notifications')
    mocks.checkPermissions.mockResolvedValue({ display: 'prompt' })
    mocks.requestPermissions.mockResolvedValue({ display: 'denied' })
    expect(await notifications.askForNotificationPermission()).toBe('denied')
    expect(mocks.requestPermissions).toHaveBeenCalledOnce()
  })

  it('turns permission API errors into unavailable instead of breaking settings', async () => {
    mocks.native = true
    const notifications = await import('../notifications')
    mocks.checkPermissions.mockRejectedValue(new Error('plugin unavailable'))
    expect(await notifications.askForNotificationPermission()).toBe('unavailable')
  })

  it('does nothing on the web and cancels old reminders when the plan is empty on Android', async () => {
    const notifications = await import('../notifications')
    await notifications.applyNotifications([{ id: 1, kind: 'daily', at: new Date(100), title: 't', body: 'b' }])
    expect(mocks.getPending).not.toHaveBeenCalled()

    mocks.native = true
    mocks.getPending.mockResolvedValue({ notifications: [{ id: 7 }, { id: 8 }] })
    await notifications.applyNotifications([])
    expect(mocks.cancel).toHaveBeenCalledWith({ notifications: [{ id: 7 }, { id: 8 }] })
    expect(mocks.schedule).not.toHaveBeenCalled()
  })

  it('keeps old notifications cleared but does not schedule when permission is denied', async () => {
    mocks.native = true
    mocks.getPending.mockResolvedValue({ notifications: [{ id: 7 }] })
    mocks.checkPermissions.mockResolvedValue({ display: 'denied' })
    const notifications = await import('../notifications')
    await notifications.applyNotifications([{ id: 101, kind: 'daily', at: new Date(100), title: 't', body: 'b' }])
    expect(mocks.cancel).toHaveBeenCalledOnce()
    expect(mocks.schedule).not.toHaveBeenCalled()
  })

  it('cancels previous reminders and schedules the new plan with native dates', async () => {
    mocks.native = true
    mocks.getPending.mockResolvedValue({ notifications: [{ id: 7 }] })
    const notifications = await import('../notifications')
    const at = new Date('2026-12-21T17:00:00Z')
    await notifications.applyNotifications([{ id: 101, kind: 'daily', at, title: 'وقت المذاكرة', body: 'عشر دقايق' }])
    expect(mocks.cancel).toHaveBeenCalledWith({ notifications: [{ id: 7 }] })
    expect(mocks.schedule).toHaveBeenCalledWith({
      notifications: [{
        id: 101,
        title: 'وقت المذاكرة',
        body: 'عشر دقايق',
        schedule: { at, allowWhileIdle: false },
      }],
    })
  })

  it('swallows native scheduling errors so reminders never crash the app', async () => {
    mocks.native = true
    mocks.getPending.mockRejectedValue(new Error('not available'))
    const notifications = await import('../notifications')
    await expect(notifications.applyNotifications([{ id: 101, kind: 'daily', at: new Date(100), title: 't', body: 'b' }])).resolves.toBeUndefined()
  })
})

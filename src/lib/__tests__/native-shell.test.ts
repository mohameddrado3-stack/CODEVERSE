import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  native: true,
  calls: [] as string[],
  splashHide: vi.fn(),
  statusSetStyle: vi.fn(),
  statusSetBackground: vi.fn(),
  appAddListener: vi.fn(),
  networkGetStatus: vi.fn(),
  networkAddListener: vi.fn(),
}))

vi.mock('@capacitor/core', () => ({
  Capacitor: { isNativePlatform: () => mocks.native },
}))
vi.mock('@capacitor/splash-screen', () => ({
  SplashScreen: { hide: mocks.splashHide },
}))
vi.mock('@capacitor/status-bar', () => ({
  StatusBar: {
    setStyle: mocks.statusSetStyle,
    setBackgroundColor: mocks.statusSetBackground,
  },
  Style: { Dark: 'DARK', Light: 'LIGHT' },
}))
vi.mock('@capacitor/app', () => ({
  App: {
    addListener: mocks.appAddListener,
    exitApp: vi.fn(),
  },
}))
vi.mock('@capacitor/network', () => ({
  Network: {
    getStatus: mocks.networkGetStatus,
    addListener: mocks.networkAddListener,
  },
}))

import { initNativeShell } from '../native'

describe('initNativeShell', () => {
  beforeEach(() => {
    mocks.native = true
    mocks.calls.length = 0
    vi.clearAllMocks()
    mocks.splashHide.mockImplementation(async () => { mocks.calls.push('splash-hide') })
    mocks.statusSetStyle.mockImplementation(async () => { mocks.calls.push('status-style'); throw new Error('unsupported on this Android version') })
    mocks.statusSetBackground.mockImplementation(async () => { mocks.calls.push('status-background') })
    mocks.appAddListener.mockImplementation(async () => { mocks.calls.push('app-listener'); return { remove: vi.fn() } })
    mocks.networkGetStatus.mockImplementation(async () => { mocks.calls.push('network-status'); return { connected: true, connectionType: 'wifi' } })
    mocks.networkAddListener.mockImplementation(async () => { mocks.calls.push('network-listener'); return { remove: vi.fn() } })
  })

  it('hides the splash before optional plugins and continues when StatusBar fails', async () => {
    await initNativeShell()

    expect(mocks.calls.indexOf('splash-hide')).toBeGreaterThanOrEqual(0)
    expect(mocks.calls.indexOf('splash-hide')).toBeLessThan(mocks.calls.indexOf('status-style'))
    expect(mocks.calls).toContain('app-listener')
    expect(mocks.calls).toContain('network-status')
    expect(mocks.calls).toContain('network-listener')
  })

  it('does nothing in a browser build', async () => {
    mocks.native = false
    await initNativeShell()
    expect(mocks.calls).toEqual([])
    expect(mocks.splashHide).not.toHaveBeenCalled()
    expect(mocks.statusSetStyle).not.toHaveBeenCalled()
  })
})

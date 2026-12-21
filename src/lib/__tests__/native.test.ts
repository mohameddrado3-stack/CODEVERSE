// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  native: false,
  preferencesGet: vi.fn(),
  preferencesSet: vi.fn(),
  statusSetStyle: vi.fn(),
  statusSetBackground: vi.fn(),
  splashHide: vi.fn(),
  appAddListener: vi.fn(),
  appExit: vi.fn(),
  networkGetStatus: vi.fn(),
  networkAddListener: vi.fn(),
  backHandler: null as null | ((event: { canGoBack: boolean }) => void),
  networkHandler: null as null | ((status: { connected: boolean }) => void),
}))

vi.mock('@capacitor/core', () => ({
  Capacitor: { isNativePlatform: () => mocks.native },
}))
vi.mock('@capacitor/preferences', () => ({
  Preferences: { get: mocks.preferencesGet, set: mocks.preferencesSet },
}))
vi.mock('@capacitor/status-bar', () => ({
  StatusBar: { setStyle: mocks.statusSetStyle, setBackgroundColor: mocks.statusSetBackground },
  Style: { Dark: 'DARK', Light: 'LIGHT' },
}))
vi.mock('@capacitor/splash-screen', () => ({
  SplashScreen: { hide: mocks.splashHide },
}))
vi.mock('@capacitor/app', () => ({
  App: { addListener: mocks.appAddListener, exitApp: mocks.appExit },
}))
vi.mock('@capacitor/network', () => ({
  Network: { getStatus: mocks.networkGetStatus, addListener: mocks.networkAddListener },
}))

const loadNative = async () => {
  vi.resetModules()
  return import('../native')
}

beforeEach(() => {
  mocks.native = false
  mocks.preferencesGet.mockReset().mockResolvedValue({ value: 'saved' })
  mocks.preferencesSet.mockReset().mockResolvedValue(undefined)
  mocks.statusSetStyle.mockReset().mockResolvedValue(undefined)
  mocks.statusSetBackground.mockReset().mockResolvedValue(undefined)
  mocks.splashHide.mockReset().mockResolvedValue(undefined)
  mocks.appAddListener.mockReset().mockImplementation(async (_event, callback) => {
    mocks.backHandler = callback
    return { remove: vi.fn() }
  })
  mocks.appExit.mockReset().mockResolvedValue(undefined)
  mocks.networkGetStatus.mockReset().mockResolvedValue({ connected: false })
  mocks.networkAddListener.mockReset().mockImplementation(async (_event, callback) => {
    mocks.networkHandler = callback
    return { remove: vi.fn() }
  })
  mocks.backHandler = null
  mocks.networkHandler = null
  window.history.replaceState({}, '', '/')
})

describe('native shell web fallback', () => {
  it('keeps every Capacitor operation as a no-op on the web', async () => {
    const native = await loadNative()
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: false })
    expect(native.isNative()).toBe(false)
    expect(native.networkIsUp()).toBe(false)
    await native.initNativeShell()
    expect(await native.readSetting('theme')).toBeNull()
    await expect(native.writeSetting('theme', 'light')).resolves.toBeUndefined()
    await native.setStatusBarTheme('light')
    expect(mocks.appAddListener).not.toHaveBeenCalled()
    expect(mocks.preferencesGet).not.toHaveBeenCalled()
    expect(mocks.preferencesSet).not.toHaveBeenCalled()
    expect(mocks.statusSetStyle).not.toHaveBeenCalled()
  })
})

describe('native preferences and network', () => {
  it('reads and writes preferences on Android', async () => {
    mocks.native = true
    const native = await loadNative()
    await expect(native.readSetting('theme')).resolves.toBe('saved')
    await native.writeSetting('theme', 'light')
    expect(mocks.preferencesGet).toHaveBeenCalledWith({ key: 'theme' })
    expect(mocks.preferencesSet).toHaveBeenCalledWith({ key: 'theme', value: 'light' })
  })

  it('returns safe defaults when Preferences throws', async () => {
    mocks.native = true
    mocks.preferencesGet.mockRejectedValue(new Error('plugin unavailable'))
    mocks.preferencesSet.mockRejectedValue(new Error('storage unavailable'))
    const native = await loadNative()
    await expect(native.readSetting('theme')).resolves.toBeNull()
    await expect(native.writeSetting('theme', 'light')).resolves.toBeUndefined()
  })

  it('tracks the OS network status and updates when the connection changes', async () => {
    mocks.native = true
    const native = await loadNative()
    expect(native.networkIsUp()).toBe(true)
    await native.initNativeShell()
    expect(mocks.networkGetStatus).toHaveBeenCalledOnce()
    expect(native.networkIsUp()).toBe(false)
    mocks.networkHandler?.({ connected: true })
    expect(native.networkIsUp()).toBe(true)
  })
})

describe('native shell lifecycle', () => {
  it('initializes status bar and splash then routes Android back correctly', async () => {
    mocks.native = true
    const native = await loadNative()
    const onBack = vi.fn()
    const historyBack = vi.spyOn(window.history, 'back')
    await native.initNativeShell({ onBack })

    expect(mocks.statusSetStyle).toHaveBeenCalledWith({ style: 'DARK' })
    expect(mocks.statusSetBackground).toHaveBeenCalledWith({ color: '#0b0a11' })
    expect(mocks.splashHide).toHaveBeenCalledOnce()

    window.history.replaceState({ codeverseDepth: 2 }, '', '/')
    mocks.backHandler?.({ canGoBack: false })
    expect(historyBack).toHaveBeenCalledOnce()
    expect(onBack).not.toHaveBeenCalled()
    expect(mocks.appExit).not.toHaveBeenCalled()

    window.history.replaceState({}, '', '/')
    mocks.backHandler?.({ canGoBack: true })
    expect(historyBack).toHaveBeenCalledTimes(2)
    expect(mocks.appExit).not.toHaveBeenCalled()

    mocks.backHandler?.({ canGoBack: false })
    expect(onBack).toHaveBeenCalledOnce()
    expect(mocks.appExit).toHaveBeenCalledOnce()
  })

  it('applies light and dark status bar themes and survives plugin failure', async () => {
    mocks.native = true
    const native = await loadNative()
    await native.setStatusBarTheme('light')
    expect(mocks.statusSetStyle).toHaveBeenCalledWith({ style: 'LIGHT' })
    expect(mocks.statusSetBackground).toHaveBeenCalledWith({ color: '#faf5ec' })
    await native.setStatusBarTheme('dark')
    expect(mocks.statusSetStyle).toHaveBeenLastCalledWith({ style: 'DARK' })

    mocks.statusSetStyle.mockRejectedValueOnce(new Error('unavailable'))
    await expect(native.setStatusBarTheme('light')).resolves.toBeUndefined()
  })

  it('does not let a failed native-shell initialization block startup', async () => {
    mocks.native = true
    mocks.statusSetStyle.mockRejectedValue(new Error('status bar unavailable'))
    const native = await loadNative()
    await expect(native.initNativeShell()).resolves.toBeUndefined()
    expect(mocks.appAddListener).not.toHaveBeenCalled()
  })
})

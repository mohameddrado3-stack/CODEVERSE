import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  native: false,
  getFontScale: vi.fn(),
  addListener: vi.fn(),
}))

vi.mock('@capacitor/core', () => ({
  Capacitor: { isNativePlatform: () => mocks.native },
  registerPlugin: () => ({ getFontScale: mocks.getFontScale }),
}))
vi.mock('@capacitor/app', () => ({
  App: { addListener: mocks.addListener },
}))

import { applyFontScale, fontScale, initFontScale, MAX_SCALE, MIN_SCALE } from '../font-scale'

const setup = () => {
  const values = new Map<string, string>()
  const storage = {
    getItem: vi.fn((key: string) => values.get(key) ?? null),
    setItem: vi.fn((key: string, value: string) => { values.set(key, value) }),
  }
  const root = {
    style: { setProperty: vi.fn() },
    dataset: {} as Record<string, string>,
    classList: { toggle: vi.fn() },
  }
  const listeners: Array<{ name: string; callback: () => void }> = []
  const documentMock = {
    documentElement: root,
    visibilityState: 'hidden',
    addEventListener: vi.fn((name: string, callback: () => void) => listeners.push({ name, callback })),
  }
  const windowMock = { location: { search: '' }, localStorage: storage }
  vi.stubGlobal('document', documentMock as unknown as Document)
  vi.stubGlobal('window', windowMock as unknown as Window)
  return { values, storage, root, listeners, documentMock, windowMock }
}

beforeEach(() => {
  mocks.native = false
  mocks.getFontScale.mockReset().mockResolvedValue({ scale: 1 })
  mocks.addListener.mockReset().mockResolvedValue(undefined)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('applyFontScale', () => {
  it('clamps invalid and out-of-range sizes and rounds to two decimals', () => {
    const { root } = setup()
    expect(applyFontScale(Number.NaN)).toBe(MIN_SCALE)
    expect(applyFontScale(Number.POSITIVE_INFINITY)).toBe(MIN_SCALE)
    expect(applyFontScale(0.5)).toBe(MIN_SCALE)
    expect(applyFontScale(1.456)).toBe(1.46)
    expect(applyFontScale(3)).toBe(MAX_SCALE)
    expect(fontScale()).toBe(MAX_SCALE)
    expect(root.style.setProperty).toHaveBeenLastCalledWith('--fs-scale', '2')
    expect(root.dataset.fontScale).toBe('2')
  })

  it('enables the large-layout class at 140 percent and turns it off below the threshold', () => {
    const { root } = setup()
    expect(applyFontScale(1.4)).toBe(1.4)
    expect(applyFontScale(1.39)).toBe(1.39)
    expect(root.classList.toggle).toHaveBeenNthCalledWith(1, 'fs-large', true)
    expect(root.classList.toggle).toHaveBeenNthCalledWith(2, 'fs-large', false)
  })
})

describe('initFontScale', () => {
  it('uses a valid URL override before cache or native system settings', async () => {
    const { storage, root, windowMock, listeners } = setup()
    windowMock.location.search = '?fontScale=1.75'
    mocks.native = true
    await initFontScale()
    expect(fontScale()).toBe(1.75)
    expect(storage.getItem).not.toHaveBeenCalled()
    expect(storage.setItem).not.toHaveBeenCalled()
    expect(mocks.getFontScale).not.toHaveBeenCalled()
    expect(listeners).toHaveLength(0)
    expect(root.dataset.fontScale).toBe('1.75')
  })

  it('ignores an invalid URL value, reads the cache, and applies the web default', async () => {
    const { storage, windowMock } = setup()
    windowMock.location.search = '?fontScale=large'
    storage.setItem('codeverse-font-scale-v1', '1.8')
    await initFontScale()
    expect(fontScale()).toBe(1)
    expect(storage.setItem).toHaveBeenLastCalledWith('codeverse-font-scale-v1', '1')
  })

  it('reads and stores the Android system size and registers resume synchronization', async () => {
    const { storage, listeners } = setup()
    mocks.native = true
    mocks.getFontScale.mockResolvedValue({ scale: 1.65 })
    await initFontScale()
    expect(fontScale()).toBe(1.65)
    expect(storage.setItem).toHaveBeenCalledWith('codeverse-font-scale-v1', '1.65')
    expect(listeners[0]?.name).toBe('visibilitychange')
    expect(mocks.addListener).toHaveBeenCalledOnce()
    expect(mocks.addListener.mock.calls[0]?.[0]).toBe('resume')
  })

  it('falls back to the default when the native font plugin fails', async () => {
    const { storage } = setup()
    mocks.native = true
    mocks.getFontScale.mockRejectedValue(new Error('plugin unavailable'))
    await initFontScale()
    expect(fontScale()).toBe(1)
    expect(storage.setItem).toHaveBeenCalledWith('codeverse-font-scale-v1', '1')
  })

  it('survives storage read and write failures', async () => {
    const { windowMock } = setup()
    windowMock.localStorage.getItem.mockImplementation(() => { throw new Error('blocked') })
    windowMock.localStorage.setItem.mockImplementation(() => { throw new Error('quota') })
    await expect(initFontScale()).resolves.toBeUndefined()
    expect(fontScale()).toBe(1)
  })
})

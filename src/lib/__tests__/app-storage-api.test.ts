import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  ACTIVE_PROFILE_KEY,
  allEntries,
  appStorage,
  checkShape,
  checksum,
  currentReport,
  getActiveProfileId,
  resetStorageForTests,
  requestPersistence,
  setActiveProfileId,
  storageStatus,
} from '../appStorage'

const makeStorage = () => {
  const data = new Map<string, string>()
  let failRead = false
  let failWrite = false
  let failRemove = false
  return {
    data,
    getItem(key: string) {
      if (failRead) throw new Error('blocked')
      return data.get(key) ?? null
    },
    setItem(key: string, value: string) {
      if (failWrite) throw new Error('quota')
      data.set(key, String(value))
    },
    removeItem(key: string) {
      if (failRemove) throw new Error('blocked')
      data.delete(key)
    },
    key(index: number) { return [...data.keys()][index] ?? null },
    get length() { return data.size },
    setFailRead(value: boolean) { failRead = value },
    setFailWrite(value: boolean) { failWrite = value },
    setFailRemove(value: boolean) { failRemove = value },
  }
}

let storage: ReturnType<typeof makeStorage>

beforeEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  resetStorageForTests()
  storage = makeStorage()
  vi.stubGlobal('localStorage', storage)
  vi.stubGlobal('indexedDB', undefined)
  vi.stubGlobal('navigator', {})
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  resetStorageForTests()
})

describe('storage shape validation', () => {
  it('accepts unknown keys and finite numeric values only', () => {
    expect(checkShape('unregistered-key', 'anything')).toBeNull()
    expect(checkShape('codeverse-book-last-page-v1', '37')).toBeNull()
    expect(checkShape('codeverse-book-last-page-v1', 'Infinity')).toBe('not a number')
    expect(checkShape('codeverse-book-last-page-v1', '')).toBe('not a number')
  })

  it('distinguishes malformed JSON, arrays, objects and nullable objects', () => {
    expect(checkShape('codeverse-exam-history-v1', '{')).toBe('unreadable JSON')
    expect(checkShape('codeverse-exam-history-v1', '{}')).toBe('not a list')
    expect(checkShape('codeverse-exam-history-v1', '[]')).toBeNull()
    expect(checkShape('codeverse-flashcards-v1', '[]')).toBe('not an object')
    expect(checkShape('codeverse-flashcards-v1', 'null')).toBe('not an object')
    expect(checkShape('codeverse-flashcards-v1', '{}')).toBeNull()
    expect(checkShape('codeverse-review-plan-v1', 'null')).toBeNull()
    expect(checkShape('codeverse-review-plan-v1', '[]')).toBe('not an object')
  })

  it('creates a stable checksum with a length suffix', () => {
    expect(checksum('abc')).toBe(checksum('abc'))
    expect(checksum('abc')).not.toBe(checksum('abcd'))
    expect(checksum('')).toMatch(/:0$/)
  })
})

describe('synchronous storage facade without IndexedDB', () => {
  it('uses namespaced values first and falls back to legacy keys for the default profile', () => {
    storage.data.set('codeverse-learning-progress-v1', '["legacy"]')
    expect(appStorage.getItem('codeverse-learning-progress-v1')).toBe('["legacy"]')
    storage.data.set('default::codeverse-learning-progress-v1', '["scoped"]')
    expect(appStorage.getItem('codeverse-learning-progress-v1')).toBe('["scoped"]')
    storage.data.set('codeverse-theme-v1', 'dark')
    expect(appStorage.getItem('codeverse-theme-v1')).toBe('dark')
  })

  it('writes moved keys into the active profile namespace and writes preferences plainly', () => {
    expect(setActiveProfileId('p-secondary')).toBe(true)
    appStorage.setItem('codeverse-learning-progress-v1', '["secondary"]')
    appStorage.setItem('codeverse-theme-v1', 'light')
    expect(storage.getItem('p-secondary::codeverse-learning-progress-v1')).toBe('["secondary"]')
    expect(storage.getItem('codeverse-learning-progress-v1')).toBeNull()
    expect(storage.getItem('codeverse-theme-v1')).toBe('light')
  })

  it('removes the default profile legacy and scoped keys, but keeps other profiles isolated', () => {
    storage.data.set('codeverse-learning-progress-v1', '["legacy"]')
    storage.data.set('default::codeverse-learning-progress-v1', '["scoped"]')
    appStorage.removeItem('codeverse-learning-progress-v1')
    expect(storage.getItem('codeverse-learning-progress-v1')).toBeNull()
    expect(storage.getItem('default::codeverse-learning-progress-v1')).toBeNull()
    storage.data.set('p-secondary::codeverse-learning-progress-v1', '["other"]')
    expect(setActiveProfileId('p-secondary')).toBe(true)
    appStorage.removeItem('codeverse-learning-progress-v1')
    expect(storage.getItem('p-secondary::codeverse-learning-progress-v1')).toBeNull()
  })

  it('does not throw when localStorage is blocked or quota is exhausted', async () => {
    storage.setFailWrite(true)
    expect(() => appStorage.setItem('codeverse-learning-progress-v1', '[]')).not.toThrow()
    expect((await storageStatus()).writeFailures).toBe(1)
    storage.setFailWrite(false)
    storage.setFailRead(true)
    expect(appStorage.getItem('codeverse-theme-v1')).toBeNull()
    expect(getActiveProfileId()).toBe('default')
    storage.setFailRead(false)
    storage.setFailWrite(true)
    expect(setActiveProfileId('p2')).toBe(false)
    storage.setFailWrite(false)
    storage.setFailRemove(true)
    expect(() => appStorage.removeItem('codeverse-learning-progress-v1')).not.toThrow()
  })

  it('returns null when localStorage is unavailable', () => {
    vi.stubGlobal('localStorage', undefined)
    expect(appStorage.getItem('codeverse-learning-progress-v1')).toBeNull()
    expect(setActiveProfileId('p1')).toBe(false)
    expect(getActiveProfileId()).toBe('default')
  })

  it('rejects malformed profile IDs and reads a valid saved profile', () => {
    expect(setActiveProfileId('../unsafe')).toBe(false)
    expect(setActiveProfileId('p-123')).toBe(true)
    expect(storage.getItem(ACTIVE_PROFILE_KEY)).toBe('p-123')
    storage.data.set(ACTIVE_PROFILE_KEY, 'bad profile')
    expect(getActiveProfileId()).toBe('default')
  })

  it('exports only the active profile keys from the localStorage fallback', async () => {
    storage.data.set('default::codeverse-learning-progress-v1', '["default"]')
    storage.data.set('default::codeverse-theme-v1', 'dark')
    storage.data.set('codeverse-mistakes-v1', '[{"id":"legacy"}]')
    const result = await allEntries()
    expect(result.entries).toEqual({
      'codeverse-learning-progress-v1': '["default"]',
      'codeverse-mistakes-v1': '[{"id":"legacy"}]',
    })
    expect(result.quarantined).toEqual([])
  })
})

describe('storage quota reporting and persistence request', () => {
  it('reports quota estimates and durable-storage status when the browser supports them', async () => {
    vi.stubGlobal('navigator', {
      storage: {
        persisted: async () => true,
        estimate: async () => ({ usage: 100, quota: 1000 }),
        persist: async () => true,
      },
    })
    await expect(storageStatus()).resolves.toMatchObject({
      persisted: true,
      usageBytes: 100,
      quotaBytes: 1000,
      backend: currentReport().backend,
    })
    await expect(requestPersistence()).resolves.toBe(true)
  })

  it('returns null for unsupported persistence APIs and swallows API errors', async () => {
    vi.stubGlobal('navigator', { storage: { persisted: async () => { throw new Error('unsupported') }, persist: async () => { throw new Error('denied') } } })
    await expect(storageStatus()).resolves.toMatchObject({ persisted: null, usageBytes: null, quotaBytes: null })
    await expect(requestPersistence()).resolves.toBeNull()
    vi.stubGlobal('navigator', undefined)
    await expect(requestPersistence()).resolves.toBeNull()
  })

  it('uses null fields when the browser does not expose storage estimates', async () => {
    vi.stubGlobal('navigator', { storage: {} })
    await expect(storageStatus()).resolves.toMatchObject({ persisted: null, usageBytes: null, quotaBytes: null })
  })
})

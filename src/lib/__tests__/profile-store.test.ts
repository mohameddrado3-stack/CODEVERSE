import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getActiveProfileId, resetStorageForTests } from '../appStorage'
import { createProfileSlot, ensureProfileRegistry, activateProfileSlot } from '../profile-store'

const makeStorage = () => {
  const values = new Map<string, string>()
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, String(value)) },
    removeItem: (key: string) => { values.delete(key) },
    key: (index: number) => [...values.keys()][index] ?? null,
    get length() { return values.size },
  }
}

beforeEach(() => {
  resetStorageForTests()
  vi.stubGlobal('localStorage', makeStorage())
})

describe('local profile registry', () => {
  it('creates the original default profile from the previously saved local identity', () => {
    localStorage.setItem('codeverse-local-profile-v1', JSON.stringify({ name: 'محمد', email: 'mohamed@gmail.com', updatedAt: 1 }))
    const profiles = ensureProfileRegistry()
    expect(profiles).toHaveLength(1)
    expect(profiles[0]).toMatchObject({ id: 'default', label: 'محمد' })
    expect(getActiveProfileId()).toBe('default')
  })

  it('creates and activates a separate profile, then switches back to default', () => {
    ensureProfileRegistry()
    const created = createProfileSlot('ملف ثانٍ')
    expect(created.error).toBeNull()
    expect(created.profile?.label).toBe('ملف ثانٍ')
    expect(getActiveProfileId()).toBe(created.profile?.id)
    expect(activateProfileSlot('default')).toBe(true)
    expect(getActiveProfileId()).toBe('default')
  })

  it('rejects invalid names, unknown profiles and more than eight profiles', () => {
    ensureProfileRegistry()
    expect(createProfileSlot(' ')).toMatchObject({ profile: null })
    expect(activateProfileSlot('does-not-exist')).toBe(false)
    for (let index = 1; index < 8; index += 1) expect(createProfileSlot('ملف ' + index).error).toBeNull()
    expect(createProfileSlot('ملف إضافي').error).toContain('8')
  })
})

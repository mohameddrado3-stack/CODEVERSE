import 'fake-indexeddb/auto'
import { IDBFactory } from 'fake-indexeddb'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { resetStorageForTests } from '../appStorage'
import { dismissProfileDialog, profileDialogDismissed, readLocalProfile, writeLocalProfile } from '../../data/local-profile'

const fakeLocalStorage = () => {
  const data = new Map<string, string>()
  return {
    data,
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => { data.set(k, String(v)) },
    removeItem: (k: string) => { data.delete(k) },
    key: (i: number) => [...data.keys()][i] ?? null,
    get length() { return data.size },
  }
}

beforeEach(() => {
  resetStorageForTests()
  vi.stubGlobal('indexedDB', new IDBFactory())
  vi.stubGlobal('localStorage', fakeLocalStorage())
})

describe('the first-run profile dialog', () => {
  it('is not dismissed before the learner has answered it', () => {
    expect(profileDialogDismissed()).toBe(false)
  })

  it('stays dismissed after the learner closes it, which is what the next launch reads', () => {
    dismissProfileDialog()
    expect(profileDialogDismissed()).toBe(true)
  })

  it('saves a profile with a valid email address', () => {
    const saved = writeLocalProfile({ name: 'محمد', email: 'mohamed@example.com', updatedAt: Date.now() })
    expect(saved.error).toBeNull()
    expect(readLocalProfile()?.email).toBe('mohamed@example.com')
    expect(profileDialogDismissed()).toBe(false)
  })

  it('saves a profile without an email address', () => {
    const saved = writeLocalProfile({ name: 'محمد', email: '', updatedAt: Date.now() })
    expect(saved.error).toBeNull()
    expect(readLocalProfile()).toMatchObject({ name: 'محمد', email: '' })
  })

  it('reads older local profiles and keeps their saved Gmail address', () => {
    const saved = writeLocalProfile({ name: 'محمد', email: 'mohamed@gmail.com', updatedAt: Date.now() })
    expect(saved.error).toBeNull()
    expect(readLocalProfile()?.email).toBe('mohamed@gmail.com')
  })

  it('rejects an invalid non-empty email without writing it to storage', () => {
    const saved = writeLocalProfile({ name: 'محمد', email: 'not-an-email', updatedAt: Date.now() })
    expect(saved.profile).toBeNull()
    expect(saved.error).toBe('راجع الاسم والبريد ثم حاول مرة أخرى.')
    expect(readLocalProfile()).toBeNull()
  })

  it('accepts older profile records that have no email field', () => {
    const saved = writeLocalProfile({ name: 'محمد', email: '', updatedAt: Date.now() })
    expect(saved.error).toBeNull()
    expect(readLocalProfile()).toMatchObject({ name: 'محمد', email: '' })
  })

  it('survives a storage read that throws instead of taking the app down with it', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => { throw new Error('denied') },
      setItem: () => { throw new Error('denied') },
      removeItem: () => undefined,
      key: () => null,
      length: 0,
    })
    expect(profileDialogDismissed()).toBe(false)
    expect(() => dismissProfileDialog()).not.toThrow()
  })
})

import 'fake-indexeddb/auto'
import { IDBFactory } from 'fake-indexeddb'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { resetStorageForTests } from '../appStorage'
import { dismissProfileDialog, profileDialogDismissed, readLocalProfile, writeLocalProfile } from '../../data/local-profile'

// The profile dialog is asked once. Closing it with the X or «لاحقًا» used to hide it only until the
// next launch, so a learner who deliberately skipped it met the same question every time the app
// opened. These cases hold the decision to the storage it is meant to survive in.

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

  it('is asked again once a profile has been saved, because then it is an edit, not a first run', () => {
    const saved = writeLocalProfile({ name: 'محمد', email: 'mohamed@gmail.com', updatedAt: Date.now() })
    expect(saved.error).toBeNull()
    expect(readLocalProfile()?.email).toBe('mohamed@gmail.com')
    // The dialog still opens for an edit; it is the dismissal that keeps the first-run version away.
    expect(profileDialogDismissed()).toBe(false)
  })

  it('accepts a name without requiring an email address', () => {
    const saved = writeLocalProfile({ name: 'محمد', email: '', updatedAt: Date.now() })
    expect(saved.error).toBeNull()
    expect(readLocalProfile()).toMatchObject({ name: 'محمد', email: '' })
  })

  it('accepts a correctly formed email from a provider other than Gmail', () => {
    const saved = writeLocalProfile({ name: 'محمد', email: 'mohamed@outlook.com', updatedAt: Date.now() })
    expect(saved.error).toBeNull()
    expect(readLocalProfile()?.email).toBe('mohamed@outlook.com')
  })

  it('rejects a malformed non-empty email', () => {
    const saved = writeLocalProfile({ name: 'محمد', email: 'not-an-email', updatedAt: Date.now() })
    expect(saved.profile).toBeNull()
    expect(saved.error).toBe('راجع الاسم والبريد الإلكتروني وحاول تاني.')
    expect(readLocalProfile()).toBeNull()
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

import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  MAX_TOTAL_BYTES, clearAllAssistantData, deleteAllThreads, deleteThread, deviceId, exportThreads, getConsent, loadThread, resetStoreForTests,
  saveThread, setConsent, storageUsage, type StoredMessage,
} from '../assistantStore'

const say = (n: number, text = 'رسالة'): StoredMessage[] => Array.from({ length: n }, (_, i) => ({ role: i % 2 ? 'assistant' : 'user', content: text + ' ' + i, at: 1000 + i }))

const fakeLocalStorage = () => {
  const data = new Map<string, string>()
  const api = {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => { data.set(k, v) },
    removeItem: (k: string) => { data.delete(k) },
    key: (i: number) => [...data.keys()][i] ?? null,
    get length() { return data.size },
  }
  return new Proxy(api, { ownKeys: () => [...data.keys()], getOwnPropertyDescriptor: () => ({ enumerable: true, configurable: true }) })
}

beforeEach(async () => {
  resetStoreForTests()
  await new Promise(resolve => setTimeout(resolve, 5))
  await new Promise<void>(resolve => { const r = indexedDB.deleteDatabase('codeverse-assistant'); r.onsuccess = () => resolve(); r.onerror = () => resolve(); r.onblocked = () => resolve() })
  vi.stubGlobal('localStorage', fakeLocalStorage())
})

describe('assistant conversation store', () => {
  it('keeps a conversation across a reload (a fresh connection reads it back)', async () => {
    await saveThread('default', say(4))
    resetStoreForTests() // drop the open connection and any memory: what is left is what is on disk
    const back = await loadThread('default')
    expect(back?.map(m => m.content)).toEqual(say(4).map(m => m.content))
  })

  it('moves a legacy localStorage thread into IndexedDB and removes the old copy', async () => {
    localStorage.setItem('codeverse-assistant-thread-v1:default', JSON.stringify(say(3)))
    const loaded = await loadThread('default')
    expect(loaded).toHaveLength(3)
    expect(localStorage.getItem('codeverse-assistant-thread-v1:default')).toBeNull()
    resetStoreForTests()
    expect(await loadThread('default')).toHaveLength(3)
  })

  it('does not touch any other localStorage key', async () => {
    localStorage.setItem('codeverse-progress-v1', '{"x":1}')
    localStorage.setItem('codeverse-assistant-thread-v1:default', JSON.stringify(say(2)))
    await loadThread('default')
    expect(localStorage.getItem('codeverse-progress-v1')).toBe('{"x":1}')
  })

  it('deletes one thread and all threads, legacy copies included', async () => {
    await saveThread('a', say(2)); await saveThread('b', say(2))
    localStorage.setItem('codeverse-assistant-thread-v1:c', JSON.stringify(say(2)))
    await deleteThread('a')
    expect(await loadThread('a')).toBeNull()
    expect(await loadThread('b')).not.toBeNull()
    await deleteAllThreads()
    expect(await loadThread('b')).toBeNull()
    expect(localStorage.getItem('codeverse-assistant-thread-v1:c')).toBeNull()
    expect((await storageUsage()).threads).toBe(0)
  })

  it('clears every assistant thread, consent, device id and legacy thread without touching other app keys', async () => {
    await saveThread('default', say(3))
    await setConsent(true)
    const oldId = await deviceId()
    localStorage.setItem('codeverse-assistant-thread-v1:legacy', JSON.stringify(say(2)))
    localStorage.setItem('codeverse-learning-progress-v1', '["lesson-1"]')

    await clearAllAssistantData()

    expect(await loadThread('default')).toBeNull()
    expect(await loadThread('legacy')).toBeNull()
    expect(await storageUsage()).toMatchObject({ bytes: 0, threads: 0 })
    expect(await getConsent()).toBeUndefined()
    expect(await deviceId()).not.toBe(oldId)
    expect(localStorage.getItem('codeverse-assistant-thread-v1:legacy')).toBeNull()
    expect(localStorage.getItem('codeverse-learning-progress-v1')).toBe('["lesson-1"]')
  })

  it('exports every thread as readable JSON', async () => {
    await saveThread('default', say(2, 'سؤال'))
    const exported = JSON.parse(await exportThreads())
    expect(exported.kind).toBe('assistant-conversations')
    expect(exported.threads[0].key).toBe('default')
    expect(exported.threads[0].messages[0].content).toBe('سؤال 0')
  })

  it('keeps the total under the cap by dropping the oldest other conversations', async () => {
    const big = (tag: string): StoredMessage[] => [{ role: 'user', content: tag + 'x'.repeat(23000), at: 1 }, ...Array.from({ length: 60 }, (_, i) => ({ role: (i % 2 ? 'user' : 'assistant') as 'user' | 'assistant', content: tag + 'y'.repeat(23000), at: 2 + i }))]
    for (const key of ['t1', 't2', 't3']) { await saveThread(key, big(key)); await new Promise(r => setTimeout(r, 3)) }
    const usage = await storageUsage()
    expect(usage.bytes).toBeLessThanOrEqual(MAX_TOTAL_BYTES)
    expect(await loadThread('t3')).not.toBeNull()
    expect(await loadThread('t1')).toBeNull()
  })

  it('caps one thread at 200 messages and ignores malformed entries', async () => {
    await saveThread('default', [...say(250), { role: 'system', content: 'x', at: 1 } as unknown as StoredMessage, { role: 'user', content: '  ', at: 1 }])
    expect((await loadThread('default'))).toHaveLength(200)
  })

  it('keeps the device id stable and opaque, and remembers consent', async () => {
    const first = await deviceId()
    expect(first).toMatch(/^[a-f0-9]{36}$/)
    resetStoreForTests()
    expect(await deviceId()).toBe(first)
    expect(await getConsent()).toBeUndefined()
    await setConsent(false)
    expect(await getConsent()).toMatchObject({ version: 1, pageText: false })
  })
})

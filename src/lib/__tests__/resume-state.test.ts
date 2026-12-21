import { beforeEach, describe, expect, it, vi } from 'vitest'

const state = vi.hoisted(() => ({ values: new Map<string, string>() }))
vi.mock('../../lib/appStorage', () => ({
  appStorage: {
    getItem: (key: string) => state.values.get(key) ?? null,
    setItem: (key: string, value: string) => { state.values.set(key, value) },
  },
}))

import { clearResumeEntry, orderResumeEntries, readResumeState, saveResumeEntry } from '../../data/resume-state'
import type { ResumeEntry } from '../../data/resume-state'

const entry = (subject: ResumeEntry['subject'], updatedAt: number, label: string = subject): ResumeEntry => ({
  subject, label, updatedAt,
})

beforeEach(() => state.values.clear())

describe('resume state characterization', () => {
  it('keeps a separate latest position for each subject', () => {
    saveResumeEntry(entry('book', 10, 'صفحة 17'))
    saveResumeEntry(entry('academy', 20, 'HTML'))
    saveResumeEntry(entry('book', 30, 'صفحة 22'))
    expect(readResumeState()).toMatchObject({
      book: { label: 'صفحة 22', updatedAt: 30 },
      academy: { label: 'HTML', updatedAt: 20 },
    })
  })

  it('orders resume cards from most recently updated to oldest', () => {
    const entries = {
      book: entry('book', 10),
      academy: entry('academy', 30),
      challenges: entry('challenges', 20),
    }
    expect(orderResumeEntries(entries).map(item => item.subject)).toEqual(['academy', 'challenges', 'book'])
  })

  it('ignores invalid persisted entries and clears only the requested subject', () => {
    state.values.set('codeverse-resume-v1', JSON.stringify({
      book: { label: 'صفحة 3', updatedAt: 5, page: 3 },
      academy: { label: '', updatedAt: 7 },
      challenges: { label: 'اختبار', updatedAt: 8, questionIndex: 101 },
    }))
    expect(readResumeState()).toEqual({ book: { subject: 'book', label: 'صفحة 3', updatedAt: 5, page: 3 } })
    saveResumeEntry(entry('academy', 9))
    clearResumeEntry('book')
    expect(readResumeState()).toEqual({ academy: entry('academy', 9) })
  })
})

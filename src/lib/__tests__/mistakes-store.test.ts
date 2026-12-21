import { beforeEach, describe, expect, it, vi } from 'vitest'

const state = vi.hoisted(() => ({ values: new Map<string, string>() }))
vi.mock('../../lib/appStorage', () => ({
  appStorage: {
    getItem: (key: string) => state.values.get(key) ?? null,
    setItem: (key: string, value: string) => { state.values.set(key, value) },
  },
}))

import { clearMistakes, readMistakes, recordMistakes, resolveMistakes } from '../../data/mistakes-store'
import type { MistakeEntry } from '../../data/mistakes-store'

const mistake = (questionId: string, at: number, overrides: Partial<MistakeEntry> = {}): MistakeEntry => ({
  questionId,
  courseId: 'html',
  question: 'ما وظيفة الوسم؟',
  options: ['هيكل', 'تنسيق'],
  chosen: 1,
  correct: 0,
  explanation: 'الوسم يحدد بنية المحتوى.',
  at,
  ...overrides,
})

beforeEach(() => state.values.clear())

describe('mistakes store characterization', () => {
  it('filters malformed entries and orders valid mistakes newest first', () => {
    state.values.set('codeverse-mistakes-v1', JSON.stringify([mistake('old', 1), { questionId: 'bad' }, mistake('new', 9)]))
    expect(readMistakes().map(item => item.questionId)).toEqual(['new', 'old'])
  })

  it('upserts by question id so the latest wrong answer replaces the old one', () => {
    recordMistakes([mistake('q1', 1, { chosen: 1 }), mistake('q2', 2)])
    const result = recordMistakes([mistake('q1', 7, { chosen: -1 })])
    expect(result.map(item => item.questionId)).toEqual(['q1', 'q2'])
    expect(result[0].at).toBe(7)
    expect(result[0].chosen).toBe(-1)
  })

  it('removes resolved question ids and leaves unrelated mistakes untouched', () => {
    recordMistakes([mistake('q1', 1), mistake('q2', 2), mistake('q3', 3)])
    expect(resolveMistakes(['q2']).map(item => item.questionId)).toEqual(['q3', 'q1'])
  })

  it('clears the saved mistake list', () => {
    recordMistakes([mistake('q1', 1)])
    clearMistakes()
    expect(readMistakes()).toEqual([])
  })
})

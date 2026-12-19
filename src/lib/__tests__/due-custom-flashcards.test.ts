import { describe, expect, it } from 'vitest'
import { dueCustomFlashcardCount } from '../../data/due-custom-flashcards'
import { review } from '../spaced-repetition'

describe('due custom flashcard count', () => {
  it('counts unscheduled custom cards as due', () => {
    expect(dueCustomFlashcardCount({ '1-1': [{ term: 'API', meaning: 'a' }, { term: 'HTTP', meaning: 'b' }] }, {}, Date.UTC(2026, 11, 19))).toBe(2)
  })

  it('excludes cards whose review date is in the future', () => {
    const now = Date.UTC(2026, 11, 19, 10)
    const future = review(undefined, 'easy', now)
    expect(dueCustomFlashcardCount(
      { '1-1': [{ term: 'API', meaning: 'a' }, { term: 'HTTP', meaning: 'b' }] },
      { 'flashcard:1-1:API': future },
      now,
    )).toBe(1)
  })

  it('returns lesson-scoped review marks for cards due now', async () => {
    const { dueCustomFlashcardMarks } = await import('../../data/due-custom-flashcards')
    const now = Date.UTC(2026, 11, 19, 10)
    const future = review(undefined, 'easy', now)
    expect(dueCustomFlashcardMarks(
      { '1-1': [{ term: 'API', meaning: 'a' }, { term: 'HTTP', meaning: 'b' }] },
      { 'flashcard:1-1:API': future },
      now,
    )).toEqual({ '1-1': { HTTP: 'review' } })
  })

  it('ignores malformed card data and limits through the shared normalizer', () => {
    expect(dueCustomFlashcardCount({ '1-1': [{ term: '', meaning: 'x' }, { term: 'API', meaning: 'a' }] }, {}, Date.now())).toBe(1)
  })
})

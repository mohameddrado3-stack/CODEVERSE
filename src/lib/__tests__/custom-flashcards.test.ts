import { describe, expect, it } from 'vitest'
import { addCustomFlashcard, normaliseCustomFlashcards, removeCustomFlashcard } from '../../data/custom-flashcards'

describe('local custom flashcards', () => {
  it('adds a trimmed term to the selected lesson only', () => {
    const result = addCustomFlashcard({}, '1-1', '  API  ', '  واجهة تتيح للبرامج تبادل البيانات.  ')
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.store['1-1']).toEqual([{ term: 'API', meaning: 'واجهة تتيح للبرامج تبادل البيانات.' }])
    expect(result.store['1-2']).toBeUndefined()
  })

  it('rejects missing fields, oversized fields and duplicate terms', () => {
    expect(addCustomFlashcard({}, '1-1', ' ', 'معنى')).toMatchObject({ ok: false, reason: 'missing' })
    expect(addCustomFlashcard({}, '1-1', 'a'.repeat(81), 'معنى')).toMatchObject({ ok: false, reason: 'too-long' })
    const first = addCustomFlashcard({}, '1-1', 'API', 'معنى')
    if (!first.ok) throw new Error('expected first card to be added')
    expect(addCustomFlashcard(first.store, '1-1', ' api ', 'معنى مختلف')).toMatchObject({ ok: false, reason: 'duplicate' })
  })

  it('rejects a term already present in the built-in lesson glossary', () => {
    expect(addCustomFlashcard({}, '1-1', ' api ', 'duplicate', ['API', 'HTTP'])).toMatchObject({ ok: false, reason: 'duplicate' })
  })

  it('limits each lesson to 100 custom cards', () => {
    const current = { '1-1': Array.from({ length: 100 }, (_, i) => ({ term: 'term-' + i, meaning: 'meaning' })) }
    expect(addCustomFlashcard(current, '1-1', 'extra', 'meaning')).toMatchObject({ ok: false, reason: 'limit' })
  })

  it('normalises untrusted stored data and removes duplicate or malformed entries', () => {
    const store = normaliseCustomFlashcards({
      '1-1': [
        { term: ' API ', meaning: '  definition ' },
        { term: 'api', meaning: 'duplicate' },
        { term: '', meaning: 'missing term' },
        { term: 'valid', meaning: 7 },
      ],
      bad: 'not a deck',
    })
    expect(store).toEqual({ '1-1': [{ term: 'API', meaning: 'definition' }] })
  })

  it('removes only the selected custom term', () => {
    const current = { '1-1': [{ term: 'API', meaning: 'a' }, { term: 'HTTP', meaning: 'b' }], '1-2': [{ term: 'CSS', meaning: 'c' }] }
    expect(removeCustomFlashcard(current, '1-1', 'API')).toEqual({
      '1-1': [{ term: 'HTTP', meaning: 'b' }],
      '1-2': [{ term: 'CSS', meaning: 'c' }],
    })
  })
})

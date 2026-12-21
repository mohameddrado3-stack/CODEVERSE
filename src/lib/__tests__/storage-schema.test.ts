import { describe, expect, it } from 'vitest'
import { checkShape, checksum } from '../../features/storage/logic/schema'

describe('storage schema validation', () => {
  it('accepts any value for an unregistered key to preserve forward compatibility', () => {
    expect(checkShape('codeverse-future-key-v99', 'not-json-yet')).toBeNull()
  })

  it('validates list keys without accepting object or scalar JSON', () => {
    expect(checkShape('codeverse-learning-progress-v1', '[]')).toBeNull()
    expect(checkShape('codeverse-learning-progress-v1', '{}')).toBe('not a list')
    expect(checkShape('codeverse-learning-progress-v1', '"x"')).toBe('not a list')
    expect(checkShape('codeverse-learning-progress-v1', '{broken')).toBe('unreadable JSON')
  })

  it('validates object keys and rejects arrays, null and primitive values', () => {
    expect(checkShape('codeverse-flashcards-v1', '{}')).toBeNull()
    expect(checkShape('codeverse-flashcards-v1', '[]')).toBe('not an object')
    expect(checkShape('codeverse-flashcards-v1', 'null')).toBe('not an object')
    expect(checkShape('codeverse-flashcards-v1', '5')).toBe('not an object')
  })

  it('accepts null or a record for nullable object keys only', () => {
    expect(checkShape('codeverse-local-profile-v1', 'null')).toBeNull()
    expect(checkShape('codeverse-local-profile-v1', '{}')).toBeNull()
    expect(checkShape('codeverse-local-profile-v1', '[]')).toBe('not an object')
    expect(checkShape('codeverse-local-profile-v1', 'false')).toBe('not an object')
  })

  it('accepts finite numeric text for numeric keys and rejects blank or infinite values', () => {
    expect(checkShape('codeverse-book-last-page-v1', '0')).toBeNull()
    expect(checkShape('codeverse-book-last-page-v1', '-1.5')).toBeNull()
    expect(checkShape('codeverse-book-last-page-v1', '')).toBe('not a number')
    expect(checkShape('codeverse-book-last-page-v1', 'Infinity')).toBe('not a number')
    expect(checkShape('codeverse-book-last-page-v1', 'page')).toBe('not a number')
  })
})

describe('storage checksum', () => {
  it('is deterministic for empty, ASCII, Arabic and surrogate-pair text', () => {
    expect(checksum('')).toBe('811c9dc5:0')
    expect(checksum('CODEVERSE')).toBe(checksum('CODEVERSE'))
    expect(checksum('مرحبا')).toBe(checksum('مرحبا'))
    expect(checksum('🌍')).toBe(checksum('🌍'))
    expect(checksum('a')).not.toBe(checksum('b'))
    expect(checksum('x')).toMatch(/^[0-9a-f]+:1$/)
  })
})

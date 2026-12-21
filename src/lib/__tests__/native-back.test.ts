import { describe, expect, it } from 'vitest'
import { hasCodeverseHistoryLayer } from '../../features/navigation/logic/history'

describe('CODEVERSE Android back navigation', () => {
  it('recognises an app-owned history entry with a positive integer depth', () => {
    expect(hasCodeverseHistoryLayer({ codeverseDepth: 1 })).toBe(true)
    expect(hasCodeverseHistoryLayer({ codeverseDepth: 4, other: 'kept' })).toBe(true)
  })

  it('does not treat an ordinary browser history state as an app layer', () => {
    expect(hasCodeverseHistoryLayer(null)).toBe(false)
    expect(hasCodeverseHistoryLayer(undefined)).toBe(false)
    expect(hasCodeverseHistoryLayer({ page: 'home' })).toBe(false)
    expect(hasCodeverseHistoryLayer('codeverseDepth:1')).toBe(false)
  })

  it('rejects zero, negative, fractional, and non-numeric depths', () => {
    expect(hasCodeverseHistoryLayer({ codeverseDepth: 0 })).toBe(false)
    expect(hasCodeverseHistoryLayer({ codeverseDepth: -1 })).toBe(false)
    expect(hasCodeverseHistoryLayer({ codeverseDepth: 1.5 })).toBe(false)
    expect(hasCodeverseHistoryLayer({ codeverseDepth: '1' })).toBe(false)
  })
})

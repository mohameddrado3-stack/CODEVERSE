import { describe, expect, it } from 'vitest'
import { foldArabicChar, normalizeArabic, normalizeForSearch, normalizeWithMap, stripInvisible } from '../arabic-normalize'

describe('stripInvisible', () => {
  it('removes the control and zero-width characters the extractor left behind', () => {
    expect(stripInvisible('الحوسبة\u200B السحابية\u0000')).toBe('الحوسبة السحابية')
    expect(stripInvisible('a\uFEFFb\u00ADc')).toBe('abc')
  })

  it('keeps the ordinary spaces and letters alone', () => {
    expect(stripInvisible('نص عادي')).toBe('نص عادي')
  })
})

describe('foldArabicChar', () => {
  it('folds the Arabic presentation forms back to letters', () => {
    // The book shipped these glyphs: «اﻟﺒﺮﻣﺠﺔ» instead of «البرمجة».
    expect(normalizeArabic('اﻟﺒﺮﻣﺠﺔ')).toBe('البرمجه')
    expect(normalizeForSearch('اﻟﺒﺮﻣﺠﺔ')).toBe('البرمجه')
  })

  it('drops harakat and the tatweel', () => {
    expect(normalizeForSearch('الْبَرْمَجَة')).toBe('البرمجه')
    expect(normalizeForSearch('بـــرمجة')).toBe('برمجه')
    expect(foldArabicChar('\u064B')).toBe('')
    expect(foldArabicChar('\u0640')).toBe('')
  })

  it('unifies alef, yaa, waw and taa marbuta', () => {
    expect(normalizeForSearch('أحمد')).toBe('احمد')
    expect(normalizeForSearch('إبراهيم')).toBe('ابراهيم')
    expect(normalizeForSearch('آمن')).toBe('امن')
    expect(normalizeForSearch('مصطفى')).toBe('مصطفي')
    expect(normalizeForSearch('مدرسة')).toBe('مدرسه')
    expect(normalizeForSearch('مؤمن')).toBe('مومن')
  })

  it('folds a ligature into both letters', () => {
    expect(foldArabicChar('\uFEFB')).toBe('لا')
  })
})

describe('normalizeWithMap', () => {
  it('maps every folded character back to where it came from', () => {
    const line = 'الْبَرْمَجَة'
    const { normalized, positions } = normalizeWithMap(line)
    expect(normalized).toBe('البرمجه')
    // The first folded character is the first letter of the line.
    expect(positions[0]).toBe(0)
    // The last one is the taa marbuta, the last character of the line.
    expect(positions[positions.length - 1]).toBe(line.length - 1)
    for (let index = 1; index < positions.length; index += 1) {
      expect(positions[index]).toBeGreaterThanOrEqual(positions[index - 1])
    }
  })

  it('keeps the mapping right when a ligature expands into two characters', () => {
    // U+FEFB is the single glyph for «لا»; NFKC turns it into two letters, and both
    // have to point back at the one character it came from.
    const line = '\uFEFB شيء'
    const { normalized, positions } = normalizeWithMap(line)
    expect(normalized).toBe('لاشيء')
    expect(positions.slice(0, 2)).toEqual([0, 0])
  })
})

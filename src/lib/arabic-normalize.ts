// Arabic-aware normalisation for every search the app runs.
//
// The ministry book's text was extracted from page images, and the extractor left
// three kinds of noise in it: Arabic presentation forms (U+FB50–U+FEFF, the
// shaped glyphs a PDF stores instead of letters), invisible control characters
// left by the layout engine, and inconsistent spelling of alef, yaa and taa
// marbuta. A learner typing «البرمجة» has to find a line stored as «اﻟﺒﺮﻣﺠﺔ» and a
// learner typing «احمد» has to find «أحمد», so matching runs on a folded copy of
// both sides while the display keeps the original.
//
// scripts/build-search-index.mjs uses this same module to build the index, so the
// runtime and the build cannot drift apart.

// C0/C1 controls, the bidi marks and zero-width characters, and the byte-order
// mark. The book text carries them where the extractor dropped a glyph.
const INVISIBLE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u00AD\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u206F\uFEFF]/g
// Harakat, Quranic marks, and the superscript alef.
const TASHKEEL = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g
const TATWEEL = /\u0640/g

export const stripInvisible = (value: string): string => value.replace(INVISIBLE, '')

// One character, folded. Returns '' for characters that only decorate the
// letters around them, so callers can keep their own position mapping.
export const foldArabicChar = (char: string): string => {
  const folded = stripInvisible(char.normalize('NFKC')).replace(TASHKEEL, '').replace(TATWEEL, '')
  if (!folded) return ''
  let output = ''
  for (const part of folded) {
    if (part === 'أ' || part === 'إ' || part === 'آ' || part === 'ٱ') output += 'ا'
    else if (part === 'ى' || part === 'ئ') output += 'ي'
    else if (part === 'ؤ') output += 'و'
    else if (part === 'ة') output += 'ه'
    else output += part.toLocaleLowerCase('ar')
  }
  return output
}

// The readable copy: folded letters, spaces and punctuation kept.
export function normalizeArabic(value: string): string {
  let output = ''
  for (const char of value) output += foldArabicChar(char)
  return output
}

// The matching copy: as above with the spaces dropped, because the extractor
// sometimes lost the space between two words.
export function normalizeForSearch(value: string): string {
  let output = ''
  for (const char of value) {
    const folded = foldArabicChar(char)
    if (/\s/.test(folded)) continue
    output += folded
  }
  return output
}

// The matching copy plus, for every character of it, the index of the original
// character it came from. A snippet highlights the original text, so the search
// needs to find its way back.
export function normalizeWithMap(value: string): { normalized: string; positions: number[] } {
  let normalized = ''
  const positions: number[] = []
  for (let index = 0; index < value.length; index += 1) {
    const folded = foldArabicChar(value[index])
    if (/\s/.test(folded)) continue
    for (const part of folded) {
      normalized += part
      positions.push(index)
    }
  }
  return { normalized, positions }
}

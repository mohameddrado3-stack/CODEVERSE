import { BOOK_FEATURE_ENABLED } from '../lib/book-feature'
import { appStorage } from '../lib/appStorage'
// A page reference in an answer has to reach the reader. The reader mounts
// inside the Baccalaureate screen and remembers its own page under
// codeverse-book-last-page-v1, so a citation writes that page and announces it;
// the app opens the reader at it without either component importing the other.

export const BOOK_OPEN_EVENT = 'codeverse:open-book'
export const BOOK_PAGE_EVENT = 'codeverse:book-page'
export const BOOK_LAST_PAGE_KEY = 'codeverse-book-last-page-v1'
// The ministry book ships 95 pages. A citation may not name a page that is not there.
const MAX_PAGE = 95
const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩'

export const toLatinDigits = (value: string) => value.replace(/[٠-٩]/g, digit => String(ARABIC_DIGITS.indexOf(digit)))

// A page that was asked for (a search hit, a citation, the resume card) wins over the
// remembered one, and neither may name a page past the end of the book.
export function resolveBookStartPage(requested: number | undefined, remembered: number | null): number {
  const clamp = (value: number) => Math.min(MAX_PAGE, Math.max(1, Math.round(value)))
  if (typeof requested === 'number' && Number.isInteger(requested) && requested > 0) return clamp(requested)
  if (typeof remembered === 'number' && Number.isInteger(remembered) && remembered > 0) return clamp(remembered)
  return 5
}

export function openBookAt(page: number): void {
  if (!BOOK_FEATURE_ENABLED || !Number.isFinite(page)) return
  const safe = Math.min(MAX_PAGE, Math.max(1, Math.round(page)))
  try { appStorage.setItem(BOOK_LAST_PAGE_KEY, String(safe)) } catch { /* The reader still opens at its own page. */ }
  try { window.dispatchEvent(new CustomEvent(BOOK_OPEN_EVENT, { detail: { page: safe } })) } catch { /* No window. */ }
}

// The assistant answers with the book in front of it, so an answer built from the
// book names pages. Anything that is not a plain page number is ignored rather
// than guessed at.
export function citedBookPages(answer: string, pageCount = MAX_PAGE): number[] {
  const found = new Set<number>()
  const pattern = /(?:الصفحة|صفحة|صفحات)\s*(?:PDF)?\s*(?:رقم|أرقام|الأرقام)?\s*(\d{1,3})/g
  for (const match of toLatinDigits(answer).matchAll(pattern)) {
    const page = Number(match[1])
    if (Number.isInteger(page) && page >= 1 && page <= pageCount) found.add(page)
  }
  return Array.from(found).sort((left, right) => left - right).slice(0, 6)
}

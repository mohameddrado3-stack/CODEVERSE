// The book's searchable text ships with the app (public/book-text.json), produced
// by the same pass that rendered the 95 page images. No PDF is parsed at runtime.
// This module turns that index into the two things the study layer needs: a
// search that returns the matching line, and normalisation that survives the
// Arabic presentation forms the extractor left in some pages.

export type BookLine = { page: number; text: string }
export type BookSnippet = { page: number; line: string; before: string; match: string; after: string }
export type BookIndexStatus = 'idle' | 'indexing' | 'ready' | 'unavailable'

const BOOK_TEXT_URL = '/book-text.json'

let lines: BookLine[] | null = null
let pending: Promise<BookLine[]> | null = null
let status: BookIndexStatus = 'idle'

const splitLines = (text: string): string[] => text
  .split(/\n+/)
  .map(line => line.replace(/\s+/g, ' ').trim())
  .filter(line => line.length >= 2)

async function buildIndex(): Promise<BookLine[]> {
  try {
    const response = await fetch(BOOK_TEXT_URL, { cache: 'force-cache' })
    if (!response.ok) return []
    const data: unknown = await response.json()
    if (!Array.isArray(data)) return []
    const collected: BookLine[] = []
    for (const item of data as Array<{ page?: unknown; text?: unknown }>) {
      if (typeof item?.page !== 'number' || typeof item?.text !== 'string') continue
      for (const line of splitLines(item.text)) collected.push({ page: item.page, text: line })
    }
    return collected
  } catch {
    return []
  }
}

export function bookIndexStatus(): BookIndexStatus {
  return status
}

export async function ensureBookIndex(): Promise<BookLine[]> {
  if (lines) return lines
  if (pending) return pending
  status = 'indexing'
  pending = buildIndex()
    .then(built => {
      if (built.length) {
        lines = built
        status = 'ready'
      } else {
        status = 'unavailable'
      }
      return built
    })
    .catch(() => {
      status = 'unavailable'
      return [] as BookLine[]
    })
    .finally(() => { pending = null })
  return pending
}

// Some pages carry Arabic presentation forms (U+FB50–U+FEFF) and the extractor
// left words joined. NFKC folds the forms back to base letters, and spaces are
// dropped from the matching copy so "تكنولوجيا المعلومات" still finds a line
// that lost its space.
const normalizeChar = (char: string): string => {
  const folded = char.normalize('NFKC')
  if (/[\u064B-\u065F\u0670\u0640\u200C\u200D\u200E\u200F]/.test(folded)) return ''
  if (/\s/.test(folded)) return ''
  let output = ''
  for (const part of folded) {
    if (part === 'أ' || part === 'إ' || part === 'آ') output += 'ا'
    else if (part === 'ى') output += 'ي'
    else if (part === 'ة') output += 'ه'
    else output += part.toLocaleLowerCase('ar')
  }
  return output
}

const normalizeWithMap = (value: string): { normalized: string; positions: number[] } => {
  let normalized = ''
  const positions: number[] = []
  for (let index = 0; index < value.length; index += 1) {
    const mapped = normalizeChar(value[index])
    for (const part of mapped) {
      normalized += part
      positions.push(index)
    }
  }
  return { normalized, positions }
}

export const normalizeForSearch = (value: string): string => normalizeWithMap(value).normalized

const stopWords = new Set([
  'من', 'في', 'على', 'الى', 'عن', 'هو', 'هي', 'هذا', 'هذه', 'ذلك', 'التي', 'الذي',
  'ما', 'هل', 'ثم', 'او', 'مع', 'بين', 'كان', 'كل', 'اي', 'و', 'لا',
])

const queryTerms = (query: string): string[] => {
  const words = query.split(/[^\p{L}\p{N}]+/u).map(word => normalizeWithMap(word).normalized).filter(Boolean)
  const unique = Array.from(new Set(words.filter(word => word.length >= 2 && !stopWords.has(word))))
  return unique.length ? unique : Array.from(new Set(words))
}

const snippetFor = (line: string, terms: string[]): { before: string; match: string; after: string } | null => {
  const { normalized, positions } = normalizeWithMap(line)
  if (!normalized) return null
  let best = -1
  let bestLength = 0
  for (const term of terms) {
    const found = normalized.indexOf(term)
    if (found < 0) continue
    if (best < 0 || found < best) {
      best = found
      bestLength = term.length
    }
  }
  if (best < 0) return null
  const start = positions[best]
  const end = positions[Math.min(positions.length - 1, best + bestLength - 1)] + 1
  return {
    before: line.slice(Math.max(0, start - 60), start),
    match: line.slice(start, end),
    after: line.slice(end, Math.min(line.length, end + 90)),
  }
}

export function snippetForQuery(text: string, query: string): { before: string; match: string; after: string } | null {
  const terms = queryTerms(query)
  if (!terms.length) return null
  return snippetFor(text, terms)
}

export async function searchBookLines(query: string, limit = 8): Promise<BookSnippet[]> {
  const terms = queryTerms(query)
  if (!terms.length) return []
  const indexed = await ensureBookIndex()
  if (!indexed.length) return []
  const scored: Array<{ snippet: BookSnippet; score: number; order: number }> = []
  for (let order = 0; order < indexed.length; order += 1) {
    const entry = indexed[order]
    const { normalized } = normalizeWithMap(entry.text)
    if (!normalized) continue
    let score = 0
    for (const term of terms) if (normalized.includes(term)) score += 1
    if (!score) continue
    const snippet = snippetFor(entry.text, terms)
    if (!snippet) continue
    scored.push({ snippet: { page: entry.page, line: entry.text, ...snippet }, score, order })
  }
  scored.sort((left, right) => right.score - left.score || left.snippet.page - right.snippet.page || left.order - right.order)
  const seen = new Set<string>()
  const results: BookSnippet[] = []
  for (const item of scored) {
    const key = item.snippet.page + '|' + item.snippet.line
    if (seen.has(key)) continue
    seen.add(key)
    results.push(item.snippet)
    if (results.length >= limit) break
  }
  return results
}

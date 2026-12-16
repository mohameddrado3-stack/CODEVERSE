// The book's searchable text ships with the app. Two files come out of the build
// (scripts/build-search-index.mjs): public/book-text.json, the page text with the
// Arabic presentation forms and the invisible characters cleaned out of it, and
// public/book-search-index.json, the same lines already folded for matching.
//
// Search used to build its index the first time it was asked to, which meant the
// book tab had to be opened before searching anything. The index is a build
// artefact now: the first search fetches it and nothing has to be opened first.

import { normalizeArabic, normalizeForSearch, normalizeWithMap } from '../lib/arabic-normalize'

export { normalizeForSearch } from '../lib/arabic-normalize'

export type BookLine = { page: number; text: string; normalized: string }
export type BookSnippet = { page: number; line: string; before: string; match: string; after: string }
export type BookIndexStatus = 'idle' | 'indexing' | 'ready' | 'unavailable'

const SEARCH_INDEX_URL = '/book-search-index.json'
const BOOK_TEXT_URL = '/book-text.json'

let lines: BookLine[] | null = null
let pending: Promise<BookLine[]> | null = null
let status: BookIndexStatus = 'idle'

const splitLines = (text: string): string[] => text
  .split(/\n+/)
  .map(line => line.replace(/\s+/g, ' ').trim())
  .filter(line => line.length >= 2)

type PrebuiltIndex = {
  pages?: Array<{ page?: unknown; lines?: Array<{ t?: unknown; n?: unknown }> }>
}

const fromPrebuilt = (data: PrebuiltIndex): BookLine[] => {
  const collected: BookLine[] = []
  for (const page of data.pages ?? []) {
    if (typeof page?.page !== 'number') continue
    for (const line of page.lines ?? []) {
      if (typeof line?.t !== 'string' || typeof line?.n !== 'string') continue
      if (!line.n) continue
      collected.push({ page: page.page, text: line.t, normalized: line.n })
    }
  }
  return collected
}

// The fallback keeps search working against an older cached bundle that has the
// page text but not the index. It costs what the old first-open path cost.
const fromPageText = (data: unknown): BookLine[] => {
  if (!Array.isArray(data)) return []
  const collected: BookLine[] = []
  for (const item of data as Array<{ page?: unknown; text?: unknown }>) {
    if (typeof item?.page !== 'number' || typeof item?.text !== 'string') continue
    for (const line of splitLines(item.text)) {
      const normalized = normalizeForSearch(line)
      if (normalized) collected.push({ page: item.page, text: line, normalized })
    }
  }
  return collected
}

async function buildIndex(): Promise<BookLine[]> {
  try {
    const response = await fetch(SEARCH_INDEX_URL, { cache: 'force-cache' })
    if (response.ok) {
      const built = fromPrebuilt(await response.json() as PrebuiltIndex)
      if (built.length) return built
    }
    const fallback = await fetch(BOOK_TEXT_URL, { cache: 'force-cache' })
    if (!fallback.ok) return []
    return fromPageText(await fallback.json())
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

const stopWords = new Set([
  'من', 'في', 'على', 'الى', 'عن', 'هو', 'هي', 'هذا', 'هذه', 'ذلك', 'التي', 'الذي',
  'ما', 'هل', 'ثم', 'او', 'مع', 'بين', 'كان', 'كل', 'اي', 'و', 'لا',
])

// The query is folded before it is split, so a word typed with harakat or a
// tatweel is still one word: splitting first left «الْبَرْمَجَة» in pieces and the
// search found nothing.
const queryTerms = (query: string): string[] => {
  const words = normalizeArabic(query).split(/[^\p{L}\p{N}]+/u).filter(Boolean)
  const unique = Array.from(new Set(words.filter(word => word.length >= 2 && !stopWords.has(word))))
  return unique.length ? Array.from(new Set(words)) : []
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
    if (!entry.normalized) continue
    let score = 0
    for (const term of terms) if (entry.normalized.includes(term)) score += 1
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

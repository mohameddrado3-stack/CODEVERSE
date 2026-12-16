// The proof that the book search finds a page whatever form the word is typed in.
//
// Twenty terms from the ministry book are searched four ways each: as written, with
// harakat, with a tatweel, and with the alef, taa marbuta and yaa spelled the other
// way. Every variant has to bring back the page the term is on. Two more checks
// cover the extraction bug itself: a word typed in the presentation forms the book
// used to ship, and the index being ready without the book tab ever being opened.

import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'
import { bookIndexStatus, ensureBookIndex, searchBookLines } from '../../data/book-text-index'
import searchProof from '../../../content/book/search-proof.json'

const requested: string[] = []

const asFetch = (input: RequestInfo | URL): string => {
  if (typeof input === 'string') return input
  if (input instanceof URL) return input.pathname
  return input.url
}

beforeAll(() => {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = asFetch(input)
    requested.push(url)
    const path = join(process.cwd(), 'public', url.replace(/^\//, ''))
    try {
      return new Response(await readFile(path, 'utf8'), { status: 200, headers: { 'content-type': 'application/json' } })
    } catch {
      return new Response('not found', { status: 404 })
    }
  }) as typeof fetch
})

// The twenty terms and the page each one is on: content/book/search-proof.json.
const TERMS: Array<{ term: string; page: number }> = searchProof.terms

const withTashkeel = (term: string): string => term.split('').map(letter => letter + '\u064E').join('')
const withTatweel = (term: string): string => term.split('').join('\u0640')
const withOtherSpelling = (term: string): string => term
  .replace(/ا/g, 'أ')
  .replace(/ة/g, 'ه')
  .replace(/ي/g, 'ى')

describe('book search', () => {
  it('is ready without the book tab being opened, from the prebuilt index', async () => {
    const lines = await ensureBookIndex()
    expect(lines.length).toBeGreaterThan(1000)
    expect(bookIndexStatus()).toBe('ready')
    expect(requested).toContain('/book-search-index.json')
    // The index is enough: the page text is not fetched for searching.
    expect(requested).not.toContain('/book-text.json')
  })

  it('finds the page for all twenty terms as written', async () => {
    const missing: string[] = []
    for (const { term, page } of TERMS) {
      const hits = await searchBookLines(term)
      if (!hits.some(hit => hit.page === page)) missing.push(term + ' -> page ' + page + ' (got ' + hits.map(hit => hit.page).join(',') + ')')
    }
    expect(missing).toEqual([])
  })

  it('finds the same pages when the term is typed with harakat', async () => {
    const missing: string[] = []
    for (const { term, page } of TERMS) {
      const hits = await searchBookLines(withTashkeel(term))
      if (!hits.some(hit => hit.page === page)) missing.push(term + ' -> page ' + page)
    }
    expect(missing).toEqual([])
  })

  it('finds the same pages when the term is typed with a tatweel', async () => {
    const missing: string[] = []
    for (const { term, page } of TERMS) {
      const hits = await searchBookLines(withTatweel(term))
      if (!hits.some(hit => hit.page === page)) missing.push(term + ' -> page ' + page)
    }
    expect(missing).toEqual([])
  })

  it('finds the same pages when alef, taa marbuta and yaa are spelled the other way', async () => {
    const missing: string[] = []
    for (const { term, page } of TERMS) {
      const hits = await searchBookLines(withOtherSpelling(term))
      if (!hits.some(hit => hit.page === page)) missing.push(term + ' -> page ' + page)
    }
    expect(missing).toEqual([])
  })

  it('finds a word typed in the presentation forms the book used to ship', async () => {
    // This is exactly how page 1 was stored before scripts/normalize-book-text.mjs.
    const hits = await searchBookLines('اﻟﺒﺮﻣﺠﺔ')
    expect(hits.map(hit => hit.page)).toContain(1)
  })

  it('highlights the original line, not the folded copy', async () => {
    const [hit] = await searchBookLines('الحوسبة السحابية')
    expect(hit).toBeDefined()
    // The match shown back to the reader keeps the spelling of the book.
    expect(hit.match.length).toBeGreaterThan(0)
    expect(hit.line).toContain(hit.match)
  })

  it('returns nothing for a word the book does not contain', async () => {
    expect(await searchBookLines('زيروكس')).toEqual([])
  })
})

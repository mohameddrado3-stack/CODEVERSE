// Build the book search index at build time.
//
// The app used to fold and split the whole book the first time somebody searched,
// so search stayed dead until the book tab had been opened once. The index is a
// build artefact now: this script writes public/book-search-index.json, the app
// fetches it on the first search, and no tab has to be opened first.
//
// Output shape (one entry per searchable line, no timestamps so a rerun is a
// byte-for-byte no-op and CI can diff it):
//   { version: 1, source: 'book-text.json',
//     pages: [{ page: 1, lines: [{ t: original line, n: folded line }] }] }
//
// Run: node scripts/build-search-index.mjs [--check]
//   --check  exit non-zero when the committed index is stale instead of writing.

import { readFile, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { importTypeScript } from './lib/load-ts.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '..')
const bookTextPath = join(root, 'public', 'book-text.json')
const indexPath = join(root, 'public', 'book-search-index.json')
const check = process.argv.includes('--check')

const { normalizeForSearch, stripInvisible } = await importTypeScript(join(root, 'src', 'lib', 'arabic-normalize.ts'))

const PRESENTATION_FORM = /[\uFB50-\uFDFF\uFE70-\uFEFF]/g

const splitLines = text => text
  .split(/\n+/)
  .map(line => line.replace(/\s+/g, ' ').trim())
  .filter(line => line.length >= 2)

const pages = JSON.parse(await readFile(bookTextPath, 'utf8'))
if (!Array.isArray(pages)) throw new Error('public/book-text.json is not an array of pages')

const uncleaned = pages.filter(page => typeof page?.text === 'string' && (stripInvisible(page.text).normalize('NFKC') !== page.text || PRESENTATION_FORM.test(page.text)))
if (uncleaned.length) {
  throw new Error('public/book-text.json still has presentation forms or invisible characters on pages ' + uncleaned.map(page => page.page).join(', ') + '; run node scripts/normalize-book-text.mjs --write first')
}

let lineCount = 0
const index = {
  version: 1,
  source: 'book-text.json',
  pages: pages
    .filter(page => typeof page?.page === 'number' && typeof page?.text === 'string')
    .map(page => {
      const lines = splitLines(page.text)
        .map(text => ({ t: text, n: normalizeForSearch(text) }))
        .filter(line => line.n.length > 0)
      lineCount += lines.length
      return { page: page.page, lines }
    }),
}

const serialized = JSON.stringify(index) + '\n'

if (check) {
  const current = await readFile(indexPath, 'utf8').catch(() => '')
  if (current !== serialized) {
    console.error('public/book-search-index.json is stale; run node scripts/build-search-index.mjs')
    process.exit(1)
  }
  console.log('search index is up to date: ' + index.pages.length + ' pages, ' + lineCount + ' lines')
} else {
  await writeFile(indexPath, serialized, 'utf8')
  console.log('wrote public/book-search-index.json: ' + index.pages.length + ' pages, ' + lineCount + ' lines, ' + (serialized.length / 1024).toFixed(0) + ' kB')
}

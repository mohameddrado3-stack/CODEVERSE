// The book search proof, printed.
//
// The same twenty terms and the same four spellings as the test in
// src/lib/__tests__/book-search.test.ts, run against the index the app ships and
// printed as a table, so the result can be read without opening a test report.
//
// Run: node scripts/check-book-search.mjs

import { readFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { importTypeScript } from './lib/load-ts.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '..')

globalThis.fetch = (async input => {
  const url = typeof input === 'string' ? input : input instanceof URL ? input.pathname : input.url
  try {
    return new Response(await readFile(join(root, 'public', url.replace(/^\//, '')), 'utf8'), { status: 200 })
  } catch {
    return new Response('not found', { status: 404 })
  }
})

const { searchBookLines, ensureBookIndex, bookIndexStatus } = await importTypeScript(join(root, 'src', 'data', 'book-text-index.ts'))
const proof = JSON.parse(await readFile(join(root, 'content', 'book', 'search-proof.json'), 'utf8'))

const withTashkeel = term => term.split('').map(letter => letter + '\u064E').join('')
const withTatweel = term => term.split('').join('\u0640')
const withOtherSpelling = term => term.replace(/ا/g, 'أ').replace(/ة/g, 'ه').replace(/ي/g, 'ى')

const forms = [
  ['as written', term => term],
  ['with harakat', withTashkeel],
  ['with tatweel', withTatweel],
  ['other spelling', withOtherSpelling],
]

await ensureBookIndex()
console.log('index status: ' + bookIndexStatus())

let failures = 0
console.log('term'.padEnd(22) + 'page   ' + forms.map(([name]) => name.padEnd(16)).join(''))
for (const { term, page } of proof.terms) {
  const cells = []
  for (const [, transform] of forms) {
    const query = transform(term)
    const hits = await searchBookLines(query)
    const ok = hits.some(hit => hit.page === page)
    if (!ok) failures += 1
    cells.push((ok ? 'page ' + page + ' ok' : 'MISS (' + hits.map(hit => hit.page).join(',') + ')').padEnd(16))
  }
  console.log(term.padEnd(22) + String(page).padEnd(7) + cells.join(''))
}

// The extraction bug itself: page 1 was stored in presentation forms.
const dirty = await searchBookLines('اﻟﺒﺮﻣﺠﺔ')
const dirtyOk = dirty.some(hit => hit.page === 1)
if (!dirtyOk) failures += 1
console.log('\npresentation forms (اﻟﺒﺮﻣﺠﺔ): ' + (dirtyOk ? 'finds page 1' : 'MISSED'))

console.log(failures ? '\nFAILED: ' + failures + ' search(es) missed' : '\nall ' + (proof.terms.length * forms.length + 1) + ' searches found the right page')
if (failures) process.exitCode = 1

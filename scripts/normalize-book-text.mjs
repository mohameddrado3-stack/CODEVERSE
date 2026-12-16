// The ministry book's text was extracted from page images. The extractor left
// Arabic presentation forms (U+FB50–U+FEFF) on a few pages, so «البرمجة» was
// stored as «اﻟﺒﺮﻣﺠﺔ» and no search for the word could find it, plus invisible
// control characters where a glyph was dropped.
//
// This script folds the forms back with NFKC and removes the invisible
// characters, once, and writes the result into public/book-text.json. It is
// idempotent: running it on clean text changes nothing.
//
// Run: node scripts/normalize-book-text.mjs [--write]

import { readFile, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { importTypeScript } from './lib/load-ts.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '..')
const bookTextPath = join(root, 'public', 'book-text.json')
const write = process.argv.includes('--write')

const { stripInvisible } = await importTypeScript(join(root, 'src', 'lib', 'arabic-normalize.ts'))

const PRESENTATION_FORM = /[\uFB50-\uFDFF\uFE70-\uFEFF]/g

const pages = JSON.parse(await readFile(bookTextPath, 'utf8'))
if (!Array.isArray(pages)) throw new Error('public/book-text.json is not an array of pages')

let presentationForms = 0
let invisibleCharacters = 0
const touched = []
const cleaned = pages.map(page => {
  if (typeof page?.text !== 'string') return page
  const before = page.text
  const withoutInvisible = stripInvisible(before)
  invisibleCharacters += before.length - withoutInvisible.length
  const folded = withoutInvisible.normalize('NFKC')
  const formsBefore = (before.match(PRESENTATION_FORM) ?? []).length
  if (formsBefore) {
    presentationForms += formsBefore
    touched.push(page.page)
  }
  return { ...page, text: folded }
})

console.log('pages: ' + cleaned.length)
console.log('presentation-form characters folded: ' + presentationForms + (touched.length ? ' (pages ' + touched.join(', ') + ')' : ''))
console.log('invisible characters removed: ' + invisibleCharacters)

const remaining = cleaned.reduce((total, page) => total + ((page.text ?? '').match(PRESENTATION_FORM) ?? []).length, 0)
if (remaining) throw new Error('presentation forms still present after NFKC: ' + remaining)

if (write) {
  await writeFile(bookTextPath, JSON.stringify(cleaned, null, 0) + '\n', 'utf8')
  console.log('written: public/book-text.json')
} else {
  console.log('dry run; pass --write to update public/book-text.json')
}

import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const dist = resolve(process.cwd(), 'dist')
const statusPath = join(dist, 'book-feature-status.json')
if (!existsSync(statusPath)) throw new Error('Build did not produce book-feature-status.json.')

const status = JSON.parse(readFileSync(statusPath, 'utf8'))
const assets = {
  pages: join(dist, 'book-pages'),
  text: join(dist, 'book-text.json'),
  search: join(dist, 'book-search-index.json'),
  fonts: join(dist, 'assets/standard_fonts'),
}
const pageCount = existsSync(assets.pages)
  ? readdirSync(assets.pages).filter(name => /^p-\d{2}\.webp$/.test(name)).length
  : 0

if (status.enabled === true) {
  const missing = Object.entries(assets).filter(([name, path]) => name === 'pages'
    ? pageCount !== 95
    : !existsSync(path)).map(([name]) => name)
  if (missing.length) throw new Error('Authorized book build is incomplete. Missing: ' + missing.join(', '))
  console.log('Book release gate: ENABLED after the written authorization record and both explicit build flags.')
} else if (status.enabled === false) {
  const shipped = Object.entries(assets).filter(([name, path]) => name === 'pages'
    ? pageCount > 0
    : existsSync(path)).map(([name]) => name)
  if (shipped.length) throw new Error('Book release gate is closed, but protected assets were packaged: ' + shipped.join(', '))
  console.log('Book release gate: CLOSED. No scanned pages, extracted book text, search index, or PDF standard fonts are in the production build.')
} else {
  throw new Error('Invalid book feature status marker.')
}

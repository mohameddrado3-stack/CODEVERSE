// The bundle size report: what the build weighs, against a budget that fails CI.
//
// The plan asks for the size to be tracked in CI with a limit that cannot be
// crossed. This walks dist/ after the build, groups what is in it, and compares
// the totals and the named assets against content/bundle-budget.json. A build
// that grows past the budget fails here instead of shipping and being noticed
// later.
//
// Run: node scripts/report-bundle-size.mjs [--json] [--dist DIR]

import { readdir, readFile, stat, writeFile } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'
import { dirname, extname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '..')

const argv = process.argv.slice(2)
const argValue = (name, fallback) => {
  const index = argv.indexOf(name)
  return index >= 0 && argv[index + 1] ? argv[index + 1] : fallback
}
const distDir = resolve(root, argValue('--dist', 'dist'))
const asJson = argv.includes('--json')

const budget = JSON.parse(await readFile(join(root, 'content', 'bundle-budget.json'), 'utf8'))

const walk = async dir => {
  const entries = await readdir(dir, { withFileTypes: true })
  const files = []
  for (const entry of entries) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) files.push(...await walk(path))
    else if (entry.isFile()) files.push(path)
  }
  return files
}

const kindOf = path => {
  const extension = extname(path).toLowerCase()
  if (extension === '.js' || extension === '.mjs') return 'js'
  if (extension === '.css') return 'css'
  if (extension === '.html') return 'html'
  if (extension === '.json') return 'json'
  if (['.png', '.webp', '.jpg', '.jpeg', '.svg', '.ico'].includes(extension)) return 'image'
  if (['.woff', '.woff2', '.ttf', '.otf'].includes(extension)) return 'font'
  if (['.wasm', '.whl', '.zip', '.data'].includes(extension)) return 'wasm'
  return 'other'
}

const files = await walk(distDir)
const totals = {}
const gzipTotals = {}
const rows = []

for (const path of files) {
  const info = await stat(path)
  const kind = kindOf(path)
  totals[kind] = (totals[kind] ?? 0) + info.size
  const compressible = ['js', 'css', 'html', 'json', 'svg'].includes(kind) || extname(path).toLowerCase() === '.svg'
  let gzipped = 0
  if (compressible) {
    gzipped = gzipSync(await readFile(path)).length
    gzipTotals[kind] = (gzipTotals[kind] ?? 0) + gzipped
  }
  rows.push({ path: relative(distDir, path), kind, bytes: info.size, gzipBytes: gzipped })
}

const totalBytes = Object.values(totals).reduce((sum, value) => sum + value, 0)
const gzipBytes = Object.values(gzipTotals).reduce((sum, value) => sum + value, 0)
const jsRows = rows.filter(row => row.kind === 'js').sort((left, right) => right.bytes - left.bytes)
const largestChunk = jsRows[0] ?? null

const failures = []
const check = (label, actual, limit) => {
  if (typeof limit !== 'number') return
  if (actual > limit) failures.push(label + ' is ' + actual + ' bytes, budget ' + limit)
}

check('total dist size', totalBytes, budget.maxTotalBytes)
check('javascript total', totals.js ?? 0, budget.maxJavaScriptBytes)
check('css total', totals.css ?? 0, budget.maxCssBytes)
check('largest javascript chunk', largestChunk?.bytes ?? 0, budget.maxChunkBytes)
for (const [name, limit] of Object.entries(budget.maxAssetBytes ?? {})) {
  const row = rows.find(item => item.path === name || item.path.endsWith('/' + name))
  if (!row) continue
  check(name, row.bytes, limit)
}

const report = {
  generatedFrom: 'dist',
  budget,
  totals: { bytes: totalBytes, gzipBytes, byKind: totals, gzipByKind: gzipTotals },
  largestChunk,
  assets: rows
    .filter(row => row.bytes >= 100 * 1024)
    .sort((left, right) => right.bytes - left.bytes)
    .map(row => ({ path: row.path, kind: row.kind, bytes: row.bytes, gzipBytes: row.gzipBytes })),
  failures,
}

await writeFile(join(distDir, 'bundle-size.json'), JSON.stringify(report, null, 2) + '\n', 'utf8')

if (asJson) {
  console.log(JSON.stringify(report, null, 2))
} else {
  const kb = value => (value / 1024).toFixed(1) + ' kB'
  console.log('bundle size (dist/)')
  for (const kind of Object.keys(totals).sort()) {
    console.log('  ' + kind.padEnd(8) + kb(totals[kind]).padStart(12) + (gzipTotals[kind] ? '   gzip ' + kb(gzipTotals[kind]) : ''))
  }
  console.log('  ' + 'total'.padEnd(8) + kb(totalBytes).padStart(12) + '   gzip ' + kb(gzipBytes))
  console.log('  largest chunk: ' + (largestChunk ? largestChunk.path + ' ' + kb(largestChunk.bytes) : 'none'))
  console.log('  budget: total ' + kb(budget.maxTotalBytes) + ', js ' + kb(budget.maxJavaScriptBytes) + ', chunk ' + kb(budget.maxChunkBytes))
  if (failures.length) {
    for (const failure of failures) console.error('OVER BUDGET: ' + failure)
    console.error('bundle grew past content/bundle-budget.json')
  } else {
    console.log('  within budget')
  }
}

if (failures.length) process.exitCode = 1

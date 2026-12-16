// Give the service worker a cache name that belongs to this build.
//
// The cache name used to be a hand-written `codeverse-app-v3`, which meant a new build could
// serve the previous build's files to anyone whose browser had it cached, and bumping it was a
// thing a person had to remember. The name now comes from the commit (or the clock locally), so
// every deploy gets its own cache and the old ones are dropped on activate.
import { readFileSync, writeFileSync, existsSync } from 'node:fs'

const file = new URL('../dist/sw.js', import.meta.url)
if (!existsSync(file)) {
  console.error('dist/sw.js is missing; run vite build first')
  process.exit(1)
}

const buildId = (process.env.GITHUB_SHA || '').slice(0, 12) || Date.now().toString(36)
const source = readFileSync(file, 'utf8')
const stamped = source.replace(/const CACHE_NAME = 'codeverse-app-[^']*'/, `const CACHE_NAME = 'codeverse-app-${buildId}'`)

if (stamped === source) {
  console.error("could not find CACHE_NAME in dist/sw.js")
  process.exit(1)
}

writeFileSync(file, stamped)
console.log(`service worker cache name: codeverse-app-${buildId}`)

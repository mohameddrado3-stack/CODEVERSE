// Which lesson does a page of the ministry book belong to?
//
// The book has 95 pages of extracted text and the baccalaureate curriculum has 14
// lessons in 4 chapters. Nothing in either file says which page teaches which
// lesson, so the reader cannot offer «اقرأ صفحة كذا» from inside a lesson.
//
// This script derives that map from the two texts: every lesson contributes its
// title, its terms, its objectives and its section titles as keywords, and a page
// is scored by the rare keywords it contains. Rare words decide, because
// «البيانات» appears on most pages while «الترانزستورات» does not.
//
// The map is a build artefact with a confidence value per page, not an authored
// claim: a page whose best score is below the threshold is left unmapped rather
// than guessed at, and a reviewer can check any row against the page itself.
//
// Run: node scripts/build-page-lesson-map.mjs

import { readFile, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { importTypeScript } from './lib/load-ts.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '..')
const { normalizeForSearch } = await importTypeScript(join(root, 'src', 'lib', 'arabic-normalize.ts'))

const STOPWORDS = new Set([
  'من', 'في', 'على', 'الى', 'عن', 'هو', 'هي', 'هذا', 'هذه', 'ذلك', 'التي', 'الذي', 'الذين',
  'ما', 'هل', 'ثم', 'او', 'مع', 'بين', 'كان', 'كانت', 'كل', 'اي', 'لا', 'ان', 'قد', 'كما',
  'بعد', 'قبل', 'حتى', 'لكن', 'ولا', 'ومن', 'وفي', 'عند', 'يمكن', 'يجب', 'يكون', 'تكون',
  'تم', 'يتم', 'هناك', 'حيث',
])

const tokens = value => (value.match(/[\p{L}\p{N}]{3,}/gu) ?? [])
  .map(token => normalizeForSearch(token))
  .filter(token => token.length >= 3 && !STOPWORDS.has(token))

const lessons = JSON.parse(await readFile(join(root, 'content', 'curriculum', 'baccalaureate', 'lessons.json'), 'utf8'))
const pages = JSON.parse(await readFile(join(root, 'public', 'book-text.json'), 'utf8'))

// Keyword set per lesson, with the weight each keyword carries.
const lessonKeywords = new Map()
for (const lesson of lessons) {
  const counts = new Map()
  const add = (value, weight) => {
    for (const token of tokens(value)) counts.set(token, Math.max(counts.get(token) ?? 0, weight))
  }
  add(lesson.title, 3)
  for (const term of lesson.terms) add(term.term, 2.5)
  for (const objective of lesson.objectives) add(objective, 1)
  for (const section of lesson.sections) add(section.title, 1.5)
  lessonKeywords.set(lesson.id, counts)
}

// How many lessons use a keyword at all: the rarer it is, the more it says.
const documentFrequency = new Map()
for (const counts of lessonKeywords.values()) {
  for (const token of counts.keys()) documentFrequency.set(token, (documentFrequency.get(token) ?? 0) + 1)
}
const idf = token => Math.log((lessons.length + 1) / ((documentFrequency.get(token) ?? 0) + 1)) + 1

const pageTokens = new Map()
for (const page of pages) {
  if (typeof page?.page !== 'number' || typeof page?.text !== 'string') continue
  pageTokens.set(page.page, new Set(tokens(page.text)))
}

const MIN_SCORE = 6
// A keyword-only match has to be strong: the cover and the credits page share
// words with the first lesson and would otherwise be mapped to it.
const MIN_KEYWORD_CONFIDENCE = 0.6
const MAX_LESSONS_PER_PAGE = 2

// The book prints the lesson number in the running header of every lesson page
// («— 1-1تطور تكنولوجيا المعلومات…»). That is the book saying which lesson the
// page teaches, so it wins over any keyword score.
const lessonIds = new Set(lessons.map(lesson => lesson.id))
const headerLesson = text => {
  const head = text.slice(0, 160)
  for (const match of head.matchAll(/(?:^|\s|—)\s*([1-4])\s*-\s*([1-4])\s*(?=[^\d-]|$)/g)) {
    const id = match[1] + '-' + match[2]
    if (lessonIds.has(id)) return id
  }
  return null
}

const entries = []
const unmapped = []
for (const page of pages) {
  if (typeof page?.page !== 'number') continue
  const header = headerLesson(page.text)
  if (header) {
    entries.push({ page: page.page, lessons: [header], confidence: 1, source: 'header' })
    continue
  }
  const found = pageTokens.get(page.page) ?? new Set()
  const scores = []
  for (const [lessonId, keywords] of lessonKeywords) {
    let score = 0
    let hits = 0
    for (const [token, weight] of keywords) {
      if (!found.has(token)) continue
      score += weight * idf(token)
      hits += 1
    }
    if (hits >= 2) scores.push({ lessonId, score, hits })
  }
  scores.sort((left, right) => right.score - left.score)
  const best = scores[0]
  if (!best || best.score < MIN_SCORE) {
    unmapped.push(page.page)
    entries.push({ page: page.page, lessons: [], source: 'unmapped' })
    continue
  }
  const confidence = Math.round(Math.min(0.9, best.score / 30) * 100) / 100
  if (confidence < MIN_KEYWORD_CONFIDENCE) {
    unmapped.push(page.page)
    entries.push({ page: page.page, lessons: [], source: 'unmapped' })
    continue
  }
  const keep = scores
    .filter(item => item.score >= best.score * 0.6 && item.score >= MIN_SCORE)
    .slice(0, MAX_LESSONS_PER_PAGE)
  entries.push({
    page: page.page,
    lessons: keep.map(item => item.lessonId),
    confidence,
    source: 'keywords',
  })
}

const mapped = entries.filter(entry => entry.lessons.length)
const map = {
  version: 1,
  source: 'derived from public/book-text.json and content/curriculum/baccalaureate/lessons.json',
  method: 'rare-keyword overlap between each page and each lesson title, terms, objectives and section titles; pages below the score threshold stay unmapped',
  threshold: MIN_SCORE,
  pages: entries,
}

await writeFile(join(root, 'content', 'book', 'page-lesson-map.json'), JSON.stringify(map, null, 2) + '\n', 'utf8')
console.log('pages: ' + entries.length + ', mapped: ' + mapped.length + ', unmapped: ' + unmapped.length)
const perLesson = new Map()
for (const entry of mapped) for (const lessonId of entry.lessons) perLesson.set(lessonId, (perLesson.get(lessonId) ?? 0) + 1)
console.log('pages per lesson: ' + [...perLesson.entries()].sort((left, right) => String(left[0]).localeCompare(String(right[0]))).map(([id, count]) => id + '=' + count).join(' '))
console.log('unmapped pages: ' + unmapped.join(', '))

// Splits the per-phase lesson files into one file per course, plus a small index.
//
// The curriculum used to be nine phase files keyed by course id, and opening a single track pulled
// all nine (about 780 kB of lesson JSON). One track now pulls one file. The index carries the
// course metadata and the lesson ids only, which is what the academy list needs to draw its cards
// and progress bars without loading a single lesson body.
//
// Run with --check to verify the generated files match the phase sources (used in CI).

import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = new URL('..', import.meta.url).pathname
const CONTENT = join(ROOT, 'content/curriculum')
const OUT = join(CONTENT, 'lessons/by-course')
const INDEX = join(CONTENT, 'index.json')

const read = path => JSON.parse(readFileSync(path, 'utf8'))

const courses = read(join(CONTENT, 'courses.json'))
const packs = ['foundation', 'packs', 'advanced-packs', 'phase-one', 'phase-two', 'phase-three', 'phase-four', 'phase-five', 'phase-six', 'phase-seven', 'phase-eight', 'phase-nine-js', 'phase-nine-react', 'phase-nine-node']
  .map(name => read(join(CONTENT, 'lessons', `${name}.json`)))

// Same order full-curriculum.ts assembles them in: foundation, then each pack in turn.
const byCourse = new Map(courses.map(course => [course.id, []]))
for (const pack of packs) {
  for (const [courseId, lessons] of Object.entries(pack)) {
    if (!byCourse.has(courseId)) continue
    byCourse.get(courseId).push(...lessons)
  }
}

const index = courses.map(course => ({
  id: course.id,
  name: course.name,
  category: course.category,
  level: course.level,
  description: course.description,
  prerequisites: course.prerequisites,
  roadmap: course.roadmap,
  lessonIds: byCourse.get(course.id).map(lesson => lesson.id),
}))

const files = new Map()
for (const [courseId, lessons] of byCourse) {
  files.set(join(OUT, `${courseId}.json`), JSON.stringify({ id: courseId, lessons }, null, 0) + '\n')
}
files.set(INDEX, JSON.stringify({ courses: index, lessonCount: index.reduce((total, course) => total + course.lessonIds.length, 0) }, null, 0) + '\n')

if (process.argv.includes('--check')) {
  let stale = 0
  for (const [path, contents] of files) {
    let current = null
    try { current = readFileSync(path, 'utf8') } catch { /* missing counts as stale */ }
    if (current !== contents) { console.error('stale: ' + path.replace(ROOT, '')); stale += 1 }
  }
  if (stale) { console.error(`${stale} generated curriculum files are out of date; run npm run content:split`); process.exit(1) }
  console.log(`curriculum split is up to date: ${index.length} courses, ${files.size - 1} course files`)
} else {
  mkdirSync(OUT, { recursive: true })
  const expected = new Set(files.keys())
  for (const name of readdirSync(OUT)) {
    const path = join(OUT, name)
    if (!expected.has(path)) rmSync(path)
  }
  for (const [path, contents] of files) writeFileSync(path, contents)
  console.log(`wrote ${files.size - 1} course files and index.json: ${index.length} courses, ${index.reduce((n, c) => n + c.lessonIds.length, 0)} lessons`)
}

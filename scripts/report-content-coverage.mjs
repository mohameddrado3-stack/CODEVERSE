import { readFile, readdir, mkdir, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const readJson = async path => JSON.parse(await readFile(join(root, path), 'utf8'))
const lessonDir = join(root, 'content/curriculum/lessons')
const packFiles = (await readdir(lessonDir)).filter(name => name.endsWith('.json')).sort()
const lessons = []

for (const file of packFiles) {
  const data = await readJson('content/curriculum/lessons/' + file)
  for (const [courseId, entries] of Object.entries(data)) {
    for (const lesson of entries ?? []) {
      lessons.push({ id: lesson.id, title: lesson.title, courseId, family: 'language' })
    }
  }
}

for (const lesson of await readJson('content/curriculum/baccalaureate/lessons.json')) {
  lessons.push({ id: lesson.id, title: lesson.title, courseId: 'baccalaureate', family: 'baccalaureate' })
}

const cyber = await readJson('content/curriculum/cyber.json')
for (const track of cyber.tracks ?? []) {
  for (const lesson of track.lessons ?? []) {
    lessons.push({ id: lesson.id, title: lesson.title, courseId: track.id, family: 'cyber' })
  }
}

const readiness = await readJson('content/curriculum/readiness.json')
const readyIds = new Set(readiness.available ?? [])
const questionBank = await readJson('content/questions/bank.json')
const counts = new Map(lessons.map(lesson => [lesson.id, 0]))
let questionsWithoutDirectLessonLink = 0
for (const question of questionBank) {
  if (!Array.isArray(question.lessonIds) || question.lessonIds.length === 0) {
    questionsWithoutDirectLessonLink += 1
    continue
  }
  for (const id of question.lessonIds) if (counts.has(id)) counts.set(id, counts.get(id) + 1)
}

const distribution = entries => ({
  zero: entries.filter(count => count === 0).length,
  one: entries.filter(count => count === 1).length,
  twoToFour: entries.filter(count => count >= 2 && count <= 4).length,
  fiveOrMore: entries.filter(count => count >= 5).length,
})
const allCounts = lessons.map(lesson => counts.get(lesson.id) ?? 0)
const readyLessons = lessons.filter(lesson => readyIds.has(lesson.id))
const readyCounts = readyLessons.map(lesson => counts.get(lesson.id) ?? 0)
const report = {
  reportVersion: 1,
  source: {
    lessonPackFiles: packFiles,
    readinessManifest: 'content/curriculum/readiness.json',
    questionBank: 'content/questions/bank.json',
  },
  totals: {
    languageLessons: lessons.filter(lesson => lesson.family === 'language').length,
    baccalaureateLessons: lessons.filter(lesson => lesson.family === 'baccalaureate').length,
    cyberLessons: lessons.filter(lesson => lesson.family === 'cyber').length,
    allLessons: lessons.length,
    readyLessons: readyLessons.length,
    incompleteLessons: lessons.length - readyLessons.length,
    questions: questionBank.length,
    questionsWithoutDirectLessonLink: questionsWithoutDirectLessonLink,
  },
  target: { questionsPerLesson: 5 },
  allLessonCoverage: {
    belowFive: allCounts.filter(count => count < 5).length,
    distribution: distribution(allCounts),
  },
  readyLessonCoverage: {
    belowFive: readyCounts.filter(count => count < 5).length,
    meetingTarget: readyCounts.filter(count => count >= 5).length,
    distribution: distribution(readyCounts),
  },
  lessons: lessons.map(lesson => ({
    ...lesson,
    ready: readyIds.has(lesson.id),
    linkedQuestions: counts.get(lesson.id) ?? 0,
    additionalQuestionsToTarget: Math.max(0, 5 - (counts.get(lesson.id) ?? 0)),
  })).sort((a, b) => (a.family < b.family ? -1 : a.family > b.family ? 1 : 0) || (a.courseId < b.courseId ? -1 : a.courseId > b.courseId ? 1 : 0) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)),
}

if (readiness.total !== undefined && readiness.total !== report.totals.allLessons) {
  throw new Error('Readiness total does not match the lesson inventory.')
}
if (readiness.available?.length !== report.totals.readyLessons) {
  throw new Error('Readiness available count does not match the lesson inventory.')
}

const target = join(root, 'content/reports/question-coverage.json')
const serialized = JSON.stringify(report, null, 2) + '\n'
if (process.argv.includes('--check')) {
  const existingText = await readFile(target, 'utf8').catch(() => '')
  let existing
  try { existing = JSON.parse(existingText) } catch { existing = null }
  const sortLessons = value => ({
    ...value,
    lessons: Array.isArray(value?.lessons) ? [...value.lessons].sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0) : [],
  })
  const current = existing && JSON.stringify(sortLessons(existing)) === JSON.stringify(sortLessons(report))
  if (!current) {
    console.error('Question coverage report is stale. Run npm run content:coverage -- --write and commit the updated report.')
    process.exitCode = 1
  } else console.log('Question coverage report is current.')
} else if (process.argv.includes('--write')) {
  await mkdir(dirname(target), { recursive: true })
  await writeFile(target, serialized, 'utf8')
  console.log('Wrote content/reports/question-coverage.json')
} else {
  console.log(JSON.stringify(report, null, 2))
}
console.log(JSON.stringify({
  lessons: report.totals.allLessons,
  ready: report.totals.readyLessons,
  questions: report.totals.questions,
  allLessonsBelowFive: report.allLessonCoverage.belowFive,
  readyLessonsBelowFive: report.readyLessonCoverage.belowFive,
}, null, 2))

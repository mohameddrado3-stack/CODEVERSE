// One-time migration: the curricula and the question bank leave the bundled
// TypeScript modules and become reviewable JSON under content/.
//
// The modules under src/data keep their paths and their exported names, because
// vite.config.ts groups chunks by those paths and the app imports them lazily.
// Only their bodies change: they load the JSON from content/ instead of
// declaring it inline.
//
// Run: node scripts/migrate-content.mjs
//
// It is safe to run again: it rewrites content/ from the current src/data
// modules. Once those modules are loaders this script is historical and stops
// being useful, which is why it is not part of the build.

import { build } from 'esbuild'
import { mkdir, readFile, writeFile, rm } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '..')
const dataDir = join(root, 'src', 'data')
const contentDir = join(root, 'content')
const tmpDir = join(root, '.migrate-tmp')

const writeJson = async (path, value) => {
  await mkdir(dirname(path), { recursive: true })
  await writeFile(path, JSON.stringify(value, null, 2) + '\n', 'utf8')
  return path
}

// esbuild bundles a module so the migration reads the same values the app reads,
// including the helper functions that build lessons from compact literals.
async function loadModule(name) {
  const out = join(tmpDir, name + '.mjs')
  await build({
    entryPoints: [join(dataDir, name + '.ts')],
    outfile: out,
    bundle: true,
    format: 'esm',
    platform: 'neutral',
    target: 'es2022',
    logLevel: 'error',
  })
  return import(pathToFileURL(out).href + '?t=' + Date.now())
}

// The baccalaureate extensions keep their merge table private. Copy the module,
// export the table, and bundle the copy so the data can be moved to JSON while
// the merge logic stays in TypeScript.
async function loadPrivateExport(file, exportName) {
  const source = await readFile(join(dataDir, file + '.ts'), 'utf8')
  const patched = source.replace(
    new RegExp('^const ' + exportName + ':', 'm'),
    'export const ' + exportName + ':',
  )
  if (patched === source) throw new Error('could not expose ' + exportName + ' in ' + file)
  const patchedPath = join(tmpDir, file + '.patched.ts')
  await writeFile(patchedPath, patched, 'utf8')
  const out = join(tmpDir, file + '.patched.mjs')
  await build({
    entryPoints: [patchedPath],
    outfile: out,
    bundle: true,
    format: 'esm',
    platform: 'neutral',
    target: 'es2022',
    logLevel: 'error',
  })
  const mod = await import(pathToFileURL(out).href + '?t=' + Date.now())
  return mod[exportName]
}

const text = value => String(value ?? '').replace(/\s+/g, ' ').trim()

// Question text is what makes two questions the same question for a learner.
// Ids are not enough: the same quiz was copied into several lessons.
const arabicFold = value => text(value)
  .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
  .replace(/[إأآ]/g, 'ا')
  .replace(/ى/g, 'ي')
  .replace(/ة/g, 'ه')

// Two questions with the same wording are the same question for a learner even
// when the distractors were reworded, which is how the cumulative exams ended up
// asking one thing twice. The bank keeps the first record and lists every lesson
// whose quiz asks it.
const questionKey = question => arabicFold(question.question)

async function main() {
  await rm(tmpDir, { recursive: true, force: true })
  await mkdir(tmpDir, { recursive: true })

  const [languageCurriculum, packs, advanced, library, cyber, bac, chapters] = await Promise.all([
    loadModule('language-curriculum'),
    loadModule('lesson-packs'),
    loadModule('advanced-lesson-packs'),
    loadModule('course-library'),
    loadModule('cyber-academy-curriculum'),
    loadModule('baccalaureate-curriculum'),
    loadModule('baccalaureate-curriculum'),
  ])
  const extensionTable = await loadPrivateExport('baccalaureate-curriculum-extensions', 'extensions')

  const phaseNames = ['one', 'two', 'three', 'four', 'five', 'six', 'seven']
  const phases = {}
  for (const name of phaseNames) phases[name] = await loadModule('curriculum-phase-' + name)
  const baseBank = await loadModule('assessment-bank')

  const report = []

  // 1. Courses and their first lessons, split apart.
  const courses = languageCurriculum.languageCourses.map(course => ({
    id: course.id,
    name: course.name,
    category: course.category,
    level: course.level,
    description: course.description,
    prerequisites: course.prerequisites,
    roadmap: course.roadmap,
  }))
  const foundationLessons = Object.fromEntries(
    languageCurriculum.languageCourses
      .filter(course => course.lessons.length)
      .map(course => [course.id, course.lessons]),
  )
  await writeJson(join(contentDir, 'curriculum', 'courses.json'), courses)
  await writeJson(join(contentDir, 'curriculum', 'lessons', 'foundation.json'), foundationLessons)
  report.push('courses: ' + courses.length + ', foundation lessons: ' + Object.values(foundationLessons).flat().length)

  // 2. The lesson packs.
  const lessonFiles = new Map()
  lessonFiles.set('foundation', foundationLessons)
  lessonFiles.set('packs', packs.additionalLessons)
  lessonFiles.set('advanced-packs', advanced.advancedLessons)
  for (const name of phaseNames) {
    const key = 'phase' + name.charAt(0).toUpperCase() + name.slice(1) + 'Lessons'
    lessonFiles.set('phase-' + name, phases[name][key])
  }
  for (const [name, value] of lessonFiles) {
    await writeJson(join(contentDir, 'curriculum', 'lessons', name + '.json'), value)
    if (name.startsWith('phase-')) report.push(name + ' lessons: ' + Object.values(value).flat().length)
  }

  // 3. The course library (modules and references).
  await writeJson(join(contentDir, 'curriculum', 'library.json'), library.courseLibrary)

  // 4. The cyber academy.
  await writeJson(join(contentDir, 'curriculum', 'cyber.json'), {
    tracks: cyber.cyberTracks,
    references: cyber.cyberReferences,
  })
  report.push('cyber tracks: ' + cyber.cyberTracks.length + ', cyber lessons: ' + cyber.cyberTracks.reduce((total, track) => total + track.lessons.length, 0))

  // 5. The baccalaureate curriculum and its extensions.
  await writeJson(join(contentDir, 'curriculum', 'baccalaureate', 'lessons.json'), bac.baccalaureateLessons)
  await writeJson(join(contentDir, 'curriculum', 'baccalaureate', 'chapters.json'), chapters.schoolChapters)
  await writeJson(join(contentDir, 'curriculum', 'baccalaureate', 'extensions.json'), extensionTable)
  report.push('baccalaureate lessons: ' + bac.baccalaureateLessons.length + ', chapters: ' + chapters.schoolChapters.length)

  // 6. The question bank: the hand-written questions plus the ones the phase
  //    lessons carry in their quizzes, now materialised with tags and a lesson
  //    link so the validator can prove the two never drift apart.
  const lessonsByCourse = new Map()
  for (const file of lessonFiles.values()) {
    for (const [courseId, lessons] of Object.entries(file)) {
      if (!lessonsByCourse.has(courseId)) lessonsByCourse.set(courseId, [])
      lessonsByCourse.get(courseId).push(...lessons)
    }
  }

  const tagged = []
  const seen = new Map()
  const merged = []
  const addQuestion = (question, origin, lessonId) => {
    const key = questionKey(question)
    const existing = seen.get(key)
    if (existing) {
      if (lessonId && !existing.lessonIds.includes(lessonId)) existing.lessonIds.push(lessonId)
      merged.push({ kept: existing.id, dropped: origin, question: text(question.question).slice(0, 80) })
      return
    }
    const entry = {
      id: question.id,
      courseId: question.courseId,
      difficulty: question.difficulty,
      topic: question.topic,
      skill: question.skill,
      lessonIds: lessonId ? [lessonId] : [],
      origin,
      question: question.question,
      options: question.options,
      answer: question.answer,
      explanation: question.explanation,
    }
    seen.set(key, entry)
    tagged.push(entry)
  }

  for (const question of baseBank.assessmentQuestions) {
    addQuestion({
      ...question,
      topic: question.courseId,
      skill: question.courseId,
    }, 'base', null)
  }

  const difficultyFromLevel = { 'أساسي': 'easy', 'متوسط': 'medium', 'عليا': 'hard' }
  for (const [courseId, lessons] of lessonsByCourse) {
    lessons.forEach((lesson, index) => {
      const quiz = lesson.quiz
      if (!quiz) return
      addQuestion({
        id: courseId + '-lesson-' + lesson.id + '-' + (index + 1),
        courseId,
        difficulty: lesson.stage === 'متقدم' || lesson.stage === 'مشروع' ? 'hard' : 'medium',
        topic: lesson.moduleId ?? courseId,
        skill: courseId,
        question: quiz.question,
        options: quiz.options,
        answer: quiz.answer,
        explanation: quiz.explanation,
      }, 'lesson-quiz', lesson.id)
    })
  }
  for (const track of cyber.cyberTracks) {
    for (const lesson of track.lessons) {
      addQuestion({
        id: 'cyber-' + lesson.id,
        courseId: 'cyber',
        difficulty: 'medium',
        topic: track.id,
        skill: 'cyber',
        question: lesson.quiz.question,
        options: lesson.quiz.options,
        answer: lesson.quiz.answer,
        explanation: lesson.quiz.explanation,
      }, 'cyber-quiz', lesson.id)
    }
  }
  for (const lesson of bac.baccalaureateLessons) {
    lesson.mcq.forEach((question, index) => {
      addQuestion({
        id: question.id || 'bac-' + lesson.id + '-m' + (index + 1),
        courseId: 'baccalaureate',
        difficulty: difficultyFromLevel[question.level] ?? 'medium',
        topic: 'chapter-' + lesson.chapter,
        skill: 'baccalaureate',
        question: question.prompt,
        options: question.options ?? [],
        answer: question.answerIndex ?? -1,
        explanation: question.explanation,
      }, 'baccalaureate-quiz', lesson.id)
    })
  }

  await writeJson(join(contentDir, 'questions', 'bank.json'), tagged)
  report.push('questions: ' + tagged.length + ' kept, ' + merged.length + ' merged as duplicates of an earlier question')

  await rm(tmpDir, { recursive: true, force: true })

  console.log(report.join('\n'))
  if (merged.length) {
    const sample = merged.slice(0, 12).map(item => '  ' + item.dropped + ' -> kept ' + item.kept + '  | ' + item.question)
    console.log('duplicates merged (first 12):\n' + sample.join('\n'))
  }
}

main().catch(error => {
  console.error(error)
  process.exit(1)
})

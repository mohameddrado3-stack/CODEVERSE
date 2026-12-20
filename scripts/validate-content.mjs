// Content validation: the gate CI runs on every push.
//
// The curricula and the question bank are JSON under content/ now, which makes
// them reviewable but also makes it possible to ship a lesson with no quiz, a
// question whose answer points past its options, a lesson that links to a module
// that no longer exists, or the same question twice. This script checks all of
// that, and the readiness manifest so a lesson cannot silently lose a part it
// used to have.
//
// Run: node scripts/validate-content.mjs [--content DIR] [--book-text FILE] [--json] [--report FILE]
//   --content     directory holding the content tree (default: content)
//   --book-text   the shipped book text (default: public/book-text.json)
//   --json        machine-readable result on stdout
//   --report      also write the result as JSON to this path
//
// Exit code 1 means at least one error. Warnings never fail the run.

import { readdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import Ajv from 'ajv/dist/2020.js'
import { importTypeScript } from './lib/load-ts.mjs'
import { computeReadiness } from './lib/readiness.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '..')

const argv = process.argv.slice(2)
const argValue = (name, fallback) => {
  const index = argv.indexOf(name)
  return index >= 0 && argv[index + 1] ? argv[index + 1] : fallback
}
const contentDir = resolve(root, argValue('--content', 'content'))
const bookTextPath = resolve(root, argValue('--book-text', 'public/book-text.json'))
const asJson = argv.includes('--json')
const reportPath = argValue('--report', null)

const { normalizeForSearch, stripInvisible } = await importTypeScript(join(root, 'src', 'lib', 'arabic-normalize.ts'))

const errors = []
const warnings = []
const stats = {}

const fail = (code, file, path, message) => errors.push({ code, file, path, message })
const warn = (code, file, path, message) => warnings.push({ code, file, path, message })

const readJson = async path => {
  try {
    return JSON.parse(await readFile(path, 'utf8'))
  } catch (error) {
    fail('E_READ', path, '', 'cannot read or parse: ' + error.message)
    return null
  }
}

const ajv = new Ajv({ allErrors: true, strict: false })
const compile = async name => {
  const schema = await readJson(join(root, 'content', 'schema', name))
  return schema ? ajv.compile(schema) : null
}

const validateWith = (validate, file, data) => {
  if (!validate || data === null) return
  if (validate(data)) return
  for (const error of validate.errors ?? []) {
    fail('E_SCHEMA', file, error.instancePath || '/', error.message ?? 'schema violation')
  }
}

// A lesson's text is the same lesson whether or not a diacritic was typed.
const textKey = value => normalizeForSearch(String(value ?? '')).replace(/[^\p{L}\p{N}]/gu, '')

const isNonEmpty = value => typeof value === 'string' && value.trim().length > 0
const isFilled = value => Array.isArray(value) && value.some(item => isNonEmpty(typeof item === 'string' ? item : item?.title ?? item?.term ?? item?.prompt))

async function main() {
  const [
    courseSchema, lessonSchema, librarySchema, schoolLessonSchema,
    chaptersSchema, cyberSchema, questionSchema, pageMapSchema,
  ] = await Promise.all([
    compile('course.schema.json'), compile('lesson.schema.json'), compile('library.schema.json'),
    compile('school-lesson.schema.json'), compile('chapters.schema.json'), compile('cyber.schema.json'),
    compile('question.schema.json'), compile('page-lesson-map.schema.json'),
  ])

  const coursesPath = join(contentDir, 'curriculum', 'courses.json')
  const courses = await readJson(coursesPath)
  validateWith(courseSchema, coursesPath, courses)

  const libraryPath = join(contentDir, 'curriculum', 'library.json')
  const library = await readJson(libraryPath)
  validateWith(librarySchema, libraryPath, library)

  const bacPath = join(contentDir, 'curriculum', 'baccalaureate', 'lessons.json')
  const bacLessons = await readJson(bacPath)
  validateWith(schoolLessonSchema, bacPath, bacLessons)

  const chaptersPath = join(contentDir, 'curriculum', 'baccalaureate', 'chapters.json')
  const chapters = await readJson(chaptersPath)
  validateWith(chaptersSchema, chaptersPath, chapters)

  const extensionsPath = join(contentDir, 'curriculum', 'baccalaureate', 'extensions.json')
  const extensions = await readJson(extensionsPath)

  const cyberPath = join(contentDir, 'curriculum', 'cyber.json')
  const cyber = await readJson(cyberPath)
  validateWith(cyberSchema, cyberPath, cyber)

  const bankPath = join(contentDir, 'questions', 'bank.json')
  const bank = await readJson(bankPath)
  validateWith(questionSchema, bankPath, bank)

  const pageMapPath = join(contentDir, 'book', 'page-lesson-map.json')
  const pageMap = await readJson(pageMapPath)
  validateWith(pageMapSchema, pageMapPath, pageMap)

  // Lesson packs: every JSON file under content/curriculum/lessons/.
  const lessonPacks = new Map()
  const lessonsDir = join(contentDir, 'curriculum', 'lessons')
  const packNames = (await readdir(lessonsDir).catch(() => []))
    .filter(name => name.endsWith('.json'))
    .map(name => name.slice(0, -'.json'.length))
    .sort()
  for (const name of packNames) {
    const file = join(contentDir, 'curriculum', 'lessons', name + '.json')
    const data = await readJson(file)
    validateWith(lessonSchema, file, data)
    if (data && typeof data === 'object' && !Array.isArray(data)) lessonPacks.set(name, { file, data })
  }
  if (!lessonPacks.size) fail('E_READ', join(contentDir, 'curriculum', 'lessons'), '', 'no lesson packs found')

  // ---- unique ids -------------------------------------------------------
  const courseIds = new Set()
  for (const course of courses ?? []) {
    if (courseIds.has(course.id)) fail('E_DUPLICATE_ID', coursesPath, course.id, 'duplicate course id')
    courseIds.add(course.id)
  }

  const lessonIds = new Set()
  const lessonById = new Map()
  const lessonCountByCourse = new Map()
  const lessonTitlesByCourse = new Map()
  let lessonCount = 0
  for (const { file, data } of lessonPacks.values()) {
    for (const [courseId, lessons] of Object.entries(data)) {
      for (const lesson of lessons ?? []) {
        lessonCount += 1
        lessonCountByCourse.set(courseId, (lessonCountByCourse.get(courseId) ?? 0) + 1)
        if (lessonIds.has(lesson.id)) fail('E_DUPLICATE_ID', file, lesson.id, 'duplicate lesson id')
        lessonIds.add(lesson.id)
        const titleKey = textKey(lesson.title)
        if (titleKey) {
          const titles = lessonTitlesByCourse.get(courseId) ?? new Map()
          if (titles.has(titleKey)) {
            fail('E_DUPLICATE_LESSON_TITLE', file, lesson.id, 'same lesson title as ' + titles.get(titleKey) + ' in course ' + courseId)
          } else {
            titles.set(titleKey, lesson.id)
          }
          lessonTitlesByCourse.set(courseId, titles)
        }
        lessonById.set(lesson.id, { courseId, lesson, file })
      }
    }
  }
  stats.lessons = lessonCount
  const trackLessonCounts = (courses ?? []).map(course => lessonCountByCourse.get(course.id) ?? 0)
  if (trackLessonCounts.length >= 14) {
    stats.minimumLessonsPerCourse = Math.min(...trackLessonCounts)
    for (const course of courses) {
      const count = lessonCountByCourse.get(course.id) ?? 0
      if (count < 25) {
        fail('E_COURSE_LESSON_TARGET', coursesPath, course.id, 'has ' + count + ' distinct lesson records; every language/technology track must have at least 25')
      }
    }
  }

  const moduleIdsByCourse = new Map()
  for (const entry of library ?? []) {
    const seen = new Set()
    for (const module of entry.modules ?? []) {
      if (seen.has(module.id)) fail('E_DUPLICATE_ID', libraryPath, entry.courseId + '/' + module.id, 'duplicate module id in this course')
      seen.add(module.id)
    }
    moduleIdsByCourse.set(entry.courseId, seen)
  }

  const bacIds = new Set()
  for (const lesson of bacLessons ?? []) {
    if (bacIds.has(lesson.id)) fail('E_DUPLICATE_ID', bacPath, lesson.id, 'duplicate baccalaureate lesson id')
    bacIds.add(lesson.id)
  }

  const cyberLessonIds = new Set()
  for (const track of cyber?.tracks ?? []) {
    for (const lesson of track.lessons ?? []) {
      if (cyberLessonIds.has(lesson.id)) fail('E_DUPLICATE_ID', cyberPath, lesson.id, 'duplicate cyber lesson id')
      cyberLessonIds.add(lesson.id)
    }
  }

  const questionIds = new Set()
  for (const question of bank ?? []) {
    if (questionIds.has(question.id)) fail('E_DUPLICATE_ID', bankPath, question.id, 'duplicate question id')
    questionIds.add(question.id)
  }

  // ---- cross-links ------------------------------------------------------
  const libraryCourses = new Set((library ?? []).map(entry => entry.courseId))
  for (const entry of library ?? []) {
    if (!courseIds.has(entry.courseId)) fail('E_LIBRARY_COURSE', libraryPath, entry.courseId, 'library entry names a course that is not in courses.json')
  }
  // A course without modules leaves its lessons with nothing to link to.
  for (const course of courses ?? []) {
    if (!libraryCourses.has(course.id)) fail('E_COURSE_NO_LIBRARY', coursesPath, course.id, 'course has no entry in library.json, so its lessons cannot name a module')
  }

  for (const { file, data } of lessonPacks.values()) {
    for (const [courseId, lessons] of Object.entries(data)) {
      if (!courseIds.has(courseId)) fail('E_LESSON_COURSE', file, courseId, 'lesson pack is keyed by a course that is not in courses.json')
      for (const lesson of lessons ?? []) {
        if (!lesson.moduleId) continue
        const modules = moduleIdsByCourse.get(courseId)
        if (!modules || !modules.has(lesson.moduleId)) {
          fail('E_LESSON_MODULE', file, lesson.id, 'moduleId "' + lesson.moduleId + '" is not a module of course "' + courseId + '"')
        }
      }
    }
  }

  const chapterIds = new Set((chapters ?? []).map(chapter => chapter.id))
  const lessonsInChapters = new Map()
  for (const chapter of chapters ?? []) {
    for (const lessonId of chapter.lessons ?? []) {
      if (!bacIds.has(lessonId)) fail('E_CHAPTER_LESSON', chaptersPath, String(chapter.id), 'chapter lists lesson "' + lessonId + '" which does not exist')
      if (lessonsInChapters.has(lessonId)) fail('E_CHAPTER_LESSON', chaptersPath, lessonId, 'lesson is listed in more than one chapter')
      lessonsInChapters.set(lessonId, chapter.id)
    }
  }
  for (const lesson of bacLessons ?? []) {
    if (!chapterIds.has(lesson.chapter)) {
      fail('E_CHAPTER_LESSON', bacPath, lesson.id, 'chapter ' + lesson.chapter + ' is not in chapters.json')
      continue
    }
    const chapter = (chapters ?? []).find(item => item.id === lesson.chapter)
    if (chapter && !chapter.lessons.includes(lesson.id)) {
      fail('E_CHAPTER_LESSON', chaptersPath, lesson.id, 'lesson is in chapter ' + lesson.chapter + ' but chapter.lessons does not list it')
    }
  }

  for (const lessonId of Object.keys(extensions ?? {})) {
    if (!bacIds.has(lessonId)) fail('E_EXTENSION_LESSON', extensionsPath, lessonId, 'extension is keyed by a lesson that does not exist')
  }

  // ---- the question bank ------------------------------------------------
  const knownCourses = new Set([...courseIds, 'cyber', 'baccalaureate'])
  const knownLessons = new Set([...lessonIds, ...cyberLessonIds, ...bacIds])
  const questionsByLesson = new Map()

  for (const question of bank ?? []) {
    const where = question.id ?? '(no id)'
    if (!knownCourses.has(question.courseId)) {
      fail('E_QUESTION_COURSE', bankPath, where, 'courseId "' + question.courseId + '" is not a known course')
    }
    if (!isNonEmpty(question.topic)) fail('E_QUESTION_TAGS', bankPath, where, 'topic tag is empty')
    if (!isNonEmpty(question.skill)) fail('E_QUESTION_TAGS', bankPath, where, 'skill tag is empty')
    if (!Array.isArray(question.options) || question.options.length < 2 || question.options.length > 4) {
      fail('E_QUESTION_OPTIONS', bankPath, where, 'needs 2 to 4 options, found ' + (question.options?.length ?? 0))
    } else if (question.options.some(option => !isNonEmpty(option))) {
      fail('E_QUESTION_OPTIONS', bankPath, where, 'an option is empty')
    }
    if (!Number.isInteger(question.answer) || !Array.isArray(question.options) || question.answer < 0 || question.answer >= question.options.length) {
      fail('E_QUESTION_ANSWER', bankPath, where, 'answerIndex ' + question.answer + ' does not point at an option')
    }
    if (!isNonEmpty(question.explanation)) fail('E_QUESTION_EXPLANATION', bankPath, where, 'explanation is empty')
    if (!isNonEmpty(question.question)) fail('E_QUESTION_TEXT', bankPath, where, 'question text is empty')
    for (const lessonId of question.lessonIds ?? []) {
      if (!knownLessons.has(lessonId)) fail('E_QUESTION_LESSON', bankPath, where, 'links to lesson "' + lessonId + '" which does not exist')
      if (!questionsByLesson.has(lessonId)) questionsByLesson.set(lessonId, [])
      questionsByLesson.get(lessonId).push(question)
    }
  }

  // The same question worded the same way is the same question, however many
  // lessons carry it. This is the check that the cumulative exams needed.
  const byText = new Map()
  for (const question of bank ?? []) {
    const key = textKey(question.question)
    if (!key) continue
    if (byText.has(key)) {
      fail('E_DUPLICATE_QUESTION', bankPath, question.id ?? '(no id)', 'same wording as ' + byText.get(key) + ': «' + String(question.question).slice(0, 60) + '»')
      continue
    }
    byText.set(key, question.id)
  }

  // Every lesson quiz is in the bank, worded the same, and linked back.
  const checkLessonQuiz = (lesson, file, family) => {
    if (!lesson.quiz || !isNonEmpty(lesson.quiz.question)) return
    const linked = questionsByLesson.get(lesson.id) ?? []
    const match = linked.find(question => textKey(question.question) === textKey(lesson.quiz.question))
    if (!match) {
      fail('E_LESSON_QUIZ_LINK', file, lesson.id, 'lesson quiz is not in the question bank as a question linked to this lesson' + (family === 'language' ? '' : ' (' + family + ')'))
    }
  }
  for (const { file, data } of lessonPacks.values()) {
    for (const lessons of Object.values(data)) for (const lesson of lessons ?? []) checkLessonQuiz(lesson, file, 'language')
  }
  for (const lesson of bacLessons ?? []) {
    for (const question of lesson.mcq ?? []) {
      const linked = (questionsByLesson.get(lesson.id) ?? []).find(item => textKey(item.question) === textKey(question.prompt))
      if (!linked) fail('E_LESSON_QUIZ_LINK', bacPath, lesson.id, 'mcq «' + String(question.prompt).slice(0, 40) + '» is not in the question bank')
    }
  }
  for (const track of cyber?.tracks ?? []) {
    for (const lesson of track.lessons ?? []) checkLessonQuiz(lesson, cyberPath, 'cyber')
  }

  // ---- readiness: what a lesson needs before it may be called available ---
  const readiness = computeReadiness({ lessonPacks, bacLessons, cyber })

  const readyIds = [...readiness.entries()].filter(([, value]) => value.ready).map(([id]) => id)
  const incomplete = Object.fromEntries([...readiness.entries()].filter(([, value]) => !value.ready).map(([id, value]) => [id, value.missing]))
  stats.lessonsReady = readyIds.length
  stats.lessonsIncomplete = Object.keys(incomplete).length

  const readinessPath = join(contentDir, 'curriculum', 'readiness.json')
  const manifest = await readJson(readinessPath)
  if (manifest) {
    const manifestIds = new Set(Object.keys(manifest.lessons ?? {}))
    for (const id of readiness.keys()) {
      if (!manifestIds.has(id)) fail('E_READINESS_DRIFT', readinessPath, id, 'lesson is not in the readiness manifest; run node scripts/content-readiness.mjs --write')
    }
    for (const id of manifestIds) {
      if (!readiness.has(id)) fail('E_READINESS_DRIFT', readinessPath, id, 'manifest lists a lesson that no longer exists')
    }
    for (const id of manifest.available ?? []) {
      const state = readiness.get(id)
      if (!state) continue
      if (!state.ready) fail('E_READINESS_REGRESSION', readinessPath, id, 'lesson was declared available and now misses: ' + state.missing.join(', '))
    }
    if (typeof manifest.floor === 'number' && readyIds.length < manifest.floor) {
      fail('E_READINESS_FLOOR', readinessPath, 'floor', 'ready lessons dropped to ' + readyIds.length + ' from a floor of ' + manifest.floor)
    }
    const stale = readyIds.filter(id => !(manifest.available ?? []).includes(id))
    if (stale.length) warn('W_READINESS_STALE', readinessPath, 'available', stale.length + ' lesson(s) are ready but not listed; run node scripts/content-readiness.mjs --write')
  } else {
    warn('W_READINESS_MISSING', readinessPath, '', 'no readiness manifest; run node scripts/content-readiness.mjs --write')
  }

  // ---- coverage report (the authoring target, not a gate) ---------------
  const thin = []
  for (const id of [...lessonIds, ...cyberLessonIds, ...bacIds]) {
    const count = (questionsByLesson.get(id) ?? []).length
    if (count < 5) thin.push({ lessonId: id, questions: count })
  }
  stats.lessonsBelowFiveQuestions = thin.length
  stats.questions = (bank ?? []).length
  if (thin.length) {
    warn('W_COVERAGE', bankPath, '', thin.length + ' lesson(s) have fewer than 5 questions (target is 5 per published lesson); see the report for the list')
    if ((courses ?? []).length >= 14) {
      fail('E_LESSON_QUESTION_TARGET', bankPath, 'coverage', thin.length + ' published lesson(s) still have fewer than 5 linked assessment questions')
    }
  }

  // ---- the book --------------------------------------------------------
  const pages = await readJson(bookTextPath)
  if (Array.isArray(pages)) {
    const dirty = []
    let pageNumbers = []
    for (const page of pages) {
      if (typeof page?.page !== 'number' || typeof page?.text !== 'string') {
        fail('E_BOOK_PAGE', bookTextPath, String(page?.page ?? '?'), 'page needs a number and a text')
        continue
      }
      pageNumbers.push(page.page)
      const cleaned = stripInvisible(page.text).normalize('NFKC')
      if (cleaned !== page.text) dirty.push(page.page)
    }
    if (dirty.length) fail('E_BOOK_TEXT_DIRTY', bookTextPath, dirty.join(','), 'presentation forms or invisible characters on pages ' + dirty.join(', ') + '; run node scripts/normalize-book-text.mjs --write')
    pageNumbers = pageNumbers.sort((left, right) => left - right)
    for (let index = 1; index < pageNumbers.length; index += 1) {
      if (pageNumbers[index] !== pageNumbers[index - 1] + 1) {
        fail('E_BOOK_PAGE', bookTextPath, String(pageNumbers[index]), 'page numbers are not contiguous')
        break
      }
    }
    stats.bookPages = pageNumbers.length

    if (pageMap) {
      const mapPages = new Set()
      for (const entry of pageMap.pages ?? []) {
        if (mapPages.has(entry.page)) fail('E_PAGE_MAP_DUPLICATE', pageMapPath, String(entry.page), 'page appears twice')
        mapPages.add(entry.page)
        if (!pageNumbers.includes(entry.page)) fail('E_PAGE_MAP_RANGE', pageMapPath, String(entry.page), 'page is not in the book')
        for (const lessonId of entry.lessons ?? []) {
          if (!bacIds.has(lessonId)) fail('E_PAGE_MAP_LESSON', pageMapPath, String(entry.page), 'names lesson "' + lessonId + '" which does not exist')
        }
      }
      const missingPages = pageNumbers.filter(page => !mapPages.has(page))
      if (missingPages.length) fail('E_PAGE_MAP_RANGE', pageMapPath, '', 'pages missing from the map: ' + missingPages.join(', '))
    }
  }

  // ---- result ----------------------------------------------------------
  const result = {
    ok: errors.length === 0,
    contentDir,
    bookText: bookTextPath,
    stats,
    errors,
    warnings,
    coverage: { belowFiveQuestions: thin },
  }

  if (reportPath) {
    await writeFile(resolve(root, reportPath), JSON.stringify(result, null, 2) + '\n', 'utf8')
  }

  if (asJson) {
    console.log(JSON.stringify(result, null, 2))
  } else {
    const lines = []
    lines.push('content: ' + contentDir)
    lines.push('lessons: ' + (stats.lessons ?? 0) + ' language, ' + (bacLessons?.length ?? 0) + ' baccalaureate, ' + cyberLessonIds.size + ' cyber')
    lines.push('questions: ' + (stats.questions ?? 0) + ', ready lessons: ' + (stats.lessonsReady ?? 0) + ', incomplete: ' + (stats.lessonsIncomplete ?? 0))
    if (stats.bookPages) lines.push('book pages: ' + stats.bookPages)
    for (const warning of warnings) lines.push('WARN  ' + warning.code + '  ' + warning.file.replace(root + '/', '') + ' ' + warning.path + '  ' + warning.message)
    for (const error of errors) lines.push('ERROR ' + error.code + '  ' + error.file.replace(root + '/', '') + ' ' + error.path + '  ' + error.message)
    lines.push(errors.length ? 'FAILED with ' + errors.length + ' error(s)' : 'OK, no errors')
    console.log(lines.join('\n'))
  }

  if (errors.length) process.exitCode = 1
}

await main()

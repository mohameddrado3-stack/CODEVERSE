// The validator has to pass on the content the app ships and fail on content that
// is wrong in the ways the pipeline exists to catch. Every case below takes the
// minimal valid tree in content/fixtures/minimal, breaks exactly one thing, and
// expects the run to fail with the matching code.

import { spawnSync } from 'node:child_process'
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'

const root = process.cwd()
const fixture = join(root, 'content', 'fixtures', 'minimal')
const tempDirs: string[] = []

type ValidationResult = {
  ok: boolean
  errors: Array<{ code: string; file: string; path: string; message: string }>
  warnings: Array<{ code: string }>
  stats: Record<string, number>
}

const runValidator = (contentDir: string, bookText: string): { status: number | null; result: ValidationResult } => {
  const run = spawnSync(process.execPath, [
    join(root, 'scripts', 'validate-content.mjs'),
    '--content', contentDir,
    '--book-text', bookText,
    '--json',
  ], { encoding: 'utf8', cwd: root })
  return { status: run.status, result: JSON.parse(run.stdout) as ValidationResult }
}

const copyFixture = async (): Promise<string> => {
  const dir = await mkdtemp(join(tmpdir(), 'codeverse-content-'))
  tempDirs.push(dir)
  await cp(fixture, dir, { recursive: true })
  return dir
}

const readJson = async (path: string) => JSON.parse(await readFile(path, 'utf8'))
const writeJson = async (path: string, value: unknown) => writeFile(path, JSON.stringify(value, null, 2) + '\n', 'utf8')

const codesOf = (result: ValidationResult) => result.errors.map(error => error.code)

afterAll(async () => {
  await Promise.all(tempDirs.map(dir => rm(dir, { recursive: true, force: true })))
})

describe('the content the app ships', () => {
  it('passes the validator', () => {
    const { status, result } = runValidator(join(root, 'content'), join(root, 'public', 'book-text.json'))
    expect(result.errors).toEqual([])
    expect(status).toBe(0)
    expect(result.ok).toBe(true)
    expect(result.stats.lessons).toBeGreaterThanOrEqual(350)
    expect(result.stats.minimumLessonsPerCourse).toBeGreaterThanOrEqual(25)
    expect(result.stats.questions).toBeGreaterThanOrEqual(2000)
    expect(result.stats.lessonsBelowFiveQuestions).toBe(0)
    expect(result.stats.bookPages).toBe(95)
  })
})

describe('the minimal fixture', () => {
  it('passes on its own', async () => {
    const dir = await copyFixture()
    const { status, result } = runValidator(dir, join(dir, 'book-text.json'))
    expect(result.errors).toEqual([])
    expect(status).toBe(0)
  })
})

describe('deliberately broken content', () => {
  const caseFor = (name: string, expected: string, mutate: (dir: string) => Promise<void>) => {
    it('fails with ' + expected + ' when ' + name, async () => {
      const local = await copyFixture()
      await mutate(local)
      const { status, result } = runValidator(local, join(local, 'book-text.json'))
      expect(status).toBe(1)
      expect(result.ok).toBe(false)
      expect(codesOf(result)).toContain(expected)
      // The failure names the file it came from, so the reviewer can open it.
      expect(result.errors.find(error => error.code === expected)?.file).toBeTruthy()
    })
  }

  const lessonsPath = (base: string) => join(base, 'curriculum', 'lessons', 'foundation.json')
  const bankPath = (base: string) => join(base, 'questions', 'bank.json')
  const bacPath = (base: string) => join(base, 'curriculum', 'baccalaureate', 'lessons.json')

  caseFor('a lesson id is used twice', 'E_DUPLICATE_ID', async base => {
    const lessons = await readJson(lessonsPath(base))
    lessons.html.push({ ...lessons.html[0], title: 'نسخة مكررة' })
    await writeJson(lessonsPath(base), lessons)
  })

  caseFor('a lesson points at a module that does not exist', 'E_LESSON_MODULE', async base => {
    const lessons = await readJson(lessonsPath(base))
    lessons.html[0].moduleId = 'module-that-was-deleted'
    await writeJson(lessonsPath(base), lessons)
  })

  caseFor('an available lesson loses its common mistakes', 'E_READINESS_REGRESSION', async base => {
    const lessons = await readJson(lessonsPath(base))
    delete lessons.html[0].commonMistakes
    await writeJson(lessonsPath(base), lessons)
  })

  caseFor('the readiness floor is raised above what the content meets', 'E_READINESS_FLOOR', async base => {
    const path = join(base, 'curriculum', 'readiness.json')
    const manifest = await readJson(path)
    manifest.floor = 99
    await writeJson(path, manifest)
  })

  caseFor('a question has five options', 'E_QUESTION_OPTIONS', async base => {
    const bank = await readJson(bankPath(base))
    bank[0].options = ['أ', 'ب', 'ج', 'د', 'هـ']
    await writeJson(bankPath(base), bank)
  })

  caseFor('a question answer points past its options', 'E_QUESTION_ANSWER', async base => {
    const bank = await readJson(bankPath(base))
    bank[0].answer = 7
    await writeJson(bankPath(base), bank)
  })

  caseFor('a question has no explanation', 'E_QUESTION_EXPLANATION', async base => {
    const bank = await readJson(bankPath(base))
    bank[0].explanation = ''
    await writeJson(bankPath(base), bank)
  })

  caseFor('a question has no topic tag', 'E_QUESTION_TAGS', async base => {
    const bank = await readJson(bankPath(base))
    bank[0].topic = ''
    await writeJson(bankPath(base), bank)
  })

  caseFor('a question belongs to a course that does not exist', 'E_QUESTION_COURSE', async base => {
    const bank = await readJson(bankPath(base))
    bank[0].courseId = 'cobol'
    await writeJson(bankPath(base), bank)
  })

  caseFor('the same question is asked twice', 'E_DUPLICATE_QUESTION', async base => {
    const bank = await readJson(bankPath(base))
    bank.push({ ...bank[0], id: 'html-q1-copy' })
    await writeJson(bankPath(base), bank)
  })

  caseFor('a lesson quiz is no longer in the bank', 'E_LESSON_QUIZ_LINK', async base => {
    const lessons = await readJson(lessonsPath(base))
    lessons.html[0].quiz.question = 'سؤال جديد لم يدخل بنك الأسئلة'
    await writeJson(lessonsPath(base), lessons)
  })

  caseFor('a baccalaureate lesson is missing from its chapter', 'E_CHAPTER_LESSON', async base => {
    const path = join(base, 'curriculum', 'baccalaureate', 'chapters.json')
    const chapters = await readJson(path)
    chapters[0].lessons = []
    await writeJson(path, chapters)
  })

  caseFor('a baccalaureate lesson has no terms', 'E_SCHEMA', async base => {
    const lessons = await readJson(bacPath(base))
    delete lessons[0].terms
    await writeJson(bacPath(base), lessons)
  })

  caseFor('the page map names a lesson that does not exist', 'E_PAGE_MAP_LESSON', async base => {
    const path = join(base, 'book', 'page-lesson-map.json')
    const map = await readJson(path)
    map.pages[0].lessons = ['9-9']
    await writeJson(path, map)
  })

  caseFor('the page map forgets a page', 'E_PAGE_MAP_RANGE', async base => {
    const path = join(base, 'book', 'page-lesson-map.json')
    const map = await readJson(path)
    map.pages = map.pages.filter((entry: { page: number }) => entry.page !== 2)
    await writeJson(path, map)
  })

  caseFor('the book text still has presentation forms', 'E_BOOK_TEXT_DIRTY', async base => {
    const path = join(base, 'book-text.json')
    const pages = await readJson(path)
    pages[0].text = pages[0].text + ' اﻟﺒﺮﻣﺠﺔ'
    await writeJson(path, pages)
  })

  it('reports a course with no library entry', async () => {
    const local = await copyFixture()
    const path = join(local, 'curriculum', 'courses.json')
    const courses = await readJson(path)
    courses.push({ ...courses[0], id: 'css', name: 'CSS' })
    await writeJson(path, courses)
    const { result } = runValidator(local, join(local, 'book-text.json'))
    expect(codesOf(result)).toContain('E_COURSE_NO_LIBRARY')
    expect(result.errors.some(error => error.path === 'css')).toBe(true)
  })

  it('names every problem it finds in one run instead of stopping at the first', async () => {
    const local = await copyFixture()
    const bank = await readJson(bankPath(local))
    bank[0].answer = 7
    bank[1].explanation = ''
    await writeJson(bankPath(local), bank)
    const { result } = runValidator(local, join(local, 'book-text.json'))
    expect(codesOf(result)).toContain('E_QUESTION_ANSWER')
    expect(codesOf(result)).toContain('E_QUESTION_EXPLANATION')
  })
})

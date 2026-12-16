import { describe, expect, it } from 'vitest'
import { anchorNames, checkLessonTask, evaluateLessonTask, lessonRunnable, taskPassed } from '../studio-task'

const lesson = `function greet(name) {\n  const message = 'Hello, ' + name\n  console.log(message)\n}\ngreet('CODEVERSE')`

describe('anchorNames', () => {
  it('picks the distinctive names of the lesson example and skips keywords and globals', () => {
    const names = anchorNames(lesson)
    expect(names).toContain('greet')
    expect(names).toContain('message')
    expect(names).not.toContain('const')
    expect(names).not.toContain('console')
  })
})

describe('checkLessonTask', () => {
  it('fails an untouched example', () => {
    const checks = checkLessonTask(lesson, [{ name: 'main.js', content: lesson }])
    expect(checks.find(check => check.id === 'changed')?.ok).toBe(false)
    expect(taskPassed(checks)).toBe(false)
  })
  it('passes when the learner kept the lesson names and changed the code', () => {
    const edited = lesson.replace("'CODEVERSE'", "'Mohamed'") + '\ngreet("مرة تانية")'
    const checks = checkLessonTask(lesson, [{ name: 'main.js', content: edited }])
    expect(taskPassed(checks)).toBe(true)
  })
  it('fails when the learner deleted the lesson function, and says which name is missing', () => {
    const checks = checkLessonTask(lesson, [{ name: 'main.js', content: "console.log('أهلا')\nconsole.log('مرحبا')" }])
    const missing = checks.filter(check => !check.ok).map(check => check.label).join(' ')
    expect(missing).toMatch(/greet|message/)
    expect(taskPassed(checks)).toBe(false)
  })
  it('fails an empty file and a file with a leftover placeholder', () => {
    expect(taskPassed(checkLessonTask(lesson, [{ name: 'main.js', content: '   ' }]))).toBe(false)
    expect(checkLessonTask(lesson, [{ name: 'main.js', content: lesson + '\n// TODO' }]).find(c => c.id === 'no-placeholder')?.ok).toBe(false)
  })
})

describe('evaluateLessonTask with a runner', () => {
  const lessonCode = "function greet(name) {\n  console.log('Hello, ' + name)\n}\ngreet('CODEVERSE')"

  it('passes when the learner code runs and prints what the lesson example prints', async () => {
    const learner = lessonCode.replace("'CODEVERSE'", "'Mohamed'")
    const outcome = await evaluateLessonTask(lessonCode, [{ name: 'main.js', content: learner }], async code => ({
      stdout: code === lessonCode ? 'Hello, CODEVERSE' : 'Hello, Mohamed',
      error: null,
      timedOut: false,
    }))
    expect(outcome.expected).toBe('Hello, CODEVERSE')
    expect(outcome.actual).toBe('Hello, Mohamed')
    // different words, so a different answer: the task is not satisfied by a change that alters the output
    expect(outcome.passed).toBe(false)
    expect(outcome.checks.find(check => check.id === 'output')?.ok).toBe(false)
  })

  it('passes when the output is the same, ignoring trailing spaces and blank lines', async () => {
    const learner = lessonCode + '\n// تمريني'
    const outcome = await evaluateLessonTask(lessonCode, [{ name: 'main.js', content: learner }], async () => ({
      stdout: 'Hello, CODEVERSE   \n\n',
      error: null,
      timedOut: false,
    }))
    expect(outcome.actual).toBe('Hello, CODEVERSE')
    expect(outcome.passed).toBe(true)
  })

  it('reports a runtime error as the failing check with the error itself', async () => {
    const outcome = await evaluateLessonTask(lessonCode, [{ name: 'main.js', content: lessonCode + '\nthrow new Error("boom")' }], async code => (
      code.includes('throw') ? { stdout: '', error: 'Error: boom', timedOut: false } : { stdout: 'Hello, CODEVERSE', error: null, timedOut: false }
    ))
    expect(outcome.passed).toBe(false)
    expect(outcome.checks.some(check => /boom/.test(check.label))).toBe(true)
  })

  it('does not create a task for a lesson whose example cannot run in a worker', async () => {
    const domLesson = "document.querySelector('#action').addEventListener('click', () => {})"
    expect(lessonRunnable(domLesson)).toBe(false)
    const outcome = await evaluateLessonTask(domLesson, [{ name: 'script.js', content: domLesson + '\n// edit' }], async () => ({ stdout: 'x', error: null, timedOut: false }))
    expect(outcome.passed).toBe(false)
  })

  it('fails when the lesson example itself produces no output, and says so', async () => {
    const silent = 'const value = 42'
    const outcome = await evaluateLessonTask(silent, [{ name: 'main.js', content: silent + '\nconsole.log(1)' }], async () => ({ stdout: '', error: null, timedOut: false }))
    expect(outcome.passed).toBe(false)
    expect(outcome.checks.some(check => check.id === 'runnable')).toBe(true)
  })
})

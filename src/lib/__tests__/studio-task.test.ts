import { describe, expect, it } from 'vitest'
import { anchorNames, checkLessonTask, taskPassed } from '../studio-task'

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

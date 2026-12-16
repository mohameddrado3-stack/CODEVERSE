// The lesson task inside the editor.
//
// A lesson hands its own example to the editor («افتح في المحرر»). The task that comes with it is
// checked without pretending to be a compiler: the file has to be there, the placeholders have to
// be gone, and the names the lesson's example relies on have to survive. Passing it is a completion
// signal for the lesson, on the same footing as marking its cards or answering its questions.

export type StudioCheck = { id: string; label: string; ok: boolean }

const KEYWORDS = new Set([
  'const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'class', 'new', 'this',
  'import', 'from', 'export', 'default', 'async', 'await', 'try', 'catch', 'throw', 'typeof', 'null',
  'undefined', 'true', 'false', 'string', 'number', 'boolean', 'void', 'public', 'static', 'int',
  'float', 'double', 'char', 'bool', 'def', 'print', 'println', 'console', 'log', 'document', 'window',
  'querySelector', 'addEventListener', 'style', 'body', 'div', 'span', 'html', 'head', 'script',
])

// The names a learner has to keep: functions, methods and class names from the lesson's own example,
// longest first so the distinctive ones win over `a` and `i`.
export const anchorNames = (code: string, limit = 3): string[] => {
  const found = new Map<string, number>()
  // String contents are not names: a learner changing 'CODEVERSE' to their own word is doing the task.
  const withoutStrings = code.replace(/'[^'\n]*'|"[^"\n]*"|`[^`]*`/g, "''")
  for (const match of withoutStrings.matchAll(/\b[A-Za-z_$][\w$]{2,}\b/g)) {
    const name = match[0]
    if (KEYWORDS.has(name) || KEYWORDS.has(name.toLowerCase())) continue
    found.set(name, (found.get(name) ?? 0) + 1)
  }
  return [...found.entries()]
    .sort((left, right) => right[1] - left[1] || right[0].length - left[0].length)
    .slice(0, limit)
    .map(([name]) => name)
}

export type StudioFileLike = { name: string; content: string }

export const checkLessonTask = (lessonCode: string, files: StudioFileLike[]): StudioCheck[] => {
  const all = files.map(file => file.content).join('\n')
  const trimmed = all.trim()
  const names = anchorNames(lessonCode)
  return [
    { id: 'written', label: 'الملف فيه كود فعلي، مش فاضي', ok: trimmed.length >= 20 },
    { id: 'no-placeholder', label: 'مفيش «TODO» أو «اكتب هنا» سايبين', ok: !/TODO|اكتب هنا|your code here/i.test(all) },
    ...names.map(name => ({ id: 'keeps-' + name, label: 'الكود لسه بيستخدم ' + name, ok: all.includes(name) })),
    { id: 'changed', label: 'عدّلت على مثال الدرس بدل ما تسيبه زي ما هو', ok: trimmed !== lessonCode.trim() },
  ]
}

export const taskPassed = (checks: StudioCheck[]): boolean => checks.length > 0 && checks.every(check => check.ok)

// Output is compared after the whitespace a learner cannot see: trailing spaces, blank lines at the
// ends, and the difference between a number printed and the same number as text.
export const normalizeOutput = (value: string): string =>
  value.replace(/\r\n/g, '\n').split('\n').map(line => line.trimEnd()).join('\n').trim()

// A lesson that cannot be run has no editor task at all. That is deliberate: a text-change check
// would let one character complete a lesson and make the progress numbers mean nothing.
const NOT_RUNNABLE = /\b(document|window|alert|prompt|fetch|XMLHttpRequest|localStorage|setInterval)\b/

export const lessonRunnable = (code: string): boolean => code.trim().length > 0 && !NOT_RUNNABLE.test(code)

export type TaskOutcome = { checks: StudioCheck[]; passed: boolean; expected: string | null; actual: string | null }

// The expected output is the lesson's own example, run. Not a value someone typed from memory: the
// lesson declares its example, and the example's output is what the learner has to reproduce.
export const evaluateLessonTask = async (
  lessonCode: string,
  files: StudioFileLike[],
  run: (code: string) => Promise<{ stdout: string; error: string | null; timedOut: boolean }>,
): Promise<TaskOutcome> => {
  const checks = checkLessonTask(lessonCode, files)
  if (!taskPassed(checks)) return { checks, passed: false, expected: null, actual: null }
  if (!lessonRunnable(lessonCode)) return { checks, passed: false, expected: null, actual: null }

  const expectedRun = await run(lessonCode)
  const expected = expectedRun.error || expectedRun.timedOut ? null : normalizeOutput(expectedRun.stdout)
  if (!expected) {
    checks.push({ id: 'runnable', label: 'مثال الدرس نفسه مش بيطلع مخرجات، فمفيش مهمة تشغيل للدرس ده', ok: false })
    return { checks, passed: false, expected: null, actual: null }
  }
  const learnerRun = await run(files.map(file => file.content).join('\n'))
  const actual = normalizeOutput(learnerRun.stdout)
  if (learnerRun.error) {
    checks.push({ id: 'runs', label: 'الكود بيعمل خطأ: ' + learnerRun.error.slice(0, 200), ok: false })
    return { checks, passed: false, expected, actual }
  }
  if (learnerRun.timedOut) {
    checks.push({ id: 'runs', label: 'الكود ماخلصش في الوقت المسموح', ok: false })
    return { checks, passed: false, expected, actual }
  }
  const same = actual === expected
  checks.push({ id: 'output', label: same ? 'المخرجات زي مثال الدرس بالظبط' : 'المخرجات مختلفة عن مثال الدرس', ok: same })
  return { checks, passed: same, expected, actual }
}

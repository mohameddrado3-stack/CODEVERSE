// What a lesson needs before it may be called available.
//
// The plan's definition: a lesson shows as available only when it has an
// explanation, an example, an application task, its common mistakes, a short quiz
// and glossary terms for the cards. The same rule is applied by the validator
// (which fails when an available lesson loses a part) and by
// scripts/content-readiness.mjs (which writes the manifest), so the two cannot
// disagree.

const isNonEmpty = value => typeof value === 'string' && value.trim().length > 0

const isFilled = value => Array.isArray(value) && value.some(item => {
  if (typeof item === 'string') return isNonEmpty(item)
  if (!item || typeof item !== 'object') return false
  return ['title', 'term', 'prompt', 'case', 'heading', 'body'].some(key => isNonEmpty(item[key]))
})

// lessonPacks: Map<name, { file, data }> where data is { courseId: lesson[] }.
// bacLessons: the baccalaureate lesson array. cyber: the cyber academy object.
export function computeReadiness({ lessonPacks, bacLessons, cyber }) {
  const readiness = new Map()
  const record = (id, missing) => readiness.set(id, { ready: missing.length === 0, missing })

  for (const { data } of lessonPacks.values()) {
    for (const lessons of Object.values(data)) {
      for (const lesson of lessons ?? []) {
        const missing = []
        if (!isFilled(lesson.explanation)) missing.push('explanation')
        if (!isNonEmpty(lesson.code)) missing.push('example')
        if (!isNonEmpty(lesson.exercise) && !isFilled(lesson.practiceTasks)) missing.push('application')
        if (!isFilled(lesson.commonMistakes)) missing.push('common mistakes')
        if (!lesson.quiz || !isNonEmpty(lesson.quiz.question) || !Array.isArray(lesson.quiz.options) || !isNonEmpty(lesson.quiz.explanation)) missing.push('quiz')
        if (!isFilled(lesson.keyPoints)) missing.push('glossary terms')
        record(lesson.id, missing)
      }
    }
  }

  for (const lesson of bacLessons ?? []) {
    const missing = []
    if (!isFilled(lesson.sections)) missing.push('explanation')
    if (!isFilled((lesson.sections ?? []).map(section => section.example))) missing.push('example')
    if (!isFilled(lesson.workedExamples)) missing.push('application')
    if (!isFilled(lesson.mistakes)) missing.push('common mistakes')
    if (!isFilled(lesson.mcq)) missing.push('quiz')
    if (!isFilled(lesson.terms)) missing.push('glossary terms')
    record(lesson.id, missing)
  }

  for (const track of cyber?.tracks ?? []) {
    for (const lesson of track.lessons ?? []) {
      const missing = []
      if (!isFilled(lesson.sections)) missing.push('explanation')
      if (!isNonEmpty(lesson.example?.code)) missing.push('example')
      if (!isFilled(lesson.keyPoints)) missing.push('application')
      if (!isFilled(lesson.quiz?.options)) missing.push('quiz')
      if (!isFilled(lesson.keyPoints)) missing.push('glossary terms')
      record(lesson.id, missing)
    }
  }

  return readiness
}

export { isFilled, isNonEmpty }

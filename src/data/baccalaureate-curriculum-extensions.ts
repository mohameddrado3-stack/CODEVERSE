// The extra sections, terms and questions that deepen some baccalaureate
// lessons. The material is content (content/curriculum/baccalaureate/
// extensions.json); the merge stays here so the app keeps one enriched lesson.

import type { SchoolLesson, SchoolQuestion } from './baccalaureate-curriculum'
import extensionsJson from '../../content/curriculum/baccalaureate/extensions.json'

type Extension = {
  sections?: SchoolLesson['sections']
  terms?: SchoolLesson['terms']
  mcq?: SchoolQuestion[]
  essay?: SchoolQuestion[]
}

const extensions = extensionsJson as unknown as Record<string, Extension>

export function enrichBaccalaureateLessons(lessons: SchoolLesson[]): SchoolLesson[] {
  return lessons.map(lesson => {
    const extension = extensions[lesson.id]
    if (!extension) return lesson
    return {
      ...lesson,
      sections: [...lesson.sections, ...(extension.sections ?? [])],
      terms: [...lesson.terms, ...(extension.terms ?? [])],
      mcq: [...lesson.mcq, ...(extension.mcq ?? [])],
      essay: [...lesson.essay, ...(extension.essay ?? [])],
    }
  })
}

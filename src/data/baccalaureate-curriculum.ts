// The ministry curriculum for the baccalaureate lives in
// content/curriculum/baccalaureate/: lessons.json for the lessons themselves,
// chapters.json for the school chapters that group them, and extensions.json for
// the material baccalaureate-curriculum-extensions.ts merges in.

import lessonsJson from '../../content/curriculum/baccalaureate/lessons.json'
import chaptersJson from '../../content/curriculum/baccalaureate/chapters.json'

export type SchoolQuestion = {
  id: string
  prompt: string
  options?: string[]
  answerIndex?: number
  explanation: string
  level: 'أساسي' | 'متوسط' | 'عليا'
  marks?: number
  rubric?: string[]
}

export type WorkedExample = {
  title: string
  case: string
  reasoning: string[]
  conclusion: string
}

export type SchoolLesson = {
  id: string
  chapter: number
  title: string
  objectives: string[]
  sections: { title: string; explanation: string; example: string }[]
  terms: { term: string; meaning: string }[]
  workedExamples: WorkedExample[]
  mistakes: string[]
  mcq: SchoolQuestion[]
  essay: SchoolQuestion[]
}

export type SchoolChapter = { id: number; title: string; lessons: string[] }

export const baccalaureateLessons = lessonsJson as unknown as SchoolLesson[]

export const schoolChapters = chaptersJson as unknown as SchoolChapter[]

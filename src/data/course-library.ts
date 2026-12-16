// The course library (modules and references per course) lives in
// content/curriculum/library.json.

import libraryJson from '../../content/curriculum/library.json'

export type CourseModule = {
  id: string
  title: string
  objective: string
  topics: string[]
}

export type CourseReference = {
  title: string
  publisher: string
  url: string
  role: string
}

export type CourseLibraryEntry = {
  courseId: string
  references: CourseReference[]
  modules: CourseModule[]
}

export const courseLibrary = libraryJson as unknown as CourseLibraryEntry[]

export const courseLibraryById = Object.fromEntries(courseLibrary.map(entry => [entry.courseId, entry])) as Record<string, CourseLibraryEntry>

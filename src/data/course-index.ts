// The academy list needs every course's name, level and lesson ids, and nothing else. Importing
// the index (about 20 kB) instead of the curriculum keeps the cards and their progress bars off
// the lesson bodies; the bodies load one course at a time through course-lessons.ts.

import indexJson from '../../content/curriculum/index.json'

export type CourseIndexEntry = {
  id: string
  name: string
  category: string
  level: string
  description: string
  prerequisites: string
  roadmap: string[]
  lessonIds: string[]
}

const data = indexJson as unknown as { courses: CourseIndexEntry[]; lessonCount: number }

export const courseIndex: CourseIndexEntry[] = data.courses
export const curriculumLessonCount: number = data.lessonCount

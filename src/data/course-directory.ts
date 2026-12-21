import { courseIndex, curriculumLessonCount } from './course-index'

export type CourseDirectoryEntry = { id: string; name: string }

export const CURRICULUM_STATS = {
  tracks: courseIndex.length,
  authoredLessons: curriculumLessonCount,
} as const

let directoryPromise: Promise<CourseDirectoryEntry[]> | null = null

export const loadCourseDirectory = () => directoryPromise ??= import('./language-curriculum')
  .then(({ languageCourses }) => languageCourses.map(({ id, name }) => ({ id, name })))
  .catch(error => {
    directoryPromise = null
    throw error
  })

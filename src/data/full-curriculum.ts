import { languageCourses as foundationCourses } from './language-curriculum'
import { additionalLessons } from './lesson-packs'
import { advancedLessons } from './advanced-lesson-packs'

export const languageCourses = foundationCourses.map(course => ({
  ...course,
  lessons: [...course.lessons, ...(additionalLessons[course.id] ?? []), ...(advancedLessons[course.id] ?? [])],
}))

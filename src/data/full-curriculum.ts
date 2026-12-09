import { languageCourses as foundationCourses } from './language-curriculum'
import { additionalLessons } from './lesson-packs'

export const languageCourses = foundationCourses.map(course => ({
  ...course,
  lessons: [...course.lessons, ...(additionalLessons[course.id] ?? [])],
}))

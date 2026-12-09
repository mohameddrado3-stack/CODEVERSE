import { languageCourses as foundationCourses } from './language-curriculum'
import { additionalLessons } from './lesson-packs'
import { advancedLessons } from './advanced-lesson-packs'
import { phaseOneLessons } from './curriculum-phase-one'
import { phaseTwoLessons } from './curriculum-phase-two'
import { phaseThreeLessons } from './curriculum-phase-three'
import { phaseFourLessons } from './curriculum-phase-four'
import { phaseFiveLessons } from './curriculum-phase-five'
import { phaseSixLessons } from './curriculum-phase-six'
import { phaseSevenLessons } from './curriculum-phase-seven'

export const languageCourses = foundationCourses.map(course => ({
  ...course,
  lessons: [...course.lessons, ...(additionalLessons[course.id] ?? []), ...(advancedLessons[course.id] ?? []), ...(phaseOneLessons[course.id] ?? []), ...(phaseTwoLessons[course.id] ?? []), ...(phaseThreeLessons[course.id] ?? []), ...(phaseFourLessons[course.id] ?? []), ...(phaseFiveLessons[course.id] ?? []), ...(phaseSixLessons[course.id] ?? []), ...(phaseSevenLessons[course.id] ?? [])],
}))

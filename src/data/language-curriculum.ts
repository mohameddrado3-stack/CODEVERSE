// The curricula live in content/ as JSON so they can be reviewed, diffed and
// validated without opening the bundle (see content/README.md and
// scripts/validate-content.mjs). This module keeps the shape the app already
// imports, so nothing outside src/data changed when the data moved out.

import coursesJson from '../../content/curriculum/courses.json'
import foundationLessonsJson from '../../content/curriculum/lessons/foundation.json'

export type LanguageLesson = {
  id: string
  title: string
  duration: string
  objective: string
  explanation: string[]
  code: string
  codeLabel: string
  keyPoints: string[]
  exercise: string
  quiz: { question: string; options: string[]; answer: number; explanation: string }
  moduleId?: string
  stage?: 'تأسيس' | 'تطبيق' | 'متقدم' | 'مشروع'
  practiceTasks?: { title: string; brief: string; acceptance: string[] }[]
  commonMistakes?: string[]
}

export type LanguageCourse = {
  id: string
  name: string
  category: string
  level: string
  description: string
  prerequisites: string
  roadmap: string[]
  lessons: LanguageLesson[]
}

type CourseRecord = Omit<LanguageCourse, 'lessons'>

const courseRecords = coursesJson as unknown as CourseRecord[]
const foundationLessons = foundationLessonsJson as unknown as Record<string, LanguageLesson[]>

export const languageCourses: LanguageCourse[] = courseRecords.map(course => ({
  ...course,
  lessons: foundationLessons[course.id] ?? [],
}))

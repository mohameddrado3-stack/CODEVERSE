import { assessmentQuestions as baseQuestions, type AssessmentQuestion } from './assessment-bank'
import { phaseOneLessons } from './curriculum-phase-one'

const curriculumQuestions: AssessmentQuestion[] = Object.entries(phaseOneLessons).flatMap(([courseId, lessons]) =>
  lessons.map((lesson, index) => ({
    id: `${courseId}-phase1-${index + 1}`,
    courseId,
    difficulty: 'medium' as const,
    question: lesson.quiz.question,
    options: lesson.quiz.options,
    answer: lesson.quiz.answer,
    explanation: lesson.quiz.explanation,
  })),
)

export const assessmentQuestions: AssessmentQuestion[] = [...baseQuestions, ...curriculumQuestions]
export type { AssessmentQuestion } from './assessment-bank'

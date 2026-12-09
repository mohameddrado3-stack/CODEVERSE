import { assessmentQuestions as baseQuestions, type AssessmentQuestion } from './assessment-bank'
import { phaseOneLessons } from './curriculum-phase-one'
import { phaseTwoLessons } from './curriculum-phase-two'
import { phaseThreeLessons } from './curriculum-phase-three'
import { phaseFourLessons } from './curriculum-phase-four'
import { phaseFiveLessons } from './curriculum-phase-five'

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

const phaseTwoQuestions: AssessmentQuestion[] = Object.entries(phaseTwoLessons).flatMap(([courseId, lessons]) =>
  lessons.map((lesson, index) => ({
    id: `${courseId}-phase2-${index + 1}`,
    courseId,
    difficulty: 'medium' as const,
    question: lesson.quiz.question,
    options: lesson.quiz.options,
    answer: lesson.quiz.answer,
    explanation: lesson.quiz.explanation,
  })),
)

const phaseThreeQuestions: AssessmentQuestion[] = Object.entries(phaseThreeLessons).flatMap(([courseId, lessons]) =>
  lessons.map((lesson, index) => ({
    id: `${courseId}-phase3-${index + 1}`,
    courseId,
    difficulty: 'medium' as const,
    question: lesson.quiz.question,
    options: lesson.quiz.options,
    answer: lesson.quiz.answer,
    explanation: lesson.quiz.explanation,
  })),
)

const phaseFourQuestions: AssessmentQuestion[] = Object.entries(phaseFourLessons).flatMap(([courseId, lessons]) =>
  lessons.map((lesson, index) => ({
    id: `${courseId}-phase4-${index + 1}`,
    courseId,
    difficulty: 'medium' as const,
    question: lesson.quiz.question,
    options: lesson.quiz.options,
    answer: lesson.quiz.answer,
    explanation: lesson.quiz.explanation,
  })),
)

const phaseFiveQuestions: AssessmentQuestion[] = Object.entries(phaseFiveLessons).flatMap(([courseId, lessons]) =>
  lessons.map((lesson, index) => ({
    id: `${courseId}-phase5-${index + 1}`,
    courseId,
    difficulty: 'medium' as const,
    question: lesson.quiz.question,
    options: lesson.quiz.options,
    answer: lesson.quiz.answer,
    explanation: lesson.quiz.explanation,
  })),
)

export const assessmentQuestions: AssessmentQuestion[] = [
  ...baseQuestions,
  ...curriculumQuestions,
  ...phaseTwoQuestions,
  ...phaseThreeQuestions,
  ...phaseFourQuestions,
  ...phaseFiveQuestions,
]

const phaseFiveQuestions: AssessmentQuestion[] = Object.entries(phaseFiveLessons).flatMap(([courseId, lessons]) =>
  lessons.map((lesson, index) => ({
    id: `${courseId}-phase5-${index + 1}`,
    courseId,
    difficulty: 'medium' as const,
    question: lesson.quiz.question,
    options: lesson.quiz.options,
    answer: lesson.quiz.answer,
    explanation: lesson.quiz.explanation,
  })),
)

export const expandedAssessmentQuestions: AssessmentQuestion[] = [
  ...assessmentQuestions,
  ...phaseFiveQuestions,
]
export type { AssessmentQuestion } from './assessment-bank'

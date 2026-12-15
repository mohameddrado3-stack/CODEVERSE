import { assessmentQuestions as baseQuestions, type AssessmentQuestion } from './assessment-bank'
import { phaseOneLessons } from './curriculum-phase-one'
import { phaseTwoLessons } from './curriculum-phase-two'
import { phaseThreeLessons } from './curriculum-phase-three'
import { phaseFourLessons } from './curriculum-phase-four'
import { phaseFiveLessons } from './curriculum-phase-five'
import { phaseSixLessons } from './curriculum-phase-six'
import { phaseSevenLessons } from './curriculum-phase-seven'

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

const phaseSixQuestions: AssessmentQuestion[] = Object.entries(phaseSixLessons).flatMap(([courseId, lessons]) =>
  lessons.map((lesson, index) => ({
    id: `${courseId}-phase6-${index + 1}`,
    courseId,
    difficulty: 'medium' as const,
    question: lesson.quiz.question,
    options: lesson.quiz.options,
    answer: lesson.quiz.answer,
    explanation: lesson.quiz.explanation,
  })),
)

const phaseSevenQuestions: AssessmentQuestion[] = Object.entries(phaseSevenLessons).flatMap(([courseId, lessons]) =>
  lessons.map((lesson, index) => ({
    id: `${courseId}-phase7-${index + 1}`,
    courseId,
    difficulty: 'medium' as const,
    question: lesson.quiz.question,
    options: lesson.quiz.options,
    answer: lesson.quiz.answer,
    explanation: lesson.quiz.explanation,
  })),
)

const normalizeQuestionText = (text: string) => text
  .normalize('NFC')
  .toLowerCase()
  .replace(/[\u0640\u064B-\u065F\u0670]/g, '')
  .replace(/\s+/g, ' ')
  .replace(/[\u061F?!.,;:\u060C\u061B]+$/g, '')
  .trim()

const dedupeQuestions = (questions: AssessmentQuestion[]) => {
  const seen = new Set<string>()
  return questions.filter(question => {
    const key = normalizeQuestionText(question.question)
    if (!key) return true
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

export const assessmentQuestions: AssessmentQuestion[] = dedupeQuestions([
  ...baseQuestions,
  ...curriculumQuestions,
  ...phaseTwoQuestions,
  ...phaseThreeQuestions,
  ...phaseFourQuestions,
  ...phaseFiveQuestions,
  ...phaseSixQuestions,
  ...phaseSevenQuestions,
])

export type { AssessmentQuestion } from './assessment-bank'

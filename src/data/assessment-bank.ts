// The question type only. The questions themselves are content
// (content/questions/bank.json) and are loaded by full-assessment-bank.ts, so a
// module that only needs the type does not pull the bank into its chunk.
//
// The tags are optional in the type because an exam rebuilt from «أخطائي» builds
// a question object on the fly and has no tags to give it. Every question in
// content/questions/bank.json carries them, and scripts/validate-content.mjs
// rejects one that does not.

export type AssessmentQuestion = {
  id: string
  courseId: string
  difficulty: 'easy' | 'medium' | 'hard'
  topic?: string
  skill?: string
  lessonIds?: string[]
  origin?: 'base' | 'lesson-quiz' | 'cyber-quiz' | 'baccalaureate-quiz' | 'lesson-expansion' | 'cyber-expansion'
  question: string
  options: string[]
  answer: number
  explanation: string
}

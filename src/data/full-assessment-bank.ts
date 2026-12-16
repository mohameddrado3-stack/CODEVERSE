// Every question the app can draw: the hand-written ones plus the ones the
// lessons and the baccalaureate chapters carry. The bank is content
// (content/questions/bank.json) with difficulty, topic and skill tags, and
// scripts/validate-content.mjs keeps it in step with the lessons.

import type { AssessmentQuestion } from './assessment-bank'
import bankJson from '../../content/questions/bank.json'

export type { AssessmentQuestion } from './assessment-bank'

export const assessmentQuestions = bankJson as unknown as AssessmentQuestion[]

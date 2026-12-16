// Phase four lessons, moved to content/curriculum/lessons/phase-four.json.

import type { LanguageLesson } from './language-curriculum'
import lessonsJson from '../../content/curriculum/lessons/phase-four.json'

export const phaseFourLessons = lessonsJson as unknown as Record<string, LanguageLesson[]>

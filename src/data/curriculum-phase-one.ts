// Phase one lessons, moved to content/curriculum/lessons/phase-one.json.

import type { LanguageLesson } from './language-curriculum'
import lessonsJson from '../../content/curriculum/lessons/phase-one.json'

export const phaseOneLessons = lessonsJson as unknown as Record<string, LanguageLesson[]>

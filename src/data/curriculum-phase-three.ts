// Phase three lessons, moved to content/curriculum/lessons/phase-three.json.

import type { LanguageLesson } from './language-curriculum'
import lessonsJson from '../../content/curriculum/lessons/phase-three.json'

export const phaseThreeLessons = lessonsJson as unknown as Record<string, LanguageLesson[]>

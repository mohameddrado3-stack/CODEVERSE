// Phase seven lessons, moved to content/curriculum/lessons/phase-seven.json.

import type { LanguageLesson } from './language-curriculum'
import lessonsJson from '../../content/curriculum/lessons/phase-seven.json'

export const phaseSevenLessons = lessonsJson as unknown as Record<string, LanguageLesson[]>

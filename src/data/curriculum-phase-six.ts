// Phase six lessons, moved to content/curriculum/lessons/phase-six.json.

import type { LanguageLesson } from './language-curriculum'
import lessonsJson from '../../content/curriculum/lessons/phase-six.json'

export const phaseSixLessons = lessonsJson as unknown as Record<string, LanguageLesson[]>

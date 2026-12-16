// Phase two lessons, moved to content/curriculum/lessons/phase-two.json.

import type { LanguageLesson } from './language-curriculum'
import lessonsJson from '../../content/curriculum/lessons/phase-two.json'

export const phaseTwoLessons = lessonsJson as unknown as Record<string, LanguageLesson[]>

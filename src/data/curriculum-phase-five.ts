// Phase five lessons, moved to content/curriculum/lessons/phase-five.json.

import type { LanguageLesson } from './language-curriculum'
import lessonsJson from '../../content/curriculum/lessons/phase-five.json'

export const phaseFiveLessons = lessonsJson as unknown as Record<string, LanguageLesson[]>

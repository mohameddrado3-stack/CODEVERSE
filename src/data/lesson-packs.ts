// Lesson packs, moved to content/curriculum/lessons/packs.json.

import type { LanguageLesson } from './language-curriculum'
import packsJson from '../../content/curriculum/lessons/packs.json'

export const additionalLessons = packsJson as unknown as Record<string, LanguageLesson[]>

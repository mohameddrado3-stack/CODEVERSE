// Advanced lesson packs, moved to content/curriculum/lessons/advanced-packs.json.

import type { LanguageLesson } from './language-curriculum'
import packsJson from '../../content/curriculum/lessons/advanced-packs.json'

export const advancedLessons = packsJson as unknown as Record<string, LanguageLesson[]>

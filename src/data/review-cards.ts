// The ids of the spaced-repetition cards, kept apart from the screen that shows them so the home page
// and the study board can say how many are due today without loading it.
import { appStorage } from '../lib/appStorage'
import { dueCount, normaliseCards } from '../lib/spaced-repetition'
import { dueCustomFlashcardCount } from './due-custom-flashcards'

export const REVIEW_CARD_IDS = ['html-semantic', 'css-cascade', 'js-scope', 'http-request', 'api-contract', 'sql-key'] as const

export function dueTodayCount(now: number = Date.now()): number {
  try {
    const fixed = dueCount([...REVIEW_CARD_IDS], normaliseCards(JSON.parse(appStorage.getItem('codeverse-spaced-repetition-v1') ?? '{}')), now)
    const custom = dueCustomFlashcardCount(
      JSON.parse(appStorage.getItem('codeverse-custom-flashcards-v1') ?? '{}'),
      JSON.parse(appStorage.getItem('codeverse-flashcard-review-v1') ?? '{}'),
      now,
    )
    return fixed + custom
  } catch { return REVIEW_CARD_IDS.length }
}

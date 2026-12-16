// The ids of the spaced-repetition cards, kept apart from the screen that shows them so the home page
// and the study board can say how many are due today without loading it.
import { appStorage } from '../lib/appStorage'
import { dueCount, normaliseCards } from '../lib/spaced-repetition'

export const REVIEW_CARD_IDS = ['html-semantic', 'css-cascade', 'js-scope', 'http-request', 'api-contract', 'sql-key'] as const

export function dueTodayCount(now: number = Date.now()): number {
  try {
    return dueCount([...REVIEW_CARD_IDS], normaliseCards(JSON.parse(appStorage.getItem('codeverse-spaced-repetition-v1') ?? '{}')), now)
  } catch { return REVIEW_CARD_IDS.length }
}

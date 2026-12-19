import { isDue, normaliseCards } from '../lib/spaced-repetition'
import { normaliseCustomFlashcards } from './custom-flashcards'

export function dueCustomFlashcardCount(customValue: unknown, scheduleValue: unknown, now: number): number {
  const custom = normaliseCustomFlashcards(customValue)
  const schedules = normaliseCards(scheduleValue)
  let count = 0
  for (const [lessonId, deck] of Object.entries(custom)) {
    for (const card of deck) {
      const key = 'flashcard:' + lessonId + ':' + card.term
      if (isDue(schedules[key], now)) count += 1
    }
  }
  return count
}

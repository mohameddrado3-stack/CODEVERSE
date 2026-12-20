import { isDue, normaliseCards } from '../lib/spaced-repetition'
import { normaliseCustomFlashcards } from './custom-flashcards'
import { appStorage } from '../lib/appStorage'

export type DueCustomFlashcardMarks = Record<string, Record<string, 'review'>>

export function dueCustomFlashcardMarks(customValue: unknown, scheduleValue: unknown, now: number): DueCustomFlashcardMarks {
  const custom = normaliseCustomFlashcards(customValue)
  const schedules = normaliseCards(scheduleValue)
  const marks: DueCustomFlashcardMarks = {}
  for (const [lessonId, deck] of Object.entries(custom)) {
    for (const card of deck) {
      const key = 'flashcard:' + lessonId + ':' + card.term
      if (isDue(schedules[key], now)) {
        marks[lessonId] ??= {}
        marks[lessonId][card.term] = 'review'
      }
    }
  }
  return marks
}

export function readDueCustomFlashcardMarks(now = Date.now()): DueCustomFlashcardMarks {
  try {
    return dueCustomFlashcardMarks(
      JSON.parse(appStorage.getItem('codeverse-custom-flashcards-v1') ?? '{}'),
      JSON.parse(appStorage.getItem('codeverse-flashcard-review-v1') ?? '{}'),
      now,
    )
  } catch { return {} }
}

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

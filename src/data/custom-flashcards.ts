export type CustomFlashcard = { term: string; meaning: string }
export type CustomFlashcardStore = Record<string, CustomFlashcard[]>

const MAX_TERMS_PER_LESSON = 100
const MAX_TERM_LENGTH = 80
const MAX_MEANING_LENGTH = 500

const cleanText = (value: unknown, limit: number): string =>
  typeof value === 'string' ? value.trim().replace(/\s+/g, ' ').slice(0, limit) : ''

export function normaliseCustomFlashcards(value: unknown): CustomFlashcardStore {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
  const store: CustomFlashcardStore = {}
  for (const [lessonId, rawDeck] of Object.entries(value as Record<string, unknown>)) {
    if (!lessonId || lessonId.length > 100 || !Array.isArray(rawDeck)) continue
    const seen = new Set<string>()
    const deck: CustomFlashcard[] = []
    for (const raw of rawDeck) {
      if (!raw || typeof raw !== 'object' || Array.isArray(raw)) continue
      const entry = raw as Record<string, unknown>
      const term = cleanText(entry.term, MAX_TERM_LENGTH)
      const meaning = cleanText(entry.meaning, MAX_MEANING_LENGTH)
      const key = term.toLocaleLowerCase()
      if (!term || !meaning || seen.has(key) || deck.length >= MAX_TERMS_PER_LESSON) continue
      seen.add(key)
      deck.push({ term, meaning })
    }
    if (deck.length) store[lessonId] = deck
  }
  return store
}

export type AddFlashcardResult =
  | { ok: true; store: CustomFlashcardStore }
  | { ok: false; reason: 'missing' | 'too-long' | 'duplicate' | 'limit' }

export function addCustomFlashcard(
  current: CustomFlashcardStore,
  lessonId: string,
  rawTerm: string,
  rawMeaning: string,
  existingTerms: readonly string[] = [],
): AddFlashcardResult {
  const term = cleanText(rawTerm, MAX_TERM_LENGTH + 1)
  const meaning = cleanText(rawMeaning, MAX_MEANING_LENGTH + 1)
  if (!term || !meaning || !lessonId.trim()) return { ok: false, reason: 'missing' }
  if (term.length > MAX_TERM_LENGTH || meaning.length > MAX_MEANING_LENGTH) return { ok: false, reason: 'too-long' }
  const deck = current[lessonId] ?? []
  if (deck.length >= MAX_TERMS_PER_LESSON) return { ok: false, reason: 'limit' }
  const normalisedTerm = term.toLocaleLowerCase()
  if (existingTerms.some(item => item.trim().toLocaleLowerCase() === normalisedTerm) || deck.some(item => item.term.toLocaleLowerCase() === normalisedTerm)) return { ok: false, reason: 'duplicate' }
  return { ok: true, store: { ...current, [lessonId]: [...deck, { term, meaning }] } }
}

export function removeCustomFlashcard(current: CustomFlashcardStore, lessonId: string, term: string): CustomFlashcardStore {
  const deck = (current[lessonId] ?? []).filter(item => item.term !== term)
  const next = { ...current }
  if (deck.length) next[lessonId] = deck
  else delete next[lessonId]
  return next
}

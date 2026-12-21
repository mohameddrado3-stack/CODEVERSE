type Shape = 'array' | 'object' | 'objectOrNull' | 'number' | 'any'

const SHAPES: Record<string, Shape> = {
  'codeverse-exam-history-v1': 'array',
  'codeverse-activity-days-v1': 'array',
  'codeverse-recent-question-ids-v1': 'array',
  'codeverse-learning-progress-v1': 'array',
  'codeverse-exam-records-v1': 'array',
  'codeverse-knowledge-mastered-v1': 'array',
  'codeverse-studio-projects-v1': 'array',
  'codeverse-studio-revisions-v1': 'array',
  'codeverse-cyber-academy-progress-v1': 'array',
  'codeverse-mistakes-v1': 'array',
  'codeverse-spaced-repetition-v1': 'object',
  'codeverse-flashcards-v1': 'object',
  'codeverse-exam-selfmark-ticks-v1': 'object',
  'codeverse-completion-signals-v1': 'object',
  'codeverse-resume-v1': 'object',
  'codeverse-flashcards-position-v1': 'objectOrNull',
  'codeverse-review-plan-v1': 'objectOrNull',
  'codeverse-exam-session-v1': 'objectOrNull',
  'codeverse-local-profile-v1': 'objectOrNull',
  'codeverse-bac-exam-draft-v1': 'objectOrNull',
  'codeverse-notification-settings-v1': 'objectOrNull',
  'codeverse-exam-window-v1': 'array',
  'codeverse-book-last-page-v1': 'number',
  'codeverse-book-bookmark-v1': 'number',
}

/**
 * Validates the outer JSON shape expected for a persisted application key.
 * Feature-specific parsers remain responsible for validating inner fields.
 */
export function checkShape(key: string, raw: string): string | null {
  const shape = SHAPES[key] ?? 'any'
  if (shape === 'any') return null
  if (shape === 'number') {
    return Number.isFinite(Number(raw)) && raw.trim() !== '' ? null : 'not a number'
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return 'unreadable JSON'
  }

  if (shape === 'array') return Array.isArray(parsed) ? null : 'not a list'
  if (shape === 'object') {
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? null : 'not an object'
  }
  return parsed === null || (typeof parsed === 'object' && !Array.isArray(parsed)) ? null : 'not an object'
}

/** FNV-1a over UTF-16 code units. This detects copy corruption; it is not a security hash. */
export function checksum(value: string): string {
  let hash = 0x811c9dc5
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 0x01000193) >>> 0
  }
  return hash.toString(16) + ':' + value.length
}

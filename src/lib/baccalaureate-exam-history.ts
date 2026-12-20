export type BaccalaureateExamHistoryRecord = {
  completedAt: number
  lessonText: string
  questions: readonly { prompt: string }[]
}

const normalizePrompt = (prompt: string): string => prompt
  .normalize('NFKC')
  .toLocaleLowerCase('ar')
  .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
  .replace(/[^\p{L}\p{N}]+/gu, ' ')
  .replace(/\s+/g, ' ')
  .trim()

// The AI Worker accepts at most 40 avoided prompts. Keep the most recent papers
// for the exact same selected lesson material, newest first, and deduplicate them.
export function previousBaccalaureateExamPrompts(
  records: readonly BaccalaureateExamHistoryRecord[],
  lessonText: string,
  maxPrompts = 40,
): string[] {
  const scope = lessonText.trim()
  const limit = Math.max(0, Math.floor(maxPrompts))
  if (!scope || limit === 0) return []

  const matching = [...records]
    .filter(record => record.lessonText.trim() === scope && Number.isFinite(record.completedAt))
    .sort((left, right) => right.completedAt - left.completedAt)

  const prompts: string[] = []
  const seen = new Set<string>()
  for (const record of matching) {
    for (const question of record.questions) {
      const prompt = typeof question.prompt === 'string' ? question.prompt.trim() : ''
      const key = normalizePrompt(prompt)
      if (!prompt || !key || seen.has(key)) continue
      seen.add(key)
      prompts.push(prompt)
      if (prompts.length >= limit) return prompts
    }
  }
  return prompts
}

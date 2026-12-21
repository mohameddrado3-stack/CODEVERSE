// The question bank stays content, not executable JavaScript. Keeping its compressed
// copy in the app's public assets lowers the JS bundle while preserving offline use.
import type { AssessmentQuestion } from './assessment-bank'

export type { AssessmentQuestion } from './assessment-bank'

let bankPromise: Promise<AssessmentQuestion[]> | null = null
const BANK_ASSET_URL = `${import.meta.env.BASE_URL}assessment-bank.json.gz`

export function loadAssessmentQuestions(): Promise<AssessmentQuestion[]> {
  if (!bankPromise) {
    bankPromise = (async () => {
      const response = await fetch(BANK_ASSET_URL)
      if (!response.ok) throw new Error('Assessment bank asset request failed: ' + response.status)
      if (!response.body) throw new Error('Assessment bank response has no body')
      if (typeof DecompressionStream === 'undefined') throw new Error('This WebView cannot decompress the local assessment bank')
      const stream = response.body.pipeThrough(new DecompressionStream('gzip'))
      const decoded: unknown = await new Response(stream).json()
      if (!Array.isArray(decoded)) throw new Error('Assessment bank asset is not a question array')
      return decoded as AssessmentQuestion[]
    })().catch(error => {
      bankPromise = null
      throw error
    })
  }
  return bankPromise
}

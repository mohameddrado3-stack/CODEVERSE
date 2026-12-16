// A section that fails to load has to offer the way out itself.
//
// The old copy told the learner to «أعد فتح القسم» - close the section and open it again - which
// assumes he knows what a section is and that reopening will help. These rules keep that instruction
// out of the app and keep the retry control on the one component that replaces it.

import { describe, expect, it } from 'vitest'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const walk = (dir: string): string[] => {
  const out: string[] = []
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) out.push(...walk(full))
    else if (entry.endsWith('.tsx') || entry.endsWith('.ts')) out.push(full)
  }
  return out
}

// The tests themselves are not the app: this file talks about the old wording on purpose.
const sources = walk('src')
  .filter(path => !path.includes('__tests__'))
  .map(path => ({ path, source: readFileSync(path, 'utf8') }))

describe('a failed section', () => {
  it('never tells the learner to reopen it', () => {
    const offenders = sources.filter(({ source }) => source.includes('أعد فتح القسم')).map(({ path }) => path)
    expect(offenders).toEqual([])
  })

  it('offers a retry that reports itself as an alert', () => {
    const file = sources.find(({ path }) => path.endsWith('components/SectionError.tsx'))
    expect(file).toBeTruthy()
    expect(file!.source).toContain('role="alert"')
    expect(file!.source).toMatch(/onClick=\{onRetry\}/)
    expect(file!.source).toContain('حاول تاني')
  })
})

// Accessibility rules the code itself can enforce, so they do not depend on someone remembering.
//
// Two of the plan's lines are checkable from the source: every icon-only button needs a name for
// TalkBack, and every animation has to respect prefers-reduced-motion. A screen reader with no label
// announces "button, button, button", and motion cannot be seen in a diff.

import { describe, expect, it } from 'vitest'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const COMPONENTS = 'src/components'

const walk = (dir: string): string[] => {
  const out: string[] = []
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) out.push(...walk(full))
    else if (entry.endsWith('.tsx')) out.push(full)
  }
  return out
}

const files = walk(COMPONENTS)

describe('every icon-only button has a name', () => {
  it('no <button> that contains only an icon is missing aria-label or a title', () => {
    const offenders = []
    for (const file of files) {
      const source = readFileSync(file, 'utf8')
      // A button whose children are only an icon component or an <svg>, with no text at all.
      const pattern = /<button\b([^>]*)>\s*(<[A-Z][A-Za-z0-9]*\b[^>]*\/>|<svg\b[\s\S]*?<\/svg>)\s*<\/button>/g
      for (const match of source.matchAll(pattern)) {
        const attributes = match[1]
        if (/aria-label=|aria-labelledby=|title=/.test(attributes)) continue
        const line = source.slice(0, match.index).split('\n').length
        offenders.push(file + ':' + line)
      }
    }
    expect(offenders).toEqual([])
  })
})

describe('motion respects the system setting', () => {
  it('one global reduced-motion rule covers every animation in the app', () => {
    const source = readFileSync('src/styles/system.css', 'utf8')
    const block = source.slice(source.indexOf('@media (prefers-reduced-motion: reduce)'))
    expect(block).toContain('*')
    expect(block).toContain('animation-duration')
    expect(block).toContain('transition-duration')
  })

  it('every stylesheet that animates is imported by the app, so the global rule reaches it', () => {
    const imported = new Set()
    const walkSources = (dir: string): void => {
      for (const entry of readdirSync(dir)) {
        const full = join(dir, entry)
        if (statSync(full).isDirectory()) { walkSources(full); continue }
        if (!/\.(tsx?|css)$/.test(entry)) continue
        for (const match of readFileSync(full, 'utf8').matchAll(/import '([^']+\.css)'|from '([^']+\.css)'/g)) {
          const path = (match[1] ?? match[2]).replace(/^\.\.?\//, '')
          imported.add(path.split('/').pop())
        }
      }
    }
    walkSources('src')
    const orphans = readdirSync('src/styles')
      .filter(entry => entry.endsWith('.css'))
      .filter(entry => /animation:|transition:|@keyframes/.test(readFileSync(join('src/styles', entry), 'utf8')))
      .filter(entry => !imported.has(entry))
    expect(orphans).toEqual([])
  })
})

describe('the exam result is announced', () => {
  it('the result panel is a live region with a name, so a screen reader says the score', () => {
    const source = readFileSync('src/App.tsx', 'utf8')
    const index = source.indexOf('className="quiz-result"')
    expect(index).toBeGreaterThan(-1)
    const element = source.slice(index - 90, index + 220)
    expect(element).toMatch(/role="status"/)
    expect(element).toMatch(/aria-live="polite"/)
    expect(element).toMatch(/aria-label=/)
  })
})

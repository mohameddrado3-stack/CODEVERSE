import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const read = path => readFileSync(join(process.cwd(), path), 'utf8')
const css = read('src/index.css')
const flashcards = read('src/components/Flashcards.tsx')
const fontScale = read('src/lib/font-scale.ts')
const search = read('src/components/SmartSearch.tsx')
const a11yRunner = read('scripts/verify-a11y.mjs')
const failures = []
const check = (condition, message) => { if (!condition) failures.push(message) }

check(/@media\\s*\\(prefers-reduced-motion:\\s*reduce\\)/.test(css), 'A global prefers-reduced-motion policy must exist.')
const motionBlocks = css.match(/@media\\s*\\(prefers-reduced-motion:\\s*reduce\\)\\s*\\{([\\s\\S]*?)\\n\\}/g) ?? []
check(motionBlocks.some(block => /\\*,\\s*\\*::before,\\s*\\*::after/.test(block) && /transition-duration:\\s*\\.01ms\\s*!important/.test(block) && /animation-duration:\\s*\\.01ms\\s*!important/.test(block)), 'The final reduced-motion rule must cover all components and transitions.')
check(/className="visually-hidden"/.test(flashcards) && /aria-live="polite"/.test(flashcards), 'Flashcard position and completion must be announced through a polite live region.')
check(/aria-label="تقدم البطاقات"/.test(flashcards), 'Flashcard progress must have an accessible name.')
check(/:focus-visible/.test(css), 'Keyboard focus must remain visible.')
check(/export const MAX_SCALE = 2/.test(fontScale) && /applyFontScale/.test(fontScale), 'The app-wide text scale must support 200%.')
check(/readSystem/.test(fontScale) && /visibilitychange/.test(fontScale), 'System text scale must refresh when the native app resumes.')
check(/aria-label="نتائج البحث في الدروس"/.test(search), 'The lesson search region must have an accurate accessible name.')
check(/axe|WCAG|both themes/.test(a11yRunner), 'The axe-based accessibility checks must remain in CI.')
if (failures.length) {
  for (const failure of failures) console.error('ACCESSIBILITY CONTRACT ERROR: ' + failure)
  process.exitCode = 1
} else {
  console.log('Accessibility contract verified: global reduced motion, keyboard focus, live announcements, 200% scaling and axe checks.')
}

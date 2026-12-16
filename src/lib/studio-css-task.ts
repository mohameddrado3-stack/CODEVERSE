// A CSS lesson teaches a rule. There is no console output and, on its own, no page to render, so the
// check is that the rule the lesson teaches is still applied in the learner's stylesheet with the
// value the lesson gives, and that the learner changed something.

import type { StudioCheck, StudioFileLike } from './studio-task'

export type CssRule = { selector: string; property: string; value: string; normalized: string }

export const deriveCssRule = (lessonCss: string): CssRule | null => {
  const rule = lessonCss.match(/([^{}]+)\{([^}]*)\}/)
  if (!rule) return null
  const selector = rule[1].trim()
  const declaration = rule[2].split(';').map(part => part.trim()).find(part => part.includes(':'))
  if (!declaration) return null
  const [property, ...rest] = declaration.split(':')
  const value = rest.join(':').trim()
  return {
    selector,
    property: property.trim(),
    value,
    normalized: (selector + ' { ' + property.trim() + ': ' + value).replace(/\s+/g, ' '),
  }
}

const looksLikeCss = (content: string): boolean => /^\s*[.#a-z*:\[][^\n{]*\{[^}]*\}/im.test(content)

export const checkCssRuleTask = (lessonCss: string, files: StudioFileLike[]): StudioCheck[] => {
  const expectation = deriveCssRule(lessonCss)
  const css = files
    .filter(file => /\.css$/i.test(file.name) || looksLikeCss(file.content))
    .map(file => file.content)
    .join('\n')
  if (!expectation) return [{ id: 'rule', label: 'مثال الدرس مافيهوش قاعدة CSS تتفحص', ok: false }]
  const applied = css.replace(/\s+/g, ' ').includes(expectation.normalized)
  return [
    { id: 'written', label: 'في ملف CSS فيه كود', ok: css.trim().length >= 10 },
    { id: 'rule', label: 'القاعدة ' + expectation.selector + ' { ' + expectation.property + ': ' + expectation.value + ' } لسه موجودة', ok: applied },
    { id: 'changed', label: 'عدّلت على مثال الدرس', ok: css.trim() !== lessonCss.trim() },
  ]
}

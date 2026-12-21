import { describe, expect, it } from 'vitest'
import { checkCssRuleTask, deriveCssRule } from '../studio-css-task'

describe('deriveCssRule', () => {
  it('extracts a selector and the first declaration while preserving colons in values', () => {
    expect(deriveCssRule('  .card { color: #f00; background: url(https://example.test/a.png); }  ')).toEqual({
      selector: '.card',
      property: 'color',
      value: '#f00',
      normalized: '.card { color: #f00',
    })
  })

  it('returns null when there is no usable rule or declaration', () => {
    expect(deriveCssRule('color: red;')).toBeNull()
    expect(deriveCssRule('.card {}')).toBeNull()
    expect(deriveCssRule('/* comment */')).toBeNull()
  })
})

describe('checkCssRuleTask', () => {
  it('checks written CSS, the lesson rule, and that the learner changed the example', () => {
    const checks = checkCssRuleTask('.card { color: red; }', [
      { name: 'index.html', content: '<h1>page</h1>' },
      { name: 'styles.css', content: '.card { color: red; }\nbody { margin: 0; }' },
    ])
    expect(checks).toMatchObject([
      { id: 'written', ok: true },
      { id: 'rule', ok: true },
      { id: 'changed', ok: true },
    ])
  })

  it('recognises CSS content even when the file extension is not CSS', () => {
    const checks = checkCssRuleTask('h1 { font-size: 20px; }', [
      { name: 'styles.txt', content: 'h1 { font-size: 20px; }\nbody { margin: 0; }' },
    ])
    expect(checks.every(check => check.ok)).toBe(true)
  })

  it('fails the written and changed checks when no CSS content exists', () => {
    const checks = checkCssRuleTask('.card { color: red; }', [
      { name: 'index.html', content: '<h1>page</h1>' },
    ])
    expect(checks).toMatchObject([
      { id: 'written', ok: false },
      { id: 'rule', ok: false },
      { id: 'changed', ok: true },
    ])
  })

  it('reports a failed rule check when the example itself has no declaration', () => {
    expect(checkCssRuleTask('.card {}', [{ name: 'styles.css', content: '.card { color: red; }' }])).toEqual([
      { id: 'rule', label: 'مثال الدرس مافيهوش قاعدة CSS تتفحص', ok: false },
    ])
  })
})

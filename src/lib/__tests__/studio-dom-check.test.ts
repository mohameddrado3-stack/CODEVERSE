import { describe, expect, it } from 'vitest'
import { buildAssertionScript, deriveDomExpectation, withAssertion } from '../studio-dom-check'

describe('deriveDomExpectation', () => {
  it('takes the id, then the class, then the first real tag of the lesson example', () => {
    expect(deriveDomExpectation('<div id="app"></div>', '')).toEqual({ selector: '#app' })
    expect(deriveDomExpectation('<div class="card wide"></div>', '')).toEqual({ selector: '.card' })
    expect(deriveDomExpectation('<section><h1>عنوان</h1></section>', '')).toEqual({ selector: 'section' })
  })
  it('takes the first declaration of the lesson CSS as the rule that has to be applied', () => {
    expect(deriveDomExpectation('<div class="card"></div>', '.card {\n  padding: 2rem;\n  color: red;\n}'))
      .toEqual({ selector: '.card', property: 'padding', value: '2rem' })
  })
  it('returns nothing when the example has neither a selector nor a rule', () => {
    expect(deriveDomExpectation('', '')).toBeNull()
  })
})

describe('buildAssertionScript', () => {
  it('reads the expectation without letting a lesson value break out of the script', () => {
    const script = buildAssertionScript({ selector: '</script><img onerror=alert(1)>', property: 'color', value: 'red' })
    expect(script).not.toContain('</script>')
    expect(script).toContain('u003c')
  })
  it('only reads its own document and posts one message', () => {
    const script = buildAssertionScript({ selector: '#app' })
    expect(script).toContain('codeverse-assert')
    expect(script).toContain('document.querySelector')
    expect(script).not.toContain('localStorage')
    expect(script).not.toContain('fetch')
  })
})

describe('withAssertion', () => {
  it('puts the check before the closing body tag', () => {
    const out = withAssertion('<html><body><div id="app"></div></body></html>', { selector: '#app' })
    expect(out.indexOf('codeverse-assert')).toBeLessThan(out.indexOf('</body>'))
  })
})

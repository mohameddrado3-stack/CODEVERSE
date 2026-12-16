// The rendered-result check for the HTML and CSS lessons.
//
// There is no console output to compare for a page: the work is what the learner sees. So the
// lesson's own example gives the expectation (an element to find and, for a CSS lesson, a rule that
// has to be applied), and a small script inside the already-sandboxed preview frame reports whether
// the learner's page meets it. The frame keeps sandbox="allow-scripts" with no allow-same-origin; the
// script only reads its own document and posts one message back.

export type DomExpectation = {
  selector: string
  // A property the lesson's own CSS sets, and the value it sets. Absent for an HTML-only lesson.
  property?: string
  value?: string
}

const FIRST_TAG = /\<(h1|h2|h3|p|button|main|section|article|ul|table|form|canvas)\b/i

export const deriveDomExpectation = (html: string, css: string): DomExpectation | null => {
  const idMatch = html.match(/\bid\s*=\s*["']([^"']+)["']/i)
  const classMatch = html.match(/\bclass\s*=\s*["']([^"'\s]+)[^"']*["']/i)
  const tagMatch = html.match(FIRST_TAG)
  const selector = idMatch ? '#' + idMatch[1] : classMatch ? '.' + classMatch[1] : tagMatch ? tagMatch[1].toLowerCase() : ''
  const rule = css.match(/([^{}]+)\{([^}]*)\}/)
  let property: string | undefined
  let value: string | undefined
  if (rule) {
    const declaration = rule[2].split(';').map(part => part.trim()).find(part => part.includes(':'))
    if (declaration) {
      const [rawProperty, ...rest] = declaration.split(':')
      property = rawProperty.trim()
      value = rest.join(':').trim()
    }
  }
  if (!selector) return null
  return property && value ? { selector, property, value } : { selector }
}

// Runs inside the frame. Reads the rendered page only, then posts one message; nothing else.
export const buildAssertionScript = (expectation: DomExpectation, requestId = 0): string => {
  const payload = JSON.stringify({ ...expectation, requestId }).replace(/</g, '\\u003c')
  return `(function () {
  var expectation = ${payload}
  var send = function (result) { parent.postMessage({ type: 'codeverse-assert', requestId: expectation.requestId, result: result }, '*') }
  try {
    // The learner's own code runs before this check. If it threw, say so with their error rather
    // than blaming the page for a missing element.
    var errors = window.__codeverseErrors || []
    if (errors.length) { send({ ok: false, kind: 'learner-error', detail: 'كودك عمل خطأ: ' + String(errors[0]).slice(0, 200) }); return }
    var element = document.querySelector(expectation.selector)
    if (!element) { send({ ok: false, kind: 'missing-element', detail: 'مفيش عنصر ' + expectation.selector + ' في الصفحة' }); return }
    if (!expectation.property) { send({ ok: true, detail: 'العنصر ' + expectation.selector + ' موجود في الصفحة' }); return }
    var applied = getComputedStyle(element).getPropertyValue(expectation.property).trim()
    var wanted = String(expectation.value).trim()
    var same = applied === wanted || applied.replace(/px$/, '') === wanted.replace(/px$/, '')
    send({
      ok: same,
      kind: same ? 'ok' : 'rule-differs',
      detail: same
        ? 'العنصر ' + expectation.selector + ' موجود و' + expectation.property + ' = ' + wanted
        : 'العنصر ' + expectation.selector + ' موجود، لكن ' + expectation.property + ' = ' + (applied || '∅') + ' مش ' + wanted,
    })
  } catch (error) {
    send({ ok: false, kind: 'check-error', detail: 'تعذر فحص الصفحة: ' + String(error) })
  }
})()`
}

export const withAssertion = (documentHtml: string, expectation: DomExpectation): string => {
  const script = '<script>' + buildAssertionScript(expectation) + '</' + 'script>'
  return documentHtml.includes('</body>')
    ? documentHtml.replace('</body>', script + '</body>')
    : documentHtml + script
}

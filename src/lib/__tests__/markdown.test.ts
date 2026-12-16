import { describe, expect, it } from 'vitest'
import { parseInline, parseMarkdown } from '../markdown'

describe('parseMarkdown', () => {
  it('keeps a single line break as its own line', () => {
    const blocks = parseMarkdown('سطر أول\nسطر تاني')
    expect(blocks).toHaveLength(2)
    expect(blocks.every(block => block.kind === 'paragraph')).toBe(true)
  })

  it('reads an ordered list with bold and inline code inside it', () => {
    const blocks = parseMarkdown('1. **الاسم**: قيمة\n2. استخدم `age` هنا')
    expect(blocks).toHaveLength(1)
    const list = blocks[0]
    expect(list.kind).toBe('list')
    if (list.kind !== 'list') return
    expect(list.ordered).toBe(true)
    expect(list.items).toHaveLength(2)
    expect(list.items[0][0]).toEqual({ kind: 'strong', text: 'الاسم' })
    expect(list.items[1].some(token => token.kind === 'code' && token.text === 'age')).toBe(true)
  })

  it('reads a bullet list and closes it before a paragraph', () => {
    const blocks = parseMarkdown('- أول\n- تاني\n\nخلاص')
    expect(blocks.map(block => block.kind)).toEqual(['list', 'paragraph'])
  })

  it('keeps a fenced block verbatim, including its fences content', () => {
    const blocks = parseMarkdown('قبل\n```ts\nconst x = 1\n```\nبعد')
    const code = blocks.find(block => block.kind === 'code')
    expect(code).toEqual({ kind: 'code', text: 'const x = 1', lang: 'ts' })
    expect(blocks[0].kind).toBe('paragraph')
    expect(blocks[blocks.length - 1].kind).toBe('paragraph')
  })

  it('treats html as text, never as markup', () => {
    const blocks = parseMarkdown('<script>alert(1)</script>')
    expect(blocks[0]).toEqual({ kind: 'paragraph', tokens: [{ kind: 'text', text: '<script>alert(1)</script>' }] })
  })
})

describe('parseInline', () => {
  it('splits bold, italic and code', () => {
    expect(parseInline('**b** و *i* و `c`')).toEqual([
      { kind: 'strong', text: 'b' },
      { kind: 'text', text: ' و ' },
      { kind: 'em', text: 'i' },
      { kind: 'text', text: ' و ' },
      { kind: 'code', text: 'c' },
    ])
  })

  it('keeps code inside bold as its own token, so the renderer can recurse', () => {
    const tokens = parseInline('**الفرق بين `let` و `const`:**')
    expect(tokens).toEqual([{ kind: 'strong', text: 'الفرق بين `let` و `const`:' }])
    const inner = parseInline(tokens[0].kind === 'strong' ? tokens[0].text : '')
    expect(inner.filter(token => token.kind === 'code').map(token => token.text)).toEqual(['let', 'const'])
  })

  it('leaves a lone asterisk alone', () => {
    expect(parseInline('2 * 3 = 6')).toEqual([{ kind: 'text', text: '2 * 3 = 6' }])
  })
})

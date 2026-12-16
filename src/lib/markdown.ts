// What the model writes, turned into blocks the bubble can render safely.
//
// Every model we have tried answers in markdown, so the answer has to be understood
// rather than shown raw: stray asterisks and one collapsed line is what he saw. The set
// below is deliberately small - bold, italic, inline code, fenced code, ordered and
// unordered lists, and single line breaks - because that is what these models actually
// emit. Anything else is text, and text is escaped by React on the way out: nothing here
// produces HTML, so there is no passthrough to get wrong.

export type InlineToken =
  | { kind: 'text'; text: string }
  | { kind: 'strong'; text: string }
  | { kind: 'em'; text: string }
  | { kind: 'code'; text: string }

export type Block =
  | { kind: 'paragraph'; tokens: InlineToken[] }
  | { kind: 'list'; ordered: boolean; items: InlineToken[][] }
  | { kind: 'code'; text: string; lang: string }

const INLINE = /(\*\*[^*\n]+\*\*|__[^_\n]+__|\*[^*\n]+\*|_[^_\n]+_|`[^`\n]+`)/g

export const parseInline = (text: string): InlineToken[] => {
  const tokens: InlineToken[] = []
  let last = 0
  for (const match of text.matchAll(INLINE)) {
    const index = match.index ?? 0
    if (index > last) tokens.push({ kind: 'text', text: text.slice(last, index) })
    const raw = match[0]
    if (raw.startsWith('**') || raw.startsWith('__')) tokens.push({ kind: 'strong', text: raw.slice(2, -2) })
    else if (raw.startsWith('`')) tokens.push({ kind: 'code', text: raw.slice(1, -1) })
    else tokens.push({ kind: 'em', text: raw.slice(1, -1) })
    last = index + raw.length
  }
  if (last < text.length) tokens.push({ kind: 'text', text: text.slice(last) })
  return tokens.length ? tokens : [{ kind: 'text', text }]
}

const BULLET = /^\s*(?:[-*•+])\s+(.*)$/
const NUMBERED = /^\s*(\d{1,3})[.)]\s+(.*)$/
const FENCE = /^\s*```([\w+#.-]*)\s*$/

export const parseMarkdown = (source: string): Block[] => {
  const lines = source.replace(/\r\n?/g, '\n').split('\n')
  const blocks: Block[] = []
  let paragraph: string[] = []
  let list: { ordered: boolean; items: string[] } | null = null

  const flushParagraph = () => {
    // A single line break is a break he can see: each line of a run is its own line,
    // not one wrapped sentence.
    for (const line of paragraph) {
      const trimmed = line.trim()
      if (trimmed) blocks.push({ kind: 'paragraph', tokens: parseInline(trimmed) })
    }
    paragraph = []
  }
  const flushList = () => {
    if (!list) return
    blocks.push({ kind: 'list', ordered: list.ordered, items: list.items.map(parseInline) })
    list = null
  }
  const flushAll = () => { flushParagraph(); flushList() }

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index]
    const fence = FENCE.exec(line)
    if (fence) {
      flushAll()
      const body: string[] = []
      index += 1
      while (index < lines.length && !FENCE.test(lines[index])) { body.push(lines[index]); index += 1 }
      blocks.push({ kind: 'code', text: body.join('\n'), lang: fence[1] ?? '' })
      continue
    }
    if (!line.trim()) { flushAll(); continue }
    const bullet = BULLET.exec(line)
    if (bullet) {
      flushParagraph()
      if (list && list.ordered) flushList()
      list ??= { ordered: false, items: [] }
      list.items.push(bullet[1])
      continue
    }
    const numbered = NUMBERED.exec(line)
    if (numbered) {
      flushParagraph()
      if (list && !list.ordered) flushList()
      list ??= { ordered: true, items: [] }
      list.items.push(numbered[2])
      continue
    }
    flushList()
    paragraph.push(line)
  }
  flushAll()
  return blocks
}

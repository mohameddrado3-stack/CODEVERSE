import { Fragment } from 'react'
import { parseInline, parseMarkdown, type InlineToken } from '../lib/markdown'

// One answer, rendered. Latin code inside an Arabic sentence is isolated so the bidi
// algorithm cannot drag the punctuation around it to the wrong end of the line.
// Bold and italic can hold code - "**the difference between `let` and `const`**" is the
// shape these models actually write - so the inside is parsed again rather than printed.
const inline = (tokens: InlineToken[]) => tokens.map((token, index) => {
  if (token.kind === 'strong') return <strong key={index}>{inline(parseInline(token.text))}</strong>
  if (token.kind === 'em') return <em key={index}>{inline(parseInline(token.text))}</em>
  if (token.kind === 'code') return <code key={index} dir="ltr" className="ai-md-code">{token.text}</code>
  return <Fragment key={index}>{token.text}</Fragment>
})

export default function RichMessage({ text }: { text: string }) {
  const blocks = parseMarkdown(text)
  return <div className="ai-md">
    {blocks.map((block, index) => {
      if (block.kind === 'code') {
        // One line at a time, each with its own direction: a pure code line reads left to
        // right, and a line whose comment is Arabic keeps its own order instead of being
        // dragged around by the block's direction.
        return <pre key={index} className="ai-md-pre" dir="ltr"><code>
          {block.text.split('\n').map((line, lineIndex) => <span key={lineIndex} dir="auto" className="ai-md-line">{line || ' '}</span>)}
        </code></pre>
      }
      if (block.kind === 'list') {
        const items = block.items.map((tokens, itemIndex) => <li key={itemIndex}>{inline(tokens)}</li>)
        return block.ordered ? <ol key={index} className="ai-md-list">{items}</ol> : <ul key={index} className="ai-md-list">{items}</ul>
      }
      return <p key={index}>{inline(block.tokens)}</p>
    })}
  </div>
}

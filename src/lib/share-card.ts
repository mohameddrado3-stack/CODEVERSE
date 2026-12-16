// The share card: a picture and a short text card he can send on WhatsApp.
//
// There is no server and no account behind CODEVERSE, so there is no share URL
// to invent. What travels instead is an image drawn here, in the app's own
// colours, and one plain text block: the subject, the thing, and one line of
// what he did.

export type ShareCardContent = {
  /** The subject line: منهج البكالوريا · الفصل 1 / HTML */
  eyebrow: string
  /** The lesson, deck or exam name. */
  title: string
  /** One line of what he actually did. */
  line: string
  /** Optional small line under the rule: counts, score, date. */
  detail?: string
  date: string
}

type Palette = {
  bg: string
  glow: string
  glowSecond: string
  frame: string
  title: string
  muted: string
  accent: string
  accentSoft: string
  mint: string
}

const CARD_WIDTH = 1080
const CARD_HEIGHT = 1350

const palettes: Record<'dark' | 'light', Palette> = {
  dark: {
    bg: '#0b0a11',
    glow: 'rgba(255,179,92,.20)',
    glowSecond: 'rgba(94,234,212,.10)',
    frame: 'rgba(255,255,255,.10)',
    title: '#f6f2ee',
    muted: '#a9a2ae',
    accent: '#ffb35c',
    accentSoft: 'rgba(255,179,92,.10)',
    mint: '#5eead4',
  },
  light: {
    bg: '#faf5ec',
    glow: 'rgba(217,123,31,.16)',
    glowSecond: 'rgba(20,184,166,.10)',
    frame: 'rgba(28,23,32,.12)',
    title: '#1c1720',
    // The light card is read at arm's length on a phone in a chat, so the second
    // and third levels are darker than the screen's own quiet greys.
    muted: '#443d4a',
    accent: '#9a4507',
    accentSoft: 'rgba(180,83,10,.10)',
    mint: '#0f6b62',
  },
}

const fontStack = "'Cairo', 'Noto Naskh Arabic', 'Segoe UI', system-ui, sans-serif"

export const shareCardText = (content: ShareCardContent): string =>
  ['CODEVERSE', content.eyebrow, content.title, content.line, content.detail].filter(Boolean).join('\n')

const wrapLines = (ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number): string[] => {
  const words = text.split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let current = ''
  for (let index = 0; index < words.length; index += 1) {
    const candidate = current ? current + ' ' + words[index] : words[index]
    if (current && ctx.measureText(candidate).width > maxWidth) {
      lines.push(current)
      current = words[index]
      if (lines.length === maxLines) break
    } else {
      current = candidate
    }
  }
  if (lines.length < maxLines && current) lines.push(current)
  if (lines.length === maxLines && words.length) {
    const last = lines[maxLines - 1]
    if (ctx.measureText(last).width > maxWidth - 40) lines[maxLines - 1] = last.slice(0, Math.max(0, last.length - 2)) + '…'
  }
  return lines
}

const roundedRect = (ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) => {
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.lineTo(x + width - radius, y)
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius)
  ctx.lineTo(x + width, y + height - radius)
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
  ctx.lineTo(x + radius, y + height)
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius)
  ctx.lineTo(x, y + radius)
  ctx.quadraticCurveTo(x, y, x + radius, y)
  ctx.closePath()
}

export function drawShareCard(content: ShareCardContent, theme: 'dark' | 'light'): HTMLCanvasElement {
  const palette = palettes[theme]
  const canvas = document.createElement('canvas')
  canvas.width = CARD_WIDTH
  canvas.height = CARD_HEIGHT
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas

  // Background: the app's near-black (or warm paper), with the same two glows
  // the hero uses, so the card reads as CODEVERSE and not as a generic graphic.
  ctx.fillStyle = palette.bg
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT)
  const warm = ctx.createRadialGradient(880, 120, 40, 880, 120, 900)
  warm.addColorStop(0, palette.glow)
  warm.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = warm
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT)
  const cool = ctx.createRadialGradient(120, 1260, 40, 120, 1260, 760)
  cool.addColorStop(0, palette.glowSecond)
  cool.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = cool
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT)

  ctx.strokeStyle = palette.frame
  ctx.lineWidth = 2
  roundedRect(ctx, 40, 40, CARD_WIDTH - 80, CARD_HEIGHT - 80, 40)
  ctx.stroke()

  const right = CARD_WIDTH - 96
  const left = 96
  const maxWidth = right - left

  // Wordmark, top-left, Latin and tracked out.
  ctx.direction = 'ltr'
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = palette.accent
  ctx.font = '700 34px ' + fontStack
  try { (ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = '7px' } catch { /* older engines */ }
  ctx.fillText('CODEVERSE', left, 150)
  try { (ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = '0px' } catch { /* older engines */ }

  // Subject line, top-right.
  ctx.direction = 'rtl'
  ctx.textAlign = 'right'
  ctx.fillStyle = palette.muted
  ctx.font = '600 34px ' + fontStack
  const eyebrowLines = wrapLines(ctx, content.eyebrow, maxWidth, 1)
  ctx.fillText(eyebrowLines[0] ?? '', right, 150)

  // Title and body are measured first, then the block is centred between the
  // header and the footer: a short card should not leave the middle empty.
  ctx.fillStyle = palette.title
  ctx.font = '700 68px ' + fontStack
  const titleLines = wrapLines(ctx, content.title, maxWidth, 3)
  ctx.fillStyle = palette.muted
  ctx.font = '400 42px ' + fontStack
  const lineLines = wrapLines(ctx, content.line, maxWidth, 4)

  const titleHeight = titleLines.length * 92
  const lineHeight = lineLines.length * 66
  const blockHeight = titleHeight + 18 + 10 + 92 + lineHeight + (content.detail ? 108 : 0)
  const blockTop = 250
  const blockBottom = CARD_HEIGHT - 270
  let cursor = blockTop + Math.max(0, (blockBottom - blockTop - blockHeight) / 2) + 68

  // Title.
  ctx.fillStyle = palette.title
  ctx.font = '700 68px ' + fontStack
  for (const line of titleLines) {
    ctx.fillText(line, right, cursor)
    cursor += 92
  }

  // Accent rule under the title.
  cursor += 10
  ctx.fillStyle = palette.accent
  roundedRect(ctx, right - 160, cursor, 160, 10, 5)
  ctx.fill()

  // What he did.
  cursor += 92
  ctx.fillStyle = palette.muted
  ctx.font = '400 42px ' + fontStack
  for (const line of lineLines) {
    ctx.fillText(line, right, cursor)
    cursor += 66
  }

  // Detail pill.
  if (content.detail) {
    cursor += 34
    ctx.font = '600 34px ' + fontStack
    const detailWidth = Math.min(maxWidth, ctx.measureText(content.detail).width + 64)
    ctx.fillStyle = palette.accentSoft
    roundedRect(ctx, right - detailWidth, cursor - 46, detailWidth, 74, 37)
    ctx.fill()
    ctx.fillStyle = palette.accent
    ctx.fillText(content.detail, right - 32, cursor + 4)
  }

  // Footer: a hairline, the date on the right, the mint dot on the left.
  ctx.strokeStyle = palette.frame
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(left, CARD_HEIGHT - 190)
  ctx.lineTo(right, CARD_HEIGHT - 190)
  ctx.stroke()

  ctx.fillStyle = palette.muted
  ctx.font = '400 32px ' + fontStack
  ctx.textAlign = 'right'
  ctx.fillText(content.date, right, CARD_HEIGHT - 120)

  ctx.fillStyle = palette.mint
  ctx.beginPath()
  ctx.arc(left + 9, CARD_HEIGHT - 132, 9, 0, Math.PI * 2)
  ctx.fill()
  ctx.textAlign = 'left'
  ctx.fillStyle = palette.muted
  ctx.fillText('مذاكرة حقيقية على CODEVERSE', left + 32, CARD_HEIGHT - 120)

  return canvas
}

export type ShareOutcome = 'shared' | 'saved' | 'cancelled' | 'unsupported' | 'failed'

const canvasToFile = (canvas: HTMLCanvasElement, fileName: string): Promise<File | null> =>
  new Promise(resolve => {
    canvas.toBlob(blob => {
      resolve(blob ? new File([blob], fileName, { type: 'image/png' }) : null)
    }, 'image/png')
  })

export const canShareImage = (): boolean => {
  try {
    const probe = new File([new Blob(['x'], { type: 'image/png' })], 'probe.png', { type: 'image/png' })
    return typeof navigator.canShare === 'function' && navigator.canShare({ files: [probe] })
  } catch {
    return false
  }
}

// The phone decides: native share sheet where the WebView supports it, a
// download where the browser does, and the screen itself otherwise (the caller
// says so plainly, and the text card always works).
export async function shareCardImage(canvas: HTMLCanvasElement, content: ShareCardContent, fileName: string): Promise<ShareOutcome> {
  const file = await canvasToFile(canvas, fileName)
  if (!file) return 'failed'
  try {
    if (typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] }) && typeof navigator.share === 'function') {
      await navigator.share({ files: [file], text: shareCardText(content) })
      return 'shared'
    }
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') return 'cancelled'
    return 'failed'
  }
  try {
    const url = URL.createObjectURL(file)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = fileName
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
    setTimeout(() => URL.revokeObjectURL(url), 4000)
    return 'saved'
  } catch {
    return 'unsupported'
  }
}

export async function copyShareText(content: ShareCardContent): Promise<boolean> {
  const text = shareCardText(content)
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    /* fall through to the textarea path */
  }
  try {
    const area = document.createElement('textarea')
    area.value = text
    area.setAttribute('readonly', '')
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    const copied = document.execCommand('copy')
    area.remove()
    return copied
  } catch {
    return false
  }
}

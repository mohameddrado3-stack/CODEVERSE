import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  canShareImage,
  copyShareText,
  drawShareCard,
  shareCardImage,
  shareCardText,
  type ShareCardContent,
} from '../share-card'

const card: ShareCardContent = {
  eyebrow: 'أكاديمية البرمجة · HTML',
  title: 'هيكل مستند HTML الصحيح',
  line: 'أكملت الدرس وراجعت المثال وشغّلت الصفحة بنجاح.',
  detail: '8 من 10',
  date: '21 ديسمبر 2026',
}

const makeContext = () => {
  const gradient = { addColorStop: vi.fn() }
  const ctx = {
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    direction: 'ltr',
    textAlign: 'left',
    textBaseline: 'alphabetic',
    font: '',
    letterSpacing: '0px',
    fillRect: vi.fn(),
    createRadialGradient: vi.fn(() => gradient),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    quadraticCurveTo: vi.fn(),
    closePath: vi.fn(),
    stroke: vi.fn(),
    fill: vi.fn(),
    fillText: vi.fn(),
    measureText: vi.fn((text: string) => ({ width: text.length * 30 })),
    arc: vi.fn(),
  }
  return { ctx, gradient }
}

const makeCanvas = (context: ReturnType<typeof makeContext>['ctx'] | null = makeContext().ctx, blob: Blob | null = new Blob(['image'], { type: 'image/png' })) => ({
  width: 0,
  height: 0,
  getContext: vi.fn(() => context),
  toBlob: vi.fn((callback: BlobCallback) => callback(blob)),
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('shareCardText', () => {
  it('creates a compact text alternative without empty optional details', () => {
    expect(shareCardText({ ...card, detail: undefined })).toBe([
      'CODEVERSE',
      card.eyebrow,
      card.title,
      card.line,
    ].join('\n'))
  })

  it('includes a non-empty detail line', () => {
    expect(shareCardText(card)).toContain('8 من 10')
  })
})

describe('drawShareCard', () => {
  it('draws a fixed-size dark card with the brand, content, detail and footer', () => {
    const { ctx, gradient } = makeContext()
    const canvas = makeCanvas(ctx)
    vi.stubGlobal('document', { createElement: vi.fn(() => canvas) })

    const result = drawShareCard(card, 'dark')
    expect(result).toBe(canvas)
    expect(canvas.width).toBe(1080)
    expect(canvas.height).toBe(1350)
    expect(ctx.fillRect).toHaveBeenCalledTimes(3)
    expect(ctx.createRadialGradient).toHaveBeenCalledTimes(2)
    expect(gradient.addColorStop).toHaveBeenCalledTimes(4)
    expect(ctx.fillText).toHaveBeenCalledWith('CODEVERSE', 96, 150)
    expect(ctx.fillText).toHaveBeenCalledWith(card.title, expect.any(Number), expect.any(Number))
    expect(ctx.fillText).toHaveBeenCalledWith(card.detail, expect.any(Number), expect.any(Number))
  })

  it('draws the light palette and wraps long text into a bounded card', () => {
    const { ctx } = makeContext()
    const canvas = makeCanvas(ctx)
    vi.stubGlobal('document', { createElement: vi.fn(() => canvas) })
    const long = {
      ...card,
      title: 'عنوان طويل جدًا '.repeat(24),
      line: 'تفاصيل كثيرة لا بد أن تلتف على عدة أسطر داخل مساحة البطاقة '.repeat(16),
    }
    drawShareCard(long, 'light')
    expect(ctx.fillText).toHaveBeenCalledWith('CODEVERSE', 96, 150)
    expect(ctx.fillText.mock.calls.length).toBeLessThan(25)
    expect(ctx.measureText).toHaveBeenCalled()
  })

  it('returns the canvas without throwing when the 2D context is unavailable', () => {
    const canvas = makeCanvas()
    canvas.getContext.mockReturnValue(null)
    vi.stubGlobal('document', { createElement: vi.fn(() => canvas) })
    expect(drawShareCard(card, 'dark')).toBe(canvas)
  })
})

describe('canShareImage', () => {
  it('uses the browser file-sharing capability probe', () => {
    const canShare = vi.fn(() => true)
    vi.stubGlobal('navigator', { canShare })
    expect(canShareImage()).toBe(true)
    expect(canShare).toHaveBeenCalledOnce()
  })

  it('returns false when file sharing is unavailable or throws', () => {
    vi.stubGlobal('navigator', {})
    expect(canShareImage()).toBe(false)
    vi.stubGlobal('navigator', { canShare: () => { throw new Error('blocked') } })
    expect(canShareImage()).toBe(false)
  })
})

describe('shareCardImage', () => {
  it('shares a PNG file and attaches the text alternative', async () => {
    const canvas = makeCanvas()
    const share = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('navigator', { canShare: () => true, share })
    expect(await shareCardImage(canvas as unknown as HTMLCanvasElement, card, 'progress.png')).toBe('shared')
    expect(share).toHaveBeenCalledOnce()
    expect(share.mock.calls[0]?.[0]).toMatchObject({ text: shareCardText(card) })
  })

  it('distinguishes user cancellation from a share failure', async () => {
    const canvas = makeCanvas()
    vi.stubGlobal('navigator', {
      canShare: () => true,
      share: () => Promise.reject(new DOMException('cancelled', 'AbortError')),
    })
    expect(await shareCardImage(canvas as unknown as HTMLCanvasElement, card, 'progress.png')).toBe('cancelled')

    vi.stubGlobal('navigator', { canShare: () => true, share: () => Promise.reject(new Error('failed')) })
    expect(await shareCardImage(canvas as unknown as HTMLCanvasElement, card, 'progress.png')).toBe('failed')
  })

  it('falls back to a file download when the share sheet is not supported', async () => {
    const canvas = makeCanvas()
    const anchor = { href: '', download: '', click: vi.fn(), remove: vi.fn() }
    const createObjectURL = vi.fn(() => 'blob:share-card')
    vi.stubGlobal('navigator', {})
    vi.stubGlobal('URL', { createObjectURL, revokeObjectURL: vi.fn() })
    vi.stubGlobal('document', { createElement: vi.fn(() => anchor), body: { appendChild: vi.fn() } })
    vi.stubGlobal('setTimeout', vi.fn())
    expect(await shareCardImage(canvas as unknown as HTMLCanvasElement, card, 'progress.png')).toBe('saved')
    expect(anchor.download).toBe('progress.png')
    expect(anchor.click).toHaveBeenCalledOnce()
    expect(anchor.remove).toHaveBeenCalledOnce()
    expect(createObjectURL).toHaveBeenCalledOnce()
  })

  it('reports null canvas exports, and browser download errors', async () => {
    const empty = makeCanvas(makeContext().ctx, null)
    expect(await shareCardImage(empty as unknown as HTMLCanvasElement, card, 'progress.png')).toBe('failed')

    const canvas = makeCanvas()
    vi.stubGlobal('navigator', {})
    vi.stubGlobal('URL', { createObjectURL: () => { throw new Error('blocked') } })
    vi.stubGlobal('document', { createElement: vi.fn() })
    expect(await shareCardImage(canvas as unknown as HTMLCanvasElement, card, 'progress.png')).toBe('unsupported')
  })
})

describe('copyShareText', () => {
  it('uses the async clipboard when available', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    expect(await copyShareText(card)).toBe(true)
    expect(writeText).toHaveBeenCalledWith(shareCardText(card))
  })

  it('falls back to a temporary textarea when the clipboard is unavailable or rejects', async () => {
    const area = { value: '', setAttribute: vi.fn(), style: {}, select: vi.fn(), remove: vi.fn() }
    const createElement = vi.fn(() => area)
    const appendChild = vi.fn()
    vi.stubGlobal('navigator', { clipboard: { writeText: () => Promise.reject(new Error('denied')) } })
    vi.stubGlobal('document', { createElement, body: { appendChild }, execCommand: vi.fn(() => true) })
    expect(await copyShareText(card)).toBe(true)
    expect(area.value).toBe(shareCardText(card))
    expect(area.select).toHaveBeenCalledOnce()
    expect(area.remove).toHaveBeenCalledOnce()
  })

  it('returns false when the fallback copy command fails or throws', async () => {
    const area = { value: '', setAttribute: vi.fn(), style: {}, select: vi.fn(), remove: vi.fn() }
    vi.stubGlobal('navigator', {})
    vi.stubGlobal('document', { createElement: () => area, body: { appendChild: vi.fn() }, execCommand: vi.fn(() => false) })
    expect(await copyShareText(card)).toBe(false)
    vi.stubGlobal('document', { createElement: () => { throw new Error('blocked') } })
    expect(await copyShareText(card)).toBe(false)
  })
})

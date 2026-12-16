// The phone's own text-size setting, applied to the whole app.
//
// Every text size in the styles is a multiple of --fs-scale (see tokens.css), so setting that one
// value scales the app without a second set of styles. The number comes from the Android system
// font size: 1 at the default, up to 2 at the largest size, which is the range the phone offers.
//
// The app also honours ?fontScale=2 in the URL, which is how the layout checks open a screen at the
// largest size in a browser, where there is no system setting to read.

import { Capacitor, registerPlugin } from '@capacitor/core'

interface FontScalePlugin {
  getFontScale(): Promise<{ scale: number }>
}

const NativeFontScale = registerPlugin<FontScalePlugin>('FontScale')

export const MIN_SCALE = 1
export const MAX_SCALE = 2
const LARGE_SCALE = 1.4

const clamp = (value: number): number => {
  if (!Number.isFinite(value)) return MIN_SCALE
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, Math.round(value * 100) / 100))
}

let current = MIN_SCALE

export const fontScale = (): number => current

// The last value is cached so the first paint already has the right size instead of flashing the
// default and then jumping.
const CACHE_KEY = 'codeverse-font-scale-v1'

export const applyFontScale = (raw: number): number => {
  current = clamp(raw)
  const root = document.documentElement
  root.style.setProperty('--fs-scale', String(current))
  root.dataset.fontScale = String(current)
  // Past about 140% the stylesheet relaxes the things that only work at the default size:
  // one-line headings, fixed-height rows, ellipsis where a name should wrap.
  root.classList.toggle('fs-large', current >= LARGE_SCALE)
  return current
}

const readQuery = (): number | null => {
  try {
    const value = new URLSearchParams(window.location.search).get('fontScale')
    if (value === null) return null
    const parsed = Number(value)
    return Number.isFinite(parsed) ? clamp(parsed) : null
  } catch {
    return null
  }
}

const readSystem = async (): Promise<number> => {
  if (!Capacitor.isNativePlatform()) return MIN_SCALE
  try {
    const { scale } = await NativeFontScale.getFontScale()
    return clamp(scale)
  } catch {
    return MIN_SCALE
  }
}

export const initFontScale = async (): Promise<void> => {
  const query = readQuery()
  if (query !== null) {
    applyFontScale(query)
    return
  }
  try {
    const cached = window.localStorage.getItem(CACHE_KEY)
    if (cached) applyFontScale(Number(cached))
  } catch { /* the default stands */ }

  const sync = async () => {
    const scale = await readSystem()
    applyFontScale(scale)
    try { window.localStorage.setItem(CACHE_KEY, String(scale)) } catch { /* not durable, fine */ }
  }
  await sync()
  // The learner can change the system text size while the app is open; on the way back it re-reads.
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') void sync() })
  if (Capacitor.isNativePlatform()) {
    try {
      const { App } = await import('@capacitor/app')
      await App.addListener('resume', () => { void sync() })
    } catch { /* the visibility listener already covers it */ }
  }
}

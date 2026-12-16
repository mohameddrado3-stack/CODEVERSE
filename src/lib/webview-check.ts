// The Android WebView the app runs inside is the phone's own browser engine, and it updates on its
// own schedule. A phone that has not updated it for years can be old enough that the stylesheet's
// newer CSS (color-mix, the safe alignment keywords) is silently dropped and the layout falls apart
// in ways the app cannot detect at runtime. This is the one check that turns that into a sentence
// instead of a broken screen.

// color-mix() is the newest thing the stylesheet depends on: Chrome 111. Anything older gets the
// message below rather than a half-drawn app.
export const MINIMUM_CHROME_MAJOR = 111

export const WEBVIEW_UPDATE_URL = 'https://play.google.com/store/apps/details?id=com.google.android.webview'

/** The Chrome major version in a user agent string, or null when it cannot be read. */
export function parseChromeMajor(userAgent: string): number | null {
  const match = /(?:Chrome|Chromium)\/(\d+)/.exec(userAgent)
  if (!match) return null
  const major = Number(match[1])
  return Number.isFinite(major) && major > 0 ? major : null
}

/**
 * True only when the user agent names a Chrome version below the minimum. An unreadable user agent
 * is not treated as too old: guessing would lock out a working browser, and the message is for a
 * phone we can actually identify.
 */
export function isWebViewTooOld(userAgent: string): boolean {
  const major = parseChromeMajor(userAgent)
  return major !== null && major < MINIMUM_CHROME_MAJOR
}

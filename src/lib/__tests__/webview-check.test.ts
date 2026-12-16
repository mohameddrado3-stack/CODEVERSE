import { describe, expect, it } from 'vitest'
import { isWebViewTooOld, parseChromeMajor, MINIMUM_CHROME_MAJOR } from '../webview-check'

const ua = (version: string) =>
  `Mozilla/5.0 (Linux; Android 13; SM-A135F Build/TP1A.220624.014; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/${version} Mobile Safari/537.36`

describe('webview version check', () => {
  it('reads the Chrome major out of an Android WebView user agent', () => {
    expect(parseChromeMajor(ua('120.0.6099.144'))).toBe(120)
  })

  it('reads nothing out of a user agent without a Chrome version', () => {
    expect(parseChromeMajor('Mozilla/5.0 (X11; Linux x86_64) Firefox/121.0')).toBeNull()
  })

  it('flags a WebView older than the minimum and passes one at or above it', () => {
    expect(isWebViewTooOld(ua(String(MINIMUM_CHROME_MAJOR - 1) + '.0.0.0'))).toBe(true)
    expect(isWebViewTooOld(ua(String(MINIMUM_CHROME_MAJOR) + '.0.0.0'))).toBe(false)
    expect(isWebViewTooOld(ua('130.0.0.0'))).toBe(false)
  })

  it('does not lock out a browser whose version cannot be read', () => {
    expect(isWebViewTooOld('some other browser')).toBe(false)
  })
})

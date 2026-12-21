// The native shell: the few things that behave differently inside the Android app.
//
// Everything here is a no-op on the web build, and each piece is loaded lazily so the browser
// bundle never pays for the Capacitor plugins. The web app keeps working exactly as it did.

import { Capacitor } from '@capacitor/core'

export const isNative = (): boolean => Capacitor.isNativePlatform()

// --- Network ------------------------------------------------------------------------------
// navigator.onLine is unreliable in a WebView: it reports the radio, not whether anything is
// reachable. The Network plugin reports the same thing the OS tells apps, so the assistant's
// "the network is gone" message only appears when it really is.
let connected = true

export const networkIsUp = (): boolean => (isNative() ? connected : navigator.onLine)

const watchNetwork = async () => {
  const { Network } = await import('@capacitor/network')
  const status = await Network.getStatus()
  connected = status.connected
  await Network.addListener('networkStatusChange', next => { connected = next.connected })
}

// --- Small settings -----------------------------------------------------------------------
// The theme is small enough to keep in localStorage for an instant first paint, but the app is
// the only thing that writes it, so the durable copy lives in Preferences where clearing the
// WebView's storage cannot take it. localStorage stays the synchronous cache.

export const readSetting = async (key: string): Promise<string | null> => {
  if (!isNative()) return null
  try {
    const { Preferences } = await import('@capacitor/preferences')
    const { value } = await Preferences.get({ key })
    return value
  } catch {
    return null
  }
}

export const writeSetting = async (key: string, value: string): Promise<void> => {
  if (!isNative()) return
  try {
    const { Preferences } = await import('@capacitor/preferences')
    await Preferences.set({ key, value })
  } catch {
    // The localStorage copy already holds it for this session.
  }
}

// The React app tracks its own modal/page layers with history.pushState. Some Android WebView
// versions report canGoBack=false for those entries even though history.state still identifies
// the app-owned entry. The state marker is authoritative for CODEVERSE navigation.
export const hasCodeverseHistoryLayer = (state: unknown): boolean => {
  if (!state || typeof state !== 'object' || !('codeverseDepth' in state)) return false
  const depth = (state as { codeverseDepth?: unknown }).codeverseDepth
  return typeof depth === 'number' && Number.isInteger(depth) && depth > 0
}

// --- The shell ----------------------------------------------------------------------------
export const initNativeShell = async (options: { onBack?: () => void } = {}): Promise<void> => {
  if (!isNative()) return
  try {
    const [{ StatusBar, Style }, { SplashScreen }, { App }] = await Promise.all([
      import('@capacitor/status-bar'),
      import('@capacitor/splash-screen'),
      import('@capacitor/app'),
    ])
    // The app is dark by default, so the status bar text has to be light. The theme toggle
    // updates this through setStatusBarTheme.
    await StatusBar.setStyle({ style: Style.Dark })
    await StatusBar.setBackgroundColor({ color: '#0b0a11' }).catch(() => undefined)
    await SplashScreen.hide().catch(() => undefined)
    await App.addListener('backButton', ({ canGoBack }) => {
      // Prefer the app-owned history marker over the platform's canGoBack flag. Android WebView
      // can report false for pushState entries on some API levels; exiting in that case strands
      // the learner outside the app while a CODEVERSE layer is still open.
      if (hasCodeverseHistoryLayer(window.history.state) || canGoBack) {
        window.history.back()
        return
      }
      options.onBack?.()
      void App.exitApp()
    })
    await watchNetwork()
  } catch {
    // A shell that cannot initialise must never stop the app from starting.
  }
}

export const setStatusBarTheme = async (theme: 'dark' | 'light'): Promise<void> => {
  if (!isNative()) return
  try {
    const { StatusBar, Style } = await import('@capacitor/status-bar')
    await StatusBar.setStyle({ style: theme === 'dark' ? Style.Dark : Style.Light })
    await StatusBar.setBackgroundColor({ color: theme === 'dark' ? '#0b0a11' : '#faf5ec' })
  } catch {
    // Cosmetic only.
  }
}

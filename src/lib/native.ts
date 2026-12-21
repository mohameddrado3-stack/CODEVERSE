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

// --- The shell ----------------------------------------------------------------------------
export const initNativeShell = async (options: { onBack?: () => void } = {}): Promise<void> => {
  if (!isNative()) return

  // Hide the native launch screen first. A cosmetic StatusBar failure on older Android
  // versions must never leave the learner stuck on the splash screen.
  try {
    const { SplashScreen } = await import('@capacitor/splash-screen')
    await SplashScreen.hide()
  } catch {
    // The app still mounts even if the splash plugin is unavailable.
  }

  // Every native integration is optional. Isolate failures so one plugin cannot prevent
  // the others from initialising or block the React app from becoming visible.
  try {
    const { StatusBar, Style } = await import('@capacitor/status-bar')
    await StatusBar.setStyle({ style: Style.Dark }).catch(() => undefined)
    await StatusBar.setBackgroundColor({ color: '#0b111a' }).catch(() => undefined)
  } catch {
    // A status-bar integration failure is cosmetic only.
  }

  try {
    const { App } = await import('@capacitor/app')
    await App.addListener('backButton', ({ canGoBack }) => {
      // Every layer the app opens pushes a history entry, so going back in the WebView closes
      // the layer. Only when there is nothing left to go back to does back leave the app.
      if (canGoBack) {
        window.history.back()
        return
      }
      options.onBack?.()
      void App.exitApp()
    })
  } catch {
    // Back-button integration must not block the app.
  }

  try {
    await watchNetwork()
  } catch {
    // Network status falls back to navigator.onLine when the plugin is unavailable.
  }
}

export const setStatusBarTheme = async (theme: 'dark' | 'light'): Promise<void> => {
  if (!isNative()) return
  try {
    const { StatusBar, Style } = await import('@capacitor/status-bar')
    await StatusBar.setStyle({ style: theme === 'dark' ? Style.Dark : Style.Light })
    await StatusBar.setBackgroundColor({ color: theme === 'dark' ? '#0b111a' : '#f2f6f8' })
  } catch {
    // Cosmetic only.
  }
}

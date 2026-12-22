import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './styles/fonts.css'
import './styles/tokens.css'
import './index.css'
import './styles/academy.css'
import './styles/assessment.css'
import './styles/ai-assistant.css'
import './styles/code-studio.css'
import './styles/cyber-academy.css'
import './styles/cyber-tools.css'
import './styles/learning-suite.css'
import './styles/progress.css'
import './styles/system.css'

import { initNativeShell, isNative } from './lib/native'
import { initFontScale } from './lib/font-scale'
import { flushStorage, hydrateStorage, requestPersistence } from './lib/appStorage'
import { ensureProfileRegistry } from './lib/profile-store'
import { refreshNotifications } from './lib/notifications-refresh'

// The service worker is a web/PWA feature: in the native app every file is already inside the
// APK, so registering one only adds a second cache to keep in step with the build. It stays on
// the web, where it is the thing that makes the app work offline.
if (import.meta.env.PROD && !isNative() && 'serviceWorker' in navigator && /^https?:$/.test(window.location.protocol)) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => undefined)
  })
}

if (isNative()) console.warn('[CODEVERSE_BOOT] JavaScript entry loaded')
void initNativeShell()
// The phone's text-size setting is applied before the first screen paints.
void initFontScale()

// Everything the learner has done is loaded into memory before the first screen, so every screen
// still reads it synchronously and nothing flashes as empty. If loading fails the app starts on the
// old storage untouched.
const start = async () => {
  const hydrationStarted = performance.now()
  if (isNative()) console.warn('[CODEVERSE_BOOT] storage hydration started')
  // Resolve the active local profile before hydration so the correct namespace is loaded.
  try { ensureProfileRegistry() } catch { /* profiles fall back to the default local slot */ }
  let storageBackend = 'fallback'
  try { storageBackend = (await hydrateStorage()).backend } catch { /* the old storage stays in use */ }
  if (isNative()) console.warn(`[CODEVERSE_BOOT] storage hydration finished in ${Math.round(performance.now() - hydrationStarted)}ms (${storageBackend})`)
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  )
  if (isNative()) console.warn('[CODEVERSE_BOOT] React root render requested')
  void requestPersistence()
  void refreshNotifications()
  // Plans are recomputed whenever he leaves the app, from what he has done by then.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      void flushStorage()
      void refreshNotifications()
    }
  })
  window.addEventListener('pagehide', () => { void flushStorage() })
}
void start()

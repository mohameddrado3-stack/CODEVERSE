import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './styles/tokens.css'
import './index.css'
import './styles/academy.css'
import './styles/assessment.css'
import './styles/ai-assistant.css'
import './styles/algorithm.css'
import './styles/build-labs.css'
import './styles/code-studio.css'
import './styles/cyber-academy.css'
import './styles/cyber-tools.css'
import './styles/learning-suite.css'
import './styles/progress.css'
import './styles/system.css'

if (import.meta.env.PROD && 'serviceWorker' in navigator && /^https?:$/.test(window.location.protocol)) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => undefined)
  })
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)

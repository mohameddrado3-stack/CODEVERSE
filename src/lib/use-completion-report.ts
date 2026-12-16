import { useEffect, useState } from 'react'
import { COMPLETION_CHANGED_EVENT, loadCompletionReport, type CompletionReport } from '../data/completion-store'

// One report, read on demand, re-read when a lesson records an open or an
// answer. Shared by the board and the share screen so both agree.
export function useCompletionReport() {
  const [report, setReport] = useState<CompletionReport | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let live = true
    const load = () => {
      loadCompletionReport()
        .then(next => { if (live) { setReport(next); setFailed(false) } })
        .catch(() => { if (live) setFailed(true) })
    }
    load()
    window.addEventListener(COMPLETION_CHANGED_EVENT, load)
    return () => {
      live = false
      window.removeEventListener(COMPLETION_CHANGED_EVENT, load)
    }
  }, [])
  return { report, failed }
}

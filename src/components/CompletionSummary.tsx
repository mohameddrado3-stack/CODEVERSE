import '../styles/study-board.css'
import { useEffect, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { COMPLETION_CHANGED_EVENT, loadCompletionReport, type CompletionReport } from '../data/completion-store'

// The home-page figure. Small on purpose: the number, what it is out of, and the
// rule that produced it. The full breakdown lives one tap away.
export default function CompletionSummary({ onOpen }: { onOpen: () => void }) {
  const [report, setReport] = useState<CompletionReport | null>(null)

  useEffect(() => {
    let live = true
    const load = () => {
      loadCompletionReport()
        .then(next => { if (live) setReport(next) })
        .catch(() => { if (live) setReport(null) })
    }
    load()
    window.addEventListener(COMPLETION_CHANGED_EVENT, load)
    return () => {
      live = false
      window.removeEventListener(COMPLETION_CHANGED_EVENT, load)
    }
  }, [])

  return <section className="completion-summary" aria-labelledby="completion-summary-title">
    <div className="completion-summary-head">
      <span className="section-kicker">WHAT YOU ACTUALLY FINISHED</span>
      <h2 id="completion-summary-title">نسبة الإنجاز</h2>
    </div>
    {!report
      ? <p className="completion-summary-loading">بنحسب نسبتك من البيانات المحفوظة على جهازك…</p>
      : <>
        <div className="completion-summary-figure">
          <strong>{report.overall.percent}<span>%</span></strong>
          <div>
            <span>{report.overall.completed} من {report.overall.lessonCount} درس مكتمل فعلًا</span>
            <div className="completion-bar" role="progressbar" aria-label="نسبة الإنجاز الكلية" aria-valuemin={0} aria-valuemax={100} aria-valuenow={report.overall.percent}>
              <i style={{ width: report.overall.percent + '%' }} />
            </div>
          </div>
        </div>
        <ul className="completion-summary-groups">
          {report.groups.map(group => <li key={group.group}>
            <span>{group.title}</span>
            <b>{group.percent}%</b>
            <i><em style={{ width: group.percent + '%' }} /></i>
          </li>)}
        </ul>
        <p className="completion-summary-rule">{report.rule}</p>
        <button type="button" className="secondary-button completion-summary-open" onClick={onOpen}>
          شوف التفاصيل درس بدرس <ArrowLeft size={15} />
        </button>
      </>}
  </section>
}

import '../styles/study-tools.css'
import { ArrowLeft, BookOpen, Clock3, GraduationCap, Trophy, X } from 'lucide-react'
import type { ResumeEntry, ResumeSubject } from '../data/resume-state'
import { RESUME_SUBJECT_TITLES } from '../data/resume-state'

type Props = {
  entries: Partial<Record<ResumeSubject, ResumeEntry>>
  onResume: (entry: ResumeEntry) => void
  onForget: (subject: ResumeSubject) => void
}

const subjectIcons: Record<ResumeSubject, typeof BookOpen> = {
  academy: GraduationCap,
  baccalaureate: BookOpen,
  book: BookOpen,
  challenges: Trophy,
}

const when = (timestamp: number): string => {
  const minutes = Math.max(0, Math.round((Date.now() - timestamp) / 60000))
  if (minutes < 1) return 'الآن'
  if (minutes < 60) return 'منذ ' + minutes + ' دقيقة'
  const hours = Math.round(minutes / 60)
  if (hours < 24) return 'منذ ' + hours + ' ساعة'
  const days = Math.round(hours / 24)
  if (days === 1) return 'منذ يوم'
  if (days === 2) return 'منذ يومين'
  if (days < 11) return 'منذ ' + days + ' أيام'
  return 'منذ ' + days + ' يومًا'
}

export default function ResumeCard({ entries, onResume, onForget }: Props) {
  const list = (Object.keys(entries) as ResumeSubject[])
    .map(subject => entries[subject])
    .filter((entry): entry is ResumeEntry => Boolean(entry))
    .sort((left, right) => right.updatedAt - left.updatedAt)
  if (!list.length) return null
  return <section className="resume-panel" aria-labelledby="resume-title">
    <div className="resume-head">
      <div>
        <span className="section-kicker">CONTINUE WHERE YOU STOPPED</span>
        <h2 id="resume-title">أكمل من حيث توقفت</h2>
        <p>كل مادة محفوظة عند آخر موضع فيها: الدرس، أو صفحة الكتاب، أو سؤال الاختبار.</p>
      </div>
    </div>
    <div className="resume-grid">
      {list.map(entry => {
        const Icon = subjectIcons[entry.subject]
        return <article className="resume-card" key={entry.subject}>
          <span className="resume-icon"><Icon size={18} /></span>
          <div className="resume-copy">
            <strong>{RESUME_SUBJECT_TITLES[entry.subject]}</strong>
            <span>{entry.label}</span>
            <small><Clock3 size={12} /> {when(entry.updatedAt)}</small>
          </div>
          <button type="button" className="primary-button resume-go" onClick={() => onResume(entry)}>
            متابعة <ArrowLeft size={15} />
          </button>
          <button type="button" className="resume-dismiss" onClick={() => onForget(entry.subject)} aria-label={'إزالة موضع ' + RESUME_SUBJECT_TITLES[entry.subject]}>
            <X size={14} />
          </button>
        </article>
      })}
    </div>
  </section>
}

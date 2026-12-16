import StorageStatus from './StorageStatus'
import BackupPanel from './BackupPanel'
import '../styles/progress.css'
import { Award, Flame, Gauge, GraduationCap, Trophy } from 'lucide-react'
import { bestAccuracyPercentage } from '../lib/exam-accuracy'
import type { ExamProgress } from '../lib/exam-progress'

export type ExamAttempt = {
  id: string
  courseId: string
  score: number
  total: number
  completedAt: number
  wrongQuestionIds?: string[]
}

type ProgressCenterProps = {
  completedLessons: number
  examHistory: ExamAttempt[]
  activityDays: string[]
  // Computed once by the app so the home tiles and this panel cannot disagree about
  // how many papers are finished.
  progress: ExamProgress
}

const getCairoToday = () => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Cairo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]))
  return values.year + '-' + values.month + '-' + values.day
}

const shiftDay = (key: string, amount: number) => {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day + amount)).toISOString().slice(0, 10)
}

export default function ProgressCenter({ completedLessons, examHistory, activityDays, progress }: ProgressCenterProps) {
  const today = getCairoToday()
  const activeDays = new Set(activityDays)
  let cursor = activeDays.has(today) ? today : shiftDay(today, -1)
  let streak = 0
  while (activeDays.has(cursor) && streak < 365) {
    streak += 1
    cursor = shiftDay(cursor, -1)
  }

  // XP comes from what is actually marked: the multiple-choice half as it stands, plus
  // the essay half when it was graded or self-marked (a self-mark at half weight). A
  // paper that is still half unmarked earns for the half it has.
  const xp = completedLessons * 40 + Math.round(progress.examPoints * 5)
  const level = Math.floor(xp / 300) + 1
  const levelXp = xp % 300
  const bestPercentage = bestAccuracyPercentage(examHistory)

  const badges = [
    { title: 'بداية الطريق', description: 'أكمل أول درس', earned: completedLessons >= 1, icon: GraduationCap },
    { title: 'عشرة دروس', description: 'أكمل 10 دروس', earned: completedLessons >= 10, icon: Award },
    { title: 'استمرارية', description: 'حافظ على نشاط 3 أيام متتالية', earned: streak >= 3, icon: Flame },
    { title: 'محترف الاختبارات', description: 'أكمل 5 اختبارات', earned: progress.finishedPapers >= 5, icon: Trophy },
    { title: 'دقة عالية', description: 'احصل على 90% في اختبار', earned: bestPercentage >= 90, icon: Gauge },
  ]

  return (
    <section className="progress-center" aria-labelledby="progress-center-title">
      <div className="progress-center-heading">
        <div><span className="section-kicker">YOUR LEARNING JOURNEY</span><h2 id="progress-center-title">مستواك وإنجازاتك</h2><p>النقاط تُحسب من الدروس المكتملة وأفضل نتيجة محفوظة لكل مسار اختبارات.</p></div>
        <div className="progress-level"><span>LEVEL</span><strong>{level}</strong><small>{xp} XP</small></div>
      </div>
      <div className="progress-level-bar" role="progressbar" aria-label="التقدم نحو المستوى التالي" aria-valuemin={0} aria-valuemax={300} aria-valuenow={levelXp}><span style={{ width: (levelXp / 300 * 100) + '%' }} /></div>
      <div className="progress-center-stats">
        <div><GraduationCap size={17} /><strong>{completedLessons}</strong><span>دروس مكتملة</span></div>
        <div><Trophy size={17} /><strong>{progress.finishedPapers}</strong><span>اختبار مكتمل</span></div>
        {progress.submittedPapers > 0 && <div><Trophy size={17} /><strong>{progress.submittedPapers}</strong><span>متسلّم، لسه مش مكتمل</span></div>}
        <div><Flame size={17} /><strong>{streak}</strong><span>أيام متتالية</span></div>
      </div>
      <div className="progress-badges">
        {badges.map(({ title, description, earned, icon: Icon }) => (
          <article className={'progress-badge' + (earned ? ' earned' : '')} key={title}>
            <span><Icon size={17} /></span><div><strong>{title}</strong><small>{description}</small></div><i>{earned ? 'مكتسب' : 'مقفل'}</i>
          </article>
        ))}
      </div>
      <BackupPanel />
      <StorageStatus />
    </section>
  )
}

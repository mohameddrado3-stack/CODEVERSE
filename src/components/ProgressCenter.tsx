import { useEffect, useState } from 'react'
import StorageStatus from './StorageStatus'
import { computeStreak, weeklySummary } from '../lib/streak'
import { dayKey, normaliseCards } from '../lib/spaced-repetition'
import { dueTodayCount } from '../data/review-cards'
import { appStorage } from '../lib/appStorage'
import { readMistakes } from '../data/mistakes-store'
import BackupPanel from './BackupPanel'
import NotificationSettings from './NotificationSettings'
import '../styles/progress.css'
import { Award, CheckCircle2, Flame, Gauge, GraduationCap, Trophy } from 'lucide-react'
import { getProgressAchievements, normaliseWeeklyGoal, WEEKLY_GOAL_KEY, DEFAULT_WEEKLY_GOAL } from '../lib/progress-achievements'
import { bestAccuracyPercentage } from '../lib/exam-accuracy'
import type { ExamProgress } from '../lib/exam-progress'


const WEEKLY_GOAL_STYLES = `
.weekly-goal-head { display:flex; align-items:flex-start; justify-content:space-between; gap:14px; }
.weekly-goal-head > div { min-width:0; flex:1; }
.weekly-goal-head label { display:grid; gap:5px; min-width:112px; color:var(--muted); font-size:var(--fs-xs); }
.weekly-goal-head select { min-height:42px; padding:7px 9px; border:1px solid var(--border-strong); border-radius:9px; color:var(--text); background:var(--surface); }
.weekly-goal-progress { height:8px; overflow:hidden; border-radius:999px; background:var(--overlay-2); }
.weekly-goal-progress span { display:block; height:100%; border-radius:inherit; background:var(--accent); transition:width .2s ease; }
.weekly-summary > small { color:var(--muted); line-height:1.6; }
@media(max-width:540px) {
`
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

const readCards = () => {
  try {
    return {
      ...normaliseCards(JSON.parse(appStorage.getItem('codeverse-spaced-repetition-v1') ?? '{}')),
      ...normaliseCards(JSON.parse(appStorage.getItem('codeverse-flashcard-review-v1') ?? '{}')),
    }
  } catch { return {} }
}

const readWeeklyGoal = () => {
  try { return normaliseWeeklyGoal(JSON.parse(appStorage.getItem(WEEKLY_GOAL_KEY) ?? String(DEFAULT_WEEKLY_GOAL))) }
  catch { return DEFAULT_WEEKLY_GOAL }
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

export default function ProgressCenter({ completedLessons, examHistory, activityDays, progress }: ProgressCenterProps) {
  const [weeklyGoal, setWeeklyGoal] = useState(readWeeklyGoal)
  useEffect(() => { try { appStorage.setItem(WEEKLY_GOAL_KEY, JSON.stringify(weeklyGoal)) } catch { /* Goal stays available in the current session. */ } }, [weeklyGoal])
  const today = getCairoToday()
  const streakInfo = computeStreak(activityDays, today)
  const streak = streakInfo.current
  const week = weeklySummary({
    today, activityDays, dayOf: at => dayKey(at, 'Africa/Cairo'),
    exams: examHistory, lessonsCompletedThisWeek: 0, dueReviews: dueTodayCount(), mistakesFixed: 0,
  })
  const cards = Object.values(readCards())
  const steadyCards = cards.filter(card => card.interval >= 3 && card.lapses < card.reviews).length
  const hadMistakes = examHistory.some(attempt => (attempt.wrongQuestionIds?.length ?? 0) > 0)
  const remainingMistakes = readMistakes().length
  const bestPercentage = bestAccuracyPercentage(examHistory)
  const badges = getProgressAchievements({
    completedLessons,
    streak,
    longestStreak: streakInfo.longest,
    finishedPapers: progress.finishedPapers,
    totalActiveDays: new Set(activityDays).size,
    bestAccuracy: bestPercentage,
    perfectAccuracy: examHistory.some(attempt => attempt.courseId !== 'baccalaureate' && attempt.total > 0 && attempt.score === attempt.total),
    stableCards: steadyCards,
    clearedMistakesAfterHavingSome: hadMistakes && remainingMistakes === 0,
    weeklyDays: week.days,
    weeklyGoal,
  })
  const goalPercent = Math.min(100, Math.round((week.days / weeklyGoal) * 100))

  // XP comes from what is actually marked: the multiple-choice half as it stands, plus
  // the essay half when it was graded or self-marked (a self-mark at half weight). A
  // paper that is still half unmarked earns for the half it has.
  const xp = completedLessons * 40 + Math.round(progress.examPoints * 5)
  const level = Math.floor(xp / 300) + 1
  const levelXp = xp % 300

  return (
    <section className="progress-center" aria-labelledby="progress-center-title">
      <style>{WEEKLY_GOAL_STYLES}</style>
      <div className="progress-center-heading">
        <div><span className="section-kicker">رحلتك في التعلّم</span><h2 id="progress-center-title">مستواك وإنجازاتك</h2><p>النقاط تُحسب من الدروس المكتملة وأفضل نتيجة محفوظة لكل مسار اختبارات.</p></div>
        <div className="progress-level"><span>المستوى</span><strong>{level}</strong><small>{xp} نقطة خبرة</small></div>
      </div>
      <div className="progress-level-bar" role="progressbar" aria-label="التقدم نحو المستوى التالي" aria-valuemin={0} aria-valuemax={300} aria-valuenow={levelXp}><span style={{ width: (levelXp / 300 * 100) + '%' }} /></div>
      <div className="progress-center-stats">
        <div><GraduationCap size={17} /><strong>{completedLessons}</strong><span>دروس مكتملة</span></div>
        <div><Trophy size={17} /><strong>{progress.finishedPapers}</strong><span>اختبار مكتمل</span></div>
        {progress.submittedPapers > 0 && <div><Trophy size={17} /><strong>{progress.submittedPapers}</strong><span>متسلّم، لسه مش مكتمل</span></div>}
        <div><Flame size={17} /><strong>{streak}</strong><span>أيام متتالية</span></div>
      </div>
      <section className="weekly-summary" aria-label="ملخص الأسبوع">
        <div className="weekly-goal-head">
          <div><strong>أسبوعك</strong><p>اشتغلت {week.days} من 7 أيام{week.examsTaken ? '، وحلّيت ' + week.examsTaken + (week.examsTaken === 1 ? ' اختبار' : ' اختبارات') + (week.averagePercent !== null ? ' بمتوسط ' + week.averagePercent + '%' : '') : ''}{week.dueReviews ? '، وعندك ' + week.dueReviews + ' بطاقات مراجعة مستحقة' : ''}.</p></div>
          <label>هدفك الأسبوعي
            <select value={weeklyGoal} onChange={event => setWeeklyGoal(normaliseWeeklyGoal(Number(event.target.value)))}>
              {[3, 4, 5, 6, 7].map(value => <option value={value} key={value}>{value} أيام</option>)}
            </select>
          </label>
        </div>
        <div className="weekly-goal-progress" role="progressbar" aria-label="تحقيق هدف الأسبوع" aria-valuemin={0} aria-valuemax={weeklyGoal} aria-valuenow={Math.min(week.days, weeklyGoal)}>
          <span style={{ width: goalPercent + '%' }} />
        </div>
        <small>{week.days >= weeklyGoal ? 'حققت هدفك الأسبوع ده. استمر على نفس الوتيرة.' : 'فاضلك ' + (weeklyGoal - week.days) + ' يوم نشاط عشان تحقق هدفك.'}</small>
        <small>{streakInfo.freezeAvailable ? 'معاك يوم إعفاء واحد: لو فاتك يوم من غير ما تذاكر، الاستمرارية مش هتتكسر.' : 'استخدمت يوم الإعفاء. هيرجعلك بعد 7 أيام مذاكرة متتالية.'}</small>
      </section>
      <div className="progress-badges">
        {badges.map(({ id, title, description, earned, icon }) => {
          const icons = { graduation: GraduationCap, award: Award, flame: Flame, trophy: Trophy, gauge: Gauge, check: CheckCircle2 }
          const Icon = icons[icon]
          return <article className={'progress-badge' + (earned ? ' earned' : '')} key={id}>
            <span><Icon size={17} /></span><div><strong>{title}</strong><small>{description}</small></div><i>{earned ? 'مكتسب' : 'مقفل'}</i>
          </article>
        })}
      </div>
      <NotificationSettings />
      <BackupPanel />
      <StorageStatus />
    </section>
  )
}

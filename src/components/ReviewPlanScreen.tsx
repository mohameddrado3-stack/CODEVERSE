import '../styles/review-plan.css'
import { useEffect, useMemo, useState } from 'react'
import { CalendarDays, Check, Clock3, Sparkles } from 'lucide-react'
import { readMistakes } from '../data/mistakes-store'
import { readFlashcardMarks } from '../data/completion-store'
import { buildReviewPlan, cairoToday, dayLabel, shiftDay, weekdayName, type ReviewTask } from '../lib/review-plan'
import { useCompletionReport } from '../lib/use-completion-report'
import { appStorage } from '../lib/appStorage'
import { readDueCustomFlashcardMarks } from '../data/due-custom-flashcards'

const STORE_KEY = 'codeverse-review-plan-v1'

type Stored = { targetDate: string; subject: string; dailyMinutes: number; done: string[] }

const readStored = (): Stored | null => {
  try {
    const value: unknown = JSON.parse(appStorage.getItem(STORE_KEY) ?? 'null')
    if (!value || typeof value !== 'object') return null
    const item = value as Record<string, unknown>
    return {
      targetDate: typeof item.targetDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(item.targetDate) ? item.targetDate : shiftDay(cairoToday(), 6),
      subject: typeof item.subject === 'string' ? item.subject : 'all',
      dailyMinutes: typeof item.dailyMinutes === 'number' && item.dailyMinutes >= 15 && item.dailyMinutes <= 180 ? item.dailyMinutes : 45,
      done: Array.isArray(item.done) ? item.done.filter((id): id is string => typeof id === 'string') : [],
    }
  } catch {
    return null
  }
}

const iconFor = (task: ReviewTask) => {
  if (task.kind === 'mistakes') return '✗'
  if (task.kind === 'flashcards') return '▤'
  if (task.kind === 'sweep') return '⟳'
  return '▸'
}

export default function ReviewPlanScreen() {
  const { report, failed } = useCompletionReport()
  const mistakes = useMemo(() => readMistakes(), [])
  const marks = useMemo(() => {
    const existing = readFlashcardMarks()
    const customDue = readDueCustomFlashcardMarks()
    const merged: Record<string, Record<string, 'known' | 'review'>> = { ...existing }
    for (const [lessonId, cards] of Object.entries(customDue)) {
      merged[lessonId] = { ...(merged[lessonId] ?? {}), ...cards }
    }
    return merged
  }, [])
  const stored = useMemo(readStored, [])
  const today = cairoToday()
  const [targetDate, setTargetDate] = useState(() => stored?.targetDate ?? shiftDay(today, 6))
  const [subject, setSubject] = useState(stored?.subject ?? 'all')
  const [dailyMinutes, setDailyMinutes] = useState(stored?.dailyMinutes ?? 45)
  const [done, setDone] = useState<string[]>(stored?.done ?? [])

  useEffect(() => {
    try {
      appStorage.setItem(STORE_KEY, JSON.stringify({ targetDate, subject, dailyMinutes, done }))
    } catch {
      /* The plan regenerates from his data anyway; a full store only loses the ticks. */
    }
  }, [targetDate, subject, dailyMinutes, done])

  const plan = useMemo(() => report
    ? buildReviewPlan({ report, mistakes, flashcardMarks: marks, today, targetDate, dailyMinutes, subject })
    : null, [report, mistakes, marks, today, targetDate, dailyMinutes, subject])

  const toggle = (id: string) => setDone(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id])
  const subjectOptions = report?.subjects ?? []

  return <div className="plan-screen">
    <section className="plan-intro">
      <span className="section-kicker">خطة المراجعة</span>
      <h2>خطة المراجعة لآخر أسبوع</h2>
      <p>اختار تاريخ الامتحان أو آخر الوحدة، والخطة هتترتب بالعكس منه يوم بيوم. بتتبني من بياناتك انت: الأسئلة اللي أخطأت فيها، والبطاقات اللي علّمتها للمراجعة، والدروس اللي لسه ما خلصتهاش. مفيش نموذج ولا إنترنت.</p>
    </section>

    <section className="plan-controls" aria-label="إعدادات الخطة">
      <label className="plan-field">التاريخ
        <input type="date" value={targetDate} min={today} onChange={event => { if (event.target.value) { setTargetDate(event.target.value); setDone([]) } }} />
        {/* The picker speaks the device's locale; the plan always reads in his. */}
        <small className="plan-date-echo">{weekdayName(targetDate)} · {dayLabel(targetDate)}</small>
      </label>
      <label className="plan-field">المادة
        <select value={subject} onChange={event => { setSubject(event.target.value); setDone([]) }}>
          <option value="all">كل المواد</option>
          {subjectOptions.map(option => <option value={option.id} key={option.id}>{option.title}</option>)}
        </select>
      </label>
      <label className="plan-field">وقت المذاكرة في اليوم
        <select value={dailyMinutes} onChange={event => { setDailyMinutes(Number(event.target.value)); setDone([]) }}>
          <option value={30}>٣٠ دقيقة</option>
          <option value={45}>٤٥ دقيقة</option>
          <option value={60}>ساعة</option>
          <option value={90}>ساعة ونص</option>
        </select>
      </label>
    </section>

    {!plan && <div className="plan-empty">{failed ? 'تعذر تجهيز الخطة من بياناتك المحفوظة.' : 'بنجهّز الخطة من بياناتك…'}</div>}

    {plan && plan.empty && <div className="plan-empty">{plan.notes[0]}</div>}

    {plan && !plan.empty && <>
      <section className="plan-summary" aria-label="ملخص الخطة">
        <div><CalendarDays size={16} /><strong>{plan.daysAvailable}</strong><span>{plan.daysAvailable === 1 ? 'يوم متاح' : 'أيام متاحة'}</span></div>
        <div><Sparkles size={16} /><strong>{plan.counts.mistakes}</strong><span>سؤال أخطأت فيه</span></div>
        <div><Clock3 size={16} /><strong>{plan.counts.reviewCards}</strong><span>بطاقة للمراجعة</span></div>
        <div><Clock3 size={16} /><strong>{plan.counts.unfinished + plan.counts.unopened}</strong><span>درس ناقص</span></div>
      </section>

      {plan.notes.map(note => <p className="plan-note" key={note}>{note}</p>)}

      <ol className="plan-days">
        {plan.days.map((day, index) => <li className={'plan-day is-' + (index === 0 ? 'first' : index === plan.days.length - 1 ? 'last' : 'middle')} key={day.date}>
          <header>
            <div>
              <strong>{day.weekday} · {day.label}</strong>
              <small>{day.focus} · {day.minutes} دقيقة</small>
            </div>
            <span className={'plan-level ' + day.level}>{day.level}</span>
          </header>
          {day.tasks.length === 0
            ? <p className="plan-day-empty">مفيش مهام في اليوم ده. سيبه راحة، أو قدّم مهمة من يوم تاني.</p>
            : <ul>{day.tasks.map(task => <li key={task.id} className={done.includes(task.id) ? 'done' : ''}>
              <button type="button" className="plan-tick" aria-pressed={done.includes(task.id)} aria-label={'تعليم كمكتمل: ' + task.title} onClick={() => toggle(task.id)}>
                {done.includes(task.id) ? <Check size={13} /> : <span>{iconFor(task)}</span>}
              </button>
              <div>
                <strong>{task.title}</strong>
                <small>{task.detail} · {task.minutes} دقيقة</small>
              </div>
            </li>)}</ul>}
        </li>)}
      </ol>
    </>}
  </div>
}

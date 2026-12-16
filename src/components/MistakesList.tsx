import '../styles/study-tools.css'
import { useEffect, useState } from 'react'
import { CircleAlert, RotateCcw, Trash2 } from 'lucide-react'
import type { MistakeEntry } from '../data/mistakes-store'

type Props = {
  entries: MistakeEntry[]
  onRetry: (entries: MistakeEntry[]) => void
  onClear: () => void
}

type Source = { course: string; lesson?: string }

let courseNames: Map<string, string> | null = null
let questionSources: Map<string, Source> | null = null
let loading: Promise<void> | null = null

// The question bank knows the course, not the lesson. A lesson's own knowledge
// check shares its wording with the bank often enough to name the lesson; when
// it does not, the course is the honest answer rather than a guess.
const loadSources = (): Promise<void> => {
  if (courseNames && questionSources) return Promise.resolve()
  loading ??= import('../data/full-curriculum').then(module => {
    const names = new Map<string, string>()
    const sources = new Map<string, Source>()
    for (const course of module.languageCourses) {
      names.set(course.id, course.name)
      for (const lesson of course.lessons) {
        sources.set(lesson.quiz.question.trim(), { course: course.name, lesson: lesson.title })
      }
    }
    courseNames = names
    questionSources = sources
    loading = null
  }).catch(() => { loading = null })
  return loading
}

export default function MistakesList({ entries, onRetry, onClear }: Props) {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let active = true
    void loadSources().then(() => { if (active) setReady(true) })
    return () => { active = false }
  }, [])

  const describe = (entry: MistakeEntry): string => {
    const named = ready ? courseNames?.get(entry.courseId) : undefined
    const matched = ready ? questionSources?.get(entry.question.trim()) : undefined
    const course = named ?? matched?.course ?? (entry.courseId === 'all' ? 'اختبار شامل' : entry.courseId)
    // The wording match is only allowed to name a lesson inside the course the
    // question actually came from; otherwise it names a lesson he never studied.
    const lesson = matched && matched.course === course ? matched.lesson : undefined
    return lesson ? course + ' · ' + lesson : course
  }

  return <section className="mistakes-panel" aria-labelledby="mistakes-title">
    <div className="mistakes-head">
      <div>
        <span className="section-kicker">MISTAKES</span>
        <h2 id="mistakes-title">أخطائي</h2>
        <p>كل سؤال أجبت عنه خطأ، مع إجابتك والإجابة الصحيحة والشرح. أعد محاولة هذه الأسئلة وحدها، والسؤال الذي تجيبه صحيحًا يخرج من القائمة.</p>
      </div>
      <div className="mistakes-actions">
        <span className="mistakes-count">{entries.length} سؤال</span>
        {entries.length > 0 && <>
          <button type="button" className="primary-button" onClick={() => onRetry(entries)}><RotateCcw size={15} /> أعد محاولة أخطائي</button>
          <button type="button" className="secondary-button" onClick={onClear}><Trash2 size={15} /> مسح القائمة</button>
        </>}
      </div>
    </div>

    {entries.length === 0 && <div className="empty-state">لا توجد أخطاء مسجلة. كل سؤال تجيب عنه خطأ في الاختبارات يظهر هنا تلقائيًا.</div>}

    <div className="mistakes-list">
      {entries.map(entry => <article className="mistake-card" key={entry.questionId}>
        <div className="mistake-top">
          <strong>{entry.question}</strong>
          <span className="mistake-source">{describe(entry)}</span>
        </div>
        <div className="mistake-answers">
          <div className="wrong"><span>إجابتك</span><p>{entry.chosen >= 0 ? entry.options[entry.chosen] : 'لم تُجب'}</p></div>
          <div className="right"><span>الإجابة الصحيحة</span><p>{entry.options[entry.correct]}</p></div>
        </div>
        {entry.explanation && <p className="mistake-why"><CircleAlert size={14} /> {entry.explanation}</p>}
      </article>)}
    </div>
  </section>
}

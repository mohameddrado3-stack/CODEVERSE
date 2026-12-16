import '../styles/cyber-academy.css'
import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft, BookOpen, Check, CheckCircle2, ChevronLeft, Clock3,
  GraduationCap, Search, ShieldCheck, Sparkles, Target
} from 'lucide-react'
import type { CyberLesson, CyberTrack } from '../data/cyber-academy-curriculum'
import { appStorage } from '../lib/appStorage'

const CyberDiagram = lazy(() => import('./CyberDiagram'))
const PROGRESS_KEY = 'codeverse-cyber-academy-progress-v1'

function readProgress(): string[] {
  try {
    const value: unknown = JSON.parse(appStorage.getItem(PROGRESS_KEY) ?? '[]')
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []
  } catch {
    return []
  }
}

function DiagramFallback() {
  return <div className="cyber-diagram-loading" role="status">جارٍ تجهيز الرسم التوضيحي...</div>
}

export default function CyberAcademy() {
  const [tracks, setTracks] = useState<CyberTrack[]>([])
  const [references, setReferences] = useState<{ title: string; url: string; description: string }[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  // Bumped by the retry button so the loader below runs again.
  const [reloadNonce, setReloadNonce] = useState(0)
  const [activeTrackId, setActiveTrackId] = useState('')
  const [activeLessonId, setActiveLessonId] = useState('')
  const [completed, setCompleted] = useState<string[]>(readProgress)
  const [search, setSearch] = useState('')
  const [answer, setAnswer] = useState<number | null>(null)
  const [checked, setChecked] = useState(false)

  useEffect(() => {
    let mounted = true
    import('../data/cyber-academy-curriculum')
      .then(module => {
        if (!mounted) return
        setTracks(module.cyberTracks)
        setReferences(module.cyberReferences)
        setActiveTrackId(module.cyberTracks[0]?.id ?? '')
        setActiveLessonId(module.cyberTracks[0]?.lessons[0]?.id ?? '')
        setLoading(false)
      })
      .catch(() => {
        if (!mounted) return
        setLoadError('تعذر تحميل محتوى الأكاديمية. تحقق من اتصال التطبيق.')
        setLoading(false)
      })
    return () => { mounted = false }
  }, [reloadNonce])

  useEffect(() => {
    try { appStorage.setItem(PROGRESS_KEY, JSON.stringify(completed)) } catch { return }
  }, [completed])

  const activeTrack = useMemo(
    () => tracks.find(track => track.id === activeTrackId) ?? tracks[0],
    [tracks, activeTrackId]
  )
  const activeLesson = useMemo(
    () => tracks.flatMap(track => track.lessons).find(lesson => lesson.id === activeLessonId) ?? activeTrack?.lessons[0],
    [tracks, activeTrack, activeLessonId]
  )
  const totalLessons = tracks.reduce((total, track) => total + track.lessons.length, 0)
  const filteredTracks = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('ar')
    if (!query) return tracks
    return tracks.map(track => ({
      ...track,
      lessons: track.lessons.filter(lesson =>
        (track.title + ' ' + track.description + ' ' + lesson.title + ' ' + lesson.summary).toLocaleLowerCase('ar').includes(query)
      )
    })).filter(track => track.lessons.length > 0)
  }, [tracks, search])

  useEffect(() => {
    setAnswer(null)
    setChecked(false)
  }, [activeLessonId])

  const chooseTrack = (track: CyberTrack) => {
    setActiveTrackId(track.id)
    setActiveLessonId(track.lessons[0]?.id ?? '')
  }

  const chooseLesson = (track: CyberTrack, lesson: CyberLesson) => {
    setActiveTrackId(track.id)
    setActiveLessonId(lesson.id)
  }

  const submitAnswer = () => {
    if (!activeLesson || answer === null) return
    setChecked(true)
    if (answer === activeLesson.quiz.answer) {
      setCompleted(current => current.includes(activeLesson.id) ? current : [...current, activeLesson.id])
    }
  }

  const nextLesson = () => {
    const allLessons = tracks.flatMap(track => track.lessons)
    const index = allLessons.findIndex(lesson => lesson.id === activeLesson?.id)
    const next = allLessons[(index + 1) % allLessons.length]
    const parent = tracks.find(track => track.lessons.some(lesson => lesson.id === next?.id))
    if (next && parent) chooseLesson(parent, next)
  }

  if (loading) return <section className="cyber-academy-loading" role="status"><span className="cyber-academy-loader" /> جارٍ تحميل المنهج التخصصي...</section>
  if (loadError) return <section className="cyber-academy-error" role="alert">
    <ShieldCheck size={22} /><strong>الأكاديمية غير متاحة حاليًا</strong><p>{loadError}</p>
    <button type="button" className="secondary-button" onClick={() => { setLoadError(''); setLoading(true); setReloadNonce(value => value + 1) }}>حاول تاني</button>
  </section>

  return <section className="cyber-academy" aria-label="أكاديمية الأمن السيبراني">
    <header className="cyber-academy-overview">
      <div className="cyber-academy-overview-copy">
        <span className="cyber-academy-kicker">DEFENSIVE CYBER ACADEMY</span>
        <h2>أكاديمية الأمن السيبراني</h2>
        <p>من الأساسيات إلى الممارسة الدفاعية: افهم، جرّب، ثم اختبر نفسك داخل بيئة تعليمية محلية.</p>
        <div className="cyber-academy-safe"><ShieldCheck size={15} /> كل الأمثلة محلية ومصطنعة، ولا تتصل بأهداف أو أجهزة خارجية.</div>
      </div>
      <div className="cyber-academy-total"><strong>{completed.length}<small> / {totalLessons}</small></strong><span>درس مكتمل</span><div><i style={{ width: totalLessons ? (completed.length / totalLessons * 100) + '%' : '0%' }} /></div></div>
    </header>

    <div className="cyber-academy-layout">
      <aside className="cyber-academy-sidebar">
        <label className="cyber-academy-search">
          <Search size={16} />
          <input value={search} onChange={event => setSearch(event.target.value)} placeholder="ابحث في المسارات والدروس" aria-label="ابحث في المنهج" />
        </label>
        <div className="cyber-academy-sidebar-heading"><span>خريطة المنهج</span><small>{tracks.length} مسارات</small></div>
        <nav className="cyber-academy-track-list" aria-label="مسارات الأمن السيبراني">
          {filteredTracks.map(track => {
            const finished = track.lessons.filter(lesson => completed.includes(lesson.id)).length
            return <div className="cyber-academy-track" key={track.id}>
              <button type="button" className={'cyber-academy-track-button' + (activeTrackId === track.id ? ' active' : '')} onClick={() => chooseTrack(track)} aria-expanded={activeTrackId === track.id}>
                <span className="cyber-academy-track-number">{String(tracks.findIndex(item => item.id === track.id) + 1).padStart(2, '0')}</span>
                <span className="cyber-academy-track-copy"><strong>{track.title}</strong><small>{track.level} · {finished}/{track.lessons.length} درس</small></span>
                <ChevronLeft size={16} />
              </button>
              {activeTrackId === track.id && <div className="cyber-academy-lesson-list">
                {track.lessons.map((lesson, index) => <button type="button" key={lesson.id} className={'cyber-academy-lesson-link' + (activeLesson?.id === lesson.id ? ' active' : '')} onClick={() => chooseLesson(track, lesson)} aria-current={activeLesson?.id === lesson.id ? 'page' : undefined}>
                  <span>{String(index + 1).padStart(2, '0')}</span><span>{lesson.title}</span>{completed.includes(lesson.id) && <Check size={14} />}
                </button>)}
              </div>}
            </div>
          })}
          {filteredTracks.length === 0 && <p className="cyber-academy-no-results">لا توجد نتائج مطابقة. جرّب كلمة بحث أخرى.</p>}
        </nav>
        <div className="cyber-academy-sidebar-note"><Target size={15} /><span>ابدأ بالترتيب المقترح؛ بعض المفاهيم تبني على ما قبلها.</span></div>
      </aside>

      <main className="cyber-academy-reader">
        {activeLesson && activeTrack ? <>
          <div className="cyber-academy-breadcrumb"><span>{activeTrack.title}</span><ChevronLeft size={13} /><span>الدرس الحالي</span></div>
          <div className="cyber-academy-lesson-heading">
            <div><span className="cyber-academy-lesson-tag">LESSON · {activeTrack.level.toUpperCase()}</span><h3>{activeLesson.title}</h3><p>{activeLesson.summary}</p></div>
            <span className="cyber-academy-duration"><Clock3 size={14} /> {activeLesson.minutes} دقيقة</span>
          </div>

          <Suspense fallback={<DiagramFallback />}><CyberDiagram kind={activeLesson.diagram} /></Suspense>

          <div className="cyber-academy-explanation">
            {activeLesson.sections.map((section, index) => <section className="cyber-academy-concept" key={section.heading}>
              <span className="cyber-academy-concept-index">{String(index + 1).padStart(2, '0')}</span>
              <div><h4>{section.heading}</h4><p>{section.body}</p></div>
            </section>)}
          </div>

          <section className="cyber-academy-example">
            <div className="cyber-academy-example-title"><BookOpen size={16} /><div><strong>{activeLesson.example.label}</strong><small>مثال تعليمي آمن</small></div></div>
            <pre dir="ltr"><code>{activeLesson.example.code.replace(/\\n/g, '\n')}</code></pre>
            <p>{activeLesson.example.note}</p>
          </section>

          <section className="cyber-academy-keypoints">
            <h4><CheckCircle2 size={17} /> خلاصة الدرس</h4>
            {activeLesson.keyPoints.map(point => <p key={point}><Check size={15} />{point}</p>)}
          </section>

          <section className="cyber-academy-quiz" aria-labelledby="cyber-academy-quiz-title">
            <div className="cyber-academy-quiz-title"><Sparkles size={17} /><div><span>CHECK YOUR UNDERSTANDING</span><h4 id="cyber-academy-quiz-title">اختبر فهمك</h4></div></div>
            <p className="cyber-academy-question">{activeLesson.quiz.question}</p>
            <div className="cyber-academy-answers">
              {activeLesson.quiz.options.map((option, index) => {
                const correct = checked && index === activeLesson.quiz.answer
                const wrong = checked && answer === index && index !== activeLesson.quiz.answer
                return <button type="button" key={option} disabled={checked} onClick={() => setAnswer(index)} aria-pressed={answer === index} className={'cyber-academy-answer' + (answer === index ? ' selected' : '') + (correct ? ' correct' : '') + (wrong ? ' wrong' : '')}>
                  <span>{String.fromCharCode(65 + index)}</span>{option}
                </button>
              })}
            </div>
            {!checked ? <button type="button" className="primary-button cyber-academy-check" disabled={answer === null} onClick={submitAnswer}>تحقق من الإجابة</button> : <div className={'cyber-academy-quiz-feedback' + (answer === activeLesson.quiz.answer ? ' correct' : ' wrong')} role="status">
              <strong>{answer === activeLesson.quiz.answer ? 'إجابة صحيحة — تم تسجيل تقدمك' : 'الإجابة غير صحيحة — راجع التفسير'}</strong>
              <p>{activeLesson.quiz.explanation}</p>
              <div><button type="button" className="secondary-button" onClick={() => { setAnswer(null); setChecked(false) }}>إعادة المحاولة</button><button type="button" className="primary-button" onClick={nextLesson}>الدرس التالي <ArrowLeft size={15} /></button></div>
            </div>}
          </section>
          <div className="cyber-academy-bottom-nav">
            <span>{completed.includes(activeLesson.id) ? <><CheckCircle2 size={15} /> درس مكتمل</> : <><GraduationCap size={16} /> أكمل الاختبار لتسجيل الدرس</>}</span>
            <button type="button" className="secondary-button" onClick={nextLesson}>انتقل للدرس التالي <ArrowLeft size={15} /></button>
          </div>
        </> : <div className="cyber-academy-empty"><BookOpen size={26} /><strong>اختر درسًا من خريطة المنهج</strong></div>}

        <section className="cyber-academy-references">
          <h4>مراجع موثوقة للتوسع</h4>
          <p>المحتوى التعليمي مبسط، وهذه مراجع رسمية ومتخصصة للقراءة المتقدمة.</p>
          <div>{references.map(reference => <a href={reference.url} key={reference.url} target="_blank" rel="noopener noreferrer"><strong>{reference.title}</strong><span>{reference.description}</span></a>)}</div>
        </section>
      </main>
    </div>
  </section>
}

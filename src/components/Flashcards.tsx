import '../styles/study-tools.css'
import { useEffect, useMemo, useState } from 'react'
import { Check, Layers3, RotateCcw, X } from 'lucide-react'
import { baccalaureateLessons, schoolChapters } from '../data/baccalaureate-curriculum'
import { enrichBaccalaureateLessons } from '../data/baccalaureate-curriculum-extensions'
import { appStorage } from '../lib/appStorage'

const STORAGE_KEY = 'codeverse-flashcards-v1'
const POSITION_KEY = 'codeverse-flashcards-position-v1'
const lessons = enrichBaccalaureateLessons(baccalaureateLessons)

type Mark = 'known' | 'review'
type Marks = Record<string, Record<string, Mark>>
type Position = { lessonId?: string; index?: number; queue?: string[] | null }

const readPosition = (): Position | null => {
  try {
    const value: unknown = JSON.parse(appStorage.getItem(POSITION_KEY) ?? 'null')
    if (!value || typeof value !== 'object' || Array.isArray(value)) return null
    const stored = value as Position
    return {
      lessonId: typeof stored.lessonId === 'string' ? stored.lessonId : undefined,
      index: typeof stored.index === 'number' && Number.isInteger(stored.index) && stored.index >= 0 ? stored.index : 0,
      queue: Array.isArray(stored.queue) ? stored.queue.filter((item): item is string => typeof item === 'string') : null,
    }
  } catch { return null }
}

const readMarks = (): Marks => {
  try {
    const value: unknown = JSON.parse(appStorage.getItem(STORAGE_KEY) ?? '{}')
    if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
    const marks: Marks = {}
    for (const [lessonId, deck] of Object.entries(value as Record<string, unknown>)) {
      if (!deck || typeof deck !== 'object' || Array.isArray(deck)) continue
      const clean: Record<string, Mark> = {}
      for (const [term, mark] of Object.entries(deck as Record<string, unknown>)) {
        if (mark === 'known' || mark === 'review') clean[term] = mark
      }
      if (Object.keys(clean).length) marks[lessonId] = clean
    }
    return marks
  } catch {
    return {}
  }
}

export default function Flashcards() {
  const saved = readPosition()
  const [lessonId, setLessonId] = useState(() => (saved?.lessonId && lessons.some(item => item.id === saved.lessonId) ? saved.lessonId : lessons[0]?.id) ?? '1-1')
  const [index, setIndex] = useState(() => (saved && saved.lessonId === lessonId && typeof saved.index === 'number' && saved.index > 0 ? saved.index : 0))
  const [queue, setQueue] = useState<string[] | null>(() => (saved && saved.lessonId === lessonId && saved.queue ? saved.queue : null))
  const [flipped, setFlipped] = useState(false)
  const [marks, setMarks] = useState<Marks>(readMarks)
  const [confirmReset, setConfirmReset] = useState(false)

  useEffect(() => {
    try { appStorage.setItem(STORAGE_KEY, JSON.stringify(marks)) } catch { /* Marks are a convenience. */ }
  }, [marks])

  // The deck he is in the middle of survives leaving the screen, so coming back
  // continues where he stopped instead of starting the cards again.
  useEffect(() => {
    try { appStorage.setItem(POSITION_KEY, JSON.stringify({ lessonId, index, queue })) } catch { /* Position is a convenience. */ }
  }, [lessonId, index, queue])

  const lesson = useMemo(() => lessons.find(item => item.id === lessonId) ?? lessons[0], [lessonId])
  const allTerms = lesson?.terms ?? []
  const deck = queue ? allTerms.filter(term => queue.includes(term.term)) : allTerms
  const card = deck[index]
  const lessonMarks = marks[lessonId] ?? {}
  const known = allTerms.filter(term => lessonMarks[term.term] === 'known').length
  const review = allTerms.filter(term => lessonMarks[term.term] === 'review').length
  const chapter = schoolChapters.find(item => item.id === lesson?.chapter)

  const chooseLesson = (id: string) => {
    setLessonId(id)
    setIndex(0)
    setFlipped(false)
    setQueue(null)
    setConfirmReset(false)
  }

  const mark = (value: Mark) => {
    if (!card) return
    setMarks(current => ({ ...current, [lessonId]: { ...(current[lessonId] ?? {}), [card.term]: value } }))
    setFlipped(false)
    setIndex(current => current + 1)
  }

  // "Redo the review cards" now means only the cards marked for review, in the
  // order they were in, instead of the whole deck again with the known cards in it.
  const restart = (onlyReview = false) => {
    setConfirmReset(false)
    setFlipped(false)
    setIndex(0)
    if (!onlyReview) {
      setMarks(current => ({ ...current, [lessonId]: {} }))
      setQueue(null)
      return
    }
    const keep = allTerms.filter(term => lessonMarks[term.term] === 'review').map(term => term.term)
    setMarks(current => {
      const kept: Record<string, Mark> = {}
      for (const term of allTerms) if ((current[lessonId] ?? {})[term.term] === 'review') kept[term.term] = 'review'
      return { ...current, [lessonId]: kept }
    })
    setQueue(keep.length ? keep : null)
  }

  const finished = index >= deck.length

  return <section className="content-page flashcards-page">
    <div className="page-heading">
      <span className="section-kicker">FLASHCARDS</span>
      <h1>بطاقات المصطلحات<span>.</span></h1>
      <p>مصطلحات كل درس في بطاقات: اقلب البطاقة، ثم حدّد إن كنت تعرفها أو تحتاج مراجعتها. تُحفظ علاماتك على هذا الجهاز.</p>
    </div>

    <div className="flash-controls">
      <label>الدرس
        <select value={lessonId} onChange={event => chooseLesson(event.target.value)}>
          {schoolChapters.map(group => {
            const chapterLessons = lessons.filter(item => item.chapter === group.id)
            if (!chapterLessons.length) return null
            return <optgroup label={'الفصل ' + group.id + ' — ' + group.title} key={group.id}>
              {chapterLessons.map(item => <option value={item.id} key={item.id}>{item.id} · {item.title}</option>)}
            </optgroup>
          })}
        </select>
      </label>
      <div className="flash-stats">
        <span><Check size={14} /> {known} أعرفها</span>
        <span><RotateCcw size={14} /> {review} للمراجعة</span>
        <span><Layers3 size={14} /> {deck.length} بطاقة</span>
      </div>
    </div>

    {lesson && <p className="flash-chapter">{chapter ? 'الفصل ' + chapter.id + ' — ' + chapter.title : ''} · {lesson.title}</p>}

    <div className="flash-progress" role="progressbar" aria-label="تقدم البطاقات" aria-valuemin={0} aria-valuemax={deck.length} aria-valuenow={Math.min(index, deck.length)}>
      <i style={{ width: (deck.length ? Math.min(index, deck.length) / deck.length * 100 : 0) + '%' }} />
    </div>
    <p className="visually-hidden" role="status" aria-live="polite" aria-atomic="true">
      {deck.length === 0 ? 'لا توجد بطاقات لهذا الدرس.' : finished ? 'انتهت البطاقات. ' + known + ' تعرفها و' + review + ' تحتاج إلى مراجعة.' : 'بطاقة ' + (index + 1) + ' من ' + deck.length + (flipped ? '. تم عرض المعنى.' : '. يتم عرض المصطلح.') }
    </p>

    {deck.length === 0 && <div className="learning-empty">هذا الدرس لا يحتوي مصطلحات بعد.</div>}

    {deck.length > 0 && !finished && card && <article className={'flash-card' + (flipped ? ' flipped' : '')}>
      <span className="flash-count">بطاقة {index + 1} من {deck.length}</span>
      <button type="button" className="flash-face" onClick={() => setFlipped(value => !value)} aria-label={flipped ? 'إظهار المصطلح' : 'إظهار المعنى'}>
        <span className="flash-label">{flipped ? 'المعنى' : 'المصطلح'}</span>
        {flipped && <small className="flash-term">{card.term}</small>}
        <strong>{flipped ? card.meaning : card.term}</strong>
        {!flipped && <small>اضغط البطاقة لعرض المعنى</small>}
      </button>
      {flipped ? <div className="flash-actions">
        <button type="button" className="flash-known" onClick={() => mark('known')}><Check size={16} /> أعرفها</button>
        <button type="button" className="flash-review" onClick={() => mark('review')}><X size={16} /> أراجعها لاحقًا</button>
      </div> : <div className="flash-actions"><button type="button" className="secondary-button" onClick={() => setFlipped(true)}>اقلب البطاقة</button></div>}
    </article>}

    {deck.length > 0 && finished && <article className="flash-done">
      <strong>{queue ? 'خلصت بطاقات المراجعة' : 'انتهت بطاقات هذا الدرس'}</strong>
      <p>{known} مصطلح تعرفه · {review} يحتاج مراجعة{allTerms.length - known - review > 0 ? ' · ' + (allTerms.length - known - review) + ' لم تُقيّم' : ''}</p>
      <div className="flash-actions">
        {review > 0 && !queue && <button type="button" className="primary-button" onClick={() => restart(true)}><RotateCcw size={15} /> أعد بطاقات المراجعة</button>}
        {queue && review > 0 && <button type="button" className="primary-button" onClick={() => restart(true)}><RotateCcw size={15} /> راجع الباقي</button>}
        {confirmReset
          ? <div className="flash-confirm" role="alertdialog" aria-label="تأكيد مسح العلامات">
            <span>كل علامات هذا الدرس هتتمسح. متأكد؟</span>
            <button type="button" className="secondary-button" onClick={() => restart(false)}>أيوة، امسحها</button>
            <button type="button" className="secondary-button" onClick={() => setConfirmReset(false)}>لا، سيبها</button>
          </div>
          : <button type="button" className="secondary-button" onClick={() => setConfirmReset(true)}>ابدأ من جديد</button>}
      </div>
    </article>}
  </section>
}

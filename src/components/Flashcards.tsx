import '../styles/study-tools.css'
import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Check, Clock3, Layers3, Plus, RotateCcw, Trash2 } from 'lucide-react'
import { baccalaureateLessons, schoolChapters } from '../data/baccalaureate-curriculum'
import { enrichBaccalaureateLessons } from '../data/baccalaureate-curriculum-extensions'
import { appStorage } from '../lib/appStorage'
import { addCustomFlashcard, normaliseCustomFlashcards, removeCustomFlashcard, type CustomFlashcardStore } from '../data/custom-flashcards'
import { isDue, normaliseCards, review, type CardState, type Grade } from '../lib/spaced-repetition'

const STORAGE_KEY = 'codeverse-flashcards-v1'
const POSITION_KEY = 'codeverse-flashcards-position-v1'
const CUSTOM_STORAGE_KEY = 'codeverse-custom-flashcards-v1'
const REVIEW_STORAGE_KEY = 'codeverse-flashcard-review-v1'
const lessons = enrichBaccalaureateLessons(baccalaureateLessons)


const FLASHCARD_CUSTOM_STYLES = `
.flashcards-page .flash-stats { flex-wrap: wrap; }
.flashcards-page .flash-custom-form { display:grid; gap:11px; margin:14px 0 18px; padding:15px; border:1px solid var(--accent-line); border-radius:14px; background:linear-gradient(145deg,var(--accent-softer),var(--surface-raised)); }
.flashcards-page .flash-custom-heading { display:flex; align-items:center; justify-content:space-between; gap:10px; color:var(--accent); }
.flashcards-page .flash-custom-heading > div { display:grid; gap:4px; }
.flashcards-page .flash-custom-heading strong { color:var(--text); font-size:var(--fs-sm); }
.flashcards-page .flash-custom-heading small,.flashcards-page .flash-custom-count { color:var(--text-dim); font-size:var(--fs-xs); line-height:1.7; }
.flashcards-page .flash-custom-fields { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; }
.flashcards-page .flash-custom-fields label { display:grid; gap:6px; min-width:0; color:var(--text-muted); font-size:var(--fs-xs); }
.flashcards-page .flash-custom-fields input { width:100%; min-height:48px; padding:10px 11px; border:1px solid var(--border); border-radius:9px; color:var(--text); background:var(--surface-sunken); }
.flashcards-page .flash-custom-fields button { grid-column:1/-1; justify-self:start; min-height:48px; }
.flashcards-page .flash-custom-error { margin:0; color:var(--danger); font-size:var(--fs-xs); }
.flashcards-page .flash-custom-count { display:block; }
.flashcards-page .flash-custom-delete { display:flex; justify-content:flex-end; }
.flashcards-page .flash-custom-delete > div { display:flex; flex-wrap:wrap; align-items:center; gap:8px; padding:9px 10px; border:1px solid var(--danger); border-radius:10px; background:var(--danger-soft); }
.flashcards-page .flash-custom-delete > div > span { flex:1 1 100%; color:var(--text); font-size:var(--fs-xs); }
.flashcards-page .flash-custom-delete button { min-height:42px; }
.flashcards-page .flash-custom-remove { display:inline-flex; align-items:center; gap:6px; min-height:40px; padding:7px 9px; border:1px solid var(--border); border-radius:9px; color:var(--danger); background:var(--surface); font-size:var(--fs-xs); }
.flashcards-page .flash-grade-actions { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:8px; }
.flashcards-page .flash-grade-actions button { min-height:48px; padding:9px 8px; border:1px solid var(--border); border-radius:10px; color:var(--text); background:var(--surface-sunken); font-size:var(--fs-sm); font-weight:700; }
.flashcards-page .flash-grade-again { border-color:var(--danger)!important; color:var(--danger)!important; background:var(--danger-soft)!important; }
.flashcards-page .flash-grade-hard { border-color:var(--accent-line)!important; color:var(--warning)!important; background:var(--warning-soft)!important; }
.flashcards-page .flash-grade-good { border-color:var(--success)!important; color:var(--success)!important; background:var(--success-soft)!important; }
.flashcards-page .flash-grade-easy { border-color:var(--accent-line)!important; color:var(--accent)!important; background:var(--accent-soft)!important; }
@media(max-width:620px) { .flashcards-page .flash-custom-fields { grid-template-columns:1fr; } .flashcards-page .flash-custom-fields button { grid-column:auto; justify-self:stretch; } }
@media(max-width:540px) { .flashcards-page .flash-grade-actions { grid-template-columns:repeat(2,minmax(0,1fr)); } }
`;

type Mark = 'known' | 'review'
type Marks = Record<string, Record<string, Mark>>
type Position = { version?: number; lessonId?: string; index?: number; queue?: string[] | null }

const scheduleKey = (lessonId: string, term: string) => 'flashcard:' + lessonId + ':' + term

const readCustomCards = (): CustomFlashcardStore => {
  try { return normaliseCustomFlashcards(JSON.parse(appStorage.getItem(CUSTOM_STORAGE_KEY) ?? '{}')) } catch { return {} }
}
const readReviewStates = (): Record<string, CardState> => {
  try { return normaliseCards(JSON.parse(appStorage.getItem(REVIEW_STORAGE_KEY) ?? '{}')) } catch { return {} }
}
const readPosition = (): Position | null => {
  try {
    const value: unknown = JSON.parse(appStorage.getItem(POSITION_KEY) ?? 'null')
    if (!value || typeof value !== 'object' || Array.isArray(value)) return null
    const stored = value as Position
    return {
      version: stored.version,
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
  } catch { return {} }
}

export default function Flashcards() {
  const saved = readPosition()
  const [lessonId, setLessonId] = useState(() => (saved?.lessonId && lessons.some(item => item.id === saved.lessonId) ? saved.lessonId : lessons[0]?.id) ?? '1-1')
  const [index, setIndex] = useState(() => saved?.version === 2 && saved.lessonId === lessonId ? saved.index ?? 0 : 0)
  const [queue, setQueue] = useState<string[] | null>(() => saved?.version === 2 && saved.lessonId === lessonId ? saved.queue ?? null : null)
  const [flipped, setFlipped] = useState(false)
  const [marks, setMarks] = useState<Marks>(readMarks)
  const [reviewStates, setReviewStates] = useState<Record<string, CardState>>(readReviewStates)
  const [customCards, setCustomCards] = useState<CustomFlashcardStore>(readCustomCards)
  const [newTerm, setNewTerm] = useState('')
  const [newMeaning, setNewMeaning] = useState('')
  const [customError, setCustomError] = useState('')
  const [confirmDeleteTerm, setConfirmDeleteTerm] = useState<string | null>(null)

  useEffect(() => {
    try { appStorage.setItem(STORAGE_KEY, JSON.stringify(marks)) } catch { /* Marks are a convenience. */ }
  }, [marks])
  useEffect(() => {
    try { appStorage.setItem(CUSTOM_STORAGE_KEY, JSON.stringify(customCards)) } catch { /* Custom cards remain local; the next edit can retry. */ }
  }, [customCards])
  useEffect(() => {
    try { appStorage.setItem(REVIEW_STORAGE_KEY, JSON.stringify(reviewStates)) } catch { /* Scheduling can be retried next time. */ }
  }, [reviewStates])

  const lesson = useMemo(() => lessons.find(item => item.id === lessonId) ?? lessons[0], [lessonId])
  const customForLesson = customCards[lessonId] ?? []
  const allTerms = useMemo(() => [...(lesson?.terms ?? []), ...customForLesson], [lesson, customForLesson])
  const dueTerms = useMemo(
    () => allTerms.filter(term => isDue(reviewStates[scheduleKey(lessonId, term.term)], Date.now())),
    [allTerms, lessonId, reviewStates],
  )
  const sessionQueue = queue ?? dueTerms.map(term => term.term)
  const deck = useMemo(
    () => sessionQueue.map(term => allTerms.find(item => item.term === term)).filter((item): item is { term: string; meaning: string } => Boolean(item)),
    [allTerms, sessionQueue],
  )
  const card = deck[index]
  const lessonMarks = marks[lessonId] ?? {}
  const known = allTerms.filter(term => lessonMarks[term.term] === 'known').length
  const needsReview = allTerms.filter(term => lessonMarks[term.term] === 'review').length
  const chapter = schoolChapters.find(item => item.id === lesson?.chapter)

  useEffect(() => {
    try { appStorage.setItem(POSITION_KEY, JSON.stringify({ version: 2, lessonId, index, queue: sessionQueue })) } catch { /* Position is a convenience. */ }
  }, [lessonId, index, sessionQueue])

  const chooseLesson = (id: string) => {
    setLessonId(id)
    setIndex(0)
    setFlipped(false)
    setQueue(null)
    setNewTerm('')
    setNewMeaning('')
    setCustomError('')
    setConfirmDeleteTerm(null)
  }

  const addTerm = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const result = addCustomFlashcard(customCards, lessonId, newTerm, newMeaning, lesson?.terms.map(item => item.term) ?? [])
    if (!result.ok) {
      const messages = {
        missing: 'اكتب المصطلح ومعناه الأول.',
        'too-long': 'المصطلح لازم يكون أقل من 80 حرف، ومعناه أقل من 500 حرف.',
        duplicate: 'المصطلح ده موجود بالفعل في بطاقات الدرس.',
        limit: 'وصلت للحد الأقصى: 100 بطاقة مضافة للدرس الواحد.',
      }
      setCustomError(messages[result.reason])
      return
    }
    setCustomCards(result.store)
    setNewTerm('')
    setNewMeaning('')
    setCustomError('')
    setQueue(null)
    setIndex(0)
    setFlipped(false)
  }

  const removeCustomTerm = (term: string) => {
    const key = scheduleKey(lessonId, term)
    setCustomCards(current => removeCustomFlashcard(current, lessonId, term))
    setMarks(current => {
      const next = { ...current, [lessonId]: { ...(current[lessonId] ?? {}) } }
      delete next[lessonId][term]
      if (!Object.keys(next[lessonId]).length) delete next[lessonId]
      return next
    })
    setReviewStates(current => {
      const next = { ...current }
      delete next[key]
      return next
    })
    setQueue(current => current ? current.filter(item => item !== term) : null)
    setIndex(current => Math.min(current, Math.max(0, deck.length - 1)))
    setConfirmDeleteTerm(null)
    setFlipped(false)
  }

  const gradeCard = (grade: Grade) => {
    if (!card) return
    const key = scheduleKey(lessonId, card.term)
    setReviewStates(current => ({ ...current, [key]: review(current[key], grade, Date.now()) }))
    setMarks(current => ({
      ...current,
      [lessonId]: { ...(current[lessonId] ?? {}), [card.term]: grade === 'good' || grade === 'easy' ? 'known' : 'review' },
    }))
    setQueue(sessionQueue)
    setFlipped(false)
    setIndex(current => current + 1)
  }

  const finished = index >= deck.length
  const emptyDeck = allTerms.length === 0
  const nextDue = allTerms
    .map(term => reviewStates[scheduleKey(lessonId, term.term)]?.dueAt ?? 0)
    .filter(at => at > Date.now())
    .sort((a, b) => a - b)[0]

  return <section className="content-page flashcards-page">
    <style>{FLASHCARD_CUSTOM_STYLES}</style>
    <div className="page-heading">
      <span className="section-kicker">بطاقات للمراجعة</span>
      <h1>بطاقات المصطلحات<span>.</span></h1>
      <p>راجع مصطلحات الدرس، وأضف بطاقاتك الخاصة لو محتاج. اقلب كل بطاقة وحدّد مدى سهولة تذكّرها، ومواعيد المراجعة بتتحفظ على جهازك.</p>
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
        <span><RotateCcw size={14} /> {needsReview} للمراجعة</span>
        <span><Clock3 size={14} /> {dueTerms.length} مستحقة اليوم</span>
        <span><Layers3 size={14} /> {allTerms.length} بطاقة</span>
      </div>
    </div>

    {lesson && <p className="flash-chapter">{chapter ? 'الفصل ' + chapter.id + ' — ' + chapter.title : ''} · {lesson.title}</p>}

    {lesson && <form className="flash-custom-form" onSubmit={addTerm}>
      <div className="flash-custom-heading"><div><strong>أضف بطاقة من عندك</strong><small>المصطلحات دي بتتحفظ على جهازك وبتظهر مع بطاقات الدرس ده بس.</small></div><Plus size={17}/></div>
      <div className="flash-custom-fields">
        <label>المصطلح<input value={newTerm} onChange={event => setNewTerm(event.target.value)} maxLength={80} placeholder="مثال: API" required /></label>
        <label>المعنى<input value={newMeaning} onChange={event => setNewMeaning(event.target.value)} maxLength={500} placeholder="اكتب شرحًا مختصرًا للمصطلح" required /></label>
        <button type="submit" className="secondary-button"><Plus size={15}/> إضافة بطاقة</button>
      </div>
      {customError && <p className="flash-custom-error" role="alert">{customError}</p>}
      {customForLesson.length > 0 && <small className="flash-custom-count">{customForLesson.length} بطاقة أضفتها للدرس ده</small>}
    </form>}

    <div className="flash-progress" role="progressbar" aria-valuemin={0} aria-valuemax={Math.max(1, deck.length)} aria-valuenow={Math.min(index, deck.length)}>
      <i style={{ width: (deck.length ? Math.min(index, deck.length) / deck.length * 100 : 0) + '%' }} />
    </div>

    {emptyDeck && <div className="learning-empty">الدرس ده مفيهوش مصطلحات جاهزة، وتقدر تضيف بطاقاتك من النموذج اللي فوق.</div>}
    {!emptyDeck && deck.length === 0 && <div className="learning-empty"><Check size={23}/><strong>خلصت مراجعاتك المستحقة دلوقتي.</strong><p>{nextDue ? 'أقرب مراجعة جاية: ' + new Date(nextDue).toLocaleDateString('ar-EG') : 'ارجع لما تضيف بطاقة جديدة أو يحين موعد المراجعة.'}</p></div>}

    {deck.length > 0 && !finished && card && <article className={'flash-card' + (flipped ? ' flipped' : '')}>
      <span className="flash-count">بطاقة {index + 1} من {deck.length}</span>
      <button type="button" className="flash-face" onClick={() => setFlipped(value => !value)} aria-label={flipped ? 'إظهار المصطلح' : 'إظهار المعنى'}>
        <span className="flash-label">{flipped ? 'المعنى' : 'المصطلح'}</span>
        {flipped && <small className="flash-term">{card.term}</small>}
        <strong>{flipped ? card.meaning : card.term}</strong>
        {!flipped && <small>اضغط البطاقة لعرض المعنى</small>}
      </button>
      {flipped ? <div className="flash-grade-actions" aria-label="قيّم سهولة تذكرك للمصطلح">
        <button type="button" className="flash-grade-again" onClick={() => gradeCard('again')}>نسيتها</button>
        <button type="button" className="flash-grade-hard" onClick={() => gradeCard('hard')}>صعبة</button>
        <button type="button" className="flash-grade-good" onClick={() => gradeCard('good')}>كويسة</button>
        <button type="button" className="flash-grade-easy" onClick={() => gradeCard('easy')}>سهلة</button>
      </div> : <div className="flash-actions"><button type="button" className="secondary-button" onClick={() => setFlipped(true)}>اقلب البطاقة</button></div>}
      {customForLesson.some(item => item.term === card.term) && <div className="flash-custom-delete">
        {confirmDeleteTerm === card.term
          ? <div role="alertdialog" aria-label="تأكيد حذف البطاقة"><span>تحذف البطاقة دي؟</span><button type="button" className="secondary-button" onClick={() => removeCustomTerm(card.term)}>أيوة، احذفها</button><button type="button" className="secondary-button" onClick={() => setConfirmDeleteTerm(null)}>إلغاء</button></div>
          : <button type="button" className="flash-custom-remove" onClick={() => setConfirmDeleteTerm(card.term)}><Trash2 size={14}/> حذف البطاقة المضافة</button>}
      </div>}
    </article>}

    {deck.length > 0 && finished && <article className="flash-done">
      <strong>خلصت مراجعة البطاقات المستحقة 👏</strong>
      <p>{index} بطاقة اتراجعت واتحدد لها موعد جديد. المواعيد الجاية محفوظة على الجهاز.</p>
      <div className="flash-actions">
        <button type="button" className="primary-button" onClick={() => { setQueue(null); setIndex(0) }}>حدّث قائمة المراجعة</button>
      </div>
    </article>}
  </section>
}

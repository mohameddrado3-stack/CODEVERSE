import '../styles/study-tools.css'
import { useEffect, useState } from 'react'
import { ArrowLeft, BookOpen, ChevronDown, GraduationCap, LoaderCircle, } from 'lucide-react'
import { bookIndexStatus, searchBookLines, type BookSnippet } from '../data/book-text-index'
import { searchLessons, type LessonHit, type LessonSnippet } from '../data/study-search'
import { BOOK_FEATURE_ENABLED } from '../lib/book-feature'

type Props = {
  query: string
  onOpenBookPage: (page: number) => void
  onOpenAcademyLesson: (trackId: string, lessonId: string) => void
}

const Snippet = ({ snippet }: { snippet: LessonSnippet }) => <p className="search-snippet">
  <span>{snippet.before.length > 0 ? '…' : ''}{snippet.before}</span>
  <mark>{snippet.match}</mark>
  <span>{snippet.after}{snippet.after.length > 0 ? '…' : ''}</span>
</p>

export default function SmartSearch({ query, onOpenBookPage, onOpenAcademyLesson }: Props) {
  const [bac, setBac] = useState<LessonHit[]>([])
  const [academy, setAcademy] = useState<LessonHit[]>([])
  const [book, setBook] = useState<BookSnippet[]>([])
  const [bookState, setBookState] = useState<'idle' | 'searching' | 'done' | 'unavailable'>('idle')
  const [searching, setSearching] = useState(false)
  const [expanded, setExpanded] = useState<string[]>([])

  useEffect(() => {
    const trimmed = query.trim()
    if (trimmed.length < 2) {
      setBac([])
      setAcademy([])
      setBook([])
      setSearching(false)
      return
    }
    let active = true
    setSearching(true)
    const timer = window.setTimeout(() => {
      void (async () => {
        const lessons = await searchLessons(trimmed, 8).catch(() => ({ bac: [], academy: [] }))
        if (!active) return
        setBac(lessons.bac)
        setAcademy(lessons.academy)
        setSearching(false)
      })()
    }, 220)
    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [query])

  useEffect(() => {
    const trimmed = query.trim()
    if (trimmed.length < 2 || !BOOK_FEATURE_ENABLED) {
      setBook([])
      setBookState('idle')
      return
    }
    let active = true
    setBookState('searching')
    void (async () => {
      const hits = await searchBookLines(trimmed, 6).catch(() => [])
      if (!active) return
      setBook(hits)
      setBookState(bookIndexStatus() === 'unavailable' || (!hits.length && bookIndexStatus() !== 'ready') ? 'unavailable' : 'done')
    })()
    return () => { active = false }
  }, [query])

  const toggle = (key: string) => setExpanded(current => current.includes(key) ? current.filter(item => item !== key) : [...current, key])
  const total = bac.length + academy.length + book.length

  return <section className="study-search" aria-label="نتائج البحث في الدروس">
    <div className="search-head">
      <div><span className="section-kicker">SEARCH</span><h2>نتائج «{query.trim()}»</h2></div>
      <span className="search-count">{searching ? <LoaderCircle size={14} className="ai-spin" /> : total + ' نتيجة'}</span>
    </div>

    {BOOK_FEATURE_ENABLED && (book.length > 0 || bookState === 'searching' || bookState === 'unavailable') && <div className="search-group">
      <h3><BookOpen size={15} /> من كتاب الوزارة</h3>
      {bookState === 'searching' && <p className="search-note"><LoaderCircle size={14} className="ai-spin" /> جارٍ البحث في صفحات الكتاب…</p>}
      {bookState === 'unavailable' && <p className="search-note">لم يُفهرس الكتاب على هذا الجهاز بعد. افتح تبويب «كتاب الوزارة» مرة واحدة، وبعدها يعمل البحث داخل صفحاته هنا.</p>}
      {book.map(hit => <button type="button" className="search-hit book" key={hit.page + hit.line} onClick={() => onOpenBookPage(hit.page)}>
        <span className="search-hit-meta">صفحة {hit.page}</span>
        <Snippet snippet={hit} />
        <ArrowLeft size={15} className="search-hit-go" />
      </button>)}
    </div>}

    {bac.length > 0 && <div className="search-group">
      <h3><GraduationCap size={15} /> من دروس البكالوريا</h3>
      {bac.map(hit => {
        const key = 'bac-' + hit.id
        const open = expanded.includes(key)
        return <article className={'search-hit lesson' + (open ? ' open' : '')} key={key}>
          <button type="button" className="search-hit-head" onClick={() => toggle(key)} aria-expanded={open}>
            <span className="search-hit-meta">{hit.subtitle}</span>
            <strong>{hit.title}</strong>
            <ChevronDown size={16} className={open ? 'turned' : ''} />
          </button>
          {hit.snippets[0] && <Snippet snippet={hit.snippets[0]} />}
          {open && hit.snippets.slice(1).map((snippet, index) => <Snippet snippet={snippet} key={index} />)}
        </article>
      })}
    </div>}

    {academy.length > 0 && <div className="search-group">
      <h3><GraduationCap size={15} /> من دروس الأكاديمية</h3>
      {academy.map(hit => <button type="button" className="search-hit lesson" key={'academy-' + hit.id} onClick={() => hit.trackId && onOpenAcademyLesson(hit.trackId, hit.id)}>
        <span className="search-hit-meta">{hit.subtitle}</span>
        <strong>{hit.title}</strong>
        {hit.snippets[0] && <Snippet snippet={hit.snippets[0]} />}
        <ArrowLeft size={15} className="search-hit-go" />
      </button>)}
    </div>}

    {!searching && bookState !== 'searching' && total === 0 && <p className="search-note">لا نتائج مطابقة. جرّب كلمة واحدة من المصطلح أو اسم الدرس.</p>}
  </section>
}

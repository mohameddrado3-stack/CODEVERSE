import '../styles/study-tools.css'
import { useEffect, useState } from 'react'
import { ArrowLeft, BookOpen, ChevronDown, GraduationCap, LoaderCircle } from 'lucide-react'
import { searchLessons, type LessonHit, type LessonSnippet } from '../data/study-search'

type Props = {
  query: string
  onOpenAcademyLesson: (trackId: string, lessonId: string) => void
  onOpenBaccalaureateLesson?: (lessonId: string) => void
}

const Snippet = ({ snippet }: { snippet: LessonSnippet }) => <p className="search-snippet">
  <span>{snippet.before.length > 0 ? '…' : ''}{snippet.before}</span>
  <mark>{snippet.match}</mark>
  <span>{snippet.after}{snippet.after.length > 0 ? '…' : ''}</span>
</p>

export default function SmartSearch({ query, onOpenAcademyLesson, onOpenBaccalaureateLesson }: Props) {
  const [bac, setBac] = useState<LessonHit[]>([])
  const [academy, setAcademy] = useState<LessonHit[]>([])
  const [searching, setSearching] = useState(false)
  const [expanded, setExpanded] = useState<string[]>([])

  useEffect(() => {
    const trimmed = query.trim()
    if (trimmed.length < 2) {
      setBac([])
      setAcademy([])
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

  const toggle = (key: string) => setExpanded(current => current.includes(key) ? current.filter(item => item !== key) : [...current, key])
  const total = bac.length + academy.length

  return <section className="study-search" aria-label="نتائج البحث في محتوى CODEVERSE">
    <div className="search-head">
      <div><span className="section-kicker">بحث داخل المحتوى</span><h2>نتائج «{query.trim()}»</h2></div>
      <span className="search-count">{searching ? <LoaderCircle size={14} className="ai-spin" /> : total + ' نتيجة'}</span>
    </div>

    {bac.length > 0 && <div className="search-group">
      <h3><BookOpen size={15} /> من دروس البكالوريا</h3>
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
          {onOpenBaccalaureateLesson && <button type="button" className="search-hit-open" onClick={() => onOpenBaccalaureateLesson(hit.id)}>افتح الدرس <ArrowLeft size={14}/></button>}
        </article>
      })}
    </div>}

    {academy.length > 0 && <div className="search-group">
      <h3><GraduationCap size={15} /> من دروس الأكاديمية</h3>
      {academy.map(hit => <button type="button" className="search-hit lesson" key={'academy-' + hit.id} onClick={() => hit.trackId && onOpenAcademyLesson(hit.trackId, hit.id)}>
        <span className="search-hit-meta">{hit.subtitle}</span>
        <strong>{hit.title}</strong>
        {hit.snippets[0] && <Snippet snippet={hit.snippets[0]} />}
        <span className="search-hit-open">افتح الدرس <ArrowLeft size={14}/></span>
      </button>)}
    </div>}

    {!searching && total === 0 && <p className="search-note">مفيش نتيجة مطابقة. جرّب كلمة من اسم الدرس أو من الشرح.</p>}
  </section>
}

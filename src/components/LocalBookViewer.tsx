import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Bookmark, BookmarkCheck, BookOpen, ChevronLeft, ChevronRight, LoaderCircle, Search, X } from 'lucide-react'

type Props = { onClose?: () => void }
type BookPage = { page: number; text: string }

// The ministry PDF is not rendered in the app: pdf.js mangles this file's Arabic
// glyphs, so its 95 pages are rendered to images once and shipped with the build,
// and the searchable text comes from the same pass.
const PAGE_IMAGE = (page: number) => '/book-pages/p-' + String(page).padStart(2, '0') + '.webp'
const BOOK_TEXT_URL = '/book-text.json'
const BOOK_PAGE_EVENT = 'codeverse:book-page'
const BOOK_PAGE_REQUEST_EVENT = 'codeverse:book-page-request'
const BOOKMARK_KEY = 'codeverse-book-bookmark-v1'
const LAST_PAGE_KEY = 'codeverse-book-last-page-v1'
const OFFICIAL_BOOK_PORTAL_URL = 'https://ellibrary.moe.gov.eg/EgyptianBaccalaureate/'

const LESSON_PAGES: Array<{ id: string; label: string; page: number }> = [
  { id: '1-1', label: 'تطور تكنولوجيا المعلومات والتحول الاجتماعي', page: 5 },
  { id: '1-2', label: 'كيف يعمل الذكاء الاصطناعي', page: 13 },
  { id: '1-3', label: 'الذكاء الاصطناعي في الحياة اليومية والصناعة', page: 19 },
  { id: '1-4', label: 'القضايا الأخلاقية للذكاء الاصطناعي', page: 25 },
  { id: '2-1', label: 'تقنيات التشفير والمصادقة', page: 32 },
  { id: '2-2', label: 'تصميم أمان الشبكات', page: 39 },
  { id: '2-3', label: 'الاستجابة للحوادث وإدارة المخاطر', page: 45 },
  { id: '3-1', label: 'البنية العامة لتطبيقات الويب', page: 51 },
  { id: '3-2', label: 'طرق اتصال تطبيقات الويب', page: 57 },
  { id: '3-3', label: 'أساسيات تقنية الواجهة الأمامية', page: 63 },
  { id: '4-1', label: 'أنواع الوسائط وخصائصها', page: 69 },
  { id: '4-2', label: 'تصميم المعلومات وتجربة المستخدم', page: 75 },
  { id: '4-3', label: 'طرق تقييم المواقع الإلكترونية', page: 82 },
  { id: '4-4', label: 'عملية التحسين التكراري للمواقع', page: 88 },
]

const normalizeText = (value: string): string => value
  .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
  .replace(/[^\p{L}\p{N}]+/gu, '')
  .toLocaleLowerCase('ar')

const readNumber = (key: string): number | null => {
  try {
    const value = Number(window.localStorage.getItem(key))
    return Number.isInteger(value) && value > 0 ? value : null
  } catch { return null }
}

export default function LocalBookViewer({ onClose }: Props) {
  const [pages, setPages] = useState<BookPage[]>([])
  const [page, setPage] = useState(() => readNumber(LAST_PAGE_KEY) ?? 5)
  const [zoom, setZoom] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('يتم تجهيز كتاب الوزارة...')
  const [searchText, setSearchText] = useState('')
  const [showLessonJump, setShowLessonJump] = useState(false)
  const [bookmark, setBookmark] = useState<number | null>(() => readNumber(BOOKMARK_KEY))
  const canvasRef = useRef<HTMLDivElement>(null)
  const lastZoom = useRef(zoom)

  // Zoom keeps the reader on the same line, anchored to the page's start edge.
  // The book is Arabic, so that edge is the right one: growing the page without
  // this leaves the view on the left edge, where every line begins mid-word.
  useLayoutEffect(() => {
    const element = canvasRef.current
    const previous = lastZoom.current
    lastZoom.current = zoom
    if (!element || previous === zoom) return
    element.scrollTop = Math.round(element.scrollTop * (zoom / previous))
    element.scrollLeft = element.scrollWidth
  }, [zoom])

  const pageCount = pages.length || 95

  useEffect(() => {
    let active = true
    void (async () => {
      try {
        const response = await fetch(BOOK_TEXT_URL, { cache: 'force-cache' })
        if (!response.ok) throw new Error('HTTP ' + response.status)
        const data = await response.json() as BookPage[]
        if (!Array.isArray(data) || !data.length) throw new Error('empty index')
        if (!active) return
        setPages(data)
        setPage(current => Math.min(Math.max(current, 1), data.length))
        setStatus('الكتاب جاهز · ' + data.length + ' صفحة · يعمل دون إنترنت')
      } catch {
        if (!active) return
        setError('تعذر تجهيز نص الكتاب للبحث. الصفحات نفسها مدمجة في التطبيق وتعمل.')
        setStatus('')
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => { active = false }
  }, [])

  useEffect(() => {
    try { window.localStorage.setItem(LAST_PAGE_KEY, String(page)) } catch { /* storage may be blocked */ }
  }, [page])

  const pageText = useMemo(() => pages.find(item => item.page === page)?.text ?? '', [pages, page])

  // The rest of the app needs to know which page is on screen. Nothing is
  // imported or shared: the reader announces the page on window, and answers
  // when asked for the current one.
  const currentPage = useRef({ page, text: pageText })
  currentPage.current = { page, text: pageText }
  const announced = useRef<{ pageNumber: number; text: string } | null>(null)

  useEffect(() => {
    // Wait for the text index so the first announcement carries the real text.
    if (loading) return
    if (announced.current && announced.current.pageNumber === page && announced.current.text === pageText) return
    const detail = { pageNumber: page, text: pageText }
    announced.current = detail
    window.dispatchEvent(new CustomEvent(BOOK_PAGE_EVENT, { detail }))
  }, [loading, page, pageText])

  useEffect(() => {
    const answer = () => window.dispatchEvent(new CustomEvent(BOOK_PAGE_EVENT, { detail: { pageNumber: currentPage.current.page, text: currentPage.current.text } }))
    window.addEventListener(BOOK_PAGE_REQUEST_EVENT, answer)
    return () => window.removeEventListener(BOOK_PAGE_REQUEST_EVENT, answer)
  }, [])

  const goToPage = (target: number) => {
    const next = Math.min(pageCount, Math.max(1, target))
    setPage(next)
    setStatus('صفحة ' + next + ' من ' + pageCount + '.')
  }

  const searchBook = () => {
    const query = normalizeText(searchText)
    if (!query) return
    const found = pages.find(item => normalizeText(item.text).includes(query))
    if (found) {
      setPage(found.page)
      setStatus('تم العثور على العبارة في الصفحة ' + found.page + '.')
    } else {
      setStatus('لم نعثر على العبارة في نص الكتاب.')
    }
  }

  const toggleBookmark = () => {
    if (bookmark === page) {
      setBookmark(null)
      try { window.localStorage.removeItem(BOOKMARK_KEY) } catch { /* ignore */ }
      setStatus('تم إلغاء العلامة من الصفحة ' + page + '.')
      return
    }
    setBookmark(page)
    try { window.localStorage.setItem(BOOKMARK_KEY, String(page)) } catch { /* ignore */ }
    setStatus('تم حفظ علامة على الصفحة ' + page + '.')
  }

  if (loading) return <div className="book-empty-state"><LoaderCircle className="ai-spin" size={22}/> {status || 'جارٍ تجهيز كتاب الوزارة...'}</div>

  return <section className="local-book-viewer" aria-label="قارئ كتاب الوزارة">
    <header className="local-book-header">
      <div className="local-book-title"><BookOpen size={21}/><div><strong>كتاب البرمجة والذكاء الاصطناعي</strong><small>النسخة الرسمية · الترم الأول · الجزء الأول</small></div></div>
      {onClose && <button type="button" className="bac-inline-button" onClick={onClose}><X size={15}/> إغلاق</button>}
    </header>
    <div className="book-viewer-content">
      <div className="book-file-bar">
        <span><BookOpen size={14}/>كتاب الوزارة الرسمي</span>
        <span>{pageCount} صفحة</span>
        <button type="button" className={'bac-inline-button book-offline-button' + (bookmark === page ? ' is-marked' : '')} onClick={toggleBookmark}>
          {bookmark === page ? <BookmarkCheck size={14}/> : <Bookmark size={14}/>} {bookmark === page ? 'إزالة العلامة' : 'علامة على هذه الصفحة'}
        </button>
        {bookmark !== null && bookmark !== page && <button type="button" className="bac-inline-button" onClick={() => goToPage(bookmark)}><Bookmark size={14}/> العودة إلى الصفحة {bookmark}</button>}
      </div>
      {error && <div className="bac-exam-error" role="alert">{error}</div>}
      <div className="book-lesson-shortcuts">
        <button type="button" className="bac-inline-button" onClick={() => setShowLessonJump(value => !value)}>الانتقال إلى درس <ChevronLeft size={14}/></button>
        {showLessonJump && <div className="book-lesson-menu">{LESSON_PAGES.map(item => <button type="button" key={item.id} onClick={() => { goToPage(Math.min(item.page, pageCount)); setShowLessonJump(false) }}><b>{item.id}</b><span>{item.label}</span></button>)}</div>}
      </div>
      <form className="book-search-row" onSubmit={event => { event.preventDefault(); searchBook() }}>
        <input aria-label="ابحث في نص الكتاب" value={searchText} onChange={event => setSearchText(event.target.value)} placeholder="ابحث عن مصطلح أو جملة في الكتاب..."/>
        <button type="submit" className="bac-inline-button" disabled={!searchText.trim()}><Search size={14}/> بحث</button>
      </form>
      <div className="book-page-toolbar">
        <button type="button" className="bac-inline-button" disabled={page <= 1} onClick={() => goToPage(page - 1)}><ChevronRight size={16}/> السابق</button>
        <label>صفحة <input type="number" min={1} max={pageCount} value={page} onChange={event => goToPage(Number(event.target.value) || 1)}/> من {pageCount}</label>
        <button type="button" className="bac-inline-button" disabled={page >= pageCount} onClick={() => goToPage(page + 1)}>التالي <ChevronLeft size={16}/></button>
        <div className="book-zoom" role="group" aria-label="تكبير الصفحة">
          <button type="button" className="bac-inline-button" disabled={zoom <= 1} onClick={() => setZoom(value => Math.max(1, Math.round((value - 0.25) * 100) / 100))} aria-label="تصغير">−</button>
          <span>{Math.round(zoom * 100)}%</span>
          <button type="button" className="bac-inline-button" disabled={zoom >= 2.5} onClick={() => setZoom(value => Math.min(2.5, Math.round((value + 0.25) * 100) / 100))} aria-label="تكبير">+</button>
        </div>
      </div>
      <div className={'book-page-canvas' + (zoom > 1 ? ' zoomed' : '')} ref={canvasRef}>
        <img src={PAGE_IMAGE(page)} width={1653} height={2339} alt={'صفحة ' + page + ' من كتاب الوزارة'} style={{ width: (100 * zoom) + '%' }} loading="eager" decoding="async" />
      </div>
      {pageText && <details className="book-page-text"><summary>النص القابل للبحث في الصفحة الحالية</summary><p>{pageText}</p></details>}
      <p className="book-local-status">{status}</p>
    </div>
    <p className="book-local-note">صفحات الكتاب مدمجة داخل التطبيق وتعمل دون إنترنت. البحث يعمل على النص المستخرج من نفس الصفحات. <a href={OFFICIAL_BOOK_PORTAL_URL} target="_blank" rel="noopener noreferrer">مكتبة الوزارة الرسمية</a></p>
  </section>
}

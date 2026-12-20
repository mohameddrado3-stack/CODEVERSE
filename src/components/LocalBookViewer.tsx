import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { resolveBookStartPage } from '../data/book-link'
import { Bookmark, BookmarkCheck, BookOpen, ChevronLeft, ChevronRight, ListChecks, LoaderCircle, Search, X } from 'lucide-react'
import { appStorage, flushStorage } from '../lib/appStorage'

type Props = { onClose?: () => void; startPage?: number }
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
    const value = Number(appStorage.getItem(key))
    return Number.isInteger(value) && value > 0 ? value : null
  } catch { return null }
}

export default function LocalBookViewer({ onClose, startPage }: Props) {
  const [pages, setPages] = useState<BookPage[]>([])
  // A page that was asked for wins over the remembered one. Search results and the
  // resume card name a page, and opening a different one made them lie.
  const [page, setPage] = useState(() => resolveBookStartPage(startPage, readNumber(LAST_PAGE_KEY)))
  const [pageDraft, setPageDraft] = useState(String(page))
  const readerRef = useRef<HTMLElement>(null)
  const [zoom, setZoom] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('يتم تجهيز كتاب الوزارة...')
  const [searchText, setSearchText] = useState('')
  const [showLessonJump, setShowLessonJump] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [bookmark, setBookmark] = useState<number | null>(() => readNumber(BOOKMARK_KEY))
  const canvasRef = useRef<HTMLDivElement>(null)
  const lastZoom = useRef(zoom)
  const tapStart = useRef<{ x: number; y: number } | null>(null)
  const [fitBox, setFitBox] = useState<{ width: number; height: number } | null>(null)
  const [fitTick, setFitTick] = useState(0)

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

  // Fit a whole page in the space it actually has. The old version subtracted the
  // app header, the reader header and the tab bar from window.innerHeight as if the
  // reader started at the top of the screen, which is true in the overlay and false
  // inside the baccalaureate tab, where the reader sits ~900px down the page. The
  // measurement now starts from where the page box really is, and only subtracts
  // the tab bar when it really covers the reader.
  useLayoutEffect(() => {
    if (loading) return
    const measure = () => {
      const canvas = canvasRef.current
      if (!canvas) return
      const after = (element: Element | null): number => {
        if (!element) return 0
        let total = 0
        let node = element.nextElementSibling
        while (node) { total += node.getBoundingClientRect().height; node = node.nextElementSibling }
        return total
      }
      const reader = canvas.closest('.local-book-viewer')
      const readerRect = reader?.getBoundingClientRect() ?? null
      // Inside the baccalaureate tab the app header is sticky above the reader, so the
      // reader's sticky toolbar has to park below it or it hides the page number and the
      // prev/next buttons. In the overlay the reader is its own scroll container and the
      // header is behind it, so the offset is zero there. Measured, not hardcoded, because
      // the topbar is 62px on a phone and 72-76px above that.
      const topbarHeight = document.querySelector('header.topbar')?.getBoundingClientRect().height ?? 0
      if (reader instanceof HTMLElement) reader.style.setProperty('--book-toolbar-top', (reader.closest('.book-overlay') ? 0 : Math.round(topbarHeight)) + 'px')
      const tabRect = document.querySelector('.tab-bar')?.getBoundingClientRect() ?? null
      const tabOverlap = tabRect && readerRect && tabRect.top > 0 && tabRect.top < readerRect.bottom ? tabRect.height : 0
      const below = after(canvas) + after(canvas.parentElement)
      const top = Math.max(0, canvas.getBoundingClientRect().top)
      const box = Math.max(240, Math.floor(window.innerHeight - top - below - tabOverlap - 12))
      const image = canvas.querySelector('img')
      const aspect = image && image.naturalWidth ? image.naturalWidth / image.naturalHeight : 1653 / 2339
      const width = Math.max(120, canvas.clientWidth - 12)
      const widthFitted = Math.round(width)
      const heightAtWidth = Math.round(widthFitted / aspect)
      // Fill the column first: the reader's own chrome (header, search, toolbar) is
      // ~400px tall, so a strict fit to the remaining space shrinks the page to
      // 170px wide and unreadable. Only cap by height when the page would run past
      // the screen and there is still real room to read in (320px+).
      const fittedWidth = heightAtWidth > box && box >= 320 ? Math.round(box * aspect) : widthFitted
      setFitBox({ width: fittedWidth, height: Math.round(fittedWidth / aspect) })
    }
    measure()
    window.addEventListener('resize', measure)
    window.addEventListener('orientationchange', measure)
    return () => {
      window.removeEventListener('resize', measure)
      window.removeEventListener('orientationchange', measure)
    }
  }, [loading, page, fitTick])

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
    try { appStorage.setItem(LAST_PAGE_KEY, String(page)) } catch { /* storage may be blocked */ }
  }, [page])

  // The reader is also mounted inside the baccalaureate tab, where it used to sit
  // 900px down the page: tapping the tab showed the controls and no page at all.
  // It now brings itself to the top of the screen on open.
  useEffect(() => {
    if (loading) return
    const reader = readerRef.current
    if (!reader) return
    const top = reader.getBoundingClientRect().top
    if (top > 120) reader.scrollIntoView({ block: 'start' })
  }, [loading])

  useEffect(() => {
    setPageDraft(String(page))
  }, [page])

  const commitPageDraft = () => {
    const parsed = Number.parseInt(pageDraft, 10)
    if (!Number.isFinite(parsed)) { setPageDraft(String(page)); return }
    goToPage(parsed)
  }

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

  const toggleBookmark = async () => {
    if (bookmark === page) {
      setBookmark(null)
      try {
        appStorage.removeItem(BOOKMARK_KEY)
        await flushStorage()
      } catch { /* the reader must stay usable if storage is unavailable */ }
      setStatus('تم إلغاء العلامة من الصفحة ' + page + '.')
      return
    }
    setBookmark(page)
    try {
      appStorage.setItem(BOOKMARK_KEY, String(page))
      await flushStorage()
    } catch { /* the reader must stay usable if storage is unavailable */ }
    setStatus('تم حفظ علامة على الصفحة ' + page + '.')
  }

  if (loading) return <div className="book-empty-state"><LoaderCircle className="ai-spin" size={22}/> {status || 'جارٍ تجهيز كتاب الوزارة...'}</div>

  return <section className="local-book-viewer" aria-label="قارئ كتاب الوزارة" ref={readerRef}>
    <header className="local-book-header book-header-compact">
      <div className="local-book-title"><BookOpen size={18}/><div><strong>كتاب الوزارة</strong></div></div>
      {onClose && <button type="button" className="bac-inline-button" onClick={onClose}><X size={15}/> إغلاق</button>}
    </header>
    <div className="book-viewer-content">
      <div className="book-toolbar" role="toolbar" aria-label="أدوات قراءة الكتاب">
        <div className="book-toolbar-pager">
          <button type="button" className="book-tool-button" disabled={page <= 1} onClick={() => goToPage(page - 1)} aria-label="الصفحة السابقة"><ChevronRight size={17}/></button>
          {/* The field keeps batch 2's behaviour inside the new toolbar: it edits a draft
              and commits on Enter or blur, so typing a three-digit page no longer
              navigates on the first digit. */}
          <label>صفحة <input type="number" inputMode="numeric" min={1} max={pageCount} value={pageDraft}
            onChange={event => setPageDraft(event.target.value)}
            onBlur={commitPageDraft}
            onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); commitPageDraft(); event.currentTarget.blur() } }} aria-label="رقم الصفحة"/> من {pageCount}</label>
          <button type="button" className="book-tool-button" disabled={page >= pageCount} onClick={() => goToPage(page + 1)} aria-label="الصفحة التالية"><ChevronLeft size={17}/></button>
        </div>
        <div className="book-toolbar-tools">
          <div className="book-zoom" role="group" aria-label="تكبير الصفحة">
            <button type="button" className="book-tool-button" disabled={zoom <= 1} onClick={() => setZoom(value => Math.max(1, Math.round((value - 0.25) * 100) / 100))} aria-label="تصغير">−</button>
            <button type="button" className="book-zoom-value" onClick={() => setZoom(1)} aria-label="ملاءمة الصفحة">{zoom === 1 ? 'ملاءمة' : Math.round(zoom * 100) + '%'}</button>
            <button type="button" className="book-tool-button" disabled={zoom >= 2.5} onClick={() => setZoom(value => Math.min(2.5, Math.round((value + 0.25) * 100) / 100))} aria-label="تكبير">+</button>
          </div>
          <button type="button" className={'book-tool-button' + (searchOpen ? ' is-on' : '')} aria-pressed={searchOpen} onClick={() => setSearchOpen(value => !value)} aria-label="ابحث في الكتاب"><Search size={16}/></button>
          <button type="button" className={'book-tool-button' + (bookmark === page ? ' is-on' : '')} aria-pressed={bookmark === page} onClick={toggleBookmark} aria-label={bookmark === page ? 'إزالة العلامة' : 'علامة على هذه الصفحة'}>{bookmark === page ? <BookmarkCheck size={16}/> : <Bookmark size={16}/>}</button>
          <button type="button" className={'book-tool-button' + (showLessonJump ? ' is-on' : '')} aria-pressed={showLessonJump} onClick={() => setShowLessonJump(value => !value)} aria-label="الانتقال إلى درس"><ListChecks size={16}/></button>
        </div>
      </div>
      {searchOpen && <form className="book-search-row" onSubmit={event => { event.preventDefault(); searchBook() }}>
        <input aria-label="ابحث في نص الكتاب" value={searchText} onChange={event => setSearchText(event.target.value)} placeholder="ابحث عن مصطلح أو جملة في الكتاب..."/>
        <button type="submit" className="bac-inline-button" disabled={!searchText.trim()}><Search size={14}/> بحث</button>
      </form>}
      {showLessonJump && <div className="book-lesson-menu">{LESSON_PAGES.map(item => <button type="button" key={item.id} onClick={() => { goToPage(Math.min(item.page, pageCount)); setShowLessonJump(false) }}><b>{item.id}</b><span>{item.label}</span></button>)}</div>}
      {bookmark !== null && bookmark !== page && <button type="button" className="book-back-to-mark" onClick={() => goToPage(bookmark)}><Bookmark size={14}/> العودة إلى الصفحة {bookmark}</button>}
      {error && <div className="bac-exam-error" role="alert">{error}</div>}
      <div
        className={'book-page-canvas' + (zoom > 1 ? ' zoomed' : '')}
        ref={canvasRef}
        style={fitBox ? { height: fitBox.height + 12 + 'px' } : undefined}
        onPointerDown={event => { tapStart.current = { x: event.clientX, y: event.clientY } }}
        onPointerUp={event => {
          const start = tapStart.current
          tapStart.current = null
          if (!start) return
          if (Math.abs(event.clientX - start.x) > 8 || Math.abs(event.clientY - start.y) > 8) return
          setZoom(value => (value === 1 ? 2 : 1))
        }}
      >
        <img
          src={PAGE_IMAGE(page)}
          width={1653}
          height={2339}
          alt={'صفحة ' + page + ' من كتاب الوزارة'}
          style={zoom > 1 ? { width: (100 * zoom) + '%', height: 'auto' } : fitBox ? { width: fitBox.width + 'px', height: fitBox.height + 'px' } : undefined}
          onLoad={() => setFitTick(value => value + 1)}
          loading="eager"
          decoding="async"
        />
      </div>
      {pageText && <details className="book-page-text"><summary>النص القابل للبحث في الصفحة الحالية</summary><p>{pageText}</p></details>}
      <p className="book-local-status">{status}</p>
    </div>
    <p className="book-local-note">صفحات الكتاب مدمجة داخل التطبيق وتعمل دون إنترنت. البحث يعمل على النص المستخرج من نفس الصفحات. <a href={OFFICIAL_BOOK_PORTAL_URL} target="_blank" rel="noopener noreferrer">مكتبة الوزارة الرسمية</a></p>
  </section>
}

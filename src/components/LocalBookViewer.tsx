import { useEffect, useRef, useState } from 'react'
import { BookOpen, ChevronLeft, ChevronRight, LoaderCircle, Search, Wifi, X } from 'lucide-react'
import { loadPdfEngine } from '../utils/pdf-engine'

type Props = { onClose?: () => void }

const BOOK_URL = 'https://egyptianbaccalaureate.blob.core.windows.net/egyptianbaccalaureate/Programming-ArtificialIntelligence-Ar-EB-part1.pdf'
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

export default function LocalBookViewer({ onClose }: Props) {
  const [pdfDocument, setPdfDocument] = useState<any>(null)
  const [page, setPage] = useState(5)
  const [pageCount, setPageCount] = useState(95)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [pageText, setPageText] = useState('')
  const [searchText, setSearchText] = useState('')
  const [searchBusy, setSearchBusy] = useState(false)
  const [status, setStatus] = useState('يتم الاتصال بمصدر الكتاب الرسمي...')
  const [showLessonJump, setShowLessonJump] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pageContainerRef = useRef<HTMLDivElement>(null)
  const renderTaskRef = useRef<any>(null)

  useEffect(() => {
    let active = true
    let loadingTask: any = null
    void (async () => {
      try {
        const { getDocument } = await loadPdfEngine()
        loadingTask = getDocument({
          url: BOOK_URL,
          withCredentials: false,
          isEvalSupported: false,
          disableAutoFetch: true,
          rangeChunkSize: 65536,
        })
        const document = await loadingTask.promise
        if (!active) {
          await document.destroy()
          return
        }
        setPdfDocument(document)
        setPageCount(document.numPages)
        setPage(current => Math.min(Math.max(current, 1), document.numPages))
        setStatus('الكتاب الرسمي جاهز · ' + document.numPages + ' صفحة')
      } catch (cause) {
        if (!active) return
        const detail = cause instanceof Error ? cause.message : ''
        setError('تعذر تحميل الكتاب الرسمي داخل التطبيق. تحقق من الإنترنت أو من إتاحة الاتصال بمصدر وزارة التربية والتعليم. ' + detail)
        setStatus('')
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => {
      active = false
      try { renderTaskRef.current?.cancel() } catch { /* Render may already be complete. */ }
      try { loadingTask?.destroy() } catch { /* Loading task may already be closed. */ }
    }
  }, [])

  useEffect(() => {
    if (!pdfDocument || !canvasRef.current || !pageContainerRef.current) return
    let active = true
    try { renderTaskRef.current?.cancel() } catch { /* Previous render may already be complete. */ }
    void (async () => {
      try {
        const pdfPage = await pdfDocument.getPage(page)
        if (!active || !canvasRef.current || !pageContainerRef.current) return
        const baseViewport = pdfPage.getViewport({ scale: 1 })
        const availableWidth = Math.max(280, pageContainerRef.current.clientWidth - 18)
        const ratio = Math.min(window.devicePixelRatio || 1, 2)
        const scale = Math.min(2, Math.max(0.6, availableWidth / baseViewport.width))
        const viewport = pdfPage.getViewport({ scale })
        const canvas = canvasRef.current
        const context = canvas.getContext('2d')
        if (!context) throw new Error('تعذر تشغيل مساحة عرض الصفحة.')
        canvas.width = Math.ceil(viewport.width * ratio)
        canvas.height = Math.ceil(viewport.height * ratio)
        canvas.style.width = viewport.width + 'px'
        canvas.style.height = viewport.height + 'px'
        const task = pdfPage.render({ canvasContext: context, viewport, transform: ratio !== 1 ? [ratio, 0, 0, ratio, 0, 0] : null })
        renderTaskRef.current = task
        await task.promise
        if (!active) return
        const textContent = await pdfPage.getTextContent()
        setPageText(textContent.items.map((item: any) => typeof item.str === 'string' ? item.str : '').filter(Boolean).join(' '))
      } catch (cause) {
        if (!active || (cause instanceof Error && cause.name === 'RenderingCancelledException')) return
        setError(cause instanceof Error ? cause.message : 'تعذر رسم الصفحة.')
      }
    })()
    return () => {
      active = false
      try { renderTaskRef.current?.cancel() } catch { /* Render may already be complete. */ }
    }
  }, [pdfDocument, page])

  const searchBook = async () => {
    const query = searchText.trim().toLocaleLowerCase('ar')
    if (!query || !pdfDocument) return
    setSearchBusy(true)
    setError('')
    try {
      for (let offset = 1; offset <= pageCount; offset += 1) {
        const candidate = ((page + offset - 1) % pageCount) + 1
        const pdfPage = await pdfDocument.getPage(candidate)
        const content = await pdfPage.getTextContent()
        const text = content.items.map((item: any) => typeof item.str === 'string' ? item.str : '').join(' ').toLocaleLowerCase('ar')
        if (text.includes(query)) {
          setPage(candidate)
          setStatus('تم العثور على العبارة في الصفحة ' + candidate + '.')
          return
        }
      }
      setStatus('لم نعثر على العبارة في نص الصفحات. قد تكون داخل صورة.')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'تعذر البحث داخل الكتاب.')
    } finally {
      setSearchBusy(false)
    }
  }

  if (loading) return <div className="book-empty-state"><LoaderCircle className="ai-spin" size={22}/> جارٍ تحميل كتاب الوزارة داخل CODEVERSE...</div>

  return <section className="local-book-viewer" aria-label="قارئ كتاب الوزارة">
    <header className="local-book-header">
      <div className="local-book-title"><BookOpen size={21}/><div><strong>كتاب البرمجة والذكاء الاصطناعي</strong><small>النسخة الرسمية · الترم الأول · الجزء الأول</small></div></div>
      {onClose && <button type="button" className="bac-inline-button" onClick={onClose}><X size={15}/> إغلاق</button>}
    </header>
    {!pdfDocument && <div className="book-empty-state"><Wifi size={30}/><h3>الكتاب غير متاح حاليًا</h3><p>يتم جلب صفحات الكتاب مباشرة من مصدره الرسمي داخل قارئ CODEVERSE. لا تحتاج إلى اختيار ملف من جهازك أو رفع أي بيانات.</p>{error && <div className="bac-exam-error" role="alert">{error}</div>}<button type="button" className="bac-inline-button" onClick={() => window.location.reload()}>إعادة المحاولة</button></div>}
    {pdfDocument && <div className="book-viewer-content">
      <div className="book-file-bar"><span><BookOpen size={14}/>كتاب الوزارة الرسمي</span><span>{pageCount} صفحة</span></div>
      <div className="book-lesson-shortcuts">
        <button type="button" className="bac-inline-button" onClick={() => setShowLessonJump(value => !value)}>الانتقال إلى درس <ChevronLeft size={14}/></button>
        {showLessonJump && <div className="book-lesson-menu">{LESSON_PAGES.map(item => <button type="button" key={item.id} onClick={() => { setPage(Math.min(item.page, pageCount)); setShowLessonJump(false) }}><b>{item.id}</b><span>{item.label}</span></button>)}</div>}
      </div>
      <form className="book-search-row" onSubmit={event => { event.preventDefault(); void searchBook() }}>
        <input aria-label="ابحث في نص الكتاب" value={searchText} onChange={event => setSearchText(event.target.value)} placeholder="ابحث عن مصطلح أو جملة في الكتاب..."/>
        <button type="submit" className="bac-inline-button" disabled={searchBusy || !searchText.trim()}>{searchBusy ? <LoaderCircle size={14} className="ai-spin"/> : <Search size={14}/>} بحث</button>
      </form>
      <div className="book-page-toolbar">
        <button type="button" className="bac-inline-button" disabled={page <= 1} onClick={() => setPage(value => Math.max(1, value - 1))}><ChevronRight size={16}/> السابق</button>
        <label>صفحة <input type="number" min={1} max={pageCount} value={page} onChange={event => setPage(Math.min(pageCount, Math.max(1, Number(event.target.value) || 1)))}/> من {pageCount}</label>
        <button type="button" className="bac-inline-button" disabled={page >= pageCount} onClick={() => setPage(value => Math.min(pageCount, value + 1))}>التالي <ChevronLeft size={16}/></button>
      </div>
      <div className="book-page-canvas" ref={pageContainerRef}><canvas ref={canvasRef} aria-label={'صفحة ' + page}/></div>
      {pageText && <details className="book-page-text"><summary>النص القابل للبحث في الصفحة الحالية</summary><p>{pageText}</p></details>}
      <p className="book-local-status">{status}</p>
    </div>}
    <p className="book-local-note">المصدر: بوابة البكالوريا المصرية التابعة لوزارة التربية والتعليم. يعرض CODEVERSE الكتاب داخل التطبيق دون طلب ملف من المستخدم أو تخزين نسخة مرفوعة.</p>
  </section>
}

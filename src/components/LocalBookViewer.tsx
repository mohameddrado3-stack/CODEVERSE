import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { BookOpen, ChevronLeft, ChevronRight, Download, ExternalLink, LoaderCircle, Search, Trash2, Wifi, X } from 'lucide-react'
import { loadPdfEngine } from '../utils/pdf-engine'
import { deleteOfflineBook, readOfflineBook, saveOfflineBook } from '../data/offline-book-store'
import { clearLocalBookContextIndex } from '../data/local-book-context'

type Props = { onClose?: () => void }

const proxyUrl = ((import.meta as ImportMeta & { env: Record<string, string | undefined> }).env.VITE_AI_PROXY_URL ?? 'https://codeverse-ai-proxy.mohameddrado3.workers.dev').trim().replace(/\/+$/, '')
// The ministry blob host sends no CORS headers, so a direct fetch from the app is always
// blocked. The AI proxy Worker streams the same PDF from its own origin at /book.
const BOOK_URL = proxyUrl + '/book'
const OFFICIAL_BOOK_PDF_URL = 'https://egyptianbaccalaureate.blob.core.windows.net/egyptianbaccalaureate/Programming-ArtificialIntelligence-Ar-EB-part1.pdf'
const OFFICIAL_BOOK_PORTAL_URL = 'https://ellibrary.moe.gov.eg/EgyptianBaccalaureate/'
const MAX_BOOK_BYTES = 50 * 1024 * 1024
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

const readBookResponse = async (response: Response): Promise<ArrayBuffer> => {
  if (!response.ok) throw new Error('خدمة الكتاب أعادت HTTP ' + response.status + '.')
  const contentType = response.headers.get('content-type') ?? ''
  if (contentType && !contentType.toLowerCase().includes('pdf') && !contentType.toLowerCase().includes('octet-stream')) {
    throw new Error('خدمة الكتاب لم تُرجع ملف PDF صالحًا.')
  }
  const bytes = await response.arrayBuffer()
  if (bytes.byteLength < 5 || bytes.byteLength > MAX_BOOK_BYTES) throw new Error('حجم ملف الكتاب غير صالح أو يتجاوز 50 MB.')
  const signature = new TextDecoder().decode(new Uint8Array(bytes, 0, 5))
  if (signature !== '%PDF-') throw new Error('الملف المستلم ليس مستند PDF صالحًا.')
  return bytes
}

const fetchBookBytes = async (): Promise<ArrayBuffer> => {
  const controller = new AbortController()
  const timeoutId = window.setTimeout(() => controller.abort(), 45000)
  try {
    const response = await fetch(BOOK_URL, { method: 'GET', credentials: 'omit', cache: 'no-store', signal: controller.signal })
    return await readBookResponse(response)
  } finally {
    window.clearTimeout(timeoutId)
  }
}

export default function LocalBookViewer({ onClose }: Props) {
  const [pdfDocument, setPdfDocument] = useState<any>(null)
  const [page, setPage] = useState(5)
  const [pageCount, setPageCount] = useState(95)
  const [loading, setLoading] = useState(true)
  const [loadAttempt, setLoadAttempt] = useState(0)
  const [error, setError] = useState('')
  const [pageText, setPageText] = useState('')
  const [searchText, setSearchText] = useState('')
  const [searchBusy, setSearchBusy] = useState(false)
  const [status, setStatus] = useState('يتم تحميل كتاب الوزارة...')
  const [showLessonJump, setShowLessonJump] = useState(false)
  const [offlineSaved, setOfflineSaved] = useState(false)
  const [savingOffline, setSavingOffline] = useState(false)
  const [importingBook, setImportingBook] = useState(false)
  const [containerWidth, setContainerWidth] = useState(0)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pageContainerRef = useRef<HTMLDivElement>(null)
  const renderTaskRef = useRef<any>(null)

  useEffect(() => {
    let active = true
    let timedOut = false
    let loadingTask: any = null
    const timeoutId = window.setTimeout(() => {
      if (!active) return
      timedOut = true
      try { void loadingTask?.destroy().catch(() => undefined) } catch { /* Loading may not have started. */ }
      setError('استغرق تحميل الكتاب وقتًا أطول من المتوقع.')
      setStatus('')
      setLoading(false)
    }, 25000)
    setLoading(true)
    setError('')
    setStatus('يتم تحميل كتاب الوزارة...')
    void (async () => {
      try {
        const { getDocument } = await loadPdfEngine()
        if (!active || timedOut) return
        const cachedBook = await readOfflineBook()
        if (!active || timedOut) return
        loadingTask = cachedBook
          ? getDocument({ data: new Uint8Array(cachedBook), isEvalSupported: false })
          : getDocument({
              url: BOOK_URL,
              withCredentials: false,
              isEvalSupported: false,
              disableAutoFetch: true,
              rangeChunkSize: 65536,
            })
        const document = await loadingTask.promise
        if (!active || timedOut) {
          await document.destroy()
          return
        }
        setPdfDocument(document)
        setPageCount(document.numPages)
        setPage(current => Math.min(Math.max(current, 1), document.numPages))
        setOfflineSaved(Boolean(cachedBook))
        setStatus(cachedBook ? 'الكتاب محفوظ محليًا · يعمل دون اتصال بالإنترنت' : 'الكتاب جاهز · ' + document.numPages + ' صفحة')
        if (!cachedBook && active) cacheBookInBackground()
      } catch (cause) {
        if (!active || timedOut) return
        const detail = cause instanceof Error ? cause.message : ''
        setError('تعذر جلب الكتاب من خدمة CODEVERSE. ' + detail)
        setStatus('')
      } finally {
        window.clearTimeout(timeoutId)
        if (active && !timedOut) setLoading(false)
      }
    })()
    return () => {
      active = false
      window.clearTimeout(timeoutId)
      try { renderTaskRef.current?.cancel() } catch { /* Render may already be complete. */ }
      try { void loadingTask?.destroy().catch(() => undefined) } catch { /* Loading task may already be closed. */ }
    }
  }, [loadAttempt])

  useEffect(() => {
    if (!pdfDocument || !pageContainerRef.current || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(entries => {
      const width = entries[0]?.contentRect.width
      if (typeof width === 'number' && width > 0) setContainerWidth(Math.round(width))
    })
    observer.observe(pageContainerRef.current)
    return () => observer.disconnect()
  }, [pdfDocument])

  useEffect(() => {
    if (!pdfDocument || !canvasRef.current || !pageContainerRef.current) return
    let active = true
    try { renderTaskRef.current?.cancel() } catch { /* Previous render may already be complete. */ }
    void (async () => {
      try {
        const pdfPage = await pdfDocument.getPage(page)
        if (!active || !canvasRef.current || !pageContainerRef.current) return
        const baseViewport = pdfPage.getViewport({ scale: 1 })
        const availableWidth = Math.max(280, (containerWidth || pageContainerRef.current.clientWidth) - 18)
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
  }, [pdfDocument, page, containerWidth])

  const cacheBookInBackground = () => {
    if (savingOffline || offlineSaved) return
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    if (connection?.saveData) return
    setSavingOffline(true)
    void fetchBookBytes()
      .then(bytes => saveOfflineBook(bytes))
      .then(() => {
        clearLocalBookContextIndex()
        setOfflineSaved(true)
      })
      .catch(() => undefined)
      .finally(() => setSavingOffline(false))
  }

  const downloadBookForOffline = async () => {    if (savingOffline || offlineSaved) return
    setSavingOffline(true)
    setError('')
    try {
      const bytes = await fetchBookBytes()
      await saveOfflineBook(bytes)
      clearLocalBookContextIndex()
      setOfflineSaved(true)
      setStatus('تم حفظ الكتاب على هذا الجهاز · ' + (bytes.byteLength / 1024 / 1024).toFixed(1) + ' MB · يمكنك فتحه دون إنترنت.')
    } catch (cause) {
      const detail = cause instanceof DOMException && cause.name === 'AbortError'
        ? 'انتهت مهلة تنزيل الملف.'
        : cause instanceof Error ? cause.message : 'خطأ غير معروف.'
      setError('تعذر حفظ الكتاب دون إنترنت. تحقق من الاتصال ومساحة التخزين. ' + detail)
    } finally {
      setSavingOffline(false)
    }
  }

  const importBookFromDevice = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setImportingBook(true)
    setError('')
    try {
      if (file.size < 5 || file.size > 50 * 1024 * 1024) {
        throw new Error('حجم الملف غير صالح أو يتجاوز حد التخزين المحلي البالغ 50 MB.')
      }
      const bytes = await file.arrayBuffer()
      const signature = new TextDecoder().decode(new Uint8Array(bytes, 0, 5))
      if (signature !== '%PDF-') throw new Error('الملف المحدد ليس مستند PDF صالحًا.')
      const { getDocument } = await loadPdfEngine()
      const loadingTask = getDocument({ data: new Uint8Array(bytes), isEvalSupported: false })
      const document = await loadingTask.promise
      await saveOfflineBook(bytes)
      clearLocalBookContextIndex()
      setPdfDocument(document)
      setPageCount(document.numPages)
      setPage(current => Math.min(Math.max(current, 1), document.numPages))
      setOfflineSaved(true)
      setStatus('تم استيراد الكتاب وحفظه محليًا · ' + document.numPages + ' صفحة · يعمل دون اتصال.')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'تعذر استيراد ملف الكتاب.')
    } finally {
      setImportingBook(false)
    }
  }

  const removeOfflineCopy = async () => {
    try {
      await deleteOfflineBook()
      clearLocalBookContextIndex()
      setOfflineSaved(false)
      setStatus('تم حذف النسخة المحلية. ستحتاج إلى الإنترنت لفتح الكتاب في المرة القادمة.')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'تعذر حذف النسخة المحلية.')
    }
  }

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
    {!pdfDocument && <div className="book-empty-state"><Wifi size={30}/><h3>لفتح الكتاب، استورده من جهازك</h3><p>لا يستطيع CODEVERSE تحميل نسخة الكتاب من الإنترنت الآن، ولا يوجد تحميل بديل داخل التطبيق. افتح نسخة PDF محفوظة على جهازك؛ يحفظها CODEVERSE داخل التطبيق وتعمل دون إنترنت بعد ذلك.</p>{error && <div className="bac-exam-error" role="alert">{error}</div>}<div className="book-fallback-actions"><label className="bac-inline-button book-file-import">{importingBook ? <LoaderCircle size={14} className="ai-spin"/> : <BookOpen size={14}/>} {importingBook ? 'جارٍ استيراد الكتاب...' : 'فتح نسخة PDF من الجهاز'}<input type="file" accept="application/pdf,.pdf" onChange={event => void importBookFromDevice(event)} disabled={importingBook}/></label><button type="button" className="bac-inline-button" onClick={() => { setPdfDocument(null); setLoading(true); setError(''); setLoadAttempt(value => value + 1) }}><LoaderCircle size={14}/> إعادة محاولة التحميل</button><a className="bac-inline-button" href={OFFICIAL_BOOK_PDF_URL} target="_blank" rel="noopener noreferrer"><ExternalLink size={14}/> فتح ملف PDF الرسمي</a><a className="bac-inline-button" href={OFFICIAL_BOOK_PORTAL_URL} target="_blank" rel="noopener noreferrer"><ExternalLink size={14}/> مكتبة الوزارة الرسمية</a></div></div>}
    {pdfDocument && <div className="book-viewer-content">
      <div className="book-file-bar"><span><BookOpen size={14}/>كتاب الوزارة الرسمي</span><span>{pageCount} صفحة</span>{offlineSaved ? <button type="button" className="bac-inline-button book-offline-button" onClick={() => void removeOfflineCopy()}><Trash2 size={14}/> إزالة النسخة المحلية</button> : <button type="button" className="bac-inline-button book-offline-button" onClick={() => void downloadBookForOffline()} disabled={savingOffline}>{savingOffline ? <LoaderCircle size={14} className="ai-spin"/> : <Download size={14}/>} {savingOffline ? 'جارٍ حفظ الكتاب...' : 'حفظ للعمل دون إنترنت'}</button>}</div>
      {error && pdfDocument && <div className="bac-exam-error book-offline-error" role="alert">{error}<a href={OFFICIAL_BOOK_PORTAL_URL} target="_blank" rel="noopener noreferrer">مكتبة الوزارة الرسمية</a></div>}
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
    <p className="book-local-note">اختر نسخة الكتاب التي تملكها من جهازك مرة واحدة؛ يحفظها CODEVERSE محليًا داخل التطبيق ويتيح للمساعد استرجاع المقاطع الأقرب لسؤالك. لا تُضمَّن نسخة معاد توزيعها من الكتاب داخل ملف APK.</p>
  </section>
}

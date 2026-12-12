import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { BookOpen, ChevronLeft, ChevronRight, FileUp, LoaderCircle, Search, Trash2, X } from 'lucide-react'
import { loadPdfEngine } from '../utils/pdf-engine'

type StoredBook = {
  id: 'part1'
  name: string
  blob: Blob
  size: number
  importedAt: number
}
type Props = { onClose?: () => void }

const DB_NAME = 'codeverse-local-books-v1'
const STORE_NAME = 'books'
const BOOK_ID = 'part1'
const MAX_BYTES = 80 * 1024 * 1024
const lessonPages: Array<{ id: string; label: string; page: number }> = [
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

function openBookDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) {
      reject(new Error('هذا المتصفح لا يدعم التخزين المحلي المطلوب للكتاب.'))
      return
    }
    const request = indexedDB.open(DB_NAME, 1)
    request.onupgradeneeded = () => {
      const database = request.result
      if (!database.objectStoreNames.contains(STORE_NAME)) database.createObjectStore(STORE_NAME, { keyPath: 'id' })
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('تعذر فتح مساحة حفظ الكتاب.'))
  })
}

async function saveBook(file: File): Promise<StoredBook> {
  const database = await openBookDb()
  const record: StoredBook = { id: BOOK_ID, name: file.name, blob: file, size: file.size, importedAt: Date.now() }
  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite')
    transaction.objectStore(STORE_NAME).put(record)
    transaction.oncomplete = () => resolve()
    transaction.onerror = () => reject(transaction.error ?? new Error('تعذر حفظ الكتاب في مساحة التطبيق.'))
    transaction.onabort = () => reject(transaction.error ?? new Error('تم إلغاء حفظ الكتاب.'))
  })
  database.close()
  try { await navigator.storage?.persist?.() } catch { /* Storage persistence is best-effort. */ }
  return record
}

async function loadBook(): Promise<StoredBook | null> {
  const database = await openBookDb()
  const result = await new Promise<StoredBook | null>((resolve, reject) => {
    const request = database.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).get(BOOK_ID)
    request.onsuccess = () => resolve((request.result as StoredBook | undefined) ?? null)
    request.onerror = () => reject(request.error ?? new Error('تعذر قراءة الكتاب المحفوظ.'))
  })
  database.close()
  return result
}

async function removeBook(): Promise<void> {
  const database = await openBookDb()
  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite')
    transaction.objectStore(STORE_NAME).delete(BOOK_ID)
    transaction.oncomplete = () => resolve()
    transaction.onerror = () => reject(transaction.error ?? new Error('تعذر حذف النسخة المحلية.'))
  })
  database.close()
}

export default function LocalBookViewer({ onClose }: Props) {
  const [book, setBook] = useState<StoredBook | null>(null)
  const [pdfDocument, setPdfDocument] = useState<any>(null)
  const [page, setPage] = useState(5)
  const [pageCount, setPageCount] = useState(95)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [pageText, setPageText] = useState('')
  const [searchText, setSearchText] = useState('')
  const [searchBusy, setSearchBusy] = useState(false)
  const [status, setStatus] = useState('')
  const [showLessonJump, setShowLessonJump] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pageContainerRef = useRef<HTMLDivElement>(null)
  const renderTaskRef = useRef<any>(null)
  const loadIdRef = useRef(0)

  useEffect(() => {
    let active = true
    void loadBook().then(saved => {
      if (!active) return
      setBook(saved)
      setLoading(false)
    }).catch(cause => {
      if (!active) return
      setError(cause instanceof Error ? cause.message : 'تعذر فحص الكتاب المحفوظ.')
      setLoading(false)
    })
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!book) {
      setPdfDocument(null)
      return
    }
    const loadId = ++loadIdRef.current
    let active = true
    let task: any = null
    void (async () => {
      setBusy(true)
      setError('')
      setStatus('جارٍ فتح الكتاب من التخزين المحلي...')
      try {
        const { getDocument } = await loadPdfEngine()
        const bytes = new Uint8Array(await book.blob.arrayBuffer())
        task = getDocument({ data: bytes, useWorkerFetch: false, isEvalSupported: false })
        const document = await task.promise
        if (!active || loadId !== loadIdRef.current) {
          await document.destroy()
          return
        }
        setPdfDocument(document)
        setPageCount(document.numPages)
        setPage(current => Math.min(Math.max(current, 1), document.numPages))
        setStatus('الكتاب جاهز · ' + document.numPages + ' صفحة · محفوظ على هذا الجهاز')
      } catch (cause) {
        if (!active) return
        setError(cause instanceof Error ? cause.message : 'تعذر فتح ملف PDF.')
        setStatus('')
        setBook(null)
      } finally {
        if (active) setBusy(false)
      }
    })()
    return () => {
      active = false
      try { renderTaskRef.current?.cancel() } catch { /* Render task may already be complete. */ }
      try { task?.destroy() } catch { /* Loading task may already be complete. */ }
    }
  }, [book])

  useEffect(() => {
    if (!pdfDocument || !canvasRef.current || !pageContainerRef.current) return
    let active = true
    try { renderTaskRef.current?.cancel() } catch { /* Previous page render may already be complete. */ }
    void (async () => {
      try {
        const pdfPage = await pdfDocument.getPage(page)
        if (!active || !canvasRef.current || !pageContainerRef.current) return
        const baseViewport = pdfPage.getViewport({ scale: 1 })
        const availableWidth = Math.max(280, pageContainerRef.current.clientWidth - 18)
        const ratio = window.devicePixelRatio || 1
        const scale = Math.min(2, Math.max(0.6, availableWidth / baseViewport.width))
        const viewport = pdfPage.getViewport({ scale })
        const canvas = canvasRef.current
        const context = canvas.getContext('2d')
        if (!context) throw new Error('تعذر تشغيل مساحة عرض الصفحة.')
        canvas.width = Math.ceil(viewport.width * ratio)
        canvas.height = Math.ceil(viewport.height * ratio)
        canvas.style.width = viewport.width + 'px'
        canvas.style.height = viewport.height + 'px'
        const renderTask = pdfPage.render({ canvasContext: context, viewport, transform: ratio !== 1 ? [ratio, 0, 0, ratio, 0, 0] : null })
        renderTaskRef.current = renderTask
        await renderTask.promise
        if (!active) return
        const textContent = await pdfPage.getTextContent()
        const text = textContent.items.map((item: any) => typeof item.str === 'string' ? item.str : '').filter(Boolean).join(' ')
        setPageText(text)
      } catch (cause) {
        if (!active || (cause instanceof Error && cause.name === 'RenderingCancelledException')) return
        setError(cause instanceof Error ? cause.message : 'تعذر رسم الصفحة.')
      }
    })()
    return () => {
      active = false
      try { renderTaskRef.current?.cancel() } catch { /* Render task may already be complete. */ }
    }
  }, [pdfDocument, page])

  const importFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setError('')
    if (file.size > MAX_BYTES) {
      setError('حجم الملف كبير جدًا. الحد الأقصى للاستيراد 80 MB.')
      return
    }
    const header = new Uint8Array(await file.slice(0, 5).arrayBuffer())
    if (new TextDecoder().decode(header) !== '%PDF-') {
      setError('الملف المحدد ليس ملف PDF صالحًا.')
      return
    }
    setBusy(true)
    setStatus('جارٍ حفظ الكتاب داخل مساحة التطبيق...')
    try {
      const saved = await saveBook(file)
      setBook(saved)
      setPage(5)
      setStatus('تم حفظ النسخة محليًا. لن يتم رفع ملف الكتاب إلى خادم CODEVERSE.')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'تعذر استيراد الملف.')
      setStatus('')
    } finally {
      setBusy(false)
    }
  }

  const handleRemove = async () => {
    if (!window.confirm('حذف النسخة المحفوظة من داخل CODEVERSE؟ لن يتم حذف الملف الأصلي من جهازك.')) return
    setBusy(true)
    try {
      await removeBook()
      setBook(null)
      setPdfDocument(null)
      setPage(5)
      setStatus('تم حذف النسخة المحلية من التطبيق.')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'تعذر حذف النسخة.')
    } finally {
      setBusy(false)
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
      setError(cause instanceof Error ? cause.message : 'تعذر البحث داخل الملف.')
    } finally {
      setSearchBusy(false)
    }
  }

  const goToLesson = (lessonId: string) => {
    const lesson = lessonPages.find(item => item.id === lessonId)
    if (lesson) {
      setPage(Math.min(lesson.page, pageCount))
      setShowLessonJump(false)
    }
  }

  if (loading) return <div className="book-empty-state"><LoaderCircle className="ai-spin" size={22} /> جارٍ فحص مساحة الكتاب المحلية...</div>

  return <section className="local-book-viewer" aria-label="قارئ كتاب الوزارة">
    <header className="local-book-header">
      <div className="local-book-title"><BookOpen size={21}/><div><strong>كتاب البرمجة والذكاء الاصطناعي</strong><small>PDF محلي · الجزء الأول · الترم الأول</small></div></div>
      {onClose && <button type="button" className="bac-inline-button" onClick={onClose}><X size={15}/> إغلاق</button>}
    </header>
    {!book && <div className="book-empty-state">
      <BookOpen size={35}/>
      <h3>أضف نسخة الكتاب إلى CODEVERSE</h3>
      <p>اختر ملف PDF الموجود على جهازك مرة واحدة. سيُحفظ داخل مساحة التطبيق الخاصة بهذا الجهاز فقط، ويمكن فتحه لاحقًا دون إعادة اختياره أو رفعه إلى خادم.</p>
      <button type="button" className="primary-button" onClick={() => inputRef.current?.click()} disabled={busy}><FileUp size={17}/> استيراد كتاب PDF</button>
      <input ref={inputRef} type="file" hidden accept="application/pdf,.pdf" onChange={importFile}/>
      <small>يدعم حتى 80 MB · صفحات الكتاب تُعرض من ملفك الأصلي دون نسخ نصوصه إلى قاعدة المنهج.</small>
    </div>}
    {book && <div className="book-viewer-content">
      <div className="book-file-bar"><span><BookOpen size={14}/>{book.name}</span><span>{(book.size / (1024 * 1024)).toFixed(1)} MB</span><button type="button" onClick={handleRemove} className="bac-inline-button" disabled={busy}><Trash2 size={14}/> إزالة من التطبيق</button><button type="button" onClick={() => inputRef.current?.click()} className="bac-inline-button" disabled={busy}><FileUp size={14}/> استبدال</button><input ref={inputRef} type="file" hidden accept="application/pdf,.pdf" onChange={importFile}/></div>
      <div className="book-lesson-shortcuts">
        <button type="button" className="bac-inline-button" onClick={() => setShowLessonJump(value => !value)}>الانتقال إلى درس <ChevronLeft size={14}/></button>
        {showLessonJump && <div className="book-lesson-menu">{lessonPages.map(item => <button type="button" key={item.id} onClick={() => goToLesson(item.id)}><b>{item.id}</b><span>{item.label}</span></button>)}</div>}
      </div>
      <form className="book-search-row" onSubmit={event => { event.preventDefault(); void searchBook() }}>
        <input aria-label="ابحث في نص الكتاب" value={searchText} onChange={event => setSearchText(event.target.value)} placeholder="ابحث عن مصطلح أو جملة في الكتاب..."/>
        <button type="submit" className="bac-inline-button" disabled={searchBusy || !searchText.trim()}>{searchBusy ? <LoaderCircle size={14} className="ai-spin"/> : <Search size={14}/>} بحث</button>
      </form>
      <div className="book-page-toolbar">
        <button type="button" className="bac-inline-button" disabled={page <= 1 || busy} onClick={() => setPage(value => Math.max(1, value - 1))}><ChevronRight size={16}/> السابق</button>
        <label>صفحة <input type="number" min={1} max={pageCount} value={page} onChange={event => setPage(Math.min(pageCount, Math.max(1, Number(event.target.value) || 1)))}/> من {pageCount}</label>
        <button type="button" className="bac-inline-button" disabled={page >= pageCount || busy} onClick={() => setPage(value => Math.min(pageCount, value + 1))}>التالي <ChevronLeft size={16}/></button>
      </div>
      <div className="book-page-canvas" ref={pageContainerRef}>
        {busy && <div className="book-canvas-loading"><LoaderCircle size={18} className="ai-spin"/> جارٍ تجهيز الكتاب...</div>}
        <canvas ref={canvasRef} aria-label={'صفحة ' + page}/>
      </div>
      {pageText && <details className="book-page-text"><summary>النص القابل للبحث في الصفحة الحالية</summary><p>{pageText}</p></details>}
      <p className="book-local-status">{status}</p>
    </div>}
    {error && <div className="bac-exam-error" role="alert">{error}</div>}
    <p className="book-local-note">خصوصية وحقوق: يحتفظ CODEVERSE بنسختك الشخصية على جهازك ولا يرسل ملف الكتاب إلى الخادم. احترم شروط استخدام المصدر ولا تشارك نسخة غير مصرح بإعادة توزيعها.</p>
  </section>
}

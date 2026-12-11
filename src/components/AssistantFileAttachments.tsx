import { useRef, useState, type ChangeEvent } from 'react'
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist/legacy/build/pdf.mjs'
import pdfWorkerUrl from 'pdfjs-dist/legacy/build/pdf.worker.mjs?url'
import { FileText, LoaderCircle, Paperclip, X } from 'lucide-react'

export type AssistantAttachment = {
  id: string
  name: string
  size: number
  text: string
  pages?: number
}

type Props = {
  attachments: AssistantAttachment[]
  onChange: (attachments: AssistantAttachment[]) => void
  disabled?: boolean
  onReadingChange?: (reading: boolean) => void
}

const MAX_FILES = 3
const MAX_FILE_BYTES = 40 * 1024 * 1024
const MAX_EXTRACTED_CHARS = 30000
const TEXT_EXTENSIONS = new Set(['txt', 'md', 'markdown', 'json', 'csv', 'tsv', 'html', 'htm', 'css', 'js', 'jsx', 'ts', 'tsx', 'py', 'sql', 'xml', 'yaml', 'yml', 'log', 'java', 'kt', 'c', 'cpp', 'h', 'sh', 'toml', 'ini'])

GlobalWorkerOptions.workerSrc = pdfWorkerUrl

async function readPdf(file: File): Promise<{ text: string; pages: number }> {
  const data = new Uint8Array(await file.arrayBuffer())
  const loadingTask = getDocument({ data, useWorkerFetch: false })
  const pdf = await loadingTask.promise
  try {
    const pageLimit = Math.min(pdf.numPages, 95)
    const collected: string[] = []
    for (let pageNumber = 1; pageNumber <= pageLimit; pageNumber += 1) {
      const page = await pdf.getPage(pageNumber)
      const pageText = await page.getTextContent()
      const line = pageText.items.map(item => 'str' in item && typeof item.str === 'string' ? item.str : '').filter(Boolean).join(' ')
      if (line.trim()) collected.push('صفحة ' + pageNumber + ': ' + line)
    }
    const text = collected.join('\n\n').replace(/\u0000/g, '').slice(0, MAX_EXTRACTED_CHARS)
    if (text.trim().length < 80) throw new Error('لم يُستخرج نص كافٍ من PDF. قد يكون الملف صورًا ممسوحة ضوئيًا؛ هذا الإصدار لا يحول الصور إلى نص.')
    return { text, pages: pageLimit }
  } finally {
    await loadingTask.destroy()
  }
}

async function readText(file: File): Promise<string> {
  const data = await file.arrayBuffer()
  const value = new TextDecoder('utf-8', { fatal: false }).decode(data).replace(/\u0000/g, '')
  if (!value.trim()) throw new Error('الملف فارغ أو لا يحتوي نصًا قابلًا للقراءة.')
  return value.slice(0, MAX_EXTRACTED_CHARS)
}

export default function AssistantFileAttachments({ attachments, onChange, disabled = false, onReadingChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [reading, setReading] = useState(false)
  const [error, setError] = useState('')

  const handleFiles = async (event: ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(event.target.files ?? [])
    event.target.value = ''
    if (!selected.length) return
    if (attachments.length + selected.length > MAX_FILES) {
      setError('الحد الأقصى 3 ملفات في المحادثة الحالية.')
      return
    }
    setReading(true)
    onReadingChange?.(true)
    setError('')
    const added: AssistantAttachment[] = []
    try {
      for (const file of selected) {
        if (file.size > MAX_FILE_BYTES) throw new Error(file.name + ': الحد الأقصى 40 MB للملف الواحد.')
        const extension = file.name.split('.').pop()?.toLowerCase() ?? ''
        if (extension !== 'pdf' && !TEXT_EXTENSIONS.has(extension)) throw new Error(file.name + ': نوع الملف غير مدعوم. أرفق PDF أو ملف نص أو كود.')
        const content = extension === 'pdf' ? await readPdf(file) : { text: await readText(file), pages: undefined }
        const existingLength = attachments.reduce((sum, item) => sum + item.text.length, 0) + added.reduce((sum, item) => sum + item.text.length, 0)
        if (existingLength + content.text.length > MAX_EXTRACTED_CHARS) throw new Error('إجمالي النص المستخرج تجاوز 30,000 حرف. قلل عدد الملفات أو قسم المستند.')
        added.push({ id: (globalThis.crypto?.randomUUID?.() ?? (Date.now().toString(36) + '-' + Math.random().toString(36).slice(2))), name: file.name, size: file.size, text: content.text, pages: content.pages })
      }
      onChange([...attachments, ...added])
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'تعذر قراءة الملف.')
    } finally {
      setReading(false)
      onReadingChange?.(false)
    }
  }

  return <div className="ai-file-tools">
    <div className="ai-composer-toolbar">
      <span>ملفات مرجعية</span>
      <button type="button" className="ai-attach-button" onClick={() => inputRef.current?.click()} disabled={disabled || reading || attachments.length >= MAX_FILES}>
        <Paperclip size={16}/> إرفاق ملف
      </button>
      <input ref={inputRef} type="file" hidden multiple accept=".pdf,.txt,.md,.markdown,.json,.csv,.tsv,.html,.htm,.css,.js,.jsx,.ts,.tsx,.py,.sql,.xml,.yaml,.yml,.log,.java,.kt,.c,.cpp,.h,.sh,.toml,.ini" onChange={handleFiles}/>
      <small>PDF أو نصوص أو كود · 3 ملفات · 40 MB للملف</small>
    </div>
    {attachments.length > 0 && <div className="ai-attachment-list">{attachments.map(file => <span key={file.id}><FileText size={13}/><b>{file.name}</b><small>{file.pages ? file.pages + ' صفحة' : file.text.length.toLocaleString('en-US') + ' حرف'}</small>
      <button type="button" onClick={() => onChange(attachments.filter(item => item.id !== file.id))} disabled={disabled} aria-label={'إزالة ' + file.name}><X size={13}/></button></span>)}</div>}
    {reading && <div className="ai-file-reading"><LoaderCircle size={14} className="ai-spin"/> جارٍ استخراج النص محليًا...</div>}
    {error && <p className="ai-file-error" role="alert">{error}</p>}
    <div className="ai-file-notice">يُستخرج النص محليًا (حتى 95 صفحة و30,000 حرف إجمالًا)، ثم يُرسل النص المستخرج فقط عند الإرسال. حد الملف 40 MB. ملفات PDF المصورة دون طبقة نصية غير مدعومة حاليًا.</div>
  </div>
}

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Bot, Check, CircleAlert, LoaderCircle, MessageSquare, RotateCcw, Send, ShieldCheck, Sparkles, Wifi, WifiOff } from 'lucide-react'

type Message = { role: 'user' | 'assistant'; content: string }
type HealthState = 'checking' | 'connected' | 'offline' | 'unconfigured'

const proxyUrl = ((import.meta as ImportMeta & { env: Record<string, string | undefined> }).env.VITE_AI_PROXY_URL ?? 'https://codeverse-ai-proxy.mohameddrado3.workers.dev').trim().replace(/\/+$/, '')

export default function AIAssistant() {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: 'أهلًا! أنا مساعد CODEVERSE التعليمي. أقدر أشرح مفاهيم البرمجة، أراجع كودك، وأساعدك تفهم الأخطاء خطوة بخطوة. ابعت سؤالك أو جزء الكود اللي عايز تراجعه.' },
  ])
  const [draft, setDraft] = useState('')
  const [codeContext, setCodeContext] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [health, setHealth] = useState<HealthState>(proxyUrl ? 'checking' : 'unconfigured')
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (!proxyUrl) return
    const controller = new AbortController()
    fetch(proxyUrl + '/health', { method: 'GET', signal: controller.signal })
      .then(response => response.ok ? response.json() : Promise.reject(new Error('health check failed')))
      .then(data => setHealth(data?.ok === true ? 'connected' : 'offline'))
      .catch(() => { if (!controller.signal.aborted) setHealth('offline') })
    return () => controller.abort()
  }, [])

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }) }, [messages, busy])

  const sendMessage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const text = draft.trim()
    if (!text || busy) return
    if (!proxyUrl) {
      setError('لم يتم ضبط VITE_AI_PROXY_URL. واجهة المحادثة جاهزة، لكن يجب نشر خدمة AI Proxy وضبط عنوانها أولًا.')
      return
    }
    const content = codeContext.trim()
      ? text + '\n\nالكود المرفق للمراجعة:\n' + codeContext.trim().slice(0, 12000)
      : text
    if (content.length > 14000) {
      setError('الرسالة والكود طويلان جدًا. اختصرهما ثم أعد الإرسال.')
      return
    }
    const nextMessages = [...messages, { role: 'user' as const, content }]
    setMessages(nextMessages)
    setDraft('')
    setCodeContext('')
    setError('')
    setBusy(true)
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), 60000)
    try {
      const response = await fetch(proxyUrl + '/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: nextMessages.slice(-12).map(message => ({ role: message.role, content: message.content })) }),
        signal: controller.signal,
      })
      const data = await response.json() as { response?: string; error?: string }
      if (!response.ok) throw new Error(data.error || 'تعذر الاتصال بخدمة الذكاء الاصطناعي.')
      if (!data.response?.trim()) throw new Error('الخدمة رجعت استجابة فارغة.')
      setMessages(current => [...current, { role: 'assistant', content: data.response!.slice(0, 12000) }])
      setHealth('connected')
    } catch (cause) {
      const message = cause instanceof Error && cause.name === 'AbortError'
        ? 'انتهت مهلة الطلب. جرّب مرة أخرى بعد قليل.'
        : cause instanceof Error ? cause.message : 'حدث خطأ غير معروف.'
      setError(message)
      setHealth('offline')
    } finally {
      window.clearTimeout(timeout)
      setBusy(false)
      inputRef.current?.focus()
    }
  }

  const resetChat = () => {
    setMessages([{ role: 'assistant', content: 'بدأنا محادثة جديدة. اكتب سؤالك أو أرفق الكود الذي تريد مراجعته.' }])
    setError('')
    setDraft('')
    setCodeContext('')
  }

  const healthLabel = health === 'connected' ? 'الخدمة متصلة' : health === 'checking' ? 'جارٍ فحص الاتصال' : health === 'offline' ? 'الخدمة غير متاحة' : 'لم يتم إعداد الاتصال'
  const HealthIcon = health === 'connected' ? Wifi : health === 'checking' ? LoaderCircle : WifiOff

  return (
    <section className="content-page ai-page">
      <div className="page-heading"><span className="section-kicker">CODEVERSE AI TUTOR</span><h1>مساعد الذكاء الاصطناعي<span>.</span></h1><p>مساعد تعليمي لشرح الدروس ومراجعة الأكواد وفهم رسائل الخطأ. يستخدم نموذجًا متاحًا ضمن حصة Workers AI المجانية، دون مفتاح داخل التطبيق.</p></div>
      <div className="ai-service-status">
        <div className="ai-service-indicator"><HealthIcon size={16} className={health === 'checking' ? 'ai-spin' : ''} /><span>{healthLabel}</span></div>
        <span className="ai-privacy-label"><ShieldCheck size={14} /> لا يوجد مفتاح API داخل التطبيق</span>
      </div>
      <div className="ai-chat-shell">
        <div className="ai-chat-head">
          <div className="ai-chat-avatar"><Bot size={22} /></div>
          <div><strong>CODEVERSE Tutor</strong><small>تعليم البرمجة · شرح · مراجعة كود</small></div>
          <button type="button" onClick={resetChat} className="ai-reset-button"><RotateCcw size={14} /> محادثة جديدة</button>
        </div>
        <div className="ai-messages" aria-live="polite">
          {messages.map((message, index) => <article className={'ai-message ' + message.role} key={index}>
            <div className="ai-message-icon">{message.role === 'assistant' ? <Sparkles size={15} /> : <MessageSquare size={15} />}</div>
            <div className="ai-message-body"><span>{message.role === 'assistant' ? 'CODEVERSE' : 'أنت'}</span><p>{message.content}</p></div>
          </article>)}
          {busy && <div className="ai-thinking"><LoaderCircle size={16} className="ai-spin" /> المساعد بيجهز الرد...</div>}
          <div ref={bottomRef} />
        </div>
        <form className="ai-composer" onSubmit={sendMessage}>
          <label className="ai-code-context">إرفاق كود للمراجعة (اختياري)<textarea value={codeContext} onChange={event => setCodeContext(event.target.value)} dir="ltr" spellCheck={false} placeholder="الصق الكود هنا..." rows={3} maxLength={12000} /></label>
          <div className="ai-input-row"><textarea ref={inputRef} value={draft} onChange={event => setDraft(event.target.value)} onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); event.currentTarget.form?.requestSubmit() } }} placeholder="اسأل عن مفهوم، خطأ، أو طريقة كتابة كود..." rows={2} maxLength={6000} disabled={busy} /><button type="submit" disabled={busy || !draft.trim()} aria-label="إرسال الرسالة"><Send size={18} /></button></div>
          <div className="ai-composer-foot"><span>Enter للإرسال · Shift + Enter لسطر جديد</span><span>{draft.length}/6000</span></div>
        </form>
      </div>
      {error && <div className="ai-error" role="alert"><CircleAlert size={17} /><span>{error}</span></div>}
      {health === 'unconfigured' && <div className="ai-setup-note"><CircleAlert size={18} /><div><strong>الاتصال لم يُعدّ بعد</strong><p>سيتم الاتصال بخدمة Workers AI المجانية عند توفرها. إذا تعذر الاتصال، راجع حالة الخدمة والاتصال بالإنترنت.</p></div></div>}
      <div className="ai-safety-note"><Check size={15} /> لا ترسل كلمات مرور أو مفاتيح سرية أو بيانات شخصية. قد تتم معالجة الرسائل بواسطة مزود النموذج بعد نشر الخدمة.</div>
    </section>
  )
}

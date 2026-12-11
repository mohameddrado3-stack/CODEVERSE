import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Bot, Check, CircleAlert, LoaderCircle, MessageSquare, RefreshCw, RotateCcw, Send, ShieldCheck, Sparkles, Wifi, WifiOff } from 'lucide-react'

type Message = { role: 'user' | 'assistant'; content: string }
type HealthState = 'checking' | 'connected' | 'offline' | 'unconfigured'

const proxyUrl = ((import.meta as ImportMeta & { env: Record<string, string | undefined> }).env.VITE_AI_PROXY_URL ?? 'https://codeverse-ai-proxy.mohameddrado3.workers.dev').trim().replace(/\/+$/, '')

const parseResponse = async (response: Response): Promise<{ response?: string; error?: string; ok?: boolean; model?: string }> => {
  const raw = await response.text()
  try {
    return raw ? JSON.parse(raw) as { response?: string; error?: string; ok?: boolean; model?: string } : {}
  } catch {
    throw new Error('الخادم أرسل استجابة غير مفهومة. تحقق من عنوان الخدمة أو إعدادات Cloudflare.')
  }
}

const explainStatus = (status: number, detail?: string) => {
  if (status === 403) return 'الخادم رفض عنوان التطبيق (Origin). يجب إضافة عنوان التطبيق الفعلي إلى قائمة Origins المسموح بها.'
  if (status === 404) return 'مسار خدمة المساعد غير موجود. راجع عنوان AI Proxy ومسارات /health و/chat.'
  if (status === 429) return 'وصل المساعد إلى الحد المؤقت للطلبات. انتظر دقيقة ثم أعد إرسال السؤال.'
  if (status === 502) return 'وصل السؤال إلى الخادم، لكن تشغيل نموذج الذكاء الاصطناعي فشل. راجع ربط AI والنموذج وحصة الاستخدام.'
  if (status === 503) return 'خدمة المساعد غير مكتملة الإعداد أو طبقة تحديد الطلبات غير متاحة. راجع إعدادات Worker.'
  if (status >= 500) return 'حدث خطأ في الخادم (HTTP ' + status + '). حاول مرة أخرى لاحقًا.'
  return detail || 'رفض الخادم الطلب (HTTP ' + status + ').'
}

export default function AIAssistant() {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: 'أهلًا! أنا مساعد CODEVERSE التعليمي. أقدر أشرح مفاهيم البرمجة، أراجع كودك، وأساعدك تفهم الأخطاء خطوة بخطوة. ابعت سؤالك أو جزء الكود اللي عايز تراجعه.' },
  ])
  const [draft, setDraft] = useState('')
  const [codeContext, setCodeContext] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [failedMessages, setFailedMessages] = useState<Message[] | null>(null)
  const [health, setHealth] = useState<HealthState>(proxyUrl ? 'checking' : 'unconfigured')
  const [healthDetail, setHealthDetail] = useState('فحص الاتصال لا يضمن نجاح توليد الإجابة.')
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const chatControllerRef = useRef<AbortController | null>(null)
  const healthControllerRef = useRef<AbortController | null>(null)
  const requestIdRef = useRef(0)

  const checkService = async () => {
    if (!proxyUrl) {
      setHealth('unconfigured')
      setHealthDetail('لم يتم ضبط عنوان خدمة AI Proxy.')
      return
    }
    healthControllerRef.current?.abort()
    const controller = new AbortController()
    healthControllerRef.current = controller
    const timer = window.setTimeout(() => controller.abort(), 8000)
    setHealth('checking')
    setHealthDetail('نفحص وصول التطبيق إلى خادم المساعد...')
    try {
      const response = await fetch(proxyUrl + '/health', {
        method: 'GET',
        headers: { Accept: 'application/json' },
        cache: 'no-store',
        signal: controller.signal,
      })
      const data = await parseResponse(response)
      if (!response.ok) throw new Error(explainStatus(response.status, data.error))
      if (data.ok !== true) throw new Error('الخادم استجاب، لكن نتيجة فحص الصحة غير صالحة.')
      setHealth('connected')
      setHealthDetail(data.model ? 'الخادم متاح · ' + data.model + ' · يلزم اختبار إرسال سؤال للتأكد من عمل النموذج.' : 'الخادم متاح، لكن فحص الصحة لا يختبر توليد الإجابات.')
    } catch (cause) {
      if (controller.signal.aborted) {
        setHealth('offline')
        setHealthDetail('انتهت مهلة فحص الاتصال بعد 8 ثوانٍ. تحقق من الإنترنت ثم أعد الفحص.')
      } else {
        setHealth('offline')
        setHealthDetail(cause instanceof Error ? cause.message : 'تعذر فحص خدمة المساعد.')
      }
    } finally {
      window.clearTimeout(timer)
      if (healthControllerRef.current === controller) healthControllerRef.current = null
    }
  }

  useEffect(() => {
    void checkService()
    return () => {
      requestIdRef.current += 1
      chatControllerRef.current?.abort()
      healthControllerRef.current?.abort()
    }
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, busy, error])

  const sendConversation = async (conversation: Message[]) => {
    if (!proxyUrl || busy) return
    const requestId = ++requestIdRef.current
    const controller = new AbortController()
    chatControllerRef.current?.abort()
    chatControllerRef.current = controller
    const timer = window.setTimeout(() => controller.abort(), 45000)
    setBusy(true)
    setError('')
    try {
      const response = await fetch(proxyUrl + '/chat', {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: conversation.slice(-12) }),
        cache: 'no-store',
        signal: controller.signal,
      })
      const data = await parseResponse(response)
      if (!response.ok) throw new Error(explainStatus(response.status, data.error))
      if (typeof data.response !== 'string' || !data.response.trim()) {
        throw new Error('وصل رد من الخادم لكنه لا يحتوي على إجابة. جرّب مرة أخرى.')
      }
      if (requestId !== requestIdRef.current) return
      setMessages(current => [...current, { role: 'assistant', content: data.response!.slice(0, 12000) }])
      setFailedMessages(null)
      setHealth('connected')
      setHealthDetail('وصل رد من نموذج الذكاء الاصطناعي بنجاح.')
    } catch (cause) {
      if (requestId !== requestIdRef.current) return
      const message = controller.signal.aborted
        ? 'انتهت مهلة انتظار رد المساعد بعد 45 ثانية. احتفظنا بسؤالك؛ يمكنك إعادة إرساله.'
        : cause instanceof Error ? cause.message : 'حدث خطأ غير معروف أثناء إرسال السؤال.'
      setError(message)
      setFailedMessages(conversation.slice(-12))
      setHealth('offline')
      setHealthDetail(message)
    } finally {
      window.clearTimeout(timer)
      if (requestId === requestIdRef.current) {
        chatControllerRef.current = null
        setBusy(false)
        inputRef.current?.focus()
      }
    }
  }

  const sendMessage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const text = draft.trim()
    if (!text || busy) return
    if (!proxyUrl) {
      setError('لم يتم ضبط VITE_AI_PROXY_URL. يجب إعداد خدمة AI Proxy أولًا.')
      return
    }
    const content = codeContext.trim()
      ? text + '\n\nالكود المرفق للمراجعة:\n' + codeContext.trim().slice(0, 12000)
      : text
    if (content.length > 14000) {
      setError('الرسالة والكود طويلان جدًا. اختصرهما ثم أعد الإرسال.')
      return
    }
    const nextMessages: Message[] = [...messages, { role: 'user', content }]
    setMessages(nextMessages)
    setDraft('')
    setCodeContext('')
    setFailedMessages(null)
    await sendConversation(nextMessages)
  }

  const retryLastMessage = async () => {
    if (!failedMessages || busy) return
    await sendConversation(failedMessages)
  }

  const resetChat = () => {
    requestIdRef.current += 1
    chatControllerRef.current?.abort()
    chatControllerRef.current = null
    setBusy(false)
    setMessages([{ role: 'assistant', content: 'بدأنا محادثة جديدة. اكتب سؤالك أو أرفق الكود الذي تريد مراجعته.' }])
    setFailedMessages(null)
    setError('')
    setDraft('')
    setCodeContext('')
  }

  const healthLabel = health === 'connected' ? 'الخادم متاح' : health === 'checking' ? 'جارٍ فحص الاتصال' : health === 'offline' ? 'تعذر الوصول للخادم' : 'لم يتم إعداد الاتصال'
  const HealthIcon = health === 'connected' ? Wifi : health === 'checking' ? LoaderCircle : WifiOff

  return (
    <section className="content-page ai-page">
      <div className="page-heading"><span className="section-kicker">CODEVERSE AI TUTOR</span><h1>مساعد الذكاء الاصطناعي<span>.</span></h1><p>مساعد تعليمي لشرح الدروس ومراجعة الأكواد وفهم رسائل الخطأ. تعتمد الخدمة على إعدادات Workers AI وحدود الحساب.</p></div>
      <div className="ai-service-status">
        <div className="ai-service-indicator"><HealthIcon size={16} className={health === 'checking' ? 'ai-spin' : ''} /><span>{healthLabel}</span><small className="ai-health-detail">{healthDetail}</small></div>
        <button type="button" className="ai-health-retry" onClick={() => void checkService()} disabled={health === 'checking'}><RefreshCw size={14} className={health === 'checking' ? 'ai-spin' : ''} /> إعادة فحص</button>
        <span className="ai-privacy-label"><ShieldCheck size={14} /> لا يوجد مفتاح API داخل التطبيق</span>
      </div>
      <div className="ai-chat-shell">
        <div className="ai-chat-head">
          <div className="ai-chat-avatar"><Bot size={22} /></div>
          <div><strong>CODEVERSE Tutor</strong><small>تعليم البرمجة · شرح · مراجعة كود</small></div>
          <button type="button" onClick={resetChat} className="ai-reset-button" disabled={busy}><RotateCcw size={14} /> محادثة جديدة</button>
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
      {error && <div className="ai-error" role="alert"><CircleAlert size={17} /><span>{error}</span>{failedMessages && <button type="button" className="ai-retry-button" onClick={() => void retryLastMessage()} disabled={busy}><RotateCcw size={14} /> إعادة إرسال آخر رسالة</button>}</div>}
      {health === 'unconfigured' && <div className="ai-setup-note"><CircleAlert size={18} /><div><strong>الاتصال لم يُعدّ بعد</strong><p>يجب ضبط عنوان خدمة AI Proxy قبل إرسال الرسائل. لا تضع أي مفتاح سري داخل التطبيق.</p></div></div>}
      <div className="ai-safety-note"><Check size={15} /> لا ترسل كلمات مرور أو مفاتيح سرية أو بيانات شخصية. قد تتم معالجة الرسائل بواسطة مزود النموذج بعد نشر الخدمة.</div>
    </section>
  )
}

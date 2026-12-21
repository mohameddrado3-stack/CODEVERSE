import '../styles/ai-assistant.css'
import { Fragment, useEffect, useRef, useState, type FormEvent } from 'react'
import { BookOpen, Bot, Check, CircleAlert, Copy, GraduationCap, ListChecks, LoaderCircle, Minus, Plus, Repeat2, RotateCcw, Send, ShieldCheck, Square, X } from 'lucide-react'
import { citedBookPages, openBookAt } from '../data/book-link'
import RichMessage from './RichMessage'
import { networkIsUp } from '../lib/native'
import { exportFile } from '../lib/share-file'
import { proxyUrl as getProxyUrl } from '../lib/assistantConfig'
import { AssistantFailure, FAILURE_COPY, askAssistant, type FailureKind } from '../lib/assistantClient'
import { checkAssistantHealth } from '../lib/assistant-health'
import { deleteAllThreads, deleteThread, deviceId, exportThreads, getConsent, loadThread, saveThread, setConsent, storageUsage, type Consent } from '../lib/assistantStore'

export type ChatMode = 'tutor' | 'mentor' | 'creative' | 'code-review' | 'code-review-beginner' | 'code-review-professional' | 'debug' | 'study' | 'architect' | 'file-analysis' | 'quiz'
type Message = { role: 'user' | 'assistant'; content: string; at: number; bookPages?: number[] }
// 'unknown' is the honest state before anything has been observed: /health answers ok
// even while every inference fails, so reachability is not evidence that the assistant
// works. Only a real reply proves available, and only a real failure proves busy.
type HealthState = 'unknown' | 'reachable' | 'connected' | 'offline' | 'unavailable' | 'unconfigured'

// Times and day labels follow the Arabic thread convention: Egyptian Arabic wording, Latin digits.
const clockFormat = (() => {
  try { return new Intl.DateTimeFormat('ar-EG-u-nu-latn', { hour: 'numeric', minute: '2-digit' }) } catch { return new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' }) }
})()
const dayFormat = (() => {
  try { return new Intl.DateTimeFormat('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' }) } catch { return new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) }
})()
const dayKey = (at: number) => { const date = new Date(at); return date.getFullYear() + '-' + date.getMonth() + '-' + date.getDate() }
const sameDay = (a: number, b: number) => dayKey(a) === dayKey(b)
const dayLabel = (at: number) => {
  const now = Date.now()
  if (sameDay(at, now)) return 'اليوم'
  if (sameDay(at, now - 86400000)) return 'أمس'
  return dayFormat.format(new Date(at))
}

// The thread lives on the device (IndexedDB, see lib/assistantStore), so closing the assistant and
// coming back keeps the conversation without it riding the app backup.
const WELCOME = 'أهلًا! اسألني في البرمجة والذكاء الاصطناعي أو منهج البكالوريا.'

const formatSize = (bytes: number) => bytes < 1024 * 1024 ? Math.max(1, Math.round(bytes / 1024)) + ' ك.ب' : (bytes / 1024 / 1024).toFixed(1) + ' م.ب'

// The most recent complete turns, oldest first: a turn is a learner message and the reply it got.
const historyFor = (conversation: Message[]) => {
  const turns: { role: 'user' | 'assistant'; content: string }[][] = []
  for (const message of conversation.slice(0, -1)) {
    if (message.role === 'user') turns.push([{ role: 'user', content: message.content }])
    else if (turns.length && turns[turns.length - 1].length === 1) turns[turns.length - 1].push({ role: 'assistant', content: message.content })
  }
  return turns.filter(turn => turn.length === 2).slice(-6).flat()
}

const modeOptions: { id: ChatMode; label: string; description: string }[] = [
  { id: 'tutor', label: 'شرح وتعليم', description: 'شرح متدرج وأمثلة واضحة.' },
  { id: 'mentor', label: 'المدرس الشخصي', description: 'يربط الشرح بتقدمك ويعالج المفاهيم التي تتكرر فيها الأخطاء.' },
  { id: 'creative', label: 'إبداع وأفكار', description: 'بدائل متنوعة وحلول مبتكرة.' },
  { id: 'code-review', label: 'مراجعة كود', description: 'تحليل الجودة والأخطاء والمخاطر.' },
  { id: 'code-review-beginner', label: 'مراجعة للمبتدئين', description: 'شرح كل ملاحظة بلغة بسيطة مع مثال تصحيحي.' },
  { id: 'code-review-professional', label: 'مراجعة احترافية', description: 'تحليل التعقيد والاعتمادية والأمان والصيانة.' },
  { id: 'debug', label: 'تحليل أخطاء', description: 'فرضيات تشخيص وخطوات تحقق.' },
  { id: 'study', label: 'مدرب مذاكرة', description: 'شرح ثم تدريب وأسئلة.' },
  { id: 'architect', label: 'مهندس معماري', description: 'تصميم بنية التطبيقات والواجهات وواجهات API.' },
  { id: 'file-analysis', label: 'تحليل ملفات', description: 'فهم المستندات والكود المرفق داخل نطاق CODEVERSE.' },
  { id: 'quiz', label: 'منشئ اختبارات', description: 'إنشاء أسئلة أصلية من منهج CODEVERSE.' },
]

const parseResponse = async (response: Response): Promise<{ response?: string; error?: string; ok?: boolean; model?: string; quiz?: { questions?: unknown } }> => {
  const raw = await response.text()
  try {
    return raw ? JSON.parse(raw) as { response?: string; error?: string; ok?: boolean; model?: string; quiz?: { questions?: unknown } } : {}
  } catch {
    console.warn('[assistant] unreadable response body', raw.slice(0, 200))
    throw new Error(ASSISTANT_UNAVAILABLE)
  }
}

// Every failure reads the same to the learner. The status, the reason and anything
// technical go to the console for us, never to the screen.
const ASSISTANT_UNAVAILABLE = FAILURE_COPY.server

const HEALTH_LABEL: Record<HealthState, string> = {
  unknown: '',
  reachable: 'الخادم متاح',
  connected: 'المساعد رد',
  offline: 'مفيش اتصال',
  unavailable: 'الخدمة مشغولة',
  unconfigured: 'غير مهيأ',
}

// workspaceContext is still passed by the screens but is not sent: the turn the Worker sees is
// exactly what the learner typed, and the page he is reading rides in its own page_text field.
type AIAssistantProps = { draftRequest?: { text: string; at: number }; initialMode?: ChatMode; workspaceContext?: string; heading?: string; description?: string; variant?: 'page' | 'drawer'; onClose?: () => void; storageKey?: string }

// The reader owns the book, so the two of us agree on events rather than files:
// it announces "codeverse:book-page" with { pageNumber, text } whenever the visible page
// changes, and answers "codeverse:book-page-request" with the same shape.
type BookPage = { pageNumber: number; text: string }
const BOOK_PAGE_EVENT = 'codeverse:book-page'
const BOOK_PAGE_REQUEST = 'codeverse:book-page-request'
// The Worker builds the quiz; the marking happens here, against the answer index it returns.
type QuizQuestion = { question: string; options: string[]; answerIndex: number; explanation: string }
const parseQuiz = (payload: { ok?: boolean; quiz?: { questions?: unknown } }): QuizQuestion[] | null => {
  if (payload.ok !== true) return null
  const raw = payload.quiz?.questions
  if (!Array.isArray(raw) || raw.length === 0) return null
  const cleaned = raw.slice(0, 10).map((item): QuizQuestion | null => {
    if (!item || typeof item !== 'object') return null
    const value = item as Partial<QuizQuestion>
    const question = typeof value.question === 'string' ? value.question.trim() : ''
    const options = Array.isArray(value.options) ? value.options.filter((option): option is string => typeof option === 'string' && !!option.trim()).slice(0, 4) : []
    const answerIndex = typeof value.answerIndex === 'number' && Number.isInteger(value.answerIndex) ? value.answerIndex : -1
    if (!question || options.length < 2 || answerIndex < 0 || answerIndex >= options.length) return null
    return { question, options, answerIndex, explanation: typeof value.explanation === 'string' ? value.explanation.trim() : '' }
  })
  // One broken question rejects the set: marking a half-understood quiz would mark him wrong for our bug.
  if (cleaned.some(item => item === null)) return null
  return cleaned as QuizQuestion[]
}

const readBookPage = (detail: unknown): BookPage | null => {
  if (!detail || typeof detail !== 'object') return null
  const value = detail as Partial<BookPage>
  if (typeof value.pageNumber !== 'number' || !Number.isFinite(value.pageNumber) || value.pageNumber <= 0) return null
  if (typeof value.text !== 'string' || !value.text.trim()) return null
  return { pageNumber: Math.trunc(value.pageNumber), text: value.text }
}

export default function AIAssistant({ draftRequest, initialMode = 'tutor', heading = 'مساعد الذكاء الاصطناعي', description = 'مساعد CODEVERSE للتعلم والإبداع وتحليل الملفات والبرمجة.', variant = 'page', onClose, storageKey = 'default' }: AIAssistantProps) {
  const [messages, setMessages] = useState<Message[]>(() => [{ role: 'assistant', content: WELCOME, at: Date.now() }])
  const [loaded, setLoaded] = useState(false)
  const [consent, setConsentState] = useState<Consent | null | undefined>(undefined)
  const [pendingSend, setPendingSend] = useState<(() => void) | null>(null)
  const [consentPageText, setConsentPageText] = useState(true)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [usage, setUsage] = useState<{ bytes: number; threads: number; limit: number } | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [notice, setNotice] = useState('')
  const [streamingText, setStreamingText] = useState('')
  const [failureKind, setFailureKind] = useState<FailureKind | null>(null)
  const stoppedRef = useRef(false)
  const streamedRef = useRef('')
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null)
  const [bookPage, setBookPage] = useState<BookPage | null>(null)
  const [quiz, setQuiz] = useState<{ status: 'idle' | 'loading' | 'ready' | 'unavailable'; questions: QuizQuestion[]; answers: Record<number, number>; index: number; marked: boolean }>({ status: 'idle', questions: [], answers: {}, index: 0, marked: false })
  const [draft, setDraft] = useState('')
  // A draft handed over from the editor fills the box and is never sent: the learner reads it,
  // decides, and presses send himself.
  const lastDraftRequest = useRef(0)
  useEffect(() => {
    if (!draftRequest || draftRequest.at === lastDraftRequest.current) return
    lastDraftRequest.current = draftRequest.at
    setDraft(draftRequest.text)
  }, [draftRequest])
  const [mode, setMode] = useState<ChatMode>(initialMode)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [failedMessages, setFailedMessages] = useState<Message[] | null>(null)
  const [health, setHealth] = useState<HealthState>(getProxyUrl() ? 'unknown' : 'unconfigured')
  const [healthChecking, setHealthChecking] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const chatControllerRef = useRef<AbortController | null>(null)
  const healthControllerRef = useRef<AbortController | null>(null)
  const requestIdRef = useRef(0)
  const quizRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    // A phone loses and regains a connection all day. When it comes back, forget
    // what we knew rather than announcing the assistant is fine: the next real
    // reply is what tells us.
    const forget = () => { setHealth(getProxyUrl() ? 'unknown' : 'unconfigured') }
    const onVisible = () => { if (document.visibilityState === 'visible') forget() }
    window.addEventListener('online', forget)
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      window.removeEventListener('online', forget)
      document.removeEventListener('visibilitychange', onVisible)
      requestIdRef.current += 1
      chatControllerRef.current?.abort()
      healthControllerRef.current?.abort()
      healthControllerRef.current = null
    }
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, busy, error])

  // The quiz opens under the composer, and a long result can run past the fold on a phone, so a
  // tap would look like it did nothing. It is bounded and scrolls itself: show it from the top.
  useEffect(() => {
    const panel = quizRef.current
    if (!panel) return
    const handle = requestAnimationFrame(() => {
      panel.scrollTop = 0
      panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    })
    return () => cancelAnimationFrame(handle)
  }, [quiz.status, quiz.index, quiz.marked])

  // The thread and the consent come out of IndexedDB. The composer waits for them, so a message
  // typed in the first instant cannot be written over an older thread.
  useEffect(() => {
    let cancelled = false
    void (async () => {
      const [stored, saved] = await Promise.all([loadThread(storageKey), getConsent()])
      if (cancelled) return
      if (stored) setMessages(stored)
      setConsentState(saved ?? null)
      if (saved) setConsentPageText(saved.pageText)
      setLoaded(true)
    })()
    return () => { cancelled = true }
  }, [storageKey])

  useEffect(() => {
    // A thread that is only the greeting is not a conversation: nothing is kept for it.
    if (loaded) void (messages.length > 1 ? saveThread(storageKey, messages) : deleteThread(storageKey))
  }, [messages, storageKey, loaded])

  // Whatever page the reader has open, held here so the control can send it with the question.
  useEffect(() => {
    // A malformed announcement clears what we held: sending the previous page's text while he
    // reads a different one would answer a page he is not looking at.
    const onPage = (event: Event) => setBookPage(readBookPage((event as CustomEvent).detail))
    window.addEventListener(BOOK_PAGE_EVENT, onPage)
    window.dispatchEvent(new CustomEvent(BOOK_PAGE_REQUEST))
    return () => window.removeEventListener(BOOK_PAGE_EVENT, onPage)
  }, [])

  // The composer grows with what is typed and stops at five lines.
  useEffect(() => {
    const field = inputRef.current
    if (!field) return
    field.style.height = 'auto'
    field.style.height = Math.min(field.scrollHeight, 132) + 'px'
  }, [draft])

  const sendConversation = async (conversation: Message[], pageForTurn?: BookPage | null) => {
    if (!getProxyUrl() || busy) return
    // A real inference request is stronger evidence than a health ping; prevent a late
    // health response from overwriting the result of the actual assistant request.
    healthControllerRef.current?.abort()
    healthControllerRef.current = null
    setHealthChecking(false)
    const requestId = ++requestIdRef.current
    const controller = new AbortController()
    chatControllerRef.current?.abort()
    chatControllerRef.current = controller
    stoppedRef.current = false
    streamedRef.current = ''
    setStreamingText('')
    // Waiting for the first words is allowed 45 seconds; once words are arriving, a 30 second
    // silence means the connection is stuck.
    let timer = window.setTimeout(() => controller.abort(), 45000)
    setBusy(true)
    setError('')
    setFailureKind(null)
    try {
      const currentTurn = conversation[conversation.length - 1]
      // The Worker owns the system prompt. The turn is exactly what the learner typed; the page he is
      // reading travels in its own field, capped at 8000 characters, only if he allowed it, and never
      // enters his words or history. The client sends a mode name and data, never a prompt.
      const pageTextForRequest = consent?.pageText === false ? '' : (pageForTurn?.text ?? '').trim().slice(0, 8000)
      const body = {
        mode,
        history: historyFor(conversation),
        message: currentTurn.content,
        device_id: await deviceId(),
        ...(pageTextForRequest ? { page_text: pageTextForRequest } : {}),
      }
      const answerText = await askAssistant({
        baseUrl: getProxyUrl(),
        body,
        signal: controller.signal,
        online: networkIsUp,
        onText: text => {
          window.clearTimeout(timer)
          timer = window.setTimeout(() => controller.abort(), 30000)
          streamedRef.current = text
          if (requestId === requestIdRef.current) setStreamingText(text)
        },
      })
      if (requestId !== requestIdRef.current) return
      const answer = answerText.slice(0, 24000)
      const bookPages = citedBookPages(answer)
      setMessages(current => [...current, { role: 'assistant', content: answer, at: Date.now(), ...(bookPages.length ? { bookPages } : {}) }])
      setFailedMessages(null)
      setHealth('connected')
    } catch (cause) {
      if (requestId !== requestIdRef.current) return
      if (stoppedRef.current) {
        // He pressed stop: what had arrived stays, nothing is reported as a failure.
        const partial = streamedRef.current.trim()
        if (partial) setMessages(current => [...current, { role: 'assistant', content: partial.slice(0, 24000), at: Date.now() }])
        else setFailedMessages(conversation.slice(-12))
        return
      }
      const failure = cause instanceof AssistantFailure
        ? cause
        : controller.signal.aborted
          ? new AssistantFailure('server', 'انتهت مهلة انتظار رد المساعد. احتفظنا بسؤالك؛ تقدر تعيد إرساله.')
          : new AssistantFailure(networkIsUp() ? 'server' : 'offline')
      setError(failure.message)
      setFailureKind(failure.kind)
      setFailedMessages(conversation.slice(-12))
      setHealth(failure.kind === 'offline' ? 'offline' : failure.kind === 'server' ? 'unavailable' : failure.kind === 'limit' ? 'unavailable' : 'unavailable')
    } finally {
      window.clearTimeout(timer)
      if (requestId === requestIdRef.current) {
        chatControllerRef.current = null
        setStreamingText('')
        setBusy(false)
        inputRef.current?.focus()
      }
    }
  }

  // The stop button cuts the connection; the Worker sees it close and stops its upstream request too.
  const stopAnswer = () => {
    stoppedRef.current = true
    chatControllerRef.current?.abort()
  }

  // The first message waits for his consent: what is sent, and whether the page he is reading is part of it.
  const withConsent = (action: () => void) => {
    if (consent === null) { setPendingSend(() => action); return }
    action()
  }
  const acceptConsent = async () => {
    await setConsent(consentPageText)
    setConsentState({ version: 1, pageText: consentPageText, at: Date.now() })
    const action = pendingSend
    setPendingSend(null)
    if (action) window.setTimeout(action, 0)
  }
  const changePageText = async (value: boolean) => {
    setConsentPageText(value)
    await setConsent(value)
    setConsentState({ version: 1, pageText: value, at: Date.now() })
  }
  const openSettings = async () => {
    setSettingsOpen(open => !open)
    setConfirmDelete(false)
    setNotice('')
    setUsage(await storageUsage())
  }
  const exportConversations = async () => {
    const outcome = await exportFile(await exportThreads(), 'codeverse-assistant-' + new Date().toISOString().slice(0, 10) + '.json')
    setNotice(outcome === 'failed' ? 'تعذر تصدير المحادثات من الجهاز ده.' : outcome === 'cancelled' ? '' : 'تم تصدير المحادثات.')
  }
  const deleteConversations = async () => {
    if (!confirmDelete) { setConfirmDelete(true); return }
    await deleteAllThreads()
    requestIdRef.current += 1
    chatControllerRef.current?.abort()
    setBusy(false)
    setMessages([{ role: 'assistant', content: WELCOME, at: Date.now() }])
    setFailedMessages(null)
    setError('')
    setConfirmDelete(false)
    setUsage(await storageUsage())
    setNotice('اتمسحت كل المحادثات من الجهاز.')
  }

  const sendMessage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const text = draft.trim()
    if (!text || busy) return
    if (!getProxyUrl()) {
      setError('المساعد غير متصل الآن. أعد المحاولة بعد قليل.')
      return
    }
    if (text.length > 38000) {
      setError('الرسالة طويلة جدًا. اختصرها وأرسلها على أكثر من رسالة.')
      return
    }
    const nextMessages: Message[] = [...messages, { role: 'user', content: text, at: Date.now() }]
    withConsent(() => {
      setMessages(nextMessages)
      setDraft('')
      setFailedMessages(null)
      void sendConversation(nextMessages)
    })
  }

  const checkServiceHealth = async () => {
    const baseUrl = getProxyUrl()
    if (!baseUrl || healthChecking || busy) return
    healthControllerRef.current?.abort()
    const controller = new AbortController()
    healthControllerRef.current = controller
    setHealthChecking(true)
    setHealth('unknown')
    try {
      const result = await checkAssistantHealth({
        baseUrl,
        online: networkIsUp,
        signal: controller.signal,
        timeoutMs: 8000,
      })
      if (healthControllerRef.current === controller) setHealth(result)
    } finally {
      if (healthControllerRef.current === controller) {
        healthControllerRef.current = null
        setHealthChecking(false)
      }
    }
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
    void deleteThread(storageKey)
    setMessages([{ role: 'assistant', content: 'خلّينا نبدأ محادثة جديدة. اكتب سؤالك، أو الصق الكود اللي عايز أراجعه.', at: Date.now() }])
    setFailedMessages(null)
    setError('')
    setDraft('')
    setCopiedIndex(null)
  }

  const copyReply = async (index: number, text: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text)
      } else {
        const area = document.createElement('textarea')
        area.value = text
        area.setAttribute('readonly', '')
        area.style.position = 'fixed'
        area.style.top = '-1000px'
        document.body.appendChild(area)
        area.select()
        document.execCommand('copy')
        document.body.removeChild(area)
      }
      setCopiedIndex(index)
      window.setTimeout(() => setCopiedIndex(current => (current === index ? null : current)), 1800)
    } catch {
      setError('تعذر النسخ من المتصفح. حدد نص الرد وانسخه يدويًا.')
    }
  }

  // The question that produced the reply at this position.
  const questionBefore = (index: number) => [...messages.slice(0, index)].reverse().find(item => item.role === 'user')?.content ?? ''

  // A control sends the turn it stands for, and the thread shows exactly that turn.
  const sendTurn = async (text: string, pageForTurn?: BookPage | null) => {
    if (busy) return
    const trimmed = text.trim()
    if (!trimmed) return
    if (!getProxyUrl()) {
      setError('المساعد غير متصل الآن. أعد المحاولة بعد قليل.')
      return
    }
    if (trimmed.length > 38000) {
      setError('الرسالة طويلة جدًا. اختصرها وأرسلها على أكثر من رسالة.')
      return
    }
    const next: Message[] = [...messages, { role: 'user', content: trimmed, at: Date.now() }]
    withConsent(() => {
      setMessages(next)
      setFailedMessages(null)
      setError('')
      void sendConversation(next, pageForTurn)
    })
  }

  const askAgain = async (index: number) => {
    const question = questionBefore(index)
    if (question) await sendTurn(question)
  }

  // One tap: the page he is reading travels with his question, and the question is his own
  // words or a plain request to explain the page.
  const askAboutPage = async () => {
    if (busy) return
    const page = bookPage ?? await new Promise<BookPage | null>(resolve => {
      let settled = false
      const onPage = (event: Event) => {
        const answered = readBookPage((event as CustomEvent).detail)
        if (!answered || settled) return
        settled = true
        window.removeEventListener(BOOK_PAGE_EVENT, onPage)
        resolve(answered)
      }
      window.addEventListener(BOOK_PAGE_EVENT, onPage)
      window.dispatchEvent(new CustomEvent(BOOK_PAGE_REQUEST))
      window.setTimeout(() => {
        if (settled) return
        settled = true
        window.removeEventListener(BOOK_PAGE_EVENT, onPage)
        resolve(null)
      }, 600)
    })
    if (!page) return
    if (consent?.pageText === false) { setError('أوقفت إرسال نص الصفحة. شغّله من إعدادات الخصوصية عشان أقدر أقرا الصفحة.'); return }
    setBookPage(page)
    const question = draft.trim() || 'اشرح لي الصفحة دي ببساطة.'
    setDraft('')
    await sendTurn(question, page)
  }

  const closeQuiz = () => setQuiz({ status: 'idle', questions: [], answers: {}, index: 0, marked: false })
  const markQuiz = () => setQuiz(current => ({ ...current, marked: true }))

  // Five questions on the material he is on. A missing or malformed quiz shows as unavailable:
  // nothing is marked and no error banner appears.
  const startQuiz = async () => {
    if (busy || quiz.status === 'loading') return
    const page = bookPage
    if (!page || !getProxyUrl()) return
    if (consent?.pageText === false) { setError('أوقفت إرسال نص الصفحة. شغّله من إعدادات الخصوصية عشان أعمل اختبار عليها.'); return }
    setQuiz({ status: 'loading', questions: [], answers: {}, index: 0, marked: false })
    const controller = new AbortController()
    const timer = window.setTimeout(() => controller.abort(), 45000)
    try {
      const response = await fetch(getProxyUrl() + '/chat', {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'quiz', lesson_title: 'الصفحة ' + page.pageNumber, lesson_text: page.text.trim().slice(0, 8000), history: [], device_id: await deviceId() }),
        cache: 'no-store',
        signal: controller.signal,
      })
      const payload = await parseResponse(response)
      const questions = response.ok ? parseQuiz(payload) : null
      if (!questions) { setQuiz({ status: 'unavailable', questions: [], answers: {}, index: 0, marked: false }); return }
      setQuiz({ status: 'ready', questions, answers: {}, index: 0, marked: false })
    } catch {
      setQuiz({ status: 'unavailable', questions: [], answers: {}, index: 0, marked: false })
    } finally {
      window.clearTimeout(timer)
    }
  }

  // The same question at a different depth, instead of making him retype it.
  const explainAt = async (index: number, depth: 'simpler' | 'deeper') => {
    const question = questionBefore(index)
    if (!question) return
    await sendTurn((depth === 'simpler' ? 'بسّط الشرح: ' : 'اشرح أعمق: ') + question)
  }

  return (
    <section className={variant === 'drawer' ? 'content-page ai-page ai-drawer-page' : 'content-page ai-page'}>
      <div className="page-heading"><span className="section-kicker">CODEVERSE AI TUTOR</span><h1>{heading}<span>.</span></h1><p>{description}</p></div>
      <div className="ai-chat-shell">
        <div className="ai-chat-head">
          <div className="ai-head-title">
            <strong>CODEVERSE BOT</strong>
            {health !== 'unknown' && <span className="ai-head-state" data-state={health}>{HEALTH_LABEL[health]}</span>}
          </div>
          <div className="ai-head-controls">
          {health !== 'connected' && health !== 'unconfigured' && <button type="button" className="ai-head-retry" onClick={() => void checkServiceHealth()} disabled={healthChecking || busy} title="الفحص بيأكد وصول التطبيق للخادم فقط، مش نجاح توليد إجابة من النموذج." aria-label="فحص اتصال خادم المساعد">{healthChecking ? 'جارٍ الفحص…' : health === 'offline' || health === 'unavailable' ? 'إعادة فحص الخدمة' : 'فحص الخدمة'}</button>}
          <button type="button" className="ai-privacy-button" onClick={() => void openSettings()} aria-label="إعدادات الخصوصية والمحادثات" aria-expanded={settingsOpen}><ShieldCheck size={15} /></button>
          <button type="button" className="ai-reset-button" onClick={resetChat} disabled={busy} aria-label="محادثة جديدة" title="محادثة جديدة، وبتمسح القديمة من الجهاز"><RotateCcw size={15} /></button>
          <button
            type="button"
            className="ai-quiz-button"
            onClick={() => void startQuiz()}
            disabled={busy || health === 'offline' || health === 'unavailable' || !bookPage || quiz.status === 'loading'}
            aria-label="اختبرني في اللي قريته"
            title={bookPage ? 'اختبرني في الصفحة ' + bookPage.pageNumber : 'افتح صفحة من الكتاب الأول'}
          ><GraduationCap size={15} /></button>
          <button
            type="button"
            className="ai-page-button"
            onClick={() => void askAboutPage()}
            disabled={busy || health === 'offline' || health === 'unavailable' || !bookPage}
            aria-label="اسأل عن الصفحة دي"
            title={bookPage ? 'اسأل عن الصفحة ' + bookPage.pageNumber : 'افتح صفحة من الكتاب الأول'}
          ><BookOpen size={15} /></button>
          <button
            type="button"
            className="ai-summary-button"
            onClick={() => void sendTurn('لخّص الدرس اللي خلصته في خمس نقاط قصيرة.')}
            disabled={busy || health === 'offline' || health === 'unavailable'}
            aria-label="لخّص الدرس في خمس نقاط"
            title="لخّص الدرس في خمس نقاط"
          ><ListChecks size={15} /></button>
          {onClose && <button type="button" className="ai-head-close" onClick={onClose} aria-label="إغلاق المساعد"><X size={16} /></button>}
          </div>
        </div>
        {settingsOpen && <section className="ai-privacy-panel" aria-label="الخصوصية والمحادثات">
          <label className="ai-consent-toggle"><input type="checkbox" checked={consent?.pageText ?? consentPageText} onChange={event => void changePageText(event.target.checked)} /><span>ابعت نص الصفحة اللي بقراها مع سؤالي</span></label>
          <p className="ai-privacy-note">المحادثات محفوظة على جهازك بس{usage ? '، وحجمها دلوقتي ' + formatSize(usage.bytes) + ' من ' + formatSize(usage.limit) : ''}. لو زادت عن الحد بنمسح الأقدم.</p>
          <div className="ai-privacy-actions">
            <button type="button" className="ai-quiz-secondary" onClick={() => void exportConversations()}>تصدير المحادثات</button>
            <button type="button" className={confirmDelete ? 'ai-quiz-primary ai-danger' : 'ai-quiz-secondary'} onClick={() => void deleteConversations()}>{confirmDelete ? 'أكّد مسح كل المحادثات' : 'مسح كل المحادثات'}</button>
          </div>
          {notice && <p className="ai-privacy-note" role="status">{notice}</p>}
        </section>}
        {pendingSend && <section className="ai-consent" role="dialog" aria-label="قبل ما نبدأ">
          <strong>قبل أول رسالة</strong>
          <p>هنبعت للمساعد: رسالتك، وآخر كام رسالة من المحادثة، والنمط اللي اخترته، ورقم عشوائي بيعرّف جهازك بس عشان نحسب عدد الرسائل في اليوم. المحادثة بتتحفظ على جهازك، ومابنسجلش محتواها على الخادم. وهي كمان جزء من النسخة الاحتياطية لحساب جوجل بتاعك مع تقدمك، ولما تمسح محادثة بتتمسح من الجهاز ومن النسخة الاحتياطية الجاية.</p>
          <label className="ai-consent-toggle"><input type="checkbox" checked={consentPageText} onChange={event => setConsentPageText(event.target.checked)} /><span>ابعت نص الصفحة اللي بقراها من الكتاب لما أسأل عنها</span></label>
          <p className="ai-privacy-note">تقدر تغيّر ده في أي وقت من أيقونة الخصوصية.</p>
          <div className="ai-privacy-actions">
            <button type="button" className="ai-quiz-primary" onClick={() => void acceptConsent()}>موافق وكمّل</button>
            <button type="button" className="ai-quiz-secondary" onClick={() => setPendingSend(null)}>مش دلوقتي</button>
          </div>
        </section>}
        <div className="ai-messages" aria-live="polite">
          {messages.map((message, index) => {
            const previous = messages[index - 1]
            const newDay = !previous || !sameDay(previous.at, message.at)
            return (
              <Fragment key={index}>
                {newDay && <div className="ai-day-sep">{dayLabel(message.at)}</div>}
                <article className={'ai-msg ' + message.role}>
                  {message.role === 'assistant' && <span className="ai-msg-avatar" aria-hidden="true"><Bot size={15} /></span>}
                  <div className="ai-msg-bubble">
                    {message.role === 'assistant' && <span className="ai-msg-name">CODEVERSE BOT</span>}
                    {message.role === 'assistant' ? <RichMessage text={message.content} /> : <p>{message.content}</p>}
                    {message.role === 'assistant' && message.bookPages?.length ? <div className="ai-cites"><span>من الكتاب:</span>{message.bookPages.map(page => <button type="button" className="ai-cite-chip" key={page} onClick={() => openBookAt(page)}><BookOpen size={12} /> صفحة {page}</button>)}</div> : null}
                    <div className="ai-msg-foot">
                      {message.role === 'assistant' && index > 0 && <span className="ai-msg-actions">
                        <button type="button" className="ai-msg-action" onClick={() => void copyReply(index, message.content)} aria-label="نسخ الرد">
                          {copiedIndex === index ? <Check size={12} /> : <Copy size={12} />}
                          <span>{copiedIndex === index ? 'تم النسخ' : 'نسخ'}</span>
                        </button>
                        <button type="button" className="ai-msg-action" onClick={() => void askAgain(index)} disabled={busy || health === 'offline' || health === 'unavailable'} aria-label="اسأل تاني">
                          <Repeat2 size={12} /><span>اسأل تاني</span>
                        </button>
                        <button type="button" className="ai-msg-action" onClick={() => void explainAt(index, 'simpler')} disabled={busy || health === 'offline' || health === 'unavailable'} aria-label="اشرح أبسط">
                          <Minus size={12} /><span>أبسط</span>
                        </button>
                        <button type="button" className="ai-msg-action" onClick={() => void explainAt(index, 'deeper')} disabled={busy || health === 'offline' || health === 'unavailable'} aria-label="اشرح أعمق">
                          <Plus size={12} /><span>أعمق</span>
                        </button>
                      </span>}
                      <span className="ai-msg-time">{clockFormat.format(new Date(message.at))}</span>
                    </div>
                  </div>
                </article>
              </Fragment>
            )
          })}
          {messages.length === 1 && !busy && <div className="ai-starters">
            {['اشرح لي فكرة مشروع البكالوريا', 'أنا في مرحلة اختيار الموضوع، ساعدني', 'راجع فكرتي وقول لي إيه الناقص'].map((prompt) => <button type="button" key={prompt} onClick={() => setDraft(prompt)}>{prompt}</button>)}
          </div>}
          {busy && streamingText && <article className="ai-msg assistant" data-streaming="true"><span className="ai-msg-avatar" aria-hidden="true"><Bot size={15} /></span><div className="ai-msg-bubble"><span className="ai-msg-name">CODEVERSE BOT</span><RichMessage text={streamingText} /></div></article>}
          {busy && !streamingText && <article className="ai-msg assistant"><span className="ai-msg-avatar" aria-hidden="true"><Bot size={15} /></span><div className="ai-msg-bubble ai-thinking"><LoaderCircle size={14} className="ai-spin" /> يكتب…</div></article>}
          {error && <div className="ai-error" role="alert" data-kind={failureKind ?? undefined}><CircleAlert size={17} /><span>{error}</span>{failedMessages && <button type="button" className="ai-retry-button" onClick={() => void retryLastMessage()} disabled={busy}><RotateCcw size={14} /> إعادة إرسال</button>}</div>}
          <div ref={bottomRef} />
        </div>
        {quiz.status === 'idle' && <form className="ai-composer" onSubmit={sendMessage}>
          <div className="ai-composer-row">
            <textarea
              ref={inputRef}
              value={draft}
              onChange={event => setDraft(event.target.value)}
              onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); event.currentTarget.form?.requestSubmit() } }}
              placeholder="اكتب رسالتك…"
              rows={1}
              maxLength={6000}
              disabled={busy || !loaded}
            />
            {busy
              ? <button type="button" className="ai-send ai-stop" onClick={stopAnswer} aria-label="إيقاف الرد"><Square size={16} /></button>
              : <button type="submit" className="ai-send" disabled={!loaded || !draft.trim()} aria-label="إرسال"><Send size={18} /></button>}
          </div>
          <div className="ai-composer-foot">
            <span className="ai-composer-note">لا ترسل كلمات مرور أو بيانات شخصية.</span>
            <select className="ai-mode-select" aria-label="نمط المساعدة" value={mode} onChange={event => setMode(event.target.value as ChatMode)} disabled={busy}>
              {modeOptions.map(option => <option value={option.id} key={option.id}>{option.label}</option>)}
            </select>
          </div>
        </form>}
      </div>
      {quiz.status !== 'idle' && <section ref={quizRef} className="ai-quiz" aria-live="polite" aria-label="اختبار على الصفحة">
        <div className="ai-quiz-head">
          <strong>اختبرني</strong>
          <span>{quiz.status === 'ready' ? quiz.questions.length + ' أسئلة' : quiz.status === 'loading' ? 'بنجهّز الأسئلة' : 'غير متاح'}</span>
          <button type="button" className="ai-quiz-close" onClick={closeQuiz} aria-label="إغلاق الاختبار"><X size={14} /></button>
        </div>
        {quiz.status === 'loading' && <p className="ai-quiz-note"><LoaderCircle size={14} className="ai-spin" /> لحظة، بجهّز خمس أسئلة من الصفحة اللي قريتها.</p>}
        {quiz.status === 'unavailable' && <p className="ai-quiz-note">الاختبار مش متاح دلوقتي. جرّب تاني بعد شوية.</p>}
        {quiz.status === 'ready' && !quiz.marked && (() => {
          const question = quiz.questions[quiz.index]
          const chosen = quiz.answers[quiz.index]
          const last = quiz.index === quiz.questions.length - 1
          return <div className="ai-quiz-body">
            <span className="ai-quiz-progress">سؤال {quiz.index + 1} من {quiz.questions.length}</span>
            <p className="ai-quiz-question">{question.question}</p>
            <div className="ai-quiz-options">
              {question.options.map((option, optionIndex) => <button
                type="button"
                key={optionIndex}
                className={'ai-quiz-option' + (chosen === optionIndex ? ' chosen' : '')}
                aria-pressed={chosen === optionIndex}
                onClick={() => setQuiz(current => ({ ...current, answers: { ...current.answers, [current.index]: optionIndex } }))}
              ><span>{['أ', 'ب', 'ج', 'د'][optionIndex] ?? optionIndex + 1}</span>{option}</button>)}
            </div>
            <div className="ai-quiz-actions">
              <button type="button" className="ai-quiz-secondary" onClick={() => setQuiz(current => ({ ...current, index: Math.max(0, current.index - 1) }))} disabled={quiz.index === 0}>السابق</button>
              {last
                ? <button type="button" className="ai-quiz-primary" onClick={markQuiz} disabled={Object.keys(quiz.answers).length === 0}>سلّم وشوف النتيجة</button>
                : <button type="button" className="ai-quiz-primary" onClick={() => setQuiz(current => ({ ...current, index: Math.min(current.questions.length - 1, current.index + 1) }))}>التالي</button>}
            </div>
          </div>
        })()}
        {quiz.status === 'ready' && quiz.marked && (() => {
          const right = quiz.questions.filter((question, index) => quiz.answers[index] === question.answerIndex).length
          const wrong = quiz.questions.map((question, index) => ({ question, index })).filter(({ question, index }) => quiz.answers[index] !== question.answerIndex)
          return <div className="ai-quiz-result">
            <strong>{right} من {quiz.questions.length} صح</strong>
            {wrong.length === 0
              ? <p className="ai-quiz-note">كل الإجابات صح، تمام كده.</p>
              : <ul className="ai-quiz-wrong">{wrong.map(({ question, index }) => <li key={index}>
                <b>{question.question}</b>
                <span>إجابتك: {quiz.answers[index] === undefined ? 'سايبها فاضية' : question.options[quiz.answers[index]]}</span>
                <span>الصح: {question.options[question.answerIndex]}</span>
                {question.explanation && <small>{question.explanation}</small>}
              </li>)}</ul>}
            <button type="button" className="ai-quiz-primary" onClick={closeQuiz}>تمام</button>
          </div>
        })()}
      </section>}
      {health === 'unconfigured' && <div className="ai-setup-note"><CircleAlert size={18} /><div><strong>المساعد غير متاح الآن</strong><p>أعد المحاولة بعد قليل.</p></div></div>}
    </section>
  )
}

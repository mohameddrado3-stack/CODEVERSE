import '../styles/cyber-tools.css'
import { lazy, Suspense, useMemo, useState } from 'react'
import { Braces, Check, Copy, Fingerprint, Regex, ShieldCheck, Sparkles, WandSparkles } from 'lucide-react'

type RegexMatch = { text: string; index: number; groups: string[] }

const AlgorithmVisualizer = lazy(() => import('./AlgorithmVisualizer'))

function encodeBase64(value: string): string {
  const bytes = new TextEncoder().encode(value)
  let binary = ''
  for (let offset = 0; offset < bytes.length; offset += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000))
  }
  return btoa(binary)
}

function decodeBase64(value: string): string {
  const binary = atob(value.replace(/\s+/g, ''))
  const bytes = Uint8Array.from(binary, char => char.charCodeAt(0))
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
}

export default function DeveloperTools() {
  const [pattern, setPattern] = useState('(CODE|VERSE)')
  const [flags, setFlags] = useState('gi')
  const [sample, setSample] = useState('Welcome to CODEVERSE. Learn code, review code, and build projects.')
  const [regexResult, setRegexResult] = useState<RegexMatch[] | null>(null)
  const [regexError, setRegexError] = useState('')
  const [regexBusy, setRegexBusy] = useState(false)
  const [textValue, setTextValue] = useState('مرحباً بك في CODEVERSE — مساحة المطوّر.')
  const [base64Result, setBase64Result] = useState('')
  const [base64Error, setBase64Error] = useState('')
  const [copyState, setCopyState] = useState('')
  const [uuid, setUuid] = useState('')
  const [showVisualizer, setShowVisualizer] = useState(false)
  const [mode, setMode] = useState<'encode' | 'decode'>('encode')
  const canCopy = useMemo(() => Boolean(base64Result || uuid), [base64Result, uuid])

  const testRegex = () => {
    setRegexError('')
    setRegexResult(null)
    if (!pattern.trim()) { setRegexError('اكتب تعبيرًا نمطيًا أولًا.'); return }
    if (pattern.length > 200 || sample.length > 5000) { setRegexError('الحد الأقصى 200 حرف للنمط و5000 حرف للنص.'); return }

    let worker: Worker
    try {
      worker = new Worker(new URL('../workers/regex.worker.ts', import.meta.url), { type: 'module' })
    } catch {
      setRegexError('تعذر تشغيل بيئة الفحص المعزولة في هذا المتصفح.')
      return
    }

    setRegexBusy(true)
    let settled = false
    const finish = () => {
      if (settled) return
      settled = true
      window.clearTimeout(timeout)
      worker.terminate()
      setRegexBusy(false)
    }
    const timeout = window.setTimeout(() => {
      finish()
      setRegexError('النمط استغرق وقتًا أطول من الحد الآمن. بسّطه ثم أعد المحاولة.')
    }, 1200)

    worker.onmessage = event => {
      const result = event.data as { matches?: RegexMatch[]; error?: string }
      finish()
      if (result.error) setRegexError(result.error)
      else setRegexResult(Array.isArray(result.matches) ? result.matches.slice(0, 50) : [])
    }
    worker.onerror = () => {
      finish()
      setRegexError('حدث خطأ أثناء فحص التعبير النمطي.')
    }
    worker.postMessage({ pattern, sample, flags })
  }

  const convertBase64 = () => {
    setBase64Error('')
    setBase64Result('')
    if (textValue.length > 50000) { setBase64Error('الحد الأقصى للنص هو 50,000 حرف.'); return }
    try {
      setBase64Result(mode === 'encode' ? encodeBase64(textValue) : decodeBase64(textValue))
    } catch {
      setBase64Error(mode === 'decode' ? 'النص ليس Base64 صالحًا أو لا يحتوي على UTF-8 صالح.' : 'تعذر تحويل النص.')
    }
  }

  const copyValue = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopyState('تم النسخ')
      window.setTimeout(() => setCopyState(''), 1500)
    } catch {
      setCopyState('تعذر النسخ')
      window.setTimeout(() => setCopyState(''), 1500)
    }
  }

  const createUuid = () => {
    const cryptoApi = globalThis.crypto
    if (typeof cryptoApi.randomUUID === 'function') {
      setUuid(cryptoApi.randomUUID())
      return
    }
    const bytes = cryptoApi.getRandomValues(new Uint8Array(16))
    bytes[6] = (bytes[6] & 0x0f) | 0x40
    bytes[8] = (bytes[8] & 0x3f) | 0x80
    const hex = Array.from(bytes, value => value.toString(16).padStart(2, '0')).join('')
    setUuid(`${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`)
  }

  return (
    <section className="developer-tools-extra" aria-labelledby="developer-tools-extra-title">
      <div className="developer-tools-heading"><div><span className="section-kicker">MORE DEVELOPER TOOLS</span><h2 id="developer-tools-extra-title">أدوات إضافية للمطوّر</h2><p>كل المعالجة محلية داخل المتصفح؛ لا يتم إرسال النصوص إلى خادم.</p></div><span className="local-badge"><ShieldCheck size={13} /> Local</span></div>
      <div className="developer-tools-grid">
        <article className="developer-tool-card">
          <div className="developer-tool-title"><Regex size={19} /><div><strong>Regex Tester</strong><small>اختبار التعبيرات النمطية على نص تجريبي</small></div></div>
          <label>Pattern<input value={pattern} onChange={event => setPattern(event.target.value)} maxLength={200} dir="ltr" spellCheck={false} /></label>
          <div className="developer-tool-inline"><label>Flags<input value={flags} onChange={event => setFlags(event.target.value)} maxLength={8} dir="ltr" /></label><span>g · i · m · s · u · y</span></div>
          <label>Test text<textarea value={sample} onChange={event => setSample(event.target.value)} maxLength={5000} rows={3} dir="ltr" /></label>
          <button type="button" className="secondary-button" onClick={testRegex} disabled={regexBusy}>{regexBusy ? 'Testing…' : 'Test pattern'} <Regex size={14} /></button>
          {regexError && <p className="developer-tool-error" role="alert">{regexError}</p>}
          {regexResult && <div className="developer-tool-result" role="status"><strong>{regexResult.length} match(es)</strong>{regexResult.length === 0 ? <p>No matches found.</p> : regexResult.map((match, index) => <p key={index}><code>{match.text}</code> <small>index {match.index}{match.groups.length ? ' · groups: ' + match.groups.join(', ') : ''}</small></p>)}</div>}
        </article>
        <article className="developer-tool-card">
          <div className="developer-tool-title"><Braces size={19} /><div><strong>Base64 / UTF-8</strong><small>ترميز النصوص وفكها مع دعم العربية</small></div></div>
          <div className="developer-tool-toggle"><button type="button" className={mode === 'encode' ? 'active' : ''} onClick={() => { setMode('encode'); setBase64Result(''); setBase64Error('') }}>Encode</button><button type="button" className={mode === 'decode' ? 'active' : ''} onClick={() => { setMode('decode'); setBase64Result(''); setBase64Error('') }}>Decode</button></div>
          <label>{mode === 'encode' ? 'Text to encode' : 'Base64 input'}<textarea value={textValue} onChange={event => setTextValue(event.target.value)} maxLength={50000} rows={5} dir="auto" /></label>
          <button type="button" className="secondary-button" onClick={convertBase64}><WandSparkles size={14} /> {mode === 'encode' ? 'Encode text' : 'Decode text'}</button>
          {base64Error && <p className="developer-tool-error" role="alert">{base64Error}</p>}
          {base64Result && <div className="developer-tool-result"><pre dir="auto">{base64Result}</pre><button type="button" className="copy-button" onClick={() => copyValue(base64Result)}><Copy size={13} /> {copyState || 'Copy result'}</button></div>}
        </article>
        <article className="developer-tool-card developer-tool-uuid">
          <div className="developer-tool-title"><Fingerprint size={19} /><div><strong>UUID Generator</strong><small>إنشاء معرّف فريد للاختبارات والمشاريع</small></div></div>
          <p>أنشئ UUID v4 محليًا دون اتصال بخدمة خارجية.</p>
          <button type="button" className="secondary-button" onClick={createUuid}><Sparkles size={14} /> Generate UUID</button>
          {uuid && <div className="developer-tool-result"><code dir="ltr">{uuid}</code><button type="button" className="copy-button" onClick={() => copyValue(uuid)}><Copy size={13} /> {copyState || 'Copy UUID'}</button></div>}
        </article>
      </div>
      <div className="algorithm-visualizer-launch">
        <button type="button" className="secondary-button" aria-expanded={showVisualizer} onClick={() => setShowVisualizer(value => !value)}>
          {showVisualizer ? 'إخفاء مصوّر الخوارزميات' : 'فتح مصوّر الخوارزميات'}
        </button>
      </div>
      {showVisualizer && (
        <Suspense fallback={<div className="route-loading" role="status">جارٍ تحميل مصوّر الخوارزميات...</div>}>
          <AlgorithmVisualizer />
        </Suspense>
      )}
      {canCopy && <p className="developer-tools-foot"><Check size={13} /> نتائج الأدوات تبقى داخل الصفحة ولا تُحفظ تلقائيًا.</p>}
    </section>
  )
}

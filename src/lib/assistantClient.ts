// One place that talks to the assistant Worker: streaming, the old non-streaming reply, and the
// four ways a request can fail, each with a sentence the learner can act on.
export type FailureKind = 'offline' | 'busy' | 'limit' | 'service_limit' | 'server'

export const FAILURE_COPY: Record<FailureKind, string> = {
  offline: 'مفيش اتصال بالإنترنت. اتأكد من النت وجرّب تاني.',
  busy: 'المساعد مشغول دلوقتي. استنى دقيقة وجرّب تاني.',
  limit: 'وصلت للحد المسموح من الرسائل دلوقتي. جرّب تاني بعد شوية أو بكرة.',
  // The service's daily free allowance, not the learner's own rate limit. Saying "you reached the
  // limit" here was wrong: nothing about the learner's use caused it and nothing they do fixes it.
  service_limit: 'خدمة المساعد المجانية خلصت النهارده وهترجع تاني بكرة. المشكلة مش عندك.',
  server: 'خدمة المساعد مش بترد دلوقتي. المشكلة عندنا مش في النت عندك. جرّب تاني بعد شويّة.',
}

export class AssistantFailure extends Error {
  kind: FailureKind
  constructor(kind: FailureKind, message?: string) {
    super(message ?? FAILURE_COPY[kind])
    this.name = 'AssistantFailure'
    this.kind = kind
  }
}

type ErrorPayload = { code?: string; error?: string; response?: string }

export const classifyFailure = (status: number, payload: ErrorPayload): AssistantFailure => {
  console.warn('[assistant] request failed', status, payload.code ?? '')
  if (payload.code === 'daily_limit') return new AssistantFailure('limit')
  if (payload.code === 'ai_quota_exhausted') return new AssistantFailure('service_limit', payload.error?.trim() || FAILURE_COPY.service_limit)
  if (payload.code === 'ai_busy' || status === 429) return new AssistantFailure('busy')
  if (payload.code === 'assistant_disabled' && payload.error) return new AssistantFailure('server', payload.error)
  if (status === 413) return new AssistantFailure('server', 'الرسالة أو الملفات أكبر من الحد المسموح. قلل عدد الملفات أو اختصر محتواها.')
  return new AssistantFailure('server')
}

export type AskOptions = {
  baseUrl: string
  body: Record<string, unknown>
  signal: AbortSignal
  onText?: (textSoFar: string) => void
  fetchImpl?: typeof fetch
  online?: () => boolean
}

const readJson = async (response: Response): Promise<ErrorPayload> => {
  try { return await response.json() as ErrorPayload } catch { return {} }
}

export async function askAssistant(options: AskOptions): Promise<string> {
  const doFetch = options.fetchImpl ?? fetch
  const post = async (path: string, body: Record<string, unknown>) => {
    try {
      return await doFetch(options.baseUrl + path, {
        method: 'POST',
        headers: { Accept: 'text/event-stream, application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        cache: 'no-store',
        signal: options.signal,
      })
    } catch (cause) {
      if (options.signal.aborted) throw cause
      const up = options.online ? options.online() : (typeof navigator === 'undefined' || navigator.onLine !== false)
      throw new AssistantFailure(up ? 'server' : 'offline')
    }
  }
  let response = await post('/v1/chat', { ...options.body, stream: true })
  // A Worker that predates /v1/chat answers on /chat, without streaming.
  if (response.status === 404 || response.status === 405) {
    const { stream: _stream, ...plain } = { ...options.body, stream: false }
    void _stream
    response = await post('/chat', plain)
  }
  if (!response.ok) throw classifyFailure(response.status, await readJson(response))
  const type = response.headers.get('content-type') ?? ''
  if (!/text\/event-stream/i.test(type) || !response.body) {
    const payload = await readJson(response)
    if (typeof payload.response !== 'string' || !payload.response.trim()) throw new AssistantFailure('server')
    options.onText?.(payload.response)
    return payload.response
  }
  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let text = ''
  let finalText: string | null = null
  const onAbort = () => { void reader.cancel().catch(() => undefined) }
  options.signal.addEventListener('abort', onAbort)
  try {
    for (;;) {
      let chunk: ReadableStreamReadResult<Uint8Array>
      try { chunk = await reader.read() } catch (cause) {
        if (options.signal.aborted) throw cause
        throw new AssistantFailure((options.online ? options.online() : navigator.onLine !== false) ? 'server' : 'offline')
      }
      if (chunk.done) break
      buffer += decoder.decode(chunk.value, { stream: true })
      let split = buffer.indexOf('\n\n')
      while (split >= 0) {
        const block = buffer.slice(0, split)
        buffer = buffer.slice(split + 2)
        split = buffer.indexOf('\n\n')
        const line = block.split('\n').find(item => item.startsWith('data:'))
        if (!line) continue
        let event: { delta?: string; done?: boolean; text?: string; error?: string }
        try { event = JSON.parse(line.slice(5).trim()) } catch { continue }
        if (typeof event.delta === 'string') { text += event.delta; options.onText?.(text) }
        else if (event.done && typeof event.text === 'string') { finalText = event.text; options.onText?.(event.text) }
        else if (event.error) throw new AssistantFailure('server')
      }
    }
    if (options.signal.aborted) throw new DOMException('aborted', 'AbortError')
  } finally {
    options.signal.removeEventListener('abort', onAbort)
    // Leaving early, for any reason, closes the connection and so stops the Worker's upstream call.
    try { await reader.cancel() } catch { /* already closed */ }
  }
  const answer = (finalText ?? '').trim() ? finalText! : ''
  if (!answer) throw new AssistantFailure('server')
  return answer
}

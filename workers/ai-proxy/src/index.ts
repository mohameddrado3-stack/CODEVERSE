interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

interface Env {
  AI: {
    run(model: string, input: {
      messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>
      max_tokens: number
      temperature: number
    }): Promise<unknown>
  }
  APP_ORIGINS?: string
  AI_MODEL?: string
  CHAT_RATE_LIMITER: {
    limit(input: { key: string; delta?: number }): Promise<{ success: boolean }>
  }
}

const SYSTEM_PROMPT = [
  'You are CODEVERSE, an educational programming tutor.',
  'Explain concepts accurately and step by step. Prefer clear examples and ask the learner to reason.',
  'When reviewing code, identify the exact issue and explain the correction.',
  'For cybersecurity, teach defensive concepts and safe practice only in owned or explicitly authorized labs.',
  'Do not provide instructions that facilitate unauthorized access, credential theft, malware, evasion, or harm.',
  'Do not claim code was executed or verified unless a tool actually did so.',
  'Respond in the same language as the learner. For Arabic, use clear Egyptian-friendly Modern Standard Arabic.',
].join(' ')

const readBoundedBody = async (request: Request, maxBytes: number): Promise<{ body: string } | { error: 'too-large' | 'unreadable' }> => {
  if (!request.body) return { body: '' }
  const reader = request.body.getReader()
  const chunks: Uint8Array[] = []
  let totalBytes = 0
  try {
    while (true) {
      const result = await reader.read()
      if (result.done) break
      totalBytes += result.value.byteLength
      if (totalBytes > maxBytes) {
        try { await reader.cancel() } catch { /* Preserve the size-limit result even if cancellation fails. */ }
        return { error: 'too-large' }
      }
      chunks.push(result.value)
    }
    const bytes = new Uint8Array(totalBytes)
    let offset = 0
    for (const chunk of chunks) {
      bytes.set(chunk, offset)
      offset += chunk.byteLength
    }
    return { body: new TextDecoder('utf-8', { fatal: true }).decode(bytes) }
  } catch {
    try { await reader.cancel() } catch { /* The stream may already be closed. */ }
    return { error: 'unreadable' }
  }
}

const json = (body: unknown, status = 200, origin = '') => new Response(JSON.stringify(body), {
  status,
  headers: {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
    'referrer-policy': 'no-referrer',
    'vary': 'Origin',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
    ...(origin ? {
      'access-control-allow-origin': origin,
      'access-control-allow-methods': 'POST, OPTIONS',
      'access-control-allow-headers': 'Content-Type',
      'vary': 'Origin',
    } : {}),
  },
})

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = request.headers.get('Origin') ?? ''
    const allowedOrigins = (env.APP_ORIGINS ?? 'https://floot.com,https://localhost,capacitor://localhost,http://localhost:5173,http://127.0.0.1:5173').split(',').map(value => value.trim()).filter(Boolean)
    if (!origin || !allowedOrigins.includes(origin)) return json({ error: 'Origin not allowed.' }, 403)

    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: {
          'access-control-allow-origin': origin,
          'access-control-allow-methods': 'POST, OPTIONS',
          'access-control-allow-headers': 'Content-Type',
          'access-control-max-age': '86400',
          'vary': 'Origin',
        },
      })
    }

    const url = new URL(request.url)
    if (request.method === 'GET' && url.pathname === '/health') {
      return json({ ok: true, model: env.AI_MODEL || '@cf/qwen/qwen2.5-coder-32b-instruct' }, 200, origin)
    }
    if (request.method !== 'POST' || url.pathname !== '/chat') {
      return json({ error: 'Not found.' }, 404, origin)
    }

    const clientAddress = request.headers.get('CF-Connecting-IP')?.trim() ?? ''
    if (!clientAddress || clientAddress.length > 64) {
      return json({ error: 'A valid client network address is required for rate limiting.' }, 503, origin)
    }
    try {
      const rateLimit = await env.CHAT_RATE_LIMITER.limit({ key: clientAddress })
      if (!rateLimit.success) {
        const limited = json({ error: 'Too many requests. Please try again in a minute.' }, 429, origin)
        limited.headers.set('retry-after', '60')
        return limited
      }
    } catch {
      return json({ error: 'Rate limiting is temporarily unavailable. Please retry shortly.' }, 503, origin)
    }

    const contentType = request.headers.get('content-type') ?? ''
    if (!/^application\/json(?:\s*;|$)/i.test(contentType.trim())) {
      return json({ error: 'Content-Type must be application/json.' }, 415, origin)
    }

    const declaredLength = Number(request.headers.get('content-length') ?? '0')
    if (Number.isFinite(declaredLength) && declaredLength > 120000) {
      return json({ error: 'Request is too large.' }, 413, origin)
    }

    const boundedBody = await readBoundedBody(request, 120000)
    if ('error' in boundedBody) {
      if (boundedBody.error === 'too-large') return json({ error: 'Request is too large.' }, 413, origin)
      return json({ error: 'Request body could not be read as valid UTF-8.' }, 400, origin)
    }
    const rawBody = boundedBody.body

    try {
      let body: { messages?: unknown }
      try {
        body = JSON.parse(rawBody) as { messages?: unknown }
      } catch {
        return json({ error: 'Request body must contain valid JSON.' }, 400, origin)
      }
      if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return json({ error: 'Request body must be a JSON object.' }, 400, origin)
      }
      if (!Array.isArray(body.messages) || body.messages.length < 1 || body.messages.length > 12) {
        return json({ error: 'Send between 1 and 12 messages.' }, 400, origin)
      }
      const messages: ChatMessage[] = []
      let totalLength = 0
      for (const item of body.messages) {
        if (!item || typeof item !== 'object' || !('role' in item) || !('content' in item)) {
          return json({ error: 'Invalid message format.' }, 400, origin)
        }
        const role = item.role
        const content = item.content
        if ((role !== 'user' && role !== 'assistant') || typeof content !== 'string' || !content.trim() || content.length > 14000) {
          return json({ error: 'Message role or content is invalid.' }, 400, origin)
        }
        totalLength += content.length
        if (totalLength > 24000) return json({ error: 'Conversation is too long. Start a new chat.' }, 413, origin)
        messages.push({ role, content })
      }
      if (messages[messages.length - 1].role !== 'user') {
        return json({ error: 'The last message must be from the learner.' }, 400, origin)
      }

      const result = await env.AI.run(env.AI_MODEL || '@cf/qwen/qwen2.5-coder-32b-instruct', {
        messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
        max_tokens: 1400,
        temperature: 0.35,
      })
      const answer = result && typeof result === 'object' && 'response' in result && typeof result.response === 'string'
        ? result.response
        : ''
      if (!answer.trim() || answer.length > 24000) return json({ error: 'The model returned an invalid or oversized response.' }, 502, origin)
      return json({ response: answer }, 200, origin)
    } catch {
      return json({ error: 'The AI service could not complete this request. Check the Worker model binding and service limits.' }, 502, origin)
    }
  },
}

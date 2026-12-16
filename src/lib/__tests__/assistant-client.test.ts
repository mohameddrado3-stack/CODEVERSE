import { describe, expect, it, vi } from 'vitest'
import { AssistantFailure, FAILURE_COPY, askAssistant } from '../assistantClient'
import { isWorkerAddress, loadRemoteConfig, proxyUrl, resetRemoteConfig, BUILD_PROXY_URL } from '../assistantConfig'

const sse = (events: unknown[]) => new Response(new ReadableStream({
  start(controller) {
    const enc = new TextEncoder()
    for (const e of events) controller.enqueue(enc.encode('data: ' + JSON.stringify(e) + '\n\n'))
    controller.close()
  },
}), { status: 200, headers: { 'content-type': 'text/event-stream' } })
const jsonResponse = (body: unknown, status: number) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })
const ask = (fetchImpl: typeof fetch, extra: Partial<Parameters<typeof askAssistant>[0]> = {}) =>
  askAssistant({ baseUrl: 'https://w.example', body: { mode: 'tutor', message: 'x', history: [] }, signal: new AbortController().signal, fetchImpl, online: () => true, ...extra })

describe('assistant client', () => {
  it('renders deltas as they arrive and returns the final text', async () => {
    const seen: string[] = []
    const out = await ask((async () => sse([{ delta: 'أهلا ' }, { delta: 'بيك' }, { done: true, text: 'أهلا بيك' }])) as typeof fetch, { onText: t => seen.push(t) })
    expect(seen).toEqual(['أهلا ', 'أهلا بيك', 'أهلا بيك'])
    expect(out).toBe('أهلا بيك')
  })
  it('asks for a stream on /v1/chat and sends no prompt of its own', async () => {
    const spy = vi.fn(async () => sse([{ done: true, text: 'ok' }]))
    await ask(spy as unknown as typeof fetch)
    const [url, init] = spy.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('https://w.example/v1/chat')
    const body = JSON.parse(String(init.body))
    expect(body.stream).toBe(true)
    expect(Object.keys(body).sort()).toEqual(['history', 'message', 'mode', 'stream'])
  })
  it('falls back to /chat without streaming when the Worker predates /v1', async () => {
    const calls: string[] = []
    const impl = (async (url: string, init: RequestInit) => {
      calls.push(url + ' ' + (JSON.parse(String(init.body)).stream === undefined ? 'plain' : 'stream'))
      return url.endsWith('/v1/chat') ? jsonResponse({ error: 'Not found.' }, 404) : jsonResponse({ response: 'قديم' }, 200)
    }) as unknown as typeof fetch
    expect(await ask(impl)).toBe('قديم')
    expect(calls).toEqual(['https://w.example/v1/chat stream', 'https://w.example/chat plain'])
  })
  it('maps the four failures to their own Arabic sentence', async () => {
    const kind = async (impl: typeof fetch, online = true) => { try { await ask(impl, { online: () => online }); return 'none' } catch (e) { return e instanceof AssistantFailure ? e.kind : 'other' } }
    expect(await kind((async () => { throw new TypeError('Failed to fetch') }) as unknown as typeof fetch, false)).toBe('offline')
    expect(await kind((async () => jsonResponse({ code: 'ai_busy', error: 'x' }, 503)) as unknown as typeof fetch)).toBe('busy')
    expect(await kind((async () => jsonResponse({ error: 'Too many requests.' }, 429)) as unknown as typeof fetch)).toBe('busy')
    expect(await kind((async () => jsonResponse({ code: 'daily_limit', error: 'x' }, 429)) as unknown as typeof fetch)).toBe('limit')
    expect(await kind((async () => jsonResponse({ code: 'ai_quota_exhausted', error: 'x' }, 503)) as unknown as typeof fetch)).toBe('limit')
    expect(await kind((async () => jsonResponse({ error: 'boom' }, 502)) as unknown as typeof fetch)).toBe('server')
    for (const text of Object.values(FAILURE_COPY)) expect(text).not.toMatch(/\d{3}|HTTP|worker|proxy|json/i)
  })
  it('a stream that ends without a final text is a server failure, not an empty answer', async () => {
    await expect(ask((async () => sse([{ delta: 'نص ناقص' }])) as typeof fetch)).rejects.toMatchObject({ kind: 'server' })
  })
  it('stopping closes the connection', async () => {
    const controller = new AbortController()
    let cancelled = false
    const impl = (async () => new Response(new ReadableStream({
      start(c) { c.enqueue(new TextEncoder().encode('data: {"delta":"أول"}\n\n')) },
      cancel() { cancelled = true },
    }), { status: 200, headers: { 'content-type': 'text/event-stream' } })) as unknown as typeof fetch
    const pending = ask(impl, { signal: controller.signal, onText: () => controller.abort() })
    await expect(pending).rejects.toBeDefined()
    expect(cancelled).toBe(true)
  })
})

describe('assistant config', () => {
  it('accepts only a bare https workers.dev address', () => {
    expect(isWorkerAddress('https://codeverse-ai-proxy.example.workers.dev')).toBe(true)
    for (const bad of ['http://a.workers.dev', 'https://evil.example', 'https://a.workers.dev/path', 'https://a.workers.dev.evil.com', 'https://a.workers.dev@evil.com', '']) expect(isWorkerAddress(bad)).toBe(false)
  })
  it('uses the build address, takes a valid override, ignores a bad one and a failing fetch', async () => {
    resetRemoteConfig()
    expect(proxyUrl()).toBe(BUILD_PROXY_URL)
    await loadRemoteConfig((async () => jsonResponse({ proxyUrl: 'https://evil.example' }, 200)) as unknown as typeof fetch, 'u')
    expect(proxyUrl()).toBe(BUILD_PROXY_URL)
    await loadRemoteConfig((async () => jsonResponse({ proxyUrl: 'https://new.example.workers.dev/' }, 200)) as unknown as typeof fetch, 'u')
    expect(proxyUrl()).toBe('https://new.example.workers.dev')
    await loadRemoteConfig((async () => { throw new TypeError('offline') }) as unknown as typeof fetch, 'u')
    expect(proxyUrl()).toBe('https://new.example.workers.dev')
    await loadRemoteConfig((async () => jsonResponse({ proxyUrl: '' }, 200)) as unknown as typeof fetch, 'u')
    expect(proxyUrl()).toBe(BUILD_PROXY_URL)
  })
})

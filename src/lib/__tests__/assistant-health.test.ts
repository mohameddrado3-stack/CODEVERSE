import { afterEach, describe, expect, it, vi } from 'vitest'
import { checkAssistantHealth } from '../assistant-health'

const response = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { 'content-type': 'application/json' },
})

afterEach(() => {
  vi.useRealTimers()
})

describe('assistant health check', () => {
  it('checks the health route and reports reachability without claiming the model works', async () => {
    const fetchImpl = vi.fn(async (url: string | URL | Request) => {
      expect(String(url)).toBe('https://worker.example/health')
      return response({ ok: true, model: 'configured-model' })
    }) as unknown as typeof fetch

    await expect(checkAssistantHealth({
      baseUrl: 'https://worker.example/',
      fetchImpl,
      online: () => true,
    })).resolves.toBe('reachable')
    expect(fetchImpl).toHaveBeenCalledTimes(1)
  })

  it('reports an unavailable server for a non-success HTTP response', async () => {
    await expect(checkAssistantHealth({
      baseUrl: 'https://worker.example',
      fetchImpl: (async () => response({ error: 'denied' }, 403)) as typeof fetch,
      online: () => true,
    })).resolves.toBe('unavailable')
  })

  it('rejects an invalid health payload', async () => {
    await expect(checkAssistantHealth({
      baseUrl: 'https://worker.example',
      fetchImpl: (async () => response({ status: 'ok' })) as typeof fetch,
      online: () => true,
    })).resolves.toBe('unavailable')
  })

  it('distinguishes an offline device from an unavailable service', async () => {
    await expect(checkAssistantHealth({
      baseUrl: 'https://worker.example',
      fetchImpl: (async () => { throw new TypeError('network failure') }) as typeof fetch,
      online: () => false,
    })).resolves.toBe('offline')
  })

  it('finishes on timeout instead of leaving the health check running', async () => {
    vi.useFakeTimers()
    const fetchImpl = ((_url: string | URL | Request, init?: RequestInit) => new Promise<Response>((_resolve, reject) => {
      init?.signal?.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')), { once: true })
    })) as typeof fetch

    const pending = checkAssistantHealth({
      baseUrl: 'https://worker.example',
      fetchImpl,
      online: () => true,
      timeoutMs: 8000,
    })
    await vi.advanceTimersByTimeAsync(8000)
    await expect(pending).resolves.toBe('unavailable')
  })

  it('stops when the screen cancels the check', async () => {
    const external = new AbortController()
    const fetchImpl = ((_url: string | URL | Request, init?: RequestInit) => new Promise<Response>((_resolve, reject) => {
      init?.signal?.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')), { once: true })
    })) as typeof fetch
    const pending = checkAssistantHealth({
      baseUrl: 'https://worker.example',
      fetchImpl,
      online: () => true,
      signal: external.signal,
    })
    external.abort()
    await expect(pending).resolves.toBe('unavailable')
  })
})

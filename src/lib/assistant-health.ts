export type AssistantHealth = 'reachable' | 'offline' | 'unavailable'

export type AssistantHealthOptions = {
  baseUrl: string
  fetchImpl?: typeof fetch
  online?: () => boolean
  signal?: AbortSignal
  timeoutMs?: number
}

export async function checkAssistantHealth(options: AssistantHealthOptions): Promise<AssistantHealth> {
  const fetchImpl = options.fetchImpl ?? fetch
  const controller = new AbortController()
  const timeoutMs = options.timeoutMs ?? 8000
  const abortFromCaller = () => controller.abort()

  if (options.signal?.aborted) return 'unavailable'
  options.signal?.addEventListener('abort', abortFromCaller, { once: true })
  const timer = setTimeout(() => controller.abort(), timeoutMs)

  try {
    const response = await fetchImpl(options.baseUrl.replace(/\/$/, '') + '/health', {
      method: 'GET',
      cache: 'no-store',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    })
    if (!response.ok) return options.online?.() === false ? 'offline' : 'unavailable'
    const payload: unknown = await response.json()
    if (!payload || typeof payload !== 'object' || !('ok' in payload) || payload.ok !== true) return 'unavailable'
    return 'reachable'
  } catch {
    return options.online?.() === false ? 'offline' : 'unavailable'
  } finally {
    clearTimeout(timer)
    options.signal?.removeEventListener('abort', abortFromCaller)
  }
}

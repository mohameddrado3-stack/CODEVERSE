// Where the assistant Worker lives. The address is a build variable, so a new build can point
// anywhere. A tiny file on the repository can also redirect an installed build to a new Worker
// address without a new APK: it is read once, validated hard, and ignored on any doubt.
const env = (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env ?? {}
const clean = (value: string) => value.trim().replace(/\/+$/, '')

export const BUILD_PROXY_URL = clean(env.VITE_AI_PROXY_URL ?? 'https://codeverse-ai-proxy.mohameddrado3.workers.dev')
export const REMOTE_CONFIG_URL = env.VITE_ASSISTANT_CONFIG_URL
  ?? 'https://raw.githubusercontent.com/mohameddrado3-stack/CODEVERSE/main/assistant-config.json'

// Only a Worker address is accepted, over https, with no path: a config file can move the
// assistant to another Worker, it cannot send the app's traffic anywhere else.
const WORKER_ADDRESS = /^https:\/\/[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)*\.workers\.dev$/i
export const isWorkerAddress = (value: unknown): value is string => typeof value === 'string' && WORKER_ADDRESS.test(clean(value))

let override = ''
export const proxyUrl = (): string => override || BUILD_PROXY_URL
export const resetRemoteConfig = () => { override = '' }

export async function loadRemoteConfig(fetchImpl: typeof fetch = fetch, url: string = REMOTE_CONFIG_URL, timeoutMs = 4000): Promise<string> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const response = await fetchImpl(url, { cache: 'no-store', signal: controller.signal, headers: { Accept: 'application/json' } })
    if (!response.ok) return proxyUrl()
    const payload: unknown = await response.json()
    const candidate = payload && typeof payload === 'object' ? (payload as { proxyUrl?: unknown }).proxyUrl : undefined
    if (candidate === '' || candidate === undefined) override = ''
    else if (isWorkerAddress(candidate)) override = clean(candidate)
  } catch { /* offline or unreadable: the build's own address stays */ } finally {
    clearTimeout(timer)
  }
  return proxyUrl()
}

import { afterEach, describe, expect, it, vi } from 'vitest'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.resetModules()
})

describe('assistant proxy configuration', () => {
  it('uses the configured Worker host and removes trailing slashes', async () => {
    vi.stubEnv('VITE_AI_PROXY_URL', ' https://worker.example.test/// ')
    vi.resetModules()
    const config = await import('../assistantConfig')
    expect(config.BUILD_PROXY_URL).toBe('https://worker.example.test')
    expect(config.proxyUrl()).toBe('https://worker.example.test')
  })

  it('uses the production Worker host when no build override is supplied', async () => {
    vi.stubEnv('VITE_AI_PROXY_URL', '')
    vi.resetModules()
    const config = await import('../assistantConfig')
    expect(config.BUILD_PROXY_URL).toBe('https://codeverse-ai-proxy.mohameddrado3.workers.dev')
    expect(config.proxyUrl()).toBe(config.BUILD_PROXY_URL)
  })
})

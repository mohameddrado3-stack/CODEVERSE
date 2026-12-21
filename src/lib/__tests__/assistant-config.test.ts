import { describe, expect, it } from 'vitest'
import { BUILD_PROXY_URL, proxyUrl } from '../assistantConfig'

describe('assistant proxy configuration', () => {
  it('uses the configured build host without trailing slashes', () => {
    expect(BUILD_PROXY_URL).toBe('https://codeverse-ai-proxy.mohameddrado3.workers.dev')
    expect(proxyUrl()).toBe(BUILD_PROXY_URL)
    expect(proxyUrl().endsWith('/')).toBe(false)
  })
})

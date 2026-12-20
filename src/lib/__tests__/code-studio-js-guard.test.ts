import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

describe('Code Studio JavaScript sandbox guard', () => {
  it('injects the shared network guard before learner-controlled code', () => {
    const source = readFileSync('src/components/CodeStudio.tsx', 'utf8')
    expect(source).toContain("import { JS_SANDBOX_NETWORK_GUARD } from '../lib/js-network-guard'")
    expect(source).toMatch(/const workerSource = \[\s*JS_SANDBOX_NETWORK_GUARD,/)
    expect(source.indexOf('JS_SANDBOX_NETWORK_GUARD')).toBeLessThan(source.indexOf('sourceCode,'))
  })

  it('keeps common outbound and nested-worker APIs disabled in the shared guard', () => {
    const guard = readFileSync('src/lib/js-network-guard.ts', 'utf8')
    for (const api of ['fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource', 'Worker', 'SharedWorker', 'RTCPeerConnection', 'BroadcastChannel', 'importScripts']) {
      expect(guard).toContain(api)
    }
    expect(guard).toContain("blockGlobal('fetch', networkDisabled)")
    expect(guard).toContain("blockGlobal('importScripts', importScripts)")
  })

  it('keeps the standalone lesson runner and Code Studio on the same guard', () => {
    const lessonRunner = readFileSync('src/lib/js-runner.ts', 'utf8')
    const studio = readFileSync('src/components/CodeStudio.tsx', 'utf8')
    expect(lessonRunner).toContain("import { JS_SANDBOX_NETWORK_GUARD } from './js-network-guard'")
    expect(lessonRunner).toContain('${JS_SANDBOX_NETWORK_GUARD}')
    expect(studio).toContain('JS_SANDBOX_NETWORK_GUARD,')
  })
})

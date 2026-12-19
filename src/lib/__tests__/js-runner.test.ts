import { describe, expect, it, vi } from 'vitest'
import { runJavaScript } from '../js-runner'

type FakeWorker = Worker & { emit: (data: unknown) => void }

const makeWorker = (): FakeWorker => {
  const worker = {
    onmessage: null as Worker['onmessage'],
    onerror: null as Worker['onerror'],
    terminate: vi.fn(),
    emit: (data: unknown) => {
      worker.onmessage?.call(worker as unknown as Worker, { data } as MessageEvent)
    },
  }
  return worker as unknown as FakeWorker
}

describe('local JavaScript exercise runner', () => {
  it('blocks network APIs and nested execution contexts in generated worker code', () => {
    const worker = makeWorker()
    let source = ''
    const promise = runJavaScript('console.log("hello")', {
      createWorker: value => { source = value; return worker },
    })
    expect(source).toContain("blockGlobal('fetch', networkDisabled)")
    expect(source).toContain("XMLHttpRequest")
    expect(source).toContain("WebSocket")
    expect(source).toContain("SharedWorker")
    expect(source).toContain("blockGlobal('importScripts', importScripts)")
    worker.emit({ type: 'done' })
    return expect(promise).resolves.toMatchObject({ stdout: '', error: null, timedOut: false })
  })

  it('collects console output and terminates the worker on completion', async () => {
    const worker = makeWorker()
    const promise = runJavaScript('console.log("hello")', { createWorker: () => worker })
    worker.emit({ type: 'log', value: 'hello' })
    worker.emit({ type: 'done' })
    await expect(promise).resolves.toEqual({ stdout: 'hello', error: null, timedOut: false })
    expect(worker.terminate).toHaveBeenCalledTimes(1)
  })

  it('returns learner errors without leaving a worker running', async () => {
    const worker = makeWorker()
    const promise = runJavaScript('throw new Error("test")', { createWorker: () => worker })
    worker.emit({ type: 'error', value: 'Error: test' })
    await expect(promise).resolves.toEqual({ stdout: '', error: 'Error: test', timedOut: false })
    expect(worker.terminate).toHaveBeenCalledTimes(1)
  })

  it('terminates a runaway worker when the configured time limit expires', async () => {
    const worker = makeWorker()
    const promise = runJavaScript('while (true) {}', { timeoutMs: 5, createWorker: () => worker })
    await expect(promise).resolves.toEqual({ stdout: '', error: null, timedOut: true })
    expect(worker.terminate).toHaveBeenCalledTimes(1)
  })
})

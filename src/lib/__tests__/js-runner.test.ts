import { afterEach, describe, expect, it, vi } from 'vitest'
import { runJavaScript } from '../js-runner'

type WorkerMessage = { type?: string; value?: string }

const makeWorker = () => ({
  onmessage: null as ((event: MessageEvent) => void) | null,
  onerror: null as ((event: ErrorEvent) => void) | null,
  terminate: vi.fn(),
})

const send = (worker: ReturnType<typeof makeWorker>, data: WorkerMessage | null) => {
  worker.onmessage?.({ data } as MessageEvent)
}

afterEach(() => {
  vi.useRealTimers()
})

describe('runJavaScript', () => {
  it('wraps the source in a worker, collects output, and terminates on completion', async () => {
    const worker = makeWorker()
    let source = ''
    const resultPromise = runJavaScript('console.log("hello")', {
      createWorker: value => { source = value; return worker as unknown as Worker },
    })
    expect(source).toContain('console.log("hello")')
    expect(source).toContain('unhandledrejection')
    send(worker, { type: 'log', value: 'hello' })
    send(worker, { type: 'done' })

    await expect(resultPromise).resolves.toEqual({ stdout: 'hello', error: null, timedOut: false })
    expect(worker.terminate).toHaveBeenCalledOnce()
  })

  it('joins multiple log entries and supports empty values', async () => {
    const worker = makeWorker()
    const resultPromise = runJavaScript('', { createWorker: () => worker as unknown as Worker })
    send(worker, { type: 'log', value: 'one' })
    send(worker, { type: 'log', value: 'two' })
    send(worker, { type: 'log' })
    send(worker, { type: 'done' })
    await expect(resultPromise).resolves.toMatchObject({ stdout: 'one\ntwo\n', error: null })
  })

  it('returns a worker-reported exception without losing prior output', async () => {
    const worker = makeWorker()
    const resultPromise = runJavaScript('', { createWorker: () => worker as unknown as Worker })
    send(worker, { type: 'log', value: 'before' })
    send(worker, { type: 'error', value: 'SyntaxError: invalid' })
    await expect(resultPromise).resolves.toEqual({ stdout: 'before', error: 'SyntaxError: invalid', timedOut: false })
    expect(worker.terminate).toHaveBeenCalledOnce()
  })

  it('handles worker errors with and without an event message', async () => {
    const worker = makeWorker()
    const resultPromise = runJavaScript('', { createWorker: () => worker as unknown as Worker })
    worker.onerror?.({ message: 'worker failed' } as ErrorEvent)
    await expect(resultPromise).resolves.toMatchObject({ error: 'خطأ في العامل: worker failed', timedOut: false })
    expect(worker.terminate).toHaveBeenCalledOnce()

    const emptyWorker = makeWorker()
    const emptyPromise = runJavaScript('', { createWorker: () => emptyWorker as unknown as Worker })
    emptyWorker.onerror?.({ message: '' } as ErrorEvent)
    await expect(emptyPromise).resolves.toMatchObject({ error: 'خطأ في العامل: خطأ غير معروف', timedOut: false })
  })

  it('turns worker construction failures into a result instead of rejecting', async () => {
    await expect(runJavaScript('', {
      createWorker: () => { throw new Error('blocked') },
    })).resolves.toMatchObject({ stdout: '', error: 'تعذر تشغيل الكود داخل عامل معزول: blocked', timedOut: false })

    await expect(runJavaScript('', {
      createWorker: () => { throw 'no worker' },
    })).resolves.toMatchObject({ stdout: '', error: 'تعذر تشغيل الكود داخل عامل معزول: خطأ غير معروف', timedOut: false })
  })

  it('reports a timeout and preserves output printed before the deadline', async () => {
    vi.useFakeTimers()
    const worker = makeWorker()
    const resultPromise = runJavaScript('', {
      timeoutMs: 25,
      createWorker: () => worker as unknown as Worker,
    })
    send(worker, { type: 'log', value: 'still visible' })
    await vi.advanceTimersByTimeAsync(25)
    await expect(resultPromise).resolves.toEqual({ stdout: 'still visible', error: null, timedOut: true })
    expect(worker.terminate).toHaveBeenCalledOnce()
  })

  it('caps message size and total output', async () => {
    const worker = makeWorker()
    const resultPromise = runJavaScript('', { createWorker: () => worker as unknown as Worker })
    const longMessage = 'x'.repeat(5000)
    send(worker, { type: 'log', value: longMessage })
    expect((await Promise.resolve()).constructor).toBe(Promise)
    for (let index = 0; index < 16; index += 1) send(worker, { type: 'log', value: longMessage })
    const result = await resultPromise
    expect(result.timedOut).toBe(false)
    expect(result.error).toBe('المخرجات تجاوزت الحد المسموح.')
    expect(result.stdout.length).toBeGreaterThan(60000)
    expect(worker.terminate).toHaveBeenCalledOnce()
  })

  it('ignores unknown message types until a terminal event arrives', async () => {
    const worker = makeWorker()
    const resultPromise = runJavaScript('', { createWorker: () => worker as unknown as Worker })
    send(worker, { type: 'ready', value: 'ignored' })
    send(worker, null)
    send(worker, { type: 'done' })
    await expect(resultPromise).resolves.toEqual({ stdout: '', error: null, timedOut: false })
  })
})

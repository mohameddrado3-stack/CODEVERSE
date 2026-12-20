// Running the learner's JavaScript in a Worker with a time limit.
import { JS_SANDBOX_NETWORK_GUARD } from './js-network-guard'
//
// It used to live inside the sandboxed preview frame, which has an opaque origin; Chrome refuses to
// start a blob Worker from one, so nothing ran at all. The worker is created on the app's own page,
// has no DOM, and is terminated when the time limit passes or the learner stops it.

export type RunResult = { stdout: string; error: string | null; timedOut: boolean }

export type RunOptions = {
  timeoutMs?: number
  // A seam for tests: anything with the Worker shape.
  createWorker?: (source: string) => Worker
}

const WORKER_BODY = `
${JS_SANDBOX_NETWORK_GUARD}
const format = value => { try { return typeof value === 'string' ? value : JSON.stringify(value) ?? String(value) } catch { return String(value) } }
const emit = (level, values) => self.postMessage({ type: 'log', value: level + values.map(format).join(' ') })
const console = { log: (...v) => emit('', v), info: (...v) => emit('', v), warn: (...v) => emit('WARN: ', v), error: (...v) => emit('ERROR: ', v) }
self.addEventListener('unhandledrejection', event => self.postMessage({ type: 'error', value: 'Unhandled rejection: ' + String(event.reason) }))
`

const wrap = (code: string): string => `${WORKER_BODY}
;(async () => { try {
${code}
self.postMessage({ type: 'done' })
} catch (error) { self.postMessage({ type: 'error', value: error && error.name ? error.name + ': ' + error.message : String(error) }) } })()
`

export const runJavaScript = (code: string, options: RunOptions = {}): Promise<RunResult> => {
  const timeoutMs = options.timeoutMs ?? 4000
  const factory = options.createWorker ?? ((source: string) => {
    const url = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }))
    try {
      return new Worker(url)
    } finally {
      URL.revokeObjectURL(url)
    }
  })
  return new Promise<RunResult>(resolve => {
    let worker: Worker
    try {
      worker = factory(wrap(code))
    } catch (error) {
      resolve({ stdout: '', error: 'تعذر تشغيل الكود داخل عامل معزول: ' + (error instanceof Error ? error.message : 'خطأ غير معروف'), timedOut: false })
      return
    }
    let stdout = ''
    let settled = false
    const finish = (result: RunResult) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      try { worker.terminate() } catch { /* already gone */ }
      resolve({ ...result, stdout })
    }
    const timer = setTimeout(() => finish({ stdout, error: null, timedOut: true }), timeoutMs)
    worker.onmessage = event => {
      const data = (event.data ?? {}) as { type?: string; value?: string }
      if (data.type === 'log') {
        stdout += (stdout ? '\n' : '') + String(data.value ?? '').slice(0, 4000)
        if (stdout.length > 60000) finish({ stdout, error: 'المخرجات تجاوزت الحد المسموح.', timedOut: false })
        return
      }
      if (data.type === 'error') { finish({ stdout, error: String(data.value ?? 'خطأ'), timedOut: false }); return }
      if (data.type === 'done') finish({ stdout, error: null, timedOut: false })
    }
    worker.onerror = event => finish({ stdout, error: 'خطأ في العامل: ' + (event.message || 'خطأ غير معروف'), timedOut: false })
  })
}

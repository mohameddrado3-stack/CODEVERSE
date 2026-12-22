import { formatPythonRuntimeError } from '../lib/python-runtime'
import { loadPyodide } from 'pyodide'

type RunRequest = { type: 'run'; code: string }
type WorkerMessage =
  | { type: 'loading' }
  | { type: 'ready'; version: string }
  | { type: 'running' }
  | { type: 'complete'; stdout: string; stderr: string; result: string }
  | { type: 'error'; message: string }

type WorkerScope = {
  onmessage: ((event: MessageEvent<RunRequest>) => void) | null
  postMessage: (message: WorkerMessage) => void
  location: Location
}

const scope = self as unknown as WorkerScope
const MAX_CODE_LENGTH = 50000
const MAX_OUTPUT_LENGTH = 20000

let runtimePromise: ReturnType<typeof loadPyodide> | null = null
let running = false

const getRuntime = () => {
  if (!runtimePromise) {
    const indexURL = new URL('/assets/pyodide/node_modules/pyodide/', scope.location.origin).href
    runtimePromise = loadPyodide({ indexURL })
  }
  return runtimePromise
}

const disableExternalNetwork = () => {
  const blocked = ['fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource']
  for (const key of blocked) {
    try {
      Object.defineProperty(globalThis, key, {
        value: undefined,
        configurable: false,
        writable: false,
      })
    } catch {
      Reflect.set(globalThis, key, undefined)
    }
  }
}

scope.onmessage = async event => {
  if (!event.data || event.data.type !== 'run' || running) return
  const code = typeof event.data.code === 'string' ? event.data.code : ''
  if (!code.trim()) {
    scope.postMessage({ type: 'error', message: 'اكتب كود Python أولًا.' })
    return
  }
  if (code.length > MAX_CODE_LENGTH) {
    scope.postMessage({ type: 'error', message: 'حجم الكود أكبر من 50,000 حرف.' })
    return
  }

  running = true
  try {
    scope.postMessage({ type: 'loading' })
    const pyodide = await getRuntime()
    disableExternalNetwork()
    scope.postMessage({ type: 'ready', version: pyodide.version })

    let outputSize = 0
    const stdout: string[] = []
    const stderr: string[] = []
    const capture = (target: string[], value: string) => {
      if (outputSize >= MAX_OUTPUT_LENGTH) return
      const text = String(value)
      const chunk = text.slice(0, MAX_OUTPUT_LENGTH - outputSize)
      target.push(chunk)
      outputSize += chunk.length
    }

    pyodide.setStdout({ batched: value => capture(stdout, value) })
    pyodide.setStderr({ batched: value => capture(stderr, value) })
    scope.postMessage({ type: 'running' })

    const result = await pyodide.runPythonAsync(code)
    let resultText = ''
    if (result !== undefined && result !== null) {
      resultText = String(result)
      if (typeof result === 'object' && 'destroy' in result && typeof result.destroy === 'function') {
        result.destroy()
      }
    }

    scope.postMessage({
      type: 'complete',
      stdout: stdout.join(''),
      stderr: stderr.join(''),
      result: resultText.slice(0, 4000),
    })
  } catch (error) {
    scope.postMessage({
      type: 'error',
      message: formatPythonRuntimeError(error),
    })
  } finally {
    running = false
  }
}

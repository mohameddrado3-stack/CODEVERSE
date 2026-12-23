import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const read = path => readFileSync(join(process.cwd(), path), 'utf8')
const studio = read('src/components/CodeStudio.tsx')
const pyWorker = read('src/workers/python.worker.ts')
const previewHost = read('public/preview-host.html')
const zip = read('src/lib/studio-export.ts')
const pythonErrors = read('src/lib/python-runtime.ts')
const failures = []
const check = (condition, message) => { if (!condition) failures.push(message) }

check(/sandbox="allow-scripts"/.test(studio), 'The project preview must run with allow-scripts only.')
check(!/sandbox="[^"]*allow-same-origin/.test(studio), 'The project preview must never gain allow-same-origin.')
check(/connect-src 'none'/.test(previewHost), 'The preview host CSP must block all network connections.')
check(/frame-src 'none'/.test(previewHost) && /form-action 'none'/.test(previewHost), 'The preview host must block nested frames and form submissions.')
check(/new Worker\(new URL\('\.\.\/workers\/python\.worker\.ts'/.test(studio), 'Python execution must use a dedicated Worker.')
check(/new Worker\(url\)/.test(studio), 'JavaScript execution must use a Worker, not the UI thread.')
check(/window\.setTimeout\(\(\) => finish\([^;]+, 4000\)/.test(studio), 'JavaScript execution must have a four-second timeout.')
check(/window\.setTimeout\(\(\) => finish\([^;]+, true\), 4500\)/.test(studio), 'Python execution must have a 4.5-second timeout and terminate its Worker.')
check(/worker\.terminate\(\)/.test(studio) && /pythonWorkerRef\.current\?\.terminate\(\)/.test(studio), 'Stop/unmount must terminate code Workers.')
check(/const OUTPUT_LIMIT = 60000/.test(studio), 'JavaScript console output must remain bounded.')
check(/MAX_CODE_LENGTH = 50000/.test(pyWorker) && /MAX_OUTPUT_LENGTH = 20000/.test(pyWorker), 'Python input and output must remain bounded.')
check(/new URL\('\/assets\/pyodide\/node_modules\/pyodide\/'/.test(pyWorker), 'Pyodide must load from the app-bundled local runtime.')
check(/disableExternalNetwork/.test(pyWorker), 'The Python runtime must block external network APIs.')
check(/ModuleNotFoundError|No module named/.test(pythonErrors), 'Offline Python package errors must be user-readable.')
check(/MAX_ZIP_FILES = 50/.test(zip) && /MAX_ZIP_FILE_BYTES = 1_000_000/.test(zip) && /MAX_ZIP_TOTAL_BYTES = 10 \* 1024 \* 1024/.test(zip), 'ZIP exports must enforce entry and size limits.')
check(/segment === '\.\.'/ .test(zip) && /path\.includes\('\\\\'\)/.test(zip), 'ZIP exports must reject traversal and Windows path separators.')
check(/toLocaleLowerCase\('en-US'\)/.test(zip), 'ZIP exports must reject duplicate names across case-insensitive platforms.')
check(/codeverse-zip|real archiver|unzip/.test(read('src/lib/__tests__/studio-export.test.ts')), 'A real ZIP extraction test must remain in the test suite.')

if (failures.length) {
  for (const failure of failures) console.error('CODESTUDIO SAFETY ERROR: ' + failure)
  process.exitCode = 1
} else {
  console.log('CodeStudio safety invariants verified: isolated previews, blocked network, bounded/terminable execution, local Python runtime, offline package messaging, and safe ZIP export.')
}

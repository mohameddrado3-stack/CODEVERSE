import { access, readdir, stat } from 'node:fs/promises'
import { join, resolve } from 'node:path'

const runtimeDirectory = resolve('dist/assets/pyodide')
const requiredFiles = [
  'pyodide.mjs',
  'pyodide.asm.mjs',
  'pyodide.asm.wasm',
  'python_stdlib.zip',
  'pyodide-lock.json',
]

const missing = []
let totalBytes = 0
for (const file of requiredFiles) {
  const path = join(runtimeDirectory, file)
  try {
    await access(path)
    const details = await stat(path)
    if (!details.isFile() || details.size === 0) missing.push(file + ' (empty or not a file)')
    else totalBytes += details.size
  } catch {
    missing.push(file)
  }
}

if (missing.length) {
  throw new Error('The offline Python runtime is incomplete in dist/assets/pyodide: ' + missing.join(', '))
}

const entries = await readdir(runtimeDirectory)
const megabytes = (totalBytes / 1024 / 1024).toFixed(1)
console.log('Offline Python runtime verified: ' + requiredFiles.length + ' required files, ' + megabytes + ' MB, ' + entries.length + ' total entries.')

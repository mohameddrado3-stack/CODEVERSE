import { access, readdir, stat } from 'node:fs/promises'
import { join, resolve } from 'node:path'

const runtimeDirectory = resolve('dist/assets/pyodide/node_modules/pyodide')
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
  const discovered = []
  const walk = async (directory, prefix = '') => {
    let entries = []
    try { entries = await readdir(directory, { withFileTypes: true }) } catch { return }
    for (const entry of entries) {
      const relative = join(prefix, entry.name)
      if (entry.isDirectory()) await walk(join(directory, entry.name), relative)
      else discovered.push(relative)
    }
  }
  await walk(resolve('dist/assets/pyodide'))
  throw new Error(
    'The offline Python runtime is incomplete in ' + runtimeDirectory + '. Missing: ' +
    missing.join(', ') + '. Files copied by Vite: ' + (discovered.slice(0, 80).join(', ') || '(none)'),
  )
}

const entries = await readdir(runtimeDirectory)
const megabytes = (totalBytes / 1024 / 1024).toFixed(1)
console.log('Offline Python runtime verified: ' + requiredFiles.length + ' required files, ' + megabytes + ' MB, ' + entries.length + ' runtime entries.')

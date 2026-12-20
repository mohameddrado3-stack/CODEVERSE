import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { getPyodideIndexUrl, PYODIDE_ASSET_PATH } from '../python-runtime-config'

describe('offline Pyodide runtime configuration', () => {
  it('resolves to the same-origin bundled directory on web and Capacitor origins', () => {
    const path = '/assets/pyodide/node_modules/pyodide/'
    expect(getPyodideIndexUrl('https://codeverse.example')).toBe('https://codeverse.example' + path)
    expect(getPyodideIndexUrl('http://localhost')).toBe('http://localhost' + path)
    expect(getPyodideIndexUrl('capacitor://localhost')).toBe('capacitor://localhost' + path)
  })

  it('keeps the Worker path aligned with Vite static-copy destination', () => {
    const worker = readFileSync('src/workers/python.worker.ts', 'utf8')
    const vite = readFileSync('vite.config.ts', 'utf8')
    const verifier = readFileSync('scripts/verify-python-runtime.mjs', 'utf8')
    const pkg = JSON.parse(readFileSync('package.json', 'utf8')) as { scripts: { build: string } }

    expect(worker).toContain('getPyodideIndexUrl(scope.location.origin)')
    expect(vite).toContain("dest: 'assets/pyodide'")
    expect(PYODIDE_ASSET_PATH).toBe('/assets/pyodide/node_modules/pyodide/')
    expect(verifier).toContain("resolve('dist/assets/pyodide/node_modules/pyodide')")
    expect(verifier).toContain("'pyodide.asm.wasm'")
    expect(verifier).toContain("'python_stdlib.zip'")
    expect(pkg.scripts.build).toContain('node scripts/verify-python-runtime.mjs')
  })
})

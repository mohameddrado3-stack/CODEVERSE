// Node scripts share the TypeScript modules under src/ through esbuild, so the
// build-time index and the runtime search run the same normalisation code.

import { build } from 'esbuild'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

export async function importTypeScript(entry) {
  const dir = await mkdtemp(join(tmpdir(), 'codeverse-ts-'))
  const outfile = join(dir, 'module.mjs')
  try {
    await build({
      entryPoints: [entry],
      outfile,
      bundle: true,
      format: 'esm',
      platform: 'neutral',
      target: 'es2022',
      logLevel: 'error',
    })
    return await import(pathToFileURL(outfile).href)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
}

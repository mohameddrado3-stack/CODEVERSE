import { afterEach, describe, expect, it, vi } from 'vitest'

const setup = async (native: boolean, share: () => Promise<unknown>) => {
  vi.resetModules()
  const writeFile = vi.fn(async () => ({ uri: 'file:///cache/x.json' }))
  const shareFn = vi.fn(share)
  vi.doMock('../native', () => ({ isNative: () => native }))
  vi.doMock('@capacitor/filesystem', () => ({ Filesystem: { writeFile }, Directory: { Cache: 'CACHE' }, Encoding: { UTF8: 'utf8' } }))
  vi.doMock('@capacitor/share', () => ({ Share: { share: shareFn } }))
  const mod = await import('../share-file')
  return { exportFile: mod.exportFile, writeFile, shareFn }
}
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals() })

describe('exportFile in the app', () => {
  it('writes the file to the cache folder and opens the system share sheet on it', async () => {
    const { exportFile, writeFile, shareFn } = await setup(true, async () => ({}))
    expect(await exportFile('{"a":1}', 'p.json')).toBe('shared')
    expect(writeFile).toHaveBeenCalledWith({ path: 'p.json', data: '{"a":1}', directory: 'CACHE', encoding: 'utf8' })
    expect(shareFn).toHaveBeenCalledWith(expect.objectContaining({ url: 'file:///cache/x.json' }))
  })
  it('a cancelled share is reported as cancelled, not as a failure', async () => {
    const { exportFile } = await setup(true, async () => { throw new Error('Share canceled') })
    expect(await exportFile('{}', 'p.json')).toBe('cancelled')
  })
  it('if the native path fails for another reason it falls back instead of losing the export, and says failed if that fails too', async () => {
    const { exportFile } = await setup(true, async () => { throw new Error('boom') })
    vi.stubGlobal('navigator', {})
    vi.stubGlobal('document', { createElement: () => { throw new Error('no dom') }, body: {} })
    expect(await exportFile('{}', 'p.json')).toBe('failed')
  })
})

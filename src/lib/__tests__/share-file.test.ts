import { afterEach, describe, expect, it, vi } from 'vitest'

const setup = async (native: boolean, share: () => Promise<unknown>) => {
  vi.resetModules()
  const writeFile = vi.fn(async () => ({ uri: 'file:///cache/x.json' }))
  const shareFn = vi.fn(share)
  vi.doMock('../native', () => ({ isNative: () => native }))
  vi.doMock('@capacitor/filesystem', () => ({ Filesystem: { writeFile }, Directory: { Cache: 'CACHE' }, Encoding: { UTF8: 'utf8' } }))
  vi.doMock('@capacitor/share', () => ({ Share: { share: shareFn } }))
  const mod = await import('../share-file')
  return { exportFile: mod.exportFile, exportBinary: mod.exportBinary, writeFile, shareFn }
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

describe('exportFile in the browser', () => {
  const setupBrowser = () => {
    const anchor = { href: '', download: '', click: vi.fn(), remove: vi.fn() }
    const url = vi.fn(() => 'blob:codeverse-export')
    const timer = vi.fn()
    const append = vi.fn()
    vi.stubGlobal('File', class FakeFile extends Blob {
      readonly name: string
      constructor(parts: BlobPart[], name: string, options?: FilePropertyBag) {
        super(parts, options)
        this.name = name
      }
    })
    vi.stubGlobal('URL', { createObjectURL: url, revokeObjectURL: vi.fn() })
    vi.stubGlobal('document', { createElement: vi.fn(() => anchor), body: { appendChild: append } })
    vi.stubGlobal('window', { setTimeout: timer })
    return { anchor, url, timer, append }
  }

  it('uses the browser share sheet when files are supported', async () => {
    const { exportFile } = await setup(false, async () => ({}))
    setupBrowser()
    const share = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('navigator', { canShare: vi.fn(() => true), share })
    expect(await exportFile('{"x":1}', 'progress.json')).toBe('shared')
    expect(share).toHaveBeenCalledOnce()
    const payload = share.mock.calls[0]?.[0] as { files?: File[] }
    expect(payload.files?.[0]?.name).toBe('progress.json')
    expect(await payload.files?.[0]?.text()).toBe('{"x":1}')
  })

  it('returns cancelled when the user closes the browser share sheet', async () => {
    const { exportFile } = await setup(false, async () => ({}))
    setupBrowser()
    vi.stubGlobal('navigator', {
      canShare: () => true,
      share: () => Promise.reject(new DOMException('cancelled', 'AbortError')),
    })
    expect(await exportFile('{}', 'progress.json')).toBe('cancelled')
  })

  it('downloads the JSON file when browser sharing is unavailable', async () => {
    const { exportFile } = await setup(false, async () => ({}))
    const { anchor, url, timer, append } = setupBrowser()
    vi.stubGlobal('navigator', { canShare: () => false })
    expect(await exportFile('{"progress":true}', 'progress.json')).toBe('saved')
    expect(url).toHaveBeenCalledOnce()
    expect(anchor.href).toBe('blob:codeverse-export')
    expect(anchor.download).toBe('progress.json')
    expect(anchor.click).toHaveBeenCalledOnce()
    expect(anchor.remove).toHaveBeenCalledOnce()
    expect(append).toHaveBeenCalledOnce()
    expect(timer).toHaveBeenCalledOnce()
  })
})

describe('exportBinary', () => {
  it('downloads binary data in a browser and reports a failure when decoding is impossible', async () => {
    const { exportBinary } = await setup(false, async () => ({}))
    const anchor = { href: '', download: '', click: vi.fn(), remove: vi.fn() }
    const url = vi.fn(() => 'blob:binary-export')
    vi.stubGlobal('URL', { createObjectURL: url, revokeObjectURL: vi.fn() })
    vi.stubGlobal('document', { createElement: vi.fn(() => anchor), body: { appendChild: vi.fn() } })
    vi.stubGlobal('window', { setTimeout: vi.fn() })
    expect(await exportBinary('SGVsbG8=', 'hello.bin', 'application/octet-stream')).toEqual({ outcome: 'saved' })
    expect(anchor.download).toBe('hello.bin')
    expect(anchor.click).toHaveBeenCalledOnce()
    expect(await exportBinary('not valid base64 ?', 'bad.bin', 'application/octet-stream')).toMatchObject({ outcome: 'failed' })
  })
})

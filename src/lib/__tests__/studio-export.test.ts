import { describe, expect, it } from 'vitest'
import { buildZip, crc32, explainExportFailure, toBase64, validateZipFiles } from '../studio-export'

const readU16 = (b: Uint8Array, o: number) => b[o] | (b[o + 1] << 8)
const readU32 = (b: Uint8Array, o: number) => (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) >>> 0

describe('crc32', () => {
  it('matches the standard check value for "123456789"', () => {
    expect(crc32(new TextEncoder().encode('123456789'))).toBe(0xcbf43926)
  })
})

describe('buildZip', () => {
  const files = [
    { path: 'index.html', content: '<h1>مرحبا</h1>' },
    { path: 'js/main.js', content: 'console.log("hi")\n' },
    { path: 'empty.txt', content: '' },
  ]
  const zip = buildZip(files)

  it('starts with a local header and ends with an end-of-central-directory record', () => {
    expect(readU32(zip, 0)).toBe(0x04034b50)
    const endOffset = zip.length - 22
    expect(readU32(zip, endOffset)).toBe(0x06054b50)
    expect(readU16(zip, endOffset + 8)).toBe(files.length)
    expect(readU16(zip, endOffset + 10)).toBe(files.length)
  })

  it('stores each file with its CRC, size and UTF-8 name, and no compression', () => {
    let cursor = 0
    for (const file of files) {
      expect(readU32(zip, cursor)).toBe(0x04034b50)
      const method = readU16(zip, cursor + 8)
      const flags = readU16(zip, cursor + 6)
      const crc = readU32(zip, cursor + 14)
      const size = readU32(zip, cursor + 18)
      const nameLength = readU16(zip, cursor + 26)
      const name = new TextDecoder().decode(zip.subarray(cursor + 30, cursor + 30 + nameLength))
      const body = zip.subarray(cursor + 30 + nameLength, cursor + 30 + nameLength + size)
      expect(method).toBe(0)
      expect(flags & 0x0800).toBe(0x0800) // UTF-8 names
      expect(name).toBe(file.path)
      expect(new TextDecoder().decode(body)).toBe(file.content)
      expect(crc).toBe(crc32(new TextEncoder().encode(file.content)))
      cursor += 30 + nameLength + size
    }
  })

  it('keeps the central directory consistent with the local entries', () => {
    const endOffset = zip.length - 22
    const centralSize = readU32(zip, endOffset + 12)
    const centralOffset = readU32(zip, endOffset + 16)
    expect(centralOffset + centralSize).toBe(endOffset)
    let cursor = centralOffset
    for (const file of files) {
      expect(readU32(zip, cursor)).toBe(0x02014b50)
      const nameLength = readU16(zip, cursor + 28)
      expect(new TextDecoder().decode(zip.subarray(cursor + 46, cursor + 46 + nameLength))).toBe(file.path)
      cursor += 46 + nameLength
    }
  })

  it('round-trips through base64 without changing a byte', () => {
    const back = Uint8Array.from(atob(toBase64(zip)), char => char.charCodeAt(0))
    expect(Array.from(back)).toEqual(Array.from(zip))
  })
})

describe('ZIP export safety', () => {
  it.each([
    '../outside.txt',
    '/absolute.txt',
    'C:/outside.txt',
    'folder\\\\outside.txt',
    'folder/../outside.txt',
    'folder//empty.txt',
    'folder/NUL.txt',
    'folder/name?.txt',
  ])('rejects unsafe path %s', path => {
    expect(validateZipFiles([{ path, content: 'x' }])).toMatch(/مسار|اسم/)
  })

  it('rejects duplicate paths using case-insensitive, Unicode-normalized comparison', () => {
    expect(validateZipFiles([
      { path: 'src/Index.js', content: 'a' },
      { path: 'src/index.js', content: 'b' },
    ])).toMatch(/ملفان/)
  })

  it('limits the number of entries and the per-file and total expanded sizes', () => {
    expect(validateZipFiles(Array.from({ length: 51 }, (_, index) => ({ path: 'f' + index + '.txt', content: '' })))).toMatch(/50/)
    expect(validateZipFiles([{ path: 'large.txt', content: 'x'.repeat(1_000_001) }])).toMatch(/1 MB/)
    expect(validateZipFiles(Array.from({ length: 11 }, (_, index) => ({ path: 'f' + index + '.txt', content: 'x'.repeat(1_000_000) })))).toMatch(/10 MB/)
  })

  it('accepts a normal project with nested UTF-8 paths', () => {
    expect(validateZipFiles([
      { path: 'src/main.js', content: 'console.log(1)' },
      { path: 'ملفات/شرح.txt', content: 'مرحبا' },
    ])).toBeNull()
  })
})

describe('explainExportFailure', () => {
  it('turns platform errors into something a learner can act on', () => {
    expect(explainExportFailure('ENOSPC: no space left on device')).toMatch(/مساحة الجهاز/)
    expect(explainExportFailure('Permission denied')).toMatch(/إذن/)
    expect(explainExportFailure(undefined)).toMatch(/تعذر/)
  })
})

// The plan asks for a ZIP that opens on another device. A real unzip reading our bytes and getting
// the same files back is that proof, and it runs on every commit instead of once on a phone.
describe('the ZIP as a real archiver sees it', () => {
  const hasUnzip = (() => { try { require('node:child_process').execFileSync('unzip', ['-v'], { stdio: 'ignore' }); return true } catch { return false } })()
  it.skipIf(!hasUnzip)('extracts every file with the same bytes', () => {
    const { execFileSync } = require('node:child_process') as typeof import('node:child_process')
    const { mkdtempSync, readFileSync, rmSync } = require('node:fs') as typeof import('node:fs')
    const { join } = require('node:path') as typeof import('node:path')
    const dir = mkdtempSync('/tmp/codeverse-zip-')
    const files = [
      { path: 'index.html', content: '<h1>مرحبا</h1>\n' },
      { path: 'js/main.js', content: 'console.log("hi")\n' },
      { path: 'ملف عربي.txt', content: 'نص عربي' },
    ]
    try {
      const zipPath = join(dir, 'project.zip')
      require('node:fs').writeFileSync(zipPath, Buffer.from(buildZip(files)))
      execFileSync('unzip', ['-qq', zipPath, '-d', join(dir, 'out')])
      for (const file of files) {
        const extracted = readFileSync(join(dir, 'out', file.path), 'utf8')
        expect(extracted).toBe(file.content)
      }
      rmSync(dir, { recursive: true, force: true })
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})

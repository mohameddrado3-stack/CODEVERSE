// Getting a CodeStudio project off the phone.
//
// The editor used to hand the file to a Blob and a download link, which does nothing inside a
// WebView: that is where «تعذر حفظ الملف على هذا الجهاز» came from. A project now leaves through
// the app's own filesystem and share sheet, as a JSON file (to move between installs) or as a ZIP
// of the real files (to open in an editor on a computer).

import { exportBinary, type BinaryExportOutcome } from './share-file'

export type StudioExportFile = { path: string; content: string }

const MAX_ZIP_FILES = 50
const MAX_ZIP_FILE_BYTES = 1_000_000
const MAX_ZIP_TOTAL_BYTES = 10 * 1024 * 1024
const MAX_ZIP_PATH_BYTES = 240

const CRC_TABLE = (() => {
  const table = new Uint32Array(256)
  for (let index = 0; index < 256; index += 1) {
    let value = index
    for (let bit = 0; bit < 8; bit += 1) value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1
    table[index] = value >>> 0
  }
  return table
})()

export const crc32 = (bytes: Uint8Array): number => {
  let crc = 0xffffffff
  for (const byte of bytes) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8)
  return (crc ^ 0xffffffff) >>> 0
}

// A ZIP with no compression (method 0). Every entry is already text the learner can read, and a
// stored archive opens in every tool that reads ZIP, including Windows Explorer and unzip.
export const validateZipFiles = (files: StudioExportFile[]): string | null => {
  if (!Array.isArray(files) || files.length < 1) return 'المشروع لا يحتوي على ملفات قابلة للتصدير.'
  if (files.length > MAX_ZIP_FILES) return 'المشروع يحتوي على أكثر من 50 ملفًا. قسّمه إلى مشروعين قبل التصدير.'
  const encoder = new TextEncoder()
  const seen = new Set<string>()
  let totalBytes = 0
  for (const file of files) {
    if (!file || typeof file.path !== 'string' || typeof file.content !== 'string') return 'أحد ملفات المشروع غير صالح.'
    const path = file.path
    const segments = path.split('/')
    if (!path || path.startsWith('/') || path.includes('\\') || /^[a-z]:/i.test(path)
      || segments.some(segment => !segment || segment === '.' || segment === '..' || /[<>:"|?*]/.test(segment) || /[. ]$/.test(segment) || /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\..*)?$/i.test(segment))
      || /[\u0000-\u001f\u007f]/.test(path)) {
      return 'اسم أو مسار أحد الملفات غير آمن. استخدم مسارًا نسبيًا داخل المشروع فقط.'
    }
    if (encoder.encode(path).byteLength > MAX_ZIP_PATH_BYTES) return 'اسم أحد الملفات طويل جدًا لتصدير ZIP.'
    const key = path.normalize('NFC').toLocaleLowerCase('en-US')
    if (seen.has(key)) return 'يوجد ملفان بالاسم نفسه داخل المشروع. غيّر اسم أحدهما أولًا.'
    seen.add(key)
    const size = encoder.encode(file.content).byteLength
    if (size > MAX_ZIP_FILE_BYTES) return 'أحد الملفات أكبر من 1 MB؛ صدّره منفصلًا أو قلّل حجمه.'
    totalBytes += size
    if (totalBytes > MAX_ZIP_TOTAL_BYTES) return 'حجم المشروع أكبر من 10 MB. صدّر ملفات أقل في كل مرة.'
  }
  return null
}

export const buildZip = (files: StudioExportFile[]): Uint8Array => {
  const validationError = validateZipFiles(files)
  if (validationError) throw new Error(validationError)
  const encoder = new TextEncoder()
  const chunks: Uint8Array[] = []
  const central: Uint8Array[] = []
  let offset = 0
  const now = new Date()
  const dosTime = ((now.getHours() << 11) | (now.getMinutes() << 5) | Math.floor(now.getSeconds() / 2)) & 0xffff
  const dosDate = (((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate()) & 0xffff

  for (const file of files) {
    const name = encoder.encode(file.path)
    const data = encoder.encode(file.content)
    const crc = crc32(data)
    const local = new Uint8Array(30 + name.length)
    const lv = new DataView(local.buffer)
    lv.setUint32(0, 0x04034b50, true)
    lv.setUint16(4, 20, true)
    lv.setUint16(6, 0x0800, true) // names are UTF-8
    lv.setUint16(8, 0, true)
    lv.setUint16(10, dosTime, true)
    lv.setUint16(12, dosDate, true)
    lv.setUint32(14, crc, true)
    lv.setUint32(18, data.length, true)
    lv.setUint32(22, data.length, true)
    lv.setUint16(26, name.length, true)
    lv.setUint16(28, 0, true)
    local.set(name, 30)
    chunks.push(local, data)

    const entry = new Uint8Array(46 + name.length)
    const cv = new DataView(entry.buffer)
    cv.setUint32(0, 0x02014b50, true)
    cv.setUint16(4, 20, true)
    cv.setUint16(6, 20, true)
    cv.setUint16(8, 0x0800, true)
    cv.setUint16(10, 0, true)
    cv.setUint16(12, dosTime, true)
    cv.setUint16(14, dosDate, true)
    cv.setUint32(16, crc, true)
    cv.setUint32(20, data.length, true)
    cv.setUint32(24, data.length, true)
    cv.setUint16(28, name.length, true)
    cv.setUint32(42, offset, true)
    entry.set(name, 46)
    central.push(entry)
    offset += local.length + data.length
  }

  const centralSize = central.reduce((total, entry) => total + entry.length, 0)
  const end = new Uint8Array(22)
  const ev = new DataView(end.buffer)
  ev.setUint32(0, 0x06054b50, true)
  ev.setUint16(8, files.length, true)
  ev.setUint16(10, files.length, true)
  ev.setUint32(12, centralSize, true)
  ev.setUint32(16, offset, true)

  const total = offset + centralSize + end.length
  const zip = new Uint8Array(total)
  let cursor = 0
  for (const chunk of [...chunks, ...central, end]) {
    zip.set(chunk, cursor)
    cursor += chunk.length
  }
  return zip
}

export const toBase64 = (bytes: Uint8Array): string => {
  let binary = ''
  const step = 0x8000
  for (let index = 0; index < bytes.length; index += step) {
    binary += String.fromCharCode(...bytes.subarray(index, index + step))
  }
  return btoa(binary)
}

const safeName = (name: string): string =>
  name.replace(/[^\p{L}\p{N}_-]+/gu, '-').replace(/^-+|-+$/g, '') || 'codeverse-project'

// What a learner should read instead of a platform error code.
export const explainExportFailure = (message?: string): string => {
  const text = (message ?? '').toLowerCase()
  if (/no space|enospc|quota|disk full|storage/.test(text)) return 'مساحة الجهاز امتلأت. احذف ملفات أو مشاريع قديمة ثم أعد المحاولة.'
  if (/permission|denied|eacces|not allowed/.test(text)) return 'التطبيق لا يملك إذن الكتابة. افتح إعدادات الجهاز وامنح CODEVERSE إذن التخزين.'
  if (/cancel/.test(text)) return 'تم إلغاء المشاركة.'
  return 'تعذر تجهيز الملف للمشاركة. جرّب تصدير ملف واحد بدل المشروع كاملًا.'
}

export const exportProjectZip = async (projectName: string, files: StudioExportFile[]): Promise<{ ok: boolean; message: string }> => {
  let zip: Uint8Array
  try { zip = buildZip(files) } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : 'تعذر تجهيز أرشيف ZIP.' }
  }
  const result: BinaryExportOutcome = await exportBinary(toBase64(zip), safeName(projectName) + '.zip', 'application/zip')
  if (result.outcome === 'shared' || result.outcome === 'saved') return { ok: true, message: 'تم تجهيز ملفات المشروع في ملف ZIP.' }
  if (result.outcome === 'cancelled') return { ok: false, message: 'تم إلغاء المشاركة، ولم يُحفظ الملف.' }
  return { ok: false, message: explainExportFailure(result.message) }
}

import { isNative } from './native'

// Hand the learner's export to the phone. In the app the file is written to the app's cache folder and
// the system share sheet opens on it, which is the path that works inside an Android WebView (a plain
// download link does not). In a browser: the share sheet if there is one, a download otherwise.
export const exportFile = async (json: string, fileName: string): Promise<'shared' | 'saved' | 'cancelled' | 'failed'> => {
  if (isNative()) {
    try {
      const { Filesystem, Directory, Encoding } = await import('@capacitor/filesystem')
      const { Share } = await import('@capacitor/share')
      const written = await Filesystem.writeFile({ path: fileName, data: json, directory: Directory.Cache, encoding: Encoding.UTF8 })
      await Share.share({ title: fileName, url: written.uri, dialogTitle: 'احفظ أو ابعت نسخة التقدم' })
      return 'shared'
    } catch (error) {
      if (/cancel/i.test(error instanceof Error ? error.message : String(error))) return 'cancelled'
      // anything else: try the browser way below rather than lose the export
    }
  }
  const file = new File([json], fileName, { type: 'application/json' })
  try {
    if (typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] }) && typeof navigator.share === 'function') {
      await navigator.share({ files: [file] })
      return 'shared'
    }
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') return 'cancelled'
  }
  try {
    const url = URL.createObjectURL(file)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = fileName
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 4000)
    return 'saved'
  } catch { return 'failed' }
}

// The same hand-off for bytes rather than text: a ZIP, an image, anything the learner should be
// able to keep or send. In the app it is written to the cache folder and shared; in a browser it
// becomes a download.
export type BinaryExportOutcome = { outcome: 'shared' | 'saved' | 'cancelled' | 'failed'; message?: string }

export const exportBinary = async (base64: string, fileName: string, mime: string): Promise<BinaryExportOutcome> => {
  if (isNative()) {
    try {
      const { Filesystem, Directory } = await import('@capacitor/filesystem')
      const { Share } = await import('@capacitor/share')
      const written = await Filesystem.writeFile({ path: fileName, data: base64, directory: Directory.Cache })
      await Share.share({ title: fileName, url: written.uri, dialogTitle: 'احفظ الملف أو ابعته' })
      return { outcome: 'shared' }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      if (/cancel/i.test(message)) return { outcome: 'cancelled' }
      // A browser fallback still gets the file out when the native path fails for another reason.
      const fallback = downloadBase64(base64, fileName, mime)
      return fallback ? { outcome: 'saved' } : { outcome: 'failed', message }
    }
  }
  return downloadBase64(base64, fileName, mime) ? { outcome: 'saved' } : { outcome: 'failed', message: 'no download' }
}

const downloadBase64 = (base64: string, fileName: string, mime: string): boolean => {
  try {
    const bytes = Uint8Array.from(atob(base64), char => char.charCodeAt(0))
    const url = URL.createObjectURL(new Blob([bytes], { type: mime }))
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = fileName
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    return true
  } catch {
    return false
  }
}

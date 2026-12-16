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

// Hand the learner's export to the phone: the share sheet where the WebView has one, a download otherwise.
export const exportFile = async (json: string, fileName: string): Promise<'shared' | 'saved' | 'cancelled' | 'failed'> => {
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

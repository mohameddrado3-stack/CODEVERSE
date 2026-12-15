let pdfEnginePromise: Promise<any> | null = null

export function loadPdfEngine(): Promise<any> {
  if (!pdfEnginePromise) {
    pdfEnginePromise = Promise.all([
      import('pdfjs-dist/legacy/build/pdf.mjs'),
      import('pdfjs-dist/legacy/build/pdf.worker.mjs?url'),
    ]).then(([pdfjs, worker]) => {
      pdfjs.GlobalWorkerOptions.workerSrc = worker.default
      return pdfjs
    }).catch(error => {
      pdfEnginePromise = null
      throw error
    })
  }
  return pdfEnginePromise
}

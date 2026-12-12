import type { LanguageCourse } from './language-curriculum'
import type { CourseLibraryEntry } from './course-library'
import type { AssessmentQuestion } from './assessment-bank'

export type OfflineLearningPayload = {
  curriculum: LanguageCourse[]
  library: Record<string, CourseLibraryEntry>
  assessment: AssessmentQuestion[]
}

type StoredPack = { id: string; payload?: unknown }

const openPackDatabase = () => new Promise<IDBDatabase>((resolve, reject) => {
  if (typeof indexedDB === 'undefined') {
    reject(new Error('IndexedDB is unavailable.'))
    return
  }
  const request = indexedDB.open('codeverse-learning-packs-v1', 1)
  request.onupgradeneeded = () => {
    if (!request.result.objectStoreNames.contains('packs')) request.result.createObjectStore('packs', { keyPath: 'id' })
  }
  request.onsuccess = () => resolve(request.result)
  request.onerror = () => reject(request.error ?? new Error('Unable to open offline learning storage.'))
})

export async function readOfflineLearningPayload(): Promise<OfflineLearningPayload | null> {
  let database: IDBDatabase | null = null
  try {
    database = await openPackDatabase()
    const stored = await new Promise<StoredPack | undefined>((resolve, reject) => {
      const request = database!.transaction('packs', 'readonly').objectStore('packs').get('core')
      request.onsuccess = () => resolve(request.result as StoredPack | undefined)
      request.onerror = () => reject(request.error ?? new Error('Unable to read offline pack.'))
    })
    const payload = stored?.payload
    if (!payload || typeof payload !== 'object') return null
    const candidate = payload as Record<string, unknown>
    if (!Array.isArray(candidate.curriculum) || !candidate.library || typeof candidate.library !== 'object' || Array.isArray(candidate.library) || !Array.isArray(candidate.assessment)) return null
    return payload as OfflineLearningPayload
  } catch {
    return null
  } finally {
    database?.close()
  }
}

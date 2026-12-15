const DATABASE_NAME = 'codeverse-offline-book-v1'
const DATABASE_VERSION = 1
const STORE_NAME = 'books'
const BOOK_ID = 'programming-ai-part-one'
const MAX_BOOK_BYTES = 50 * 1024 * 1024

type StoredBook = {
  id: string
  data: ArrayBuffer
  savedAt: number
  bytes: number
}

const openDatabase = () => new Promise<IDBDatabase>((resolve, reject) => {
  if (typeof indexedDB === 'undefined') {
    reject(new Error('التخزين المحلي غير متاح في هذا المتصفح.'))
    return
  }
  const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION)
  request.onupgradeneeded = () => {
    if (!request.result.objectStoreNames.contains(STORE_NAME)) {
      request.result.createObjectStore(STORE_NAME, { keyPath: 'id' })
    }
  }
  request.onsuccess = () => resolve(request.result)
  request.onerror = () => reject(request.error ?? new Error('تعذر فتح مساحة تخزين الكتاب.'))
  request.onblocked = () => reject(new Error('قاعدة بيانات الكتاب مشغولة في نافذة أخرى.'))
})

export async function readOfflineBook(): Promise<ArrayBuffer | null> {
  let database: IDBDatabase | null = null
  try {
    database = await openDatabase()
    const stored = await new Promise<StoredBook | undefined>((resolve, reject) => {
      const request = database!.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).get(BOOK_ID)
      request.onsuccess = () => resolve(request.result as StoredBook | undefined)
      request.onerror = () => reject(request.error ?? new Error('تعذر قراءة نسخة الكتاب المحلية.'))
    })
    if (!stored || !(stored.data instanceof ArrayBuffer) || stored.bytes !== stored.data.byteLength) return null
    if (stored.bytes < 5 || stored.bytes > MAX_BOOK_BYTES) return null
    const signature = new TextDecoder().decode(new Uint8Array(stored.data, 0, 5))
    return signature === '%PDF-' ? stored.data : null
  } catch {
    return null
  } finally {
    database?.close()
  }
}

export async function saveOfflineBook(data: ArrayBuffer): Promise<void> {
  if (!(data instanceof ArrayBuffer) || data.byteLength < 5 || data.byteLength > MAX_BOOK_BYTES) {
    throw new Error('حجم بيانات الكتاب غير صالح.')
  }
  const signature = new TextDecoder().decode(new Uint8Array(data, 0, 5))
  if (signature !== '%PDF-') throw new Error('بيانات الكتاب لا تحمل ترويسة PDF صحيحة.')
  const database = await openDatabase()
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, 'readwrite')
      transaction.objectStore(STORE_NAME).put({
        id: BOOK_ID,
        data,
        savedAt: Date.now(),
        bytes: data.byteLength,
      } satisfies StoredBook)
      transaction.oncomplete = () => resolve()
      transaction.onerror = () => reject(transaction.error ?? new Error('تعذر حفظ الكتاب على الجهاز.'))
      transaction.onabort = () => reject(transaction.error ?? new Error('تم إلغاء حفظ الكتاب. تحقق من مساحة التخزين.'))
    })
  } finally {
    database.close()
  }
}

export async function deleteOfflineBook(): Promise<void> {
  const database = await openDatabase()
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, 'readwrite')
      transaction.objectStore(STORE_NAME).delete(BOOK_ID)
      transaction.oncomplete = () => resolve()
      transaction.onerror = () => reject(transaction.error ?? new Error('تعذر حذف النسخة المحلية.'))
      transaction.onabort = () => reject(transaction.error ?? new Error('تم إلغاء حذف النسخة المحلية.'))
    })
  } finally {
    database.close()
  }
}

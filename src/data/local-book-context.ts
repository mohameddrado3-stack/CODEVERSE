import { loadPdfEngine } from '../utils/pdf-engine'
import { readOfflineBook } from './offline-book-store'

type IndexedPage = { page: number; text: string }

let cachedPages: IndexedPage[] | null = null
let pendingIndex: Promise<IndexedPage[]> | null = null

const ignoredWords = new Set([
  'the', 'and', 'for', 'with', 'from', 'that', 'this', 'what', 'when', 'where',
  'كيف', 'ماذا', 'لماذا', 'من', 'في', 'على', 'الى', 'إلى', 'عن', 'هو', 'هي',
  'هذا', 'هذه', 'ذلك', 'تلك', 'هل', 'ما', 'ثم', 'او', 'أو', 'مع', 'بين',
  'اشرح', 'وضح', 'عايز', 'ممكن', 'يعني', 'الذي', 'التي', 'كان', 'تكون',
])

const normalize = (value: string) => value
  .toLocaleLowerCase('ar')
  .normalize('NFKC')
  .replace(/[\u064B-\u065F\u0670ـ]/g, '')
  .replace(/\s+/g, ' ')
  .trim()

async function buildIndex(): Promise<IndexedPage[]> {
  const bytes = await readOfflineBook()
  if (!bytes) return []
  const { getDocument } = await loadPdfEngine()
  const task = getDocument({ data: new Uint8Array(bytes), isEvalSupported: false })
  const document = await task.promise
  const pages: IndexedPage[] = []
  try {
    for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
      const pdfPage = await document.getPage(pageNumber)
      const content = await pdfPage.getTextContent()
      const text = content.items
        .map((item: { str?: unknown }) => typeof item.str === 'string' ? item.str : '')
        .filter(Boolean)
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim()
      if (text) pages.push({ page: pageNumber, text })
    }
    return pages
  } finally {
    try { await document.destroy() } catch { /* PDF may already be closed. */ }
  }
}

export function clearLocalBookContextIndex(): void {
  cachedPages = null
  pendingIndex = null
}

async function getPages(): Promise<IndexedPage[]> {
  if (cachedPages) return cachedPages
  if (!pendingIndex) {
    pendingIndex = buildIndex().catch(error => {
      pendingIndex = null
      throw error
    })
  }
  const pages = await pendingIndex
  pendingIndex = null
  if (pages.length) cachedPages = pages
  return pages
}

export async function getLocalBookContext(question: string, maxChars = 5000): Promise<string> {
  const terms = Array.from(new Set(
    (normalize(question).match(/[\p{L}\p{N}]{2,}/gu) ?? [])
      .filter(word => word.length >= 3 && !ignoredWords.has(word)),
  )).slice(0, 28)
  if (!terms.length) return ''

  const pages = await getPages()
  if (!pages.length) return ''

  const ranked = pages.map(page => {
    const normalizedText = normalize(page.text)
    let score = 0
    let firstMatch = -1
    for (const term of terms) {
      const position = normalizedText.indexOf(term)
      if (position >= 0) {
        score += 1
        if (firstMatch < 0 || position < firstMatch) firstMatch = position
        let next = position + term.length
        while (next >= 0 && next < normalizedText.length) {
          const found = normalizedText.indexOf(term, next)
          if (found < 0) break
          score += 0.2
          next = found + term.length
        }
      }
    }
    return { ...page, score, firstMatch }
  }).filter(page => page.score > 0)
    .sort((left, right) => right.score - left.score || left.page - right.page)
    .slice(0, 4)

  if (!ranked.length) return ''

  const budget = Math.max(1000, Math.min(6500, maxChars))
  const pieces: string[] = []
  let used = 0
  for (const page of ranked) {
    const normalizedText = normalize(page.text)
    const start = Math.max(0, (page.firstMatch < 0 ? 0 : page.firstMatch) - 220)
    const excerpt = normalizedText.slice(start, start + 1450)
    const piece = 'صفحة PDF رقم ' + page.page + ':\n' + (start > 0 ? '…' : '') + excerpt
    if (used + piece.length > budget) {
      const remaining = budget - used
      if (remaining > 250) {
        pieces.push(piece.slice(0, remaining))
        used += remaining
      }
      break
    }
    pieces.push(piece)
    used += piece.length
  }

  return pieces.length
    ? 'مقتطفات مسترجعة محليًا من كتاب البرمجة والذكاء الاصطناعي الذي استورده المستخدم. استخدمها عند الإجابة عن أسئلة الكتاب فقط، واذكر أرقام الصفحات الواردة هنا. إذا لم تتضمن المقتطفات الإجابة فصرّح بذلك.\n\n' + pieces.join('\n\n')
    : ''
}

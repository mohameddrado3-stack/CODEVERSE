// Search only CODEVERSE-authored lessons. The official ministry publication is
// linked separately; its scanned pages are not part of the app's search index.

import { normalizeArabic, normalizeForSearch, normalizeWithMap } from '../lib/arabic-normalize'

const snippetForQuery = (text: string, query: string): LessonSnippet | null => {
  const terms = normalizeArabic(query).split(/[^\\p{L}\\p{N}]+/u).filter(word => word.length >= 2)
  const { normalized, positions } = normalizeWithMap(text)
  let best = -1
  let length = 0
  for (const term of terms) {
    const found = normalized.indexOf(term)
    if (found >= 0 && (best < 0 || found < best)) { best = found; length = term.length }
  }
  if (best < 0) return null
  const start = positions[best]
  const end = positions[Math.min(positions.length - 1, best + length - 1)] + 1
  return { before: text.slice(Math.max(0, start - 60), start), match: text.slice(start, end), after: text.slice(end, Math.min(text.length, end + 90)) }
}

export type LessonSnippet = { before: string; match: string; after: string }

export type LessonHit = {
  source: 'bac' | 'academy'
  id: string
  trackId?: string
  title: string
  subtitle: string
  snippets: LessonSnippet[]
}

type LessonDoc = {
  source: 'bac' | 'academy'
  id: string
  trackId?: string
  title: string
  subtitle: string
  normalized: string
  normalizedTitle: string
  parts: string[]
}

let bacDocs: LessonDoc[] | null = null
let academyDocs: LessonDoc[] | null = null
let bacPending: Promise<LessonDoc[]> | null = null
let academyPending: Promise<LessonDoc[]> | null = null

const makeDoc = (source: 'bac' | 'academy', id: string, title: string, subtitle: string, trackId: string | undefined, parts: string[]): LessonDoc => {
  const clean = [title, ...parts].map(part => part.replace(/\s+/g, ' ').trim()).filter(part => part.length >= 2)
  return {
    source,
    id,
    trackId,
    title,
    subtitle,
    normalized: normalizeForSearch(clean.join(' ')),
    normalizedTitle: normalizeForSearch(title),
    parts: clean,
  }
}

const loadBac = (): Promise<LessonDoc[]> => {
  if (bacDocs) return Promise.resolve(bacDocs)
  bacPending ??= Promise.all([
    import('./baccalaureate-curriculum'),
    import('./baccalaureate-curriculum-extensions'),
  ]).then(([curriculum, extensions]) => {
    const lessons = extensions.enrichBaccalaureateLessons(curriculum.baccalaureateLessons)
    const chapterTitle = new Map(curriculum.schoolChapters.map(chapter => [chapter.id, chapter.title]))
    const docs = lessons.map(lesson => makeDoc(
      'bac',
      lesson.id,
      lesson.title,
      'منهج البكالوريا · ' + (chapterTitle.get(lesson.chapter) ?? 'الفصل ' + lesson.chapter),
      undefined,
      [
        ...lesson.objectives,
        ...lesson.sections.flatMap(section => [section.title, section.explanation, section.example]),
        ...lesson.terms.flatMap(term => [term.term, term.meaning]),
        ...lesson.workedExamples.flatMap(example => [example.title, example.case, example.conclusion]),
        ...lesson.mistakes,
      ],
    ))
    bacDocs = docs
    bacPending = null
    return docs
  }).catch(() => {
    bacPending = null
    return [] as LessonDoc[]
  })
  return bacPending
}

const loadAcademy = (): Promise<LessonDoc[]> => {
  if (academyDocs) return Promise.resolve(academyDocs)
  academyPending ??= import('./full-curriculum').then(module => {
    const docs: LessonDoc[] = []
    for (const course of module.languageCourses) {
      for (const lesson of course.lessons) {
        docs.push(makeDoc(
          'academy',
          lesson.id,
          lesson.title,
          'أكاديمية البرمجة · ' + course.name,
          course.id,
          [
            lesson.objective,
            ...lesson.explanation,
            ...lesson.keyPoints,
            lesson.exercise,
            lesson.quiz.question,
            lesson.quiz.explanation,
            ...(lesson.practiceTasks ?? []).flatMap(task => [task.title, task.brief]),
            ...(lesson.commonMistakes ?? []),
          ],
        ))
      }
    }
    academyDocs = docs
    academyPending = null
    return docs
  }).catch(() => {
    academyPending = null
    return [] as LessonDoc[]
  })
  return academyPending
}

const termsOf = (query: string): string[] => {
  const words = query.split(/[^\p{L}\p{N}]+/u).map(word => normalizeForSearch(word)).filter(word => word.length >= 2)
  return Array.from(new Set(words))
}

const searchDocs = (docs: LessonDoc[], terms: string[], query: string, limit: number): LessonHit[] => {
  if (!terms.length) return []
  const scored: Array<{ doc: LessonDoc; score: number }> = []
  for (const doc of docs) {
    let score = 0
    for (const term of terms) {
      if (doc.normalized.includes(term)) score += 1
      if (doc.normalizedTitle.includes(term)) score += 2
    }
    if (score > 0) scored.push({ doc, score })
  }
  scored.sort((left, right) => right.score - left.score || left.doc.title.length - right.doc.title.length)
  const hits: LessonHit[] = []
  for (const { doc } of scored.slice(0, limit)) {
    const snippets: LessonSnippet[] = []
    for (const part of doc.parts) {
      const snippet = snippetForQuery(part, query)
      if (!snippet) continue
      snippets.push(snippet)
      if (snippets.length >= 2) break
    }
    hits.push({
      source: doc.source,
      id: doc.id,
      trackId: doc.trackId,
      title: doc.title,
      subtitle: doc.subtitle,
      snippets,
    })
  }
  return hits
}

export async function searchLessons(query: string, limit = 10): Promise<{ bac: LessonHit[]; academy: LessonHit[] }> {
  const terms = termsOf(query)
  if (!terms.length) return { bac: [], academy: [] }
  const [bac, academy] = await Promise.all([loadBac(), loadAcademy()])
  return {
    bac: searchDocs(bac, terms, query, Math.min(6, limit)),
    academy: searchDocs(academy, terms, query, limit),
  }
}

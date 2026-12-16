import curriculumLessons from './baccalaureate-curriculum.json' with { type: 'json' }

interface CurriculumLesson {
  id: string
  title: string
  text: string
}

const lessons = curriculumLessons as CurriculumLesson[]
const tokenPattern = /[\p{L}\p{N}]+/gu
const stopWords = new Set([
  'اللي', 'الذي', 'التي', 'هذا', 'هذه', 'ذلك', 'تلك', 'ما', 'ماذا', 'كيف', 'لماذا', 'هل',
  'في', 'من', 'على', 'الى', 'إلى', 'عن', 'مع', 'بين', 'ثم', 'او', 'أو', 'و', 'ف', 'ب', 'ل',
  'هو', 'هي', 'هم', 'انا', 'أنا', 'انت', 'أنت', 'ان', 'أن', 'كان', 'كانت', 'يكون', 'تكون',
  'عند', 'لدى', 'بها', 'به', 'فيها', 'فيه', 'كل', 'بعض', 'أي', 'اي', 'اشرح', 'وضح', 'اعطني',
  'قول', 'لي', 'عايز', 'عاوزه', 'عاوز', 'ممكن', 'من فضلك', 'please', 'the', 'a', 'an', 'and',
  'or', 'to', 'of', 'is', 'are', 'what', 'how', 'why', 'explain', 'show', 'me', 'my', 'for',
])

const normalize = (value: string): string => value
  .normalize('NFKC')
  .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
  .replace(/[أإآٱ]/g, 'ا')
  .replace(/ى/g, 'ي')
  .replace(/ة/g, 'ه')
  .toLocaleLowerCase('ar')

const stem = (token: string): string => {
  let value = token
  for (const prefix of ['وال', 'بال', 'كال', 'فال', 'لل', 'ال', 'و', 'ف', 'ب', 'ك', 'ل']) {
    if (value.length > prefix.length + 3 && value.startsWith(prefix)) {
      value = value.slice(prefix.length)
      break
    }
  }
  for (const suffix of ['يات', 'ات', 'ون', 'ين', 'ها', 'هم', 'كما', 'كم', 'نا', 'ه', 'ة', 'ي']) {
    if (value.length > suffix.length + 3 && value.endsWith(suffix)) {
      value = value.slice(0, -suffix.length)
      break
    }
  }
  return value
}

const words = (value: string): string[] => {
  const normalized = normalize(value)
  return Array.from(normalized.matchAll(tokenPattern), match => stem(match[0]))
    .filter(token => token.length > 1 && !stopWords.has(token))
}

type Passage = { id: string; title: string; text: string; terms: Set<string> }
const passages: Passage[] = lessons.flatMap(lesson => lesson.text.split('\n')
  .map(text => text.trim())
  .filter(text => text.length > 0)
  .map(text => ({ id: lesson.id, title: lesson.title, text, terms: new Set(words(text)) })))

const documentFrequency = new Map<string, number>()
for (const passage of passages) {
  for (const term of passage.terms) documentFrequency.set(term, (documentFrequency.get(term) ?? 0) + 1)
}

export const retrieveBaccalaureateContext = (query: string, maxChars = 5600): string => {
  const queryTerms = Array.from(new Set(words(query)))
  if (!queryTerms.length) return ''
  const ranked = passages.map(passage => {
    let score = 0
    let matches = 0
    for (const term of queryTerms) {
      if (!passage.terms.has(term)) continue
      matches += 1
      const df = documentFrequency.get(term) ?? 1
      score += 1 + Math.log((passages.length + 1) / (df + 1))
    }
    return { passage, score, matches }
  }).filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score || b.matches - a.matches)

  const selected: string[] = []
  const seen = new Set<string>()
  let used = 0
  for (const item of ranked) {
    const key = item.passage.id + ':' + item.passage.text.slice(0, 80)
    if (seen.has(key)) continue
    const excerpt = '[درس ' + item.passage.id + ': ' + item.passage.title + ']\n' + item.passage.text
    if (excerpt.length > maxChars - used) continue
    selected.push(excerpt)
    seen.add(key)
    used += excerpt.length + 2
    if (selected.length >= 4 || used >= maxChars - 500) break
  }
  return selected.join('\n\n')
}

export const getBaccalaureateLesson = (title: string): CurriculumLesson | undefined => {
  const normalizedTitle = normalize(title.trim())
  return lessons.find(lesson => normalize(lesson.title) === normalizedTitle)
}

export const baccalaureateCorpusStats = {
  lessonCount: lessons.length,
  characterCount: lessons.reduce((total, lesson) => total + lesson.text.length, 0),
}

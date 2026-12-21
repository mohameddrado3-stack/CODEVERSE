// One course's lessons, loaded on its own. The import map is static so the bundler can split each
// course into its own chunk: opening a track pulls that track's file (about 55 kB) instead of the
// whole curriculum (about 780 kB). The files are generated from the phase sources by
// scripts/split-curriculum.mjs, which CI checks with --check.

import type { LanguageLesson } from './language-curriculum'

type CourseFile = { id: string; lessons: LanguageLesson[] }

const loaders: Record<string, () => Promise<CourseFile>> = {
  javascript: () => import('../../content/curriculum/lessons/by-course/javascript.json').then(module => (module.default ?? module) as unknown as CourseFile),
  typescript: () => import('../../content/curriculum/lessons/by-course/typescript.json').then(module => (module.default ?? module) as unknown as CourseFile),
  python: () => import('../../content/curriculum/lessons/by-course/python.json').then(module => (module.default ?? module) as unknown as CourseFile),
  java: () => import('../../content/curriculum/lessons/by-course/java.json').then(module => (module.default ?? module) as unknown as CourseFile),
  kotlin: () => import('../../content/curriculum/lessons/by-course/kotlin.json').then(module => (module.default ?? module) as unknown as CourseFile),
  cpp: () => import('../../content/curriculum/lessons/by-course/cpp.json').then(module => (module.default ?? module) as unknown as CourseFile),
  csharp: () => import('../../content/curriculum/lessons/by-course/csharp.json').then(module => (module.default ?? module) as unknown as CourseFile),
  sql: () => import('../../content/curriculum/lessons/by-course/sql.json').then(module => (module.default ?? module) as unknown as CourseFile),
  php: () => import('../../content/curriculum/lessons/by-course/php.json').then(module => (module.default ?? module) as unknown as CourseFile),
  go: () => import('../../content/curriculum/lessons/by-course/go.json').then(module => (module.default ?? module) as unknown as CourseFile),
  rust: () => import('../../content/curriculum/lessons/by-course/rust.json').then(module => (module.default ?? module) as unknown as CourseFile),
  bash: () => import('../../content/curriculum/lessons/by-course/bash.json').then(module => (module.default ?? module) as unknown as CourseFile),
  html: () => import('../../content/curriculum/lessons/by-course/html.json').then(module => (module.default ?? module) as unknown as CourseFile),
  css: () => import('../../content/curriculum/lessons/by-course/css.json').then(module => (module.default ?? module) as unknown as CourseFile),
  react: () => import('../../content/curriculum/lessons/by-course/react.json').then(module => (module.default ?? module) as unknown as CourseFile),
  node: () => import('../../content/curriculum/lessons/by-course/node.json').then(module => (module.default ?? module) as unknown as CourseFile),
}

const cache = new Map<string, LanguageLesson[]>()

export function hasCourseLessons(id: string): boolean {
  return id in loaders
}

/** The lessons for one course, cached after the first load. Unknown ids resolve to an empty list. */
export async function loadCourseLessons(id: string): Promise<LanguageLesson[]> {
  const cached = cache.get(id)
  if (cached) return cached
  const load = loaders[id]
  if (!load) return []
  const file = await load()
  const lessons = file.lessons
  cache.set(id, lessons)
  return lessons
}

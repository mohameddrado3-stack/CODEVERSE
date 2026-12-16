// Drawing the paper for a cumulative exam.
//
// Two things went wrong with the draw this replaces: the same question came back
// in the next exam because the only memory of what had been asked was a flat list
// of thirty ids that every course shared, and the difficulty mix was the only
// thing balanced, so one skill could fill most of a paper.
//
// This module draws from the tagged bank (difficulty, topic, skill) and keeps a
// window of the last few exams: a question asked in any of them is not asked
// again while the pool can fill the paper without it. When the pool cannot, the
// paper is completed from the oldest exam first, so a repeat is as far back as it
// can be, and the caller is told that it happened.
//
// Nothing here touches the DOM: the app passes the window in and stores it back through the app's
// storage layer (see readExamWindow / writeExamWindow for the stored shape).

import type { AssessmentQuestion } from '../data/assessment-bank'
import { appStorage } from './appStorage'

export type Difficulty = 'easy' | 'medium' | 'hard'

export type ExamWindow = string[][]

export type ExamDraw = {
  questions: AssessmentQuestion[]
  // Questions that had to be repeated from inside the window, oldest exam first.
  repeated: string[]
  // True when the pool could not fill the paper at all.
  short: boolean
}

export const EXAM_WINDOW_SIZE = 3
export const EXAM_SIZE = 10
export const WEAK_SHARE = 0.3
const DEFAULT_MIX: Record<Difficulty, number> = { easy: 0.3, medium: 0.4, hard: 0.3 }

type SelectOptions = {
  bank: AssessmentQuestion[]
  courseId?: string
  size?: number
  window?: ExamWindow
  windowSize?: number
  weakQuestionIds?: string[]
  mix?: Partial<Record<Difficulty, number>>
  random?: () => number
}

const shuffle = <T>(items: T[], random: () => number): T[] => {
  const copy = [...items]
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1))
    ;[copy[index], copy[swap]] = [copy[swap], copy[index]]
  }
  return copy
}

const skillOf = (question: AssessmentQuestion): string => question.skill ?? question.courseId ?? 'general'

// One question per skill in turn, so a paper covers the curriculum instead of
// stacking the skill that happens to have the most questions.
const interleaveBySkill = (questions: AssessmentQuestion[], random: () => number): AssessmentQuestion[] => {
  const groups = new Map<string, AssessmentQuestion[]>()
  for (const question of questions) {
    const skill = skillOf(question)
    if (!groups.has(skill)) groups.set(skill, [])
    groups.get(skill)!.push(question)
  }
  const queues = shuffle([...groups.keys()], random).map(skill => shuffle(groups.get(skill)!, random))
  const ordered: AssessmentQuestion[] = []
  let added = true
  while (added) {
    added = false
    for (const queue of queues) {
      const next = queue.shift()
      if (!next) continue
      ordered.push(next)
      added = true
    }
  }
  return ordered
}

const quotas = (size: number, mix: Record<Difficulty, number>): Record<Difficulty, number> => {
  const easy = Math.round(size * mix.easy)
  const medium = Math.round(size * mix.medium)
  return { easy, medium, hard: Math.max(0, size - easy - medium) }
}

// The order in which questions that fell inside the window may come back: the
// oldest exam's questions first, the newest exam's last.
const repeatOrder = (window: ExamWindow, windowSize: number): string[] => {
  const recent = window.slice(0, Math.max(0, windowSize))
  const oldestFirst = [...recent].reverse()
  return oldestFirst.flat()
}

export function selectExamQuestions(options: SelectOptions): ExamDraw {
  const random = options.random ?? Math.random
  const size = Math.max(1, options.size ?? EXAM_SIZE)
  const windowSize = options.windowSize ?? EXAM_WINDOW_SIZE
  const window = options.window ?? []
  const mix = { ...DEFAULT_MIX, ...(options.mix ?? {}) }

  const inCourse = options.courseId && options.courseId !== 'all'
    ? options.bank.filter(question => question.courseId === options.courseId)
    : options.bank
  // A question with no valid answer cannot be marked, so it never reaches a paper.
  const pool = inCourse.filter(question =>
    Array.isArray(question.options) &&
    question.options.length >= 2 &&
    question.options.length <= 4 &&
    Number.isInteger(question.answer) &&
    question.answer >= 0 &&
    question.answer < question.options.length)
  if (!pool.length) return { questions: [], repeated: [], short: true }

  const required = Math.min(size, pool.length)
  const blocked = new Set(repeatOrder(window, windowSize))
  const blockedOrder = repeatOrder(window, windowSize)

  // Preferred: everything outside the window. Allowed: the window's questions in
  // the order they become acceptable, oldest exam first.
  const preferred = pool.filter(question => !blocked.has(question.id))
  const allowedLater = blockedOrder
    .map(id => pool.find(question => question.id === id))
    .filter((question): question is AssessmentQuestion => Boolean(question))

  const chosen: AssessmentQuestion[] = []
  const repeated: string[] = []
  const take = (question: AssessmentQuestion, fromWindow: boolean) => {
    if (chosen.some(item => item.id === question.id)) return
    chosen.push(question)
    if (fromWindow) repeated.push(question.id)
  }

  // A third of the paper comes from «أخطائي» when there is anything there.
  const weakIds = new Set(options.weakQuestionIds ?? [])
  const weakTarget = Math.min(Math.floor(required * WEAK_SHARE), required)
  const weakPreferred = shuffle(preferred.filter(question => weakIds.has(question.id)), random)
  for (const question of weakPreferred.slice(0, weakTarget)) take(question, false)
  if (chosen.length < weakTarget) {
    for (const question of allowedLater.filter(item => weakIds.has(item.id))) {
      if (chosen.length >= weakTarget) break
      take(question, true)
    }
  }

  const target = quotas(required, mix)
  const fillDifficulty = (difficulty: Difficulty, limit: number, sources: AssessmentQuestion[][]) => {
    let taken = chosen.filter(question => question.difficulty === difficulty).length
    for (const source of sources) {
      if (taken >= limit) break
      const fromWindow = source === allowedLater
      const candidates = interleaveBySkill(source.filter(question =>
        question.difficulty === difficulty && !chosen.some(item => item.id === question.id)), random)
      for (const question of candidates) {
        if (taken >= limit) break
        take(question, fromWindow)
        taken += 1
      }
    }
  }

  // Avoiding a repeat comes before matching the difficulty mix: a paper is first filled from what the
  // window has not seen, by difficulty and then from anything unseen, and only a paper that is still
  // short reaches back into the window, oldest exam first.
  const fillAny = (source: AssessmentQuestion[]) => {
    const fromWindow = source === allowedLater
    for (const question of interleaveBySkill(source.filter(item => !chosen.some(chosenItem => chosenItem.id === item.id)), random)) {
      if (chosen.length >= required) break
      take(question, fromWindow)
    }
  }
  for (const difficulty of ['easy', 'medium', 'hard'] as const) fillDifficulty(difficulty, target[difficulty], [preferred])
  if (chosen.length < required) fillAny(preferred)
  if (chosen.length < required) {
    for (const difficulty of ['easy', 'medium', 'hard'] as const) fillDifficulty(difficulty, target[difficulty], [allowedLater])
    fillAny(allowedLater)
  }

  return {
    questions: shuffle(chosen, random).slice(0, required),
    repeated,
    short: chosen.length < size,
  }
}

// Remember an exam's questions. The newest exam is first; only the last
// windowSize exams are kept.
export function pushExamToWindow(window: ExamWindow, questionIds: string[], windowSize = EXAM_WINDOW_SIZE): ExamWindow {
  const cleaned = questionIds.filter(id => typeof id === 'string' && id.length > 0)
  if (!cleaned.length) return window
  return [cleaned, ...window].slice(0, Math.max(1, windowSize))
}

const WINDOW_KEY = 'codeverse-exam-window-v1'

const isWindow = (value: unknown): value is ExamWindow =>
  Array.isArray(value) && value.every(exam => Array.isArray(exam) && exam.every(id => typeof id === 'string'))

export function readExamWindow(): ExamWindow {
  try {
    const stored: unknown = JSON.parse(appStorage.getItem(WINDOW_KEY) ?? '[]')
    return isWindow(stored) ? stored.slice(0, EXAM_WINDOW_SIZE) : []
  } catch {
    return []
  }
}

export function writeExamWindow(window: ExamWindow): void {
  try {
    appStorage.setItem(WINDOW_KEY, JSON.stringify(window.slice(0, EXAM_WINDOW_SIZE)))
  } catch {
    /* The exam still runs; only the repeat guard across restarts is lost. */
  }
}

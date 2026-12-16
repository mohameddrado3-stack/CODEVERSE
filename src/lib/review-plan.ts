// The last-week review plan.
//
// Given a date - an exam, the end of a unit - this works backwards from it and
// says what to review on each remaining day. It runs on his own data only: the
// mistakes list, the flashcards he marked as needing review, and the lessons he
// has not finished or never opened. No model call, no network, no randomness:
// the same data and the same date always produce the same plan.
//
// The first day is the lightest on purpose. A plan that opens with the hardest
// work is a plan nobody starts.

import type { CompletionReport } from '../data/completion-store'
import type { MistakeEntry } from '../data/mistakes-store'

export type ReviewTaskKind = 'mistakes' | 'flashcards' | 'lesson' | 'sweep'

export type ReviewTask = {
  /** Stable across regenerations, so a tick stays attached to the same task. */
  id: string
  kind: ReviewTaskKind
  title: string
  detail: string
  minutes: number
}

export type ReviewDay = {
  date: string
  weekday: string
  label: string
  daysLeft: number
  tasks: ReviewTask[]
  minutes: number
  focus: string
  level: 'خفيف' | 'متوسط' | 'تقيل'
}

export type ReviewPlanInput = {
  report: CompletionReport
  mistakes: MistakeEntry[]
  flashcardMarks: Record<string, Record<string, 'known' | 'review'>>
  /** Cairo calendar day, yyyy-mm-dd. */
  today: string
  targetDate: string
  dailyMinutes: number
  /** 'all', or a subject id like 'baccalaureate:1' / 'academy:javascript'. */
  subject: string
}

export type ReviewPlan = {
  days: ReviewDay[]
  daysAvailable: number
  demandMinutes: number
  capacityMinutes: number
  counts: { mistakes: number; reviewCards: number; unfinished: number; unopened: number }
  notes: string[]
  empty: boolean
}

type Unit = {
  key: string
  subjectId: string
  weight: number
  minutes: number
  tasks: ReviewTask[]
}

const DAY_MS = 86400000

export const cairoToday = (now = new Date()): string => {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now)
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]))
  return values.year + '-' + values.month + '-' + values.day
}

export const shiftDay = (key: string, delta: number): string => {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day + delta)).toISOString().slice(0, 10)
}

export const daysBetween = (from: string, to: string): number =>
  Math.round((Date.parse(to + 'T00:00:00Z') - Date.parse(from + 'T00:00:00Z')) / DAY_MS)

const atNoon = (key: string) => new Date(key + 'T12:00:00Z')

export const weekdayName = (key: string): string => new Intl.DateTimeFormat('ar-EG', { weekday: 'long', timeZone: 'UTC' }).format(atNoon(key))

export const dayLabel = (key: string): string =>
  new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(atNoon(key))

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

const subjectMatches = (subjectId: string, filter: string) => filter === 'all' || subjectId === filter

export function buildReviewPlan(input: ReviewPlanInput): ReviewPlan {
  const { report, mistakes, flashcardMarks, today, targetDate, subject } = input
  const dailyMinutes = clamp(Math.round(input.dailyMinutes), 15, 180)

  const subjectName = new Map(report.subjects.map(item => [item.id, item.title]))
  const units: Unit[] = []
  const counts = { mistakes: 0, reviewCards: 0, unfinished: 0, unopened: 0 }

  // 1. What he got wrong. Mistakes are kept per exam course, so a course is the
  //    unit: the list is his own, not a guess at where each question came from.
  const byCourse = new Map<string, MistakeEntry[]>()
  for (const mistake of mistakes) {
    const list = byCourse.get(mistake.courseId) ?? []
    list.push(mistake)
    byCourse.set(mistake.courseId, list)
  }
  for (const [courseId, list] of byCourse) {
    const subjectId = 'academy:' + courseId
    if (!subjectMatches(subjectId, subject)) continue
    counts.mistakes += list.length
    const courseName = subjectName.get(subjectId) ?? courseId
    units.push({
      key: 'mistakes:' + courseId,
      subjectId,
      weight: 5 + list.length * 0.6,
      minutes: clamp(list.length * 3, 6, 30),
      tasks: [{
        id: 'mistakes:' + courseId,
        kind: 'mistakes',
        title: 'حل تاني ' + list.length + ' سؤال أخطأت فيهم',
        detail: 'من اختبارات ' + courseName,
        minutes: clamp(list.length * 3, 6, 30),
      }],
    })
  }

  // 2. The cards he himself marked as needing review.
  for (const lesson of report.lessons) {
    const marks = flashcardMarks[lesson.lessonId] ?? {}
    const review = Object.values(marks).filter(mark => mark === 'review').length
    if (review === 0) continue
    const subjectId = lesson.group + ':' + lesson.subjectId
    if (!subjectMatches(subjectId, subject)) continue
    counts.reviewCards += review
    units.push({
      key: 'cards:' + lesson.key,
      subjectId,
      weight: 2.5 + review * 0.25,
      minutes: clamp(Math.round(review * 0.7), 4, 20),
      tasks: [{
        id: 'cards:' + lesson.key,
        kind: 'flashcards',
        title: 'راجع ' + review + ' بطاقة معلّمها للمراجعة',
        detail: lesson.title,
        minutes: clamp(Math.round(review * 0.7), 4, 20),
      }],
    })
  }

  // 3. Lessons he opened and did not finish.
  for (const lesson of report.lessons) {
    if (!lesson.opened || lesson.completed) continue
    const subjectId = lesson.group + ':' + lesson.subjectId
    if (!subjectMatches(subjectId, subject)) continue
    counts.unfinished += 1
    units.push({
      key: 'finish:' + lesson.key,
      subjectId,
      weight: 2.2,
      minutes: 10,
      tasks: [{
        id: 'finish:' + lesson.key,
        kind: 'lesson',
        title: 'أكمل درس: ' + lesson.title,
        detail: lesson.reason,
        minutes: 10,
      }],
    })
  }

  // 4. Lessons he never opened, bounded: a week cannot absorb a whole curriculum
  //    of first readings, so they get a share of the time and the rest is named.
  const unopened = report.lessons.filter(lesson => !lesson.opened && subjectMatches(lesson.group + ':' + lesson.subjectId, subject))
  counts.unopened = unopened.length

  const daysAvailable = Math.max(1, daysBetween(today, targetDate))
  const dates = Array.from({ length: daysAvailable }, (_, index) => shiftDay(today, index))
  const ramp = (index: number) => (daysAvailable === 1 ? 1 : 0.4 + 0.6 * (index / (daysAvailable - 1)))
  const capacity = dates.map((_, index) => Math.round(dailyMinutes * ramp(index)))
  const capacityTotal = capacity.reduce((total, value) => total + value, 0)

  let unopenedBudget = Math.round(capacityTotal * 0.4)
  let unopenedSkipped = 0
  for (const lesson of unopened) {
    const minutes = 12
    if (unopenedBudget - minutes < 0) { unopenedSkipped += 1; continue }
    unopenedBudget -= minutes
    units.push({
      key: 'open:' + lesson.key,
      subjectId: lesson.group + ':' + lesson.subjectId,
      weight: 1.7,
      minutes,
      tasks: [{
        id: 'open:' + lesson.key,
        kind: 'lesson',
        title: 'افتح درس: ' + lesson.title,
        detail: 'لسه ما فتحتوش · أول قراءة',
        minutes,
      }],
    })
  }

  const demandMinutes = units.reduce((total, unit) => total + unit.minutes, 0)
  const notes: string[] = []
  const empty = units.length === 0

  if (empty) {
    return {
      days: [],
      daysAvailable,
      demandMinutes: 0,
      capacityMinutes: capacityTotal,
      counts,
      notes: ['مفيش بيانات كفاية لسه: مفيش أخطاء مسجّلة، ولا بطاقات معلّمها للمراجعة، ولا دروس مفتوحة ناقصة. حل امتحان أو راجع بطاقات، وبعدين ارجع للخطة.'],
      empty: true,
    }
  }

  // Heaviest first, each unit into the earliest day that still has room. Because
  // day one has the smallest share of the time, it only ever takes small units.
  const remaining = [...capacity]
  const buckets: ReviewTask[][] = dates.map(() => [])
  const ordered = [...units].sort((left, right) => right.weight - left.weight)
  for (const unit of ordered) {
    let target = remaining.findIndex(room => room >= unit.minutes)
    if (target < 0) {
      const largest = Math.max(...remaining)
      target = remaining.indexOf(largest)
    }
    buckets[target].push(...unit.tasks)
    remaining[target] -= unit.minutes
  }

  // A first day of more than two small things is not a light start, so anything
  // over that moves to the next day that has room.
  if (daysAvailable > 1) {
    while (buckets[0].length > 2) {
      const moved = buckets[0].splice(0, 1)[0]
      const room = remaining.findIndex((value, index) => index > 0 && value >= moved.minutes)
      const target = room > 0 ? room : 1
      buckets[target].push(moved)
      remaining[target] -= moved.minutes
    }
  }

  // The last study day closes with a quick pass over everything that was flagged,
  // because that is the day the plan is actually working towards.
  const sweepCards = counts.reviewCards
  const sweepMistakes = counts.mistakes
  if (daysAvailable > 1 && (sweepCards > 0 || sweepMistakes > 0)) {
    const last = buckets[daysAvailable - 1]
    const parts: string[] = []
    if (sweepMistakes > 0) parts.push(sweepMistakes + ' سؤال')
    if (sweepCards > 0) parts.push(sweepCards + ' بطاقة')
    last.push({
      id: 'sweep:' + dates[daysAvailable - 1],
      kind: 'sweep',
      title: 'مراجعة سريعة قبل ' + dayLabel(targetDate),
      detail: parts.join(' و') + ' · من غير ما تفتح حاجة جديدة',
      minutes: clamp(Math.round(dailyMinutes * 0.4), 10, 40),
    })
  }

  const days: ReviewDay[] = dates.map((date, index) => {
    const tasks = buckets[index]
    const minutes = tasks.reduce((total, task) => total + task.minutes, 0)
    // A day is named for what it mostly is, and says so only when one kind owns
    // most of the time: a day that mixes cards, a lesson and questions is not an
    // "errors" day, it is a mixed day.
    const minutesByKind = new Map<ReviewTaskKind, number>()
    for (const task of tasks) minutesByKind.set(task.kind, (minutesByKind.get(task.kind) ?? 0) + task.minutes)
    const dominant = [...minutesByKind.entries()].sort((left, right) => right[1] - left[1])[0]
    const kindLabel: Record<ReviewTaskKind, string> = {
      mistakes: 'أخطاء سابقة',
      flashcards: 'بطاقات المراجعة',
      lesson: 'دروس ناقصة',
      sweep: 'مراجعة سريعة',
    }
    const focus = tasks.length === 0
      ? 'يوم راحة أو مراجعة حرة'
      : index === 0
        ? 'بداية خفيفة'
        : index === daysAvailable - 1
          ? 'آخر يوم قبل ' + dayLabel(targetDate)
          : dominant && minutes > 0 && dominant[1] / minutes >= 0.6
            ? kindLabel[dominant[0]]
            : 'يوم منوّع'
    return {
      date,
      weekday: weekdayName(date),
      label: dayLabel(date),
      daysLeft: daysAvailable - index,
      tasks,
      minutes,
      focus,
      level: minutes <= dailyMinutes * 0.5 ? 'خفيف' : minutes <= dailyMinutes * 0.85 ? 'متوسط' : 'تقيل',
    }
  })

  if (demandMinutes > capacityTotal) {
    notes.push('الوقت مش كفاية لكل حاجة: الشغل المطلوب حوالي ' + demandMinutes + ' دقيقة، والـ ' + daysAvailable + ' يوم بيستوعبوا ' + capacityTotal + '. الأهم اتحط الأول، وباقي الدروس اللي ما فتحتهاش اتحوّل لمراجعة سريعة.')
  }
  if (unopenedSkipped > 0) {
    notes.push('فاضل ' + unopenedSkipped + ' درس لسه ما فتحتوش بره الخطة، لأن الأسبوع مش هيستوعب كل المنهج من أول قراءة.')
  }
  if (daysAvailable === 1) {
    notes.push('فاضل يوم واحد بس. الخطة كلها في يوم واحد، فابدأ بأول مهمة وكمّل بالترتيب.')
  }

  return { days, daysAvailable, demandMinutes, capacityMinutes: capacityTotal, counts, notes, empty }
}

import type { AssessmentQuestion } from '../data/assessment-bank'

export type WeakTopic = {
  key: string
  courseId: string
  topic: string
  label: string
  wrongCount: number
  questionIds: string[]
  lessonIds: string[]
}

const topicLabel = (topic: string, courseId: string): string => {
  const chapter = /^chapter-(\d+)$/i.exec(topic)
  if (chapter) return 'الفصل ' + chapter[1]
  const labels: Record<string, string> = {
    html: 'HTML',
    css: 'CSS',
    javascript: 'JavaScript',
    js: 'JavaScript',
    typescript: 'TypeScript',
    python: 'Python',
    sql: 'SQL',
    api: 'واجهات API',
    baccalaureate: 'منهج البكالوريا',
    cybersecurity: 'الأمن السيبراني',
  }
  return labels[topic.toLowerCase()] ?? labels[courseId.toLowerCase()] ?? topic.replace(/[-_]+/g, ' ')
}

export function getWeakestTopics(
  questions: readonly AssessmentQuestion[],
  answers: readonly number[],
  limit = 3,
): WeakTopic[] {
  const grouped = new Map<string, WeakTopic>()
  questions.forEach((question, index) => {
    if (answers[index] === question.answer) return
    const topic = question.topic?.trim() || question.skill?.trim() || question.courseId
    const key = question.courseId + ':' + topic.toLocaleLowerCase()
    const item = grouped.get(key) ?? {
      key,
      courseId: question.courseId,
      topic,
      label: topicLabel(topic, question.courseId),
      wrongCount: 0,
      questionIds: [],
      lessonIds: [],
    }
    item.wrongCount += 1
    item.questionIds.push(question.id)
    for (const lessonId of question.lessonIds ?? []) {
      if (!item.lessonIds.includes(lessonId)) item.lessonIds.push(lessonId)
    }
    grouped.set(key, item)
  })
  return [...grouped.values()]
    .sort((a, b) => b.wrongCount - a.wrongCount || a.label.localeCompare(b.label, 'ar'))
    .slice(0, Math.max(0, Math.min(3, Math.floor(limit))))
}

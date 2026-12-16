// The question bank knows the course, not the lesson. A lesson's own knowledge check
// shares its wording with the bank often enough to name the lesson, but a near-match
// must never name a lesson from a course the question is not in.
export type MistakeSource = { course: string; lesson?: string }

export function describeMistakeSource(
  courseId: string,
  question: string,
  courseNames: Map<string, string>,
  questionSources: Map<string, MistakeSource>,
): string {
  const named = courseNames.get(courseId)
  const matched = questionSources.get(question.trim())
  const course = named ?? matched?.course ?? (courseId === 'all' ? 'اختبار شامل' : courseId)
  const lesson = matched && matched.course === course ? matched.lesson : undefined
  return lesson ? course + ' · ' + lesson : course
}

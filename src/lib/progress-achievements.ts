export type ProgressAchievementInput = {
  completedLessons: number
  streak: number
  longestStreak: number
  finishedPapers: number
  totalActiveDays: number
  bestAccuracy: number
  perfectAccuracy: boolean
  stableCards: number
  clearedMistakesAfterHavingSome: boolean
  weeklyDays: number
  weeklyGoal: number
}

export type ProgressAchievement = {
  id: string
  title: string
  description: string
  earned: boolean
  icon: 'graduation' | 'award' | 'flame' | 'trophy' | 'gauge' | 'check'
}

export const WEEKLY_GOAL_KEY = 'codeverse-weekly-study-goal-v1'
export const DEFAULT_WEEKLY_GOAL = 5

export function normaliseWeeklyGoal(value: unknown): number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 3 && value <= 7
    ? value
    : DEFAULT_WEEKLY_GOAL
}

export function getProgressAchievements(input: ProgressAchievementInput): ProgressAchievement[] {
  const badges: ProgressAchievement[] = [
    { id: 'lesson-1', title: 'بداية الطريق', description: 'أكمل أول درس', earned: input.completedLessons >= 1, icon: 'graduation' },
    { id: 'lesson-10', title: 'عشرة دروس', description: 'أكمل 10 دروس', earned: input.completedLessons >= 10, icon: 'graduation' },
    { id: 'lesson-25', title: 'ربع المئة', description: 'أكمل 25 درس', earned: input.completedLessons >= 25, icon: 'award' },
    { id: 'lesson-50', title: 'خمسون خطوة', description: 'أكمل 50 درس', earned: input.completedLessons >= 50, icon: 'award' },
    { id: 'lesson-100', title: 'مئة درس', description: 'أكمل 100 درس', earned: input.completedLessons >= 100, icon: 'trophy' },
    { id: 'exam-1', title: 'أول اختبار', description: 'أكمل أول اختبار', earned: input.finishedPapers >= 1, icon: 'trophy' },
    { id: 'exam-5', title: 'متدرّب ملتزم', description: 'أكمل 5 اختبارات', earned: input.finishedPapers >= 5, icon: 'trophy' },
    { id: 'exam-10', title: 'عشرة اختبارات', description: 'أكمل 10 اختبارات', earned: input.finishedPapers >= 10, icon: 'award' },
    { id: 'exam-25', title: 'خبير الاختبارات', description: 'أكمل 25 اختبار', earned: input.finishedPapers >= 25, icon: 'trophy' },
    { id: 'accuracy-90', title: 'دقة عالية', description: 'احصل على 90% في اختبار', earned: input.bestAccuracy >= 90, icon: 'gauge' },
    { id: 'accuracy-100', title: 'إجابة كاملة', description: 'احصل على 100% في اختبار', earned: input.perfectAccuracy, icon: 'award' },
    { id: 'streak-3', title: 'استمرارية', description: 'حافظ على نشاط 3 أيام متتالية', earned: input.longestStreak >= 3, icon: 'flame' },
    { id: 'streak-7', title: 'أسبوع من التقدّم', description: 'حافظ على نشاط 7 أيام متتالية', earned: input.longestStreak >= 7, icon: 'flame' },
    { id: 'streak-30', title: 'شهر من الالتزام', description: 'حافظ على نشاط 30 يوم متتالي', earned: input.longestStreak >= 30, icon: 'trophy' },
    { id: 'active-7', title: 'سبعة أيام نشاط', description: 'ذاكر في 7 أيام مختلفة', earned: input.totalActiveDays >= 7, icon: 'check' },
    { id: 'active-30', title: 'ثلاثون يوم نشاط', description: 'ذاكر في 30 يوم مختلف', earned: input.totalActiveDays >= 30, icon: 'award' },
    { id: 'cards-5', title: 'ثبّت خمس بطاقات', description: 'خمس بطاقات بقت فترتها 3 أيام أو أكتر', earned: input.stableCards >= 5, icon: 'graduation' },
    { id: 'cards-10', title: 'ذاكرة قوية', description: 'ثبّت 10 بطاقات للمراجعة', earned: input.stableCards >= 10, icon: 'trophy' },
    { id: 'mistakes-cleared', title: 'قائمة نظيفة', description: 'صفّر قائمة أخطائك بعد ما كان فيها عناصر', earned: input.clearedMistakesAfterHavingSome, icon: 'check' },
    { id: 'weekly-goal', title: 'هدف الأسبوع', description: 'حقّق عدد أيام المذاكرة اللي حددته للأسبوع', earned: input.weeklyDays >= input.weeklyGoal, icon: 'award' },
  ]
  return badges
}

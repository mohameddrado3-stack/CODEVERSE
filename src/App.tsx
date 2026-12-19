import DueToday from './components/DueToday'
import SectionError from './components/SectionError'
import PrivacyScreen from './components/PrivacyScreen'
import UnsupportedWebView from './components/UnsupportedWebView'
import { isWebViewTooOld } from './lib/webview-check'
import { readExamWindow, selectExamQuestions, writeExamWindow } from './lib/exam-selection'
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { Capacitor } from '@capacitor/core'
import type { LanguageCourse, LanguageLesson } from './data/language-curriculum'
import { courseIndex as COURSE_INDEX, type CourseIndexEntry } from './data/course-index'
import { loadCourseLessons } from './data/course-lessons'
import type { CourseLibraryEntry } from './data/course-library'
import type { AssessmentQuestion } from './data/assessment-bank'
import { dismissProfileDialog, profileDialogDismissed, readLocalProfile, writeLocalProfile, type LocalProfile } from './data/local-profile'
import { CURRICULUM_STATS, loadCourseDirectory } from './data/course-directory'
import { readOfflineLearningPayload } from './data/offline-learning-store'
import { readExamProgress } from './lib/exam-progress'
import { getWeakestTopics } from './lib/weakest-topics'
const CodeStudio = lazy(() => import('./components/CodeStudio'))
const BaccalaureateAcademy = lazy(() => import('./components/BaccalaureateAcademy'))
const LearningSuite = lazy(() => import('./components/LearningSuite'))
const AIAssistantDock = lazy(() => import('./components/AIAssistantDock'))
const CyberLab = lazy(() => import('./components/CyberLab'))
const SkillTree = lazy(() => import('./components/SkillTree'))
const LocalProfileDialog = lazy(() => import('./components/LocalProfileDialog'))
import type { ExamAttempt } from './components/ProgressCenter'
const ProgressCenter = lazy(() => import('./components/ProgressCenter'))
const Flashcards = lazy(() => import('./components/Flashcards'))
const StudyBoard = lazy(() => import('./components/StudyBoard'))
const LocalBookViewer = lazy(() => import('./components/LocalBookViewer'))
import ResumeCard from './components/ResumeCard'
import CompletionSummary from './components/CompletionSummary'
import SmartSearch from './components/SmartSearch'
import MistakesList from './components/MistakesList'
import { clearResumeEntry, readResumeState, saveResumeEntry, type ResumeEntry, type ResumeSubject } from './data/resume-state'
import { clearExamSession, readExamSession, saveExamSession } from './data/exam-session'
import { clearMistakes, readMistakes, recordMistakes, resolveMistakes, type MistakeEntry } from './data/mistakes-store'
import { BOOK_OPEN_EVENT, BOOK_PAGE_EVENT } from './data/book-link'
import {
  Activity, ArrowLeft, ArrowUpLeft, BookOpen, Bot, Braces, BrainCircuit,
  Check, ChevronLeft, Code2, Compass, Copy, Cpu, GraduationCap,
  Home, LockKeyhole, Menu, RotateCcw, Search,
  ShieldCheck, Sparkles, Terminal, Trophy, X, Moon, Sun, UserRound,
} from 'lucide-react'
import { isNative, readSetting, setStatusBarTheme, writeSetting } from './lib/native'
import { appStorage } from './lib/appStorage'


const WEAK_TOPIC_STYLES = `
.weak-topic-summary { display:grid; gap:10px; margin:16px 0; padding:14px; border:1px solid var(--accent-line); border-radius:14px; background:var(--accent-softer); }
.weak-topic-summary h3 { margin:0; color:var(--text); font-size:var(--fs-md); }
.weak-topic-summary ol { display:grid; gap:8px; margin:0; padding-inline-start:22px; }
.weak-topic-summary li { display:flex; align-items:center; justify-content:space-between; gap:12px; min-width:0; padding:9px 10px; border-radius:10px; background:var(--surface-raised); }
.weak-topic-summary li > div { display:grid; gap:3px; min-width:0; }
.weak-topic-summary li strong { color:var(--text); font-size:var(--fs-sm); }
.weak-topic-summary li small { color:var(--text-dim); font-size:var(--fs-xs); }
.weak-topic-summary li button { display:inline-flex; flex:0 0 auto; align-items:center; gap:5px; min-height:42px; padding:7px 9px; border:1px solid var(--accent-line); border-radius:9px; color:var(--accent); background:var(--accent-soft); font-size:var(--fs-xs); font-weight:700; }
.weak-topic-perfect { margin:10px 0; color:var(--success); font-weight:700; }
@media(max-width:540px) { .weak-topic-summary li { align-items:flex-start; flex-wrap:wrap; } .weak-topic-summary li button { width:100%; justify-content:center; } }
`

function RouteLoading() {
  return <div className="route-skeleton" role="status" aria-live="polite" aria-busy="true">
    <span className="skeleton skeleton-line is-title" />
    <span className="skeleton skeleton-line is-lead" />
    <div className="route-skeleton-grid">
      <span className="skeleton skeleton-card" />
      <span className="skeleton skeleton-card" />
      <span className="skeleton skeleton-card" />
    </div>
    <span className="visually-hidden">جارٍ تجهيز القسم...</span>
  </div>
}

type PageId = 'home' | 'academy' | 'learning' | 'cards' | 'baccalaureate' | 'cyber' | 'studio' | 'ai' | 'challenges' | 'study' | 'privacy'
const readExamHistory = (): ExamAttempt[] => {
  try {
    const value: unknown = JSON.parse(appStorage.getItem('codeverse-exam-history-v1') ?? '[]')
    if (!Array.isArray(value)) return []
    return value.filter((item): item is ExamAttempt => !!item && typeof item === 'object' &&
      typeof item.id === 'string' && typeof item.courseId === 'string' && item.courseId.length > 0 &&
      typeof item.score === 'number' && Number.isInteger(item.score) && item.score >= 0 &&
      typeof item.total === 'number' && Number.isInteger(item.total) && item.total > 0 &&
      item.score <= item.total && typeof item.completedAt === 'number' && Number.isFinite(item.completedAt) &&
      (!('wrongQuestionIds' in item) || (Array.isArray(item.wrongQuestionIds) && item.wrongQuestionIds.every((id: unknown) => typeof id === 'string')))
    ).slice(0, 100)
  } catch { return [] }
}

const readActivityDays = (): string[] => {
  try {
    const value: unknown = JSON.parse(appStorage.getItem('codeverse-activity-days-v1') ?? '[]')
    return Array.isArray(value) ? Array.from(new Set(value.filter((item): item is string => typeof item === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(item)))).slice(-365) : []
  } catch { return [] }
}

const getCairoDateKey = () => {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date())
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]))
  return values.year + '-' + values.month + '-' + values.day
}

const navigation: { id: PageId; title: string; icon: typeof Compass }[] = [
  { id: 'home', title: 'الرئيسية', icon: Compass },
  { id: 'academy', title: 'أكاديمية البرمجة', icon: GraduationCap },
  { id: 'learning', title: 'مركز التعلّم', icon: BrainCircuit },
  { id: 'cards', title: 'بطاقات المصطلحات', icon: GraduationCap },
  { id: 'baccalaureate', title: 'منهج البكالوريا', icon: BookOpen },
  { id: 'studio', title: 'المحرر', icon: Code2 }, 
  { id: 'cyber', title: 'الأمن السيبراني', icon: LockKeyhole },
  { id: 'ai', title: 'مساعد الذكاء الاصطناعي', icon: Bot },
  { id: 'challenges', title: 'التحديات', icon: Trophy },
  { id: 'study', title: 'دراستي', icon: Activity },
  { id: 'privacy', title: 'الخصوصية', icon: ShieldCheck },
]

const navigationGroups: Array<{ title: string; items: PageId[] }> = [
  { title: 'التعلّم', items: ['academy', 'learning', 'baccalaureate', 'cards'] },
  { title: 'التدريب والتطبيق', items: ['challenges', 'cyber'] },
  { title: 'الأدوات', items: ['studio', 'ai'] },
  { title: 'حسابك وتقدّمك', items: ['study', 'privacy'] },
]

// Phone navigation: the four screens a learner opens all day, plus the rest of
// the list behind "المزيد". The sidebar keeps every page reachable on wide screens.
const tabBarItems: Array<{ id: PageId; title: string; icon: typeof Home }> = [
  { id: 'home', title: 'الرئيسية', icon: Home },
  { id: 'baccalaureate', title: 'البكالوريا', icon: GraduationCap },
  { id: 'studio', title: 'المحرر', icon: Code2 },
  { id: 'ai', title: 'المساعد', icon: Bot },
]

const sections = [
  { page: 'academy' as const, icon: GraduationCap, title: 'أكاديمية البرمجة', description: 'اتعلم من الصفر لحد بناء مشاريع حقيقية', tag: 'تعلّم', color: 'mint' },
  { page: 'learning' as const, icon: BrainCircuit, title: 'مركز التعلّم', description: 'مدرّس معاك، ومراجع للكود، وخريطة تساعدك تتابع تقدّمك', tag: 'طوّر', color: 'blue' },
  { page: 'cards' as const, icon: GraduationCap, title: 'بطاقات المصطلحات', description: 'راجع مصطلحات كل درس بكروت تقدر تقلبها وتختبر نفسك بيها', tag: 'راجع', color: 'mint' },
  { page: 'baccalaureate' as const, icon: BookOpen, title: 'منهج البرمجة والذكاء الاصطناعي', description: 'شرح منهج البرمجة والذكاء الاصطناعي مع امتحانات تراكمية', tag: 'ذاكر', color: 'gold' },
  { page: 'studio' as const, icon: Code2, title: 'المحرر الرئيسي', description: 'اكتب ملفات متعددة وشغّل معاينة مشاريع الويب واحفظ عملك', tag: 'ابنِ', color: 'blue' }, 
  { page: 'cyber' as const, icon: ShieldCheck, title: 'الأمن السيبراني', description: 'مسارات دفاعية ومختبرات تدريب آمنة', tag: 'احمِ', color: 'blue' },
  { page: 'ai' as const, icon: Bot, title: 'مساعد الذكاء الاصطناعي', description: 'مساحة مخصصة لمساعد برمجي ذكي', tag: 'اسأل', color: 'violet' },
  { page: 'challenges' as const, icon: Trophy, title: 'التحديات', description: 'اختبر نفسك وطوّر مستواك خطوة بخطوة', tag: 'تحدَّ', color: 'gold' },
]


let courseLibraryPromise: Promise<Record<string, CourseLibraryEntry>> | null = null
let assessmentBankPromise: Promise<AssessmentQuestion[]> | null = null

// The academy list needs course metadata and lesson ids, not lesson bodies. A downloaded offline
// pack carries everything, so it wins; otherwise the index is loaded and one course's lessons are
// fetched when a track is opened.
let academyPromise: Promise<{ index: CourseIndexEntry[]; offline: LanguageCourse[] | null }> | null = null
const loadAcademy = () => academyPromise ??= (async () => {
  const offline = await readOfflineLearningPayload()
  if (offline?.curriculum) {
    return { index: offline.curriculum.map(course => ({ id: course.id, name: course.name, category: course.category, level: course.level, description: course.description, prerequisites: course.prerequisites, roadmap: course.roadmap, lessonIds: course.lessons.map(lesson => lesson.id) })), offline: offline.curriculum }
  }
  return { index: COURSE_INDEX, offline: null }
})().catch(error => { academyPromise = null; throw error })
const loadCourseLibrary = () => courseLibraryPromise ??= (async () => { const offline = await readOfflineLearningPayload(); if (offline?.library) return offline.library; return (await import('./data/course-library')).courseLibraryById })().catch(error => { courseLibraryPromise = null; throw error })
const loadAssessmentBank = () => assessmentBankPromise ??= (async () => { const offline = await readOfflineLearningPayload(); if (offline?.assessment) return offline.assessment; return (await import('./data/full-assessment-bank')).assessmentQuestions })().catch(error => { assessmentBankPromise = null; throw error })

// The paper is drawn by src/lib/exam-selection.ts: it keeps a window of the last exams and does not
// ask a question from them again while the bank can fill the paper without it.
const drawExam = (bank: AssessmentQuestion[], courseId: string, weakQuestionIds: string[] = []): AssessmentQuestion[] =>
  selectExamQuestions({ bank, courseId, window: readExamWindow(), weakQuestionIds }).questions


function App() {
  const [activePage, setActivePage] = useState<PageId>('home')
  const [navDirection, setNavDirection] = useState<'fwd' | 'back'>('fwd')
  const [assistantOpen, setAssistantOpen] = useState(false)
  // Text the editor hands to the assistant: it fills the box, it is never sent on its own.
  const [assistantDraftRequest, setAssistantDraftRequest] = useState<{ text: string; at: number } | undefined>(undefined)
  const [courseIndex, setCourseIndex] = useState<CourseIndexEntry[]>([])
  const [offlineCourses, setOfflineCourses] = useState<LanguageCourse[] | null>(null)
  const [courseLessons, setCourseLessons] = useState<LanguageLesson[]>([])
  const [lessonsLoading, setLessonsLoading] = useState(false)
  const [courseOptions, setCourseOptions] = useState<Array<{ id: string; name: string }>>([])
  const [courseOptionsReady, setCourseOptionsReady] = useState(false)
  const [courseDataLoading, setCourseDataLoading] = useState(false)
  const [courseLibraryLoading, setCourseLibraryLoading] = useState(false)
  const [assessmentLoading, setAssessmentLoading] = useState(false)
  const [courseDataReady, setCourseDataReady] = useState(false)
  const [courseLibraryById, setCourseLibraryById] = useState<Record<string, CourseLibraryEntry>>({})
  const [courseLibraryReady, setCourseLibraryReady] = useState(false)
  const [assessmentQuestions, setAssessmentQuestions] = useState<AssessmentQuestion[]>([])
  const [assessmentReady, setAssessmentReady] = useState(false)
  const [dataLoadError, setDataLoadError] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [localProfile, setLocalProfile] = useState<LocalProfile | null>(() => readLocalProfile())
  // Asked once: a learner who closed it without filling it in is not asked again on every launch.
  const [profileDialogOpen, setProfileDialogOpen] = useState(() => Capacitor.isNativePlatform() && !readLocalProfile() && !profileDialogDismissed())
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try { return localStorage.getItem('codeverse-theme-v1') === 'light' ? 'light' : 'dark' } catch { return 'dark' }
  })
  const [homeQuery, setHomeQuery] = useState('')
  const [academyQuery, setAcademyQuery] = useState('')
  const [completedLessons, setCompletedLessons] = useState<string[]>(() => {
    try { return JSON.parse(appStorage.getItem('codeverse-learning-progress-v1') ?? '[]') as string[] } catch { return [] }
  })
  const [selectedTrack, setSelectedTrack] = useState<string | null>(null)
  const [lessonOpen, setLessonOpen] = useState(false)
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null)
  const [lessonAnswer, setLessonAnswer] = useState<number | null>(null)
  const [lessonReturn, setLessonReturn] = useState<{ track: string; lessonId: string } | null>(null)
  const [copyState, setCopyState] = useState('')
  const [questionIndex, setQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState<number[]>([])
  const [examCourse, setExamCourse] = useState('all')
  const [questions, setQuestions] = useState<AssessmentQuestion[]>([])
  const [examHistory, setExamHistory] = useState<ExamAttempt[]>(readExamHistory)
  const [activityDays, setActivityDays] = useState<string[]>(readActivityDays)
  const [resume, setResume] = useState(() => readResumeState())
  const [bookPage, setBookPage] = useState<number | null>(null)
  const [pendingBaccalaureateLessonId, setPendingBaccalaureateLessonId] = useState<string | null>(null)
  const [mistakes, setMistakes] = useState<MistakeEntry[]>(readMistakes)
  const [retryQuestions, setRetryQuestions] = useState<AssessmentQuestion[] | null>(null)
  const [examRestartPrompt, setExamRestartPrompt] = useState<string | null>(null)
  // Bumped by the retry button in a section's error state: the loader below runs again.
  const [reloadNonce, setReloadNonce] = useState(0)
  useEffect(() => {
    let active = true
    const load = async () => {
      setDataLoadError('')
      const jobs: Promise<void>[] = []
      if (activePage === 'academy' && !courseDataReady) {
        setCourseDataLoading(true)
        jobs.push(loadAcademy().then(({ index, offline }) => {
          if (active) { setCourseIndex(index); setOfflineCourses(offline); setCourseDataReady(true) }
        }).catch(() => {
          if (active) setDataLoadError('تعذر تحميل مسارات التعلم. تحقق من مساحة التخزين.')
        }).finally(() => { if (active) setCourseDataLoading(false) }))
      }
      if (activePage === 'challenges' && !courseOptionsReady) {
        jobs.push(loadCourseDirectory().then(data => {
          if (active) { setCourseOptions(data); setCourseOptionsReady(true) }
        }).catch(() => {
          if (active) setDataLoadError('تعذر تحميل قائمة المسارات.')
        }))
      }
      if (activePage === 'academy' && !courseLibraryReady) {
        setCourseLibraryLoading(true)
        jobs.push(loadCourseLibrary().then(data => {
          if (active) { setCourseLibraryById(data); setCourseLibraryReady(true) }
        }).catch(() => {
          if (active) setDataLoadError('تعذر تحميل المنهج التفصيلي للمسار.')
        }).finally(() => { if (active) setCourseLibraryLoading(false) }))
      }
      if (activePage === 'challenges' && !assessmentReady) {
        setAssessmentLoading(true)
        jobs.push(loadAssessmentBank().then(data => {
          if (active) {
            setAssessmentQuestions(data)
            // A retry of his mistakes, then an unfinished exam, then a fresh paper.
            const retry = retryQuestions
            const session = retry ? null : readExamSession()
            if (retry) {
              setQuestions(retry)
              setAnswers([])
              setQuestionIndex(0)
              setRetryQuestions(null)
            } else if (session) {
              setQuestions(session.questions)
              setAnswers(session.answers)
              setQuestionIndex(session.questionIndex)
              setExamCourse(session.courseId)
            } else {
              setQuestions(drawExam(data, 'all'))
            }
            setAssessmentReady(true)
          }
        }).catch(() => {
          if (active) setDataLoadError('تعذر تحميل بنك الأسئلة.')
        }).finally(() => { if (active) setAssessmentLoading(false) }))
      }
      await Promise.all(jobs)
    }
    void load()
    return () => { active = false }
  }, [activePage, courseDataReady, courseOptionsReady, courseLibraryReady, assessmentReady, reloadNonce])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    const themeColor = document.querySelector('meta[name="theme-color"]')
    themeColor?.setAttribute('content', theme === 'dark' ? '#0b0a11' : '#faf5ec')
    try { localStorage.setItem('codeverse-theme-v1', theme) } catch { /* Theme remains available for this session. */ }
    // The durable copy for the native app, where clearing WebView storage would otherwise take
    // the setting with it, and the status bar has to follow the theme.
    void writeSetting('codeverse-theme-v1', theme)
    void setStatusBarTheme(theme)
  }, [theme])

  // Preferences outranks localStorage on the native app: if the WebView's storage was cleared,
  // the theme the learner chose is still there.
  useEffect(() => {
    if (!isNative()) return
    void readSetting('codeverse-theme-v1').then(stored => {
      if (stored === 'light' || stored === 'dark') setTheme(current => (current === stored ? current : stored))
    })
  }, [])

  const saveLocalProfile = (nextProfile: LocalProfile): string | null => {
    const { profile, error } = writeLocalProfile(nextProfile)
    if (!profile) return error
    setLocalProfile(profile)
    setProfileDialogOpen(false)
    return null
  }

  // The dialog is gated on "no stored profile". If the first read ran before the
  // WebView's storage answered, a stored profile would look missing and the
  // learner would be asked again; this second read closes that gap.
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return
    const stored = readLocalProfile()
    if (!stored) return
    setLocalProfile(stored)
    setProfileDialogOpen(false)
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [menuOpen])

  useEffect(() => {
    try { appStorage.setItem('codeverse-exam-history-v1', JSON.stringify(examHistory.slice(0, 100))) } catch { return }
  }, [examHistory])

  useEffect(() => {
    try { appStorage.setItem('codeverse-activity-days-v1', JSON.stringify(activityDays.slice(-365))) } catch { return }
  }, [activityDays])

  useEffect(() => {
    try {
      appStorage.setItem('codeverse-learning-progress-v1', JSON.stringify(completedLessons))
    } catch {
      return
    }
  }, [completedLessons])

  // The finished-paper count is computed once here and handed to both the home tile
  // and the progress panel, so the two can never show different numbers.
  const examProgress = readExamProgress(examHistory)
  const activeTitle = navigation.find((item) => item.id === activePage)?.title ?? 'الرئيسية'
  const selectedCourse = courseIndex.find((course) => course.id === selectedTrack)
  const lesson = courseLessons.find((item) => item.id === activeLessonId) ?? courseLessons[0]

  // Only the opened track's lessons are fetched. A downloaded offline pack already holds them all.
  useEffect(() => {
    if (!selectedTrack) { setCourseLessons([]); return }
    const packed = offlineCourses?.find(course => course.id === selectedTrack)?.lessons
    if (packed) { setCourseLessons(packed); return }
    let active = true
    setLessonsLoading(true)
    loadCourseLessons(selectedTrack)
      .then(lessons => { if (active) setCourseLessons(lessons) })
      .catch(() => { if (active) setCourseLessons([]) })
      .finally(() => { if (active) setLessonsLoading(false) })
    return () => { active = false }
  }, [selectedTrack, offlineCourses])
  const assistantWorkspaceContext = [
    'القسم المفتوح الآن في CODEVERSE: ' + activeTitle + ' (' + activePage + ').',
    selectedCourse ? 'المسار الدراسي الحالي: ' + selectedCourse.name + '.' : '',
    lessonOpen && lesson?.title ? 'الدرس المفتوح حاليًا: ' + lesson.title + '.' : '',
    activePage === 'studio' ? 'مساحة العمل الحالية هي محرر الأكواد. افحص الكود أو الخطأ الذي يرسله المستخدم، ولا تفترض أن الكود الحالي هو كامل المشروع.' : '',
    activePage === 'baccalaureate' ? 'القسم الحالي هو أكاديمية البكالوريا. أعطِ الأولوية للمنهج والدرس والاختبار المعروض.' : '',
    activePage === 'cyber' ? 'القسم الحالي هو الأمن السيبراني. ركّز على الدفاع والتعلّم داخل مختبرات مصرح بها.' : '',
  ].filter(Boolean).join('\n').slice(0, 5000)
  const filteredCourses = courseIndex.filter((course) =>
    (course.name + course.category + course.description + course.level).toLowerCase().includes(academyQuery.trim().toLowerCase()),
  )
  const filteredSections = sections.filter((section) =>
    (section.title + section.description).toLowerCase().includes(homeQuery.trim().toLowerCase()),
  )
  const primaryHomeSections = filteredSections.filter(section => ['baccalaureate', 'academy', 'challenges'].includes(section.page))
  const homeMoreGroups = [
    { title: 'اتعلّم وراجع', pages: ['learning', 'cards'] },
    { title: 'ابنِ وجرّب', pages: ['studio', 'cyber'] },
    { title: 'اسأل واستكشف', pages: ['ai'] },
  ].map(group => ({ ...group, items: filteredSections.filter(section => group.pages.includes(section.page)) }))
    .filter(group => group.items.length > 0)
  const navigate = (page: PageId) => {
    const order = navigation.map((item) => item.id)
    setNavDirection(order.indexOf(page) >= order.indexOf(activePage) ? 'fwd' : 'back')
    if (page === 'ai') {
      setAssistantOpen(true)
      setMenuOpen(false)
      window.scrollTo({ top: 0, behavior: 'auto' })
      return
    }
    setActivePage(page)
    setMenuOpen(false)
    setSelectedTrack(null)
    setActiveLessonId(null)
    setLessonOpen(false)
    if (page !== 'studio') setLessonReturn(null)
    window.scrollTo({ top: 0, behavior: 'auto' })
  }

  // One back handler for the whole app. Android's back button, and the browser's,
  // must close the layer on top instead of leaving CODEVERSE: a reader, the
  // assistant, the menu, a lesson, a track or a running exam each count as one
  // layer, and every layer the app opens pushes one history entry so the WebView
  // can go back at all. Without this the back button quits the app from anywhere.
  const closeTopLayer = (): boolean => {
    if (profileDialogOpen && Capacitor.isNativePlatform()) { setProfileDialogOpen(false); return true }
    if (menuOpen) { setMenuOpen(false); return true }
    if (assistantOpen) { setAssistantOpen(false); return true }
    if (bookPage !== null) { setBookPage(null); return true }
    if (lessonOpen) { setLessonOpen(false); setLessonAnswer(null); return true }
    if (selectedTrack) { setSelectedTrack(null); setActiveLessonId(null); return true }
    if (activePage !== 'home') { navigate('home'); return true }
    return false
  }
  const closeTopLayerRef = useRef(closeTopLayer)
  closeTopLayerRef.current = closeTopLayer
  const layerDepth =
    (activePage !== 'home' ? 1 : 0) +
    (selectedTrack ? 1 : 0) +
    (lessonOpen ? 1 : 0) +
    (bookPage !== null ? 1 : 0) +
    (assistantOpen ? 1 : 0) +
    (menuOpen ? 1 : 0) +
    (profileDialogOpen && Capacitor.isNativePlatform() ? 1 : 0)
  const depthRef = useRef(0)
  const suppressedPopRef = useRef(0)

  // A layer opening pushes an entry; a layer closed by its own button consumes it.
  // The depth is derived from what is actually open, so the two can never drift.
  useEffect(() => {
    const previous = depthRef.current
    if (layerDepth === previous) return
    if (layerDepth > previous) {
      let pushed = 0
      for (let depth = previous; depth < layerDepth; depth += 1) {
        try { window.history.pushState({ codeverseDepth: depth + 1 }, ''); pushed += 1 } catch { /* History is unavailable: back keeps its platform behaviour. */ }
      }
      depthRef.current = previous + pushed
      return
    }
    const drop = previous - layerDepth
    depthRef.current = layerDepth
    suppressedPopRef.current += drop
    try { window.history.go(-drop) } catch { suppressedPopRef.current -= drop }
  }, [layerDepth])

  useEffect(() => {
    const onPopState = () => {
      if (suppressedPopRef.current > 0) { suppressedPopRef.current -= 1; return }
      if (depthRef.current > 0) depthRef.current -= 1
      closeTopLayerRef.current()
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const returnToLesson = () => {
    if (!lessonReturn) return
    setActivePage('academy')
    setSelectedTrack(lessonReturn.track)
    setActiveLessonId(lessonReturn.lessonId)
    setLessonOpen(true)
    setLessonAnswer(null)
    setLessonReturn(null)
    setMenuOpen(false)
  }

  const rememberResume = (entry: ResumeEntry) => {
    saveResumeEntry(entry)
    setResume(readResumeState())
  }

  const openBookPage = useCallback((page: number) => {
    setBookPage(page)
    saveResumeEntry({ subject: 'book', label: 'كتاب الوزارة · صفحة ' + page, page, updatedAt: Date.now() })
    setResume(readResumeState())
  }, [])

  // The reader announces every page it settles on, so the book's own position is
  // what resumes next time rather than the page it happened to open at.
  useEffect(() => {
    const onOpen = (event: Event) => {
      const page = (event as CustomEvent<{ page?: number }>).detail?.page
      if (typeof page === 'number') setBookPage(page)
    }
    const onPage = (event: Event) => {
      const pageNumber = (event as CustomEvent<{ pageNumber?: number }>).detail?.pageNumber
      if (typeof pageNumber !== 'number') return
      saveResumeEntry({ subject: 'book', label: 'كتاب الوزارة · صفحة ' + pageNumber, page: pageNumber, updatedAt: Date.now() })
      setResume(readResumeState())
    }
    window.addEventListener(BOOK_OPEN_EVENT, onOpen)
    window.addEventListener(BOOK_PAGE_EVENT, onPage)
    return () => {
      window.removeEventListener(BOOK_OPEN_EVENT, onOpen)
      window.removeEventListener(BOOK_PAGE_EVENT, onPage)
    }
  }, [])

  // Screens that keep their own position (the baccalaureate lesson, the book page)
  // write the store directly, so the card re-reads it whenever the page changes.
  useEffect(() => {
    setResume(readResumeState())
  }, [activePage])

  useEffect(() => {
    if (activePage !== 'academy' || !selectedCourse) return
    const opened = lessonOpen && lesson ? lesson : null
    rememberResume({
      subject: 'academy',
      label: opened ? selectedCourse.name + ' · ' + opened.title : 'مسار ' + selectedCourse.name,
      trackId: selectedCourse.id,
      ...(opened ? { lessonId: opened.id } : {}),
      updatedAt: Date.now(),
    })
  }, [activePage, selectedCourse, lessonOpen, lesson])

  useEffect(() => {
    if (activePage !== 'challenges' || questions.length === 0) return
    if (questionIndex >= questions.length) {
      clearExamSession()
      return
    }
    saveExamSession({ courseId: examCourse, questions, answers, questionIndex, savedAt: Date.now() })
    rememberResume({
      subject: 'challenges',
      label: 'اختبار · سؤال ' + (questionIndex + 1) + ' من ' + questions.length,
      courseId: examCourse,
      questionIndex,
      updatedAt: Date.now(),
    })
  }, [activePage, examCourse, questions, answers, questionIndex])

  const handleResume = (entry: ResumeEntry) => {
    if (entry.subject === 'book') {
      if (entry.page) openBookPage(entry.page)
      return
    }
    if (entry.subject === 'challenges') { navigate('challenges'); return }
    if (entry.subject === 'baccalaureate') { navigate('baccalaureate'); return }
    navigate('academy')
    if (entry.trackId) setSelectedTrack(entry.trackId)
    if (entry.lessonId) {
      setActiveLessonId(entry.lessonId)
      setLessonOpen(true)
      setLessonAnswer(null)
    }
  }

  const forgetResume = (subject: ResumeSubject) => {
    clearResumeEntry(subject)
    setResume(readResumeState())
  }

  const openAcademyLesson = (trackId: string, lessonId: string) => {
    navigate('academy')
    setSelectedTrack(trackId)
    setActiveLessonId(lessonId)
    setLessonOpen(true)
    setLessonAnswer(null)
    setHomeQuery('')
  }

  const openBaccalaureateLesson = (lessonId: string) => {
    setPendingBaccalaureateLessonId(lessonId)
    navigate('baccalaureate')
    setHomeQuery('')
  }

  // Re-attempting the mistakes reuses the exam screen with only those questions,
  // and answering one right takes it off the list.
  const retryMistakes = (entries: MistakeEntry[]) => {
    const rebuilt: AssessmentQuestion[] = entries.slice(0, 20).map(entry => ({
      id: entry.questionId,
      courseId: entry.courseId,
      difficulty: 'medium',
      question: entry.question,
      options: entry.options,
      answer: entry.correct,
      explanation: entry.explanation,
    }))
    if (!rebuilt.length) return
    setRetryQuestions(rebuilt)
    setQuestions(rebuilt)
    setAnswers([])
    setQuestionIndex(0)
    setExamCourse('all')
    setDataLoadError('')
    navigate('challenges')
  }

  const openLessonInEditor = (language: string, fileName: string, code: string, lessonId?: string) => {
    if (selectedTrack && activeLessonId) setLessonReturn({ track: selectedTrack, lessonId: activeLessonId })
    try {
      sessionStorage.setItem('codeverse-studio-pending', JSON.stringify({ language, fileName, code, title: language + ' lesson project', ...(lessonId ? { lessonId } : {}) }))
    } catch {
      return
    }
    navigate('studio')
  }

  const copyText = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopyState(label)
      window.setTimeout(() => setCopyState(''), 1800)
    } catch {
      setCopyState('تعذر النسخ')
      window.setTimeout(() => setCopyState(''), 1800)
    }
  }

  const recordBaccalaureateExam = (attempt: ExamAttempt) => {
    setExamHistory(current => [attempt, ...current].slice(0, 100))
    recordLearningActivity()
  }

  const recordLearningActivity = () => {
    const today = getCairoDateKey()
    setActivityDays(current => current.includes(today) ? current : [...current, today].sort().slice(-365))
  }

  // A paper counts as asked once he answers its first question. The next draws avoid it.
  const recordedPaperRef = useRef('')
  const chooseAnswer = (answer: number) => {
    if (answers.length === 0 && questions.length > 0) {
      const ids = questions.map(question => question.id)
      const paper = ids.join('|')
      const window = readExamWindow()
      if (recordedPaperRef.current !== paper && window[0]?.join('|') !== paper) writeExamWindow([ids, ...window])
      recordedPaperRef.current = paper
    }
    if (answers.length === questionIndex) setAnswers((current) => [...current, answer])
  }

  const startExam = (courseId = examCourse) => {
    setExamCourse(courseId)
    if (!assessmentReady || assessmentQuestions.length === 0) { setDataLoadError('بنك الأسئلة لم يكتمل تحميله بعد. أعد فتح قسم الاختبارات.'); return }
    const weakQuestionIds = examHistory.slice(0, 5).flatMap(attempt => attempt.wrongQuestionIds ?? [])
    setQuestions(drawExam(assessmentQuestions, courseId, weakQuestionIds))
    setQuestionIndex(0)
    setAnswers([])
  }

  const restartQuiz = () => requestStartExam(examCourse)

  // A new paper throws away every answer on the current one, so it asks first when
  // an exam is actually running.
  const examInProgress = questions.length > 0 && questionIndex < questions.length && answers.length > 0
  const requestStartExam = (courseId: string) => {
    if (examInProgress) { setExamRestartPrompt(courseId); return }
    startExam(courseId)
  }

  const advanceExam = () => {
    if (questionIndex === questions.length - 1) {
      const attempt: ExamAttempt = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        courseId: examCourse,
        score: answers.reduce((total, answer, index) => total + (answer === questions[index]?.answer ? 1 : 0), 0),
        total: questions.length,
        completedAt: Date.now(),
        wrongQuestionIds: questions.filter((question, index) => answers[index] !== question.answer).map(question => question.id),
      }
      setExamHistory(current => [attempt, ...current].slice(0, 100))
      recordLearningActivity()
      const wrong: MistakeEntry[] = []
      const right: string[] = []
      questions.forEach((question, index) => {
        if (answers[index] === question.answer) { right.push(question.id); return }
        wrong.push({
          questionId: question.id,
          courseId: examCourse,
          question: question.question,
          options: question.options,
          chosen: answers[index] ?? -1,
          correct: question.answer,
          explanation: question.explanation,
          at: Date.now(),
        })
      })
      recordMistakes(wrong)
      resolveMistakes(right)
      setMistakes(readMistakes())
      clearExamSession()
      clearResumeEntry('challenges')
      setResume(readResumeState())
    }
    setQuestionIndex(current => current + 1)
  }

  const score = answers.reduce((total, answer, index) => total + (answer === questions[index]?.answer ? 1 : 0), 0)
  const quizFinished = questionIndex >= questions.length
  const weakestTopics = quizFinished ? getWeakestTopics(questions, answers, 3) : []

  // The phone's own WebView draws every screen. If it is older than the stylesheet needs, say so
  // once, in words, instead of shipping a layout that half-renders.
  const userAgent = typeof navigator === 'undefined' ? '' : navigator.userAgent
  if (isWebViewTooOld(userAgent)) return <UnsupportedWebView userAgent={userAgent} />

  return (
    <div className="app-shell">
      <aside id="primary-sidebar" className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`} aria-label="القائمة الرئيسية">
        <div className="brand">
          <div className="brand-mark"><img src="/codeverse-icon.svg" alt="" /></div>
          <div><strong>CODE<span>VERSE</span></strong><small>مساحتك للبرمجة</small><small className="brand-author">DEV MOHAMED SAMIR</small></div>
          <button className="icon-button close-menu" onClick={() => setMenuOpen(false)} aria-label="إغلاق القائمة"><X size={19} /></button>
        </div>

        <button
          type="button"
          className="profile-card"
          onClick={() => { if (Capacitor.isNativePlatform()) setProfileDialogOpen(true) }}
          aria-label="إدارة الملف الشخصي المحلي"
          disabled={!Capacitor.isNativePlatform()}
        >
          <div className="profile-avatar"><UserRound size={20} /></div>
          <div><strong>{localProfile?.name ?? (Capacitor.isNativePlatform() ? 'إعداد الملف الشخصي' : 'الملف الشخصي')}</strong><small>{localProfile?.email ?? (Capacitor.isNativePlatform() ? 'ملف محلي على الجهاز' : 'يُحفظ على هذا الجهاز فقط')}</small></div>
          <span className={localProfile ? 'online-dot' : 'profile-idle-dot'} />
        </button>

        <p className="nav-caption">القائمة الرئيسية</p>
        <nav className="side-nav" aria-label="التنقل الرئيسي">
          {navigationGroups.map(group => (
            <section className="side-nav-group" key={group.title} aria-label={group.title}>
              <h2 className="side-nav-group-title">{group.title}</h2>
              {group.items.map(id => {
                const item = navigation.find(entry => entry.id === id)
                if (!item) return null
                const Icon = item.icon
                const active = activePage === id || (id === 'ai' && assistantOpen)
                return <button type="button" key={id} className={active ? 'nav-item active' : 'nav-item'} onClick={() => navigate(id)} aria-current={active ? 'page' : undefined}>
                  <Icon size={18} /><span>{item.title}</span>{activePage === id && <span className="active-mark" />}
                </button>
              })}
            </section>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="version-chip"><span /> الإصدار <b>1.0.0</b></div>
          <p>طوّر مهارتك خطوة بخطوة.</p>
        </div>
      </aside>

      {menuOpen && <button className="scrim" onClick={() => setMenuOpen(false)} aria-label="إغلاق القائمة" />}

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-start">
            <button type="button" className="icon-button mobile-menu" onClick={() => setMenuOpen(true)} aria-label="فتح القائمة" aria-expanded={menuOpen} aria-controls="primary-sidebar"><Menu size={21} /></button>
            <div className="breadcrumb"><span className="breadcrumb-brand">CODEVERSE</span> <ChevronLeft size={14} className="breadcrumb-separator" /> <span className="breadcrumb-page">{activeTitle}</span></div>
          </div>
          <div className="topbar-actions">
            <button
              type="button"
              className="icon-button preference-button"
              onClick={() => setTheme(current => current === 'dark' ? 'light' : 'dark')}
              aria-label={theme === 'dark' ? 'تفعيل الوضع الفاتح' : 'تفعيل الوضع الداكن'}
              title={theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن'}
            >{theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}</button>
            {Capacitor.isNativePlatform() && (
              <button type="button" className="icon-button account-button" onClick={() => setProfileDialogOpen(true)} aria-label="الملف الشخصي">
                <UserRound size={17} />
              </button>
            )}
            <button className="help-button" onClick={() => navigate('home')}>الرئيسية <ArrowUpLeft size={15} /></button>
          </div>
        </header>

        <div className="page-wrap" key={activePage} data-nav={navDirection}>
          {activePage === 'home' && (
            <>
              <section className="hero">
                <div className="hero-grid" />
                <div className="hero-content">
                  <div className="eyebrow"><Sparkles size={14} /> اتعلّم وطبّق وابني مشاريعك</div>
                  <h1>أهلاً بك في<br /><span>CODEVERSE</span></h1>
                  <p>مش مجرد مكان تتعلم فيه كود؛ دي مساحتك عشان تفهم، تجرّب،<br className="desktop-break" /> وتبني أدوات ومشاريع تقدر تفتخر بيها.</p>
                  <button className="primary-button" onClick={() => navigate('academy')}>يلا نبدأ <ArrowLeft size={17} /></button>
                </div>
                <div className="hero-art" aria-hidden="true">
                  <div className="orbit orbit-one" /><div className="orbit orbit-two" />
                  <div className="core"><Braces size={58} strokeWidth={1.35} /></div>
                  <div className="float-card float-code"><Code2 size={18} /><span>CODE</span></div>
                  <div className="float-card float-cpu"><Cpu size={20} /></div>
                  <div className="float-card float-activity"><Activity size={19} /></div>
                  <div className="spark spark-one">✦</div><div className="spark spark-two">✧</div>
                </div>
                <div className="hero-foot"><span>01 / 06</span><div className="hero-progress"><i /></div><span>استكشف قدراتك</span></div>
              </section>

              <CompletionSummary onOpen={() => navigate('study')} />

              <ResumeCard entries={resume} onResume={handleResume} onForget={forgetResume} />

              <section className="quick-stats" aria-label="ملخص تقدمك">
                <article className="stat-card">
                  <span className="stat-icon mint"><GraduationCap size={18} /></span>
                  <div><strong>{CURRICULUM_STATS.tracks}</strong><span>مسار برمجي</span></div>
                  <small>تعلّم منظّم</small>
                </article>
                <article className="stat-card">
                  <span className="stat-icon blue"><BookOpen size={18} /></span>
                  <div><strong>{CURRICULUM_STATS.authoredLessons}</strong><span>درس متاح</span></div>
                  <small>محتوى تأسيسي</small>
                </article>
                <article className="stat-card">
                  <span className="stat-icon gold"><Check size={18} /></span>
                  <div><strong>{completedLessons.length}</strong><span>درس مكتمل</span></div>
                  <small>تقدمك محفوظ</small>
                </article>
                <DueToday onOpen={() => setActivePage('learning')} />
                <article className="stat-card">
                  <span className="stat-icon orange"><Trophy size={18} /></span>
                  <div><strong>{examProgress.finishedPapers}</strong><span>اختبار مكتمل</span></div>
                  <small>سجل محفوظ</small>
                </article>
              </section>
              <Suspense fallback={<RouteLoading />}><ProgressCenter completedLessons={completedLessons.length} examHistory={examHistory} activityDays={activityDays} progress={examProgress} /></Suspense>

              <section className="welcome-row">
                <div><span className="section-kicker">استكشف CODEVERSE</span><h2>كل اللي تحتاجه في مكان واحد<span>.</span></h2><p>اختار نقطة البداية، والباقي هيتبني خطوة بخطوة.</p></div>
                <label className="search-box"><Search size={18} /><input type="search" aria-label="ابحث في أقسام CODEVERSE" value={homeQuery} onChange={(event) => setHomeQuery(event.target.value)} placeholder="ابحث في أقسام CODEVERSE..." /><kbd>⌕</kbd></label>
              </section>

              {homeQuery.trim().length >= 2 && <SmartSearch query={homeQuery} onOpenAcademyLesson={openAcademyLesson} onOpenBaccalaureateLesson={openBaccalaureateLesson} />}
              {homeQuery.trim().length < 2 && <div className="home-shortcuts">
                <section className="home-shortcut-group" aria-labelledby="home-primary-heading">
                  <div className="home-shortcut-heading"><div><span className="section-kicker">اختار خطوتك الجاية</span><h3 id="home-primary-heading">ابدأ من هنا</h3></div><span>٣ طرق واضحة للتقدّم</span></div>
                  <div className="section-grid">
                    {primaryHomeSections.map(({ page, icon: Icon, title, description, tag, color }, index) => (
                      <button className="feature-card" key={page} onClick={() => navigate(page)}>
                        <div className={`feature-icon ${color}`}><Icon size={22} strokeWidth={1.8} /></div>
                        <div className="feature-copy"><span className="feature-tag">{tag}</span><h3>{title}</h3><p>{description}</p></div>
                        <span className="card-arrow"><ArrowLeft size={17} /></span>
                        <span className="card-index">0{index + 1}</span>
                      </button>
                    ))}
                  </div>
                </section>
                {homeMoreGroups.map(group => <section className="home-shortcut-group" key={group.title} aria-label={group.title}>
                  <div className="home-shortcut-heading"><h3>{group.title}</h3><span>{group.items.length} أقسام</span></div>
                  <div className="section-grid">
                    {group.items.map(({ page, icon: Icon, title, description, tag, color }, index) => (
                      <button className="feature-card" key={page} onClick={() => navigate(page)}>
                        <div className={`feature-icon ${color}`}><Icon size={22} strokeWidth={1.8} /></div>
                        <div className="feature-copy"><span className="feature-tag">{tag}</span><h3>{title}</h3><p>{description}</p></div>
                        <span className="card-arrow"><ArrowLeft size={17} /></span>
                        <span className="card-index">0{index + 1}</span>
                      </button>
                    ))}
                  </div>
                </section>)}
                {filteredSections.length === 0 && <div className="empty-state">مفيش نتائج مطابقة للبحث ده.</div>}
              </div>}

              <section className="bottom-banner">
                <div className="banner-icon"><Terminal size={22} /></div>
                <div><strong>فكرتك تستحق إنها تتحول لكود.</strong><p>افتح المحرر واكتب أول سطر، وكل شغلك محفوظ على جهازك.</p></div>
                <button onClick={() => navigate('studio')}>افتح المحرر <ArrowLeft size={16} /></button>
              </section>
            </>
          )}

          {activePage === 'learning' && <Suspense fallback={<RouteLoading />}><LearningSuite completedLessonIds={completedLessons} examHistory={examHistory} activityDays={activityDays} /></Suspense>}

          {activePage === 'baccalaureate' && <Suspense fallback={<RouteLoading />}><BaccalaureateAcademy initialLessonId={pendingBaccalaureateLessonId ?? undefined} onExamFinished={recordBaccalaureateExam} /></Suspense>}

          {activePage === 'academy' && (
            <section className="content-page">
              <div className="page-heading"><span className="section-kicker">أكاديمية البرمجة</span><h1>أكاديمية البرمجة<span>.</span></h1><p>مناهج منظمة للغات وتقنيات مختلفة، مع شرح وأمثلة وتمارين واختبارات قصيرة. تقدمك يُحفظ محليًا على جهازك.</p></div>
              {!courseDataReady && (courseDataLoading ? <RouteLoading /> : <SectionError message="تعذر تحميل المنهج." onRetry={() => setReloadNonce(value => value + 1)} retrying={courseDataLoading} />)}
              {dataLoadError && <SectionError message={dataLoadError} onRetry={() => setReloadNonce(value => value + 1)} />}
              {courseDataReady && <div className="academy-summary">
                <div><strong>{courseIndex.length}</strong><span>مسارًا تقنيًا</span></div>
                <div><strong>{courseIndex.reduce((total, course) => total + course.lessonIds.length, 0)}</strong><span>درسًا تفصيليًا متاحًا</span></div>
                <div><strong>{completedLessons.length}</strong><span>درسًا مكتملًا</span></div>
              </div>}
              {courseDataReady && (selectedCourse ? (
                <div className="detail-panel">
                  {lessonOpen && lesson ? (
                    <div className="lesson-content">
                      <button className="back-link" onClick={() => { setLessonOpen(false); setLessonAnswer(null) }}><ArrowLeft size={16} /> العودة إلى {selectedCourse.name}</button>
                      {lesson && (
                        <article>
                          <div className="lesson-meta"><span className="feature-tag">{selectedCourse.name.toUpperCase()} · الدرس {String(courseLessons.findIndex((item) => item.id === lesson.id) + 1).padStart(2, '0')}</span><span className="level-badge">{lesson.duration}</span></div>
                          <h2>{lesson.title}</h2>
                          <p className="lesson-lead">{lesson.objective}</p>
                          <div className="lesson-callout"><strong>قبل أن تبدأ</strong><p>{selectedCourse.prerequisites}</p></div>
                          <h3 className="subheading">الشرح خطوة بخطوة</h3>
                          <div className="lesson-explanations">{lesson.explanation.map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>
                          <h3 className="subheading">مثال عملي</h3>
                          <div className="lesson-code-heading"><span>{lesson.codeLabel}</span><div className="lesson-code-actions"><button className="secondary-button lesson-open-editor" onClick={() => openLessonInEditor(selectedCourse.name, lesson.codeLabel, lesson.code, lesson.id)}><Code2 size={13} /> افتح في المحرر</button><button className="copy-button" onClick={() => copyText(lesson.code, 'تم نسخ المثال')}><Copy size={14} /> {copyState === 'تم نسخ المثال' ? 'تم النسخ' : 'نسخ الكود'}</button></div></div>
                          <pre className="lesson-code" dir="ltr">{lesson.code}</pre>
                          <h3 className="subheading">نقاط يجب تثبيتها</h3>
                          <ul className="lesson-key-points">{lesson.keyPoints.map((point, index) => <li key={index}><Check size={15} />{point}</li>)}</ul>
                          <div className="lesson-note"><Code2 size={17} /><p><strong>تطبيق عملي:</strong> {lesson.exercise}</p></div>
                          {lesson.practiceTasks && lesson.practiceTasks.length > 0 && (
                            <section className="lesson-practice-section" aria-labelledby={`practice-${lesson.id}`}>
                              <h3 className="subheading" id={`practice-${lesson.id}`}>تدريبات التطبيق ومعايير الإنجاز</h3>
                              <div className="lesson-practice-grid">
                                {lesson.practiceTasks.map((task, taskIndex) => (
                                  <article className="lesson-practice-card" key={task.title}>
                                    <span className="section-kicker">مهمة {String(taskIndex + 1).padStart(2, '0')}</span>
                                    <h4>{task.title}</h4>
                                    <p>{task.brief}</p>
                                    <ul>{task.acceptance.map((criterion) => <li key={criterion}>{criterion}</li>)}</ul>
                                  </article>
                                ))}
                              </div>
                            </section>
                          )}
                          {lesson.commonMistakes && lesson.commonMistakes.length > 0 && (
                            <section className="lesson-mistakes" aria-label="أخطاء شائعة">
                              <h3 className="subheading">أخطاء شائعة يجب تجنبها</h3>
                              <ul>{lesson.commonMistakes.map((mistake) => <li key={mistake}>{mistake}</li>)}</ul>
                            </section>
                          )}
                          <div className="lesson-check">
                            <span className="section-kicker">اختبر فهمك</span>
                            <h3>{lesson.quiz.question}</h3>
                            <div className="lesson-answers">
                              {lesson.quiz.options.map((answer, index) => (
                                <button key={answer} className={lessonAnswer === index ? 'lesson-answer selected' : 'lesson-answer'} onClick={() => setLessonAnswer(index)} disabled={lessonAnswer !== null}>{answer}</button>
                              ))}
                            </div>
                            {lessonAnswer !== null && (
                              <div className={lessonAnswer === lesson.quiz.answer ? 'lesson-feedback correct' : 'lesson-feedback'}>
                                <strong>{lessonAnswer === lesson.quiz.answer ? 'إجابة صحيحة!' : 'الإجابة غير صحيحة'}</strong>
                                <p>{lesson.quiz.explanation}</p>
                                {lessonAnswer !== lesson.quiz.answer && <button className="secondary-button" onClick={() => setLessonAnswer(null)}>حاول مرة أخرى</button>}
                                {lessonAnswer === lesson.quiz.answer && (
                                  <button className="primary-button" onClick={() => {
                                    setCompletedLessons((current) => current.includes(lesson.id) ? current : [...current, lesson.id])
                                    recordLearningActivity()
                                    setLessonOpen(false)
                                    setLessonAnswer(null)
                                  }}>{completedLessons.includes(lesson.id) ? 'تم تسجيل إكمال الدرس' : 'تسجيل الدرس كمكتمل'} <Check size={15} /></button>
                                )}
                              </div>
                            )}
                          </div>
                        </article>
                      )}
                    </div>
                  ) : (
                    <>
                      <button className="back-link" onClick={() => setSelectedTrack(null)}><ArrowLeft size={16} /> كل المسارات</button>
                      <div className="course-detail-heading"><span className="feature-tag">{selectedCourse.category.toUpperCase()} · {selectedCourse.level}</span><h2>{selectedCourse.name}</h2><p className="muted-copy">{selectedCourse.description}</p></div>
                      <div className="info-callout"><strong>المتطلبات:</strong> {selectedCourse.prerequisites}</div>
                      <Suspense fallback={<RouteLoading />}><SkillTree course={{ ...selectedCourse, lessons: courseLessons }} completedLessonIds={completedLessons} /></Suspense>
                      <h3 className="subheading">المنهج التفصيلي للمسار</h3>
                      {lessonsLoading && <RouteLoading />}
                      {courseLibraryLoading && <RouteLoading />}
              {courseLibraryReady && <div className="course-module-list">
                        {(courseLibraryById[selectedCourse.id]?.modules ?? []).map((module, moduleIndex) => (
                          <details className="course-module" key={module.id}>
                            <summary><span className="course-module-index">{String(moduleIndex + 1).padStart(2, '0')}</span><span className="course-module-title"><strong>{module.title}</strong><small>{module.objective}</small></span><span className="course-module-count">{module.topics.length} موضوعات</span></summary>
                            <ol>{module.topics.map((topic, topicIndex) => <li key={topic}><span>{String(topicIndex + 1).padStart(2, '0')}</span>{topic}</li>)}</ol>
                            {courseLessons.some((lesson) => lesson.moduleId === module.id) && (
                              <div className="module-linked-lessons">
                                <strong>الدروس المرتبطة بهذه الوحدة</strong>
                                {courseLessons.filter((lesson) => lesson.moduleId === module.id).map((lesson) => (
                                  <button key={lesson.id} onClick={() => { setActiveLessonId(lesson.id); setLessonOpen(true); setLessonAnswer(null) }}>
                                    <BookOpen size={14} /><span>{lesson.title}</span><small>{lesson.stage ?? 'تأسيس'}</small>
                                  </button>
                                ))}
                              </div>
                            )}
                          </details>
                        ))}
                      </div>}
                       <h3 className="subheading">المراجع المعتمدة لبناء المنهج</h3>
                      <div className="course-reference-list">
                        {(courseLibraryById[selectedCourse.id]?.references ?? []).map(reference => (
                          <a href={reference.url} target="_blank" rel="noreferrer" key={reference.url}>
                            <strong>{reference.title}</strong><small>{reference.publisher} · {reference.role}</small>
                          </a>
                        ))}
                      </div>
                      <h3 className="subheading">الدروس المكتوبة والمتاحة حاليًا</h3>
                      {courseLessons.map((lesson) => (
                        <article className="available-lesson" key={lesson.id}>
                          <div><span className="lesson-number">{String(courseLessons.findIndex((item) => item.id === lesson.id) + 1).padStart(2, '0')}</span><div><strong>{lesson.title}</strong><small>{lesson.duration} · {lesson.stage ?? 'تأسيس'}</small></div></div>
                          {completedLessons.includes(lesson.id) ? <span className="completed-label"><Check size={14} /> مكتمل</span> : <button className="primary-button" onClick={() => { setActiveLessonId(lesson.id); setLessonOpen(true); setLessonAnswer(null) }}>ابدأ الدرس <ArrowLeft size={15} /></button>}
                        </article>
                      ))}
                      <div className="info-callout">خريطة المنهج أعلاه تحدد نطاق الدراسة الكامل المستند إلى المراجع المذكورة. الدروس التي لم تُكتب وتُراجع بعد لن تظهر كأنها محتوى جاهز؛ سنضيف الشرح والأمثلة والتدريبات والاختبارات على دفعات موثقة.</div>
                    </>
                  )}
                </div>
              ) : (
                <>
                  <label className="search-box academy-search"><Search size={18} /><input type="search" aria-label="ابحث عن لغة أو مجال" value={academyQuery} onChange={(event) => setAcademyQuery(event.target.value)} placeholder="ابحث عن لغة أو مجال..." /></label>
                  <div className="path-grid">{filteredCourses.map((course, index) => {
                    const completed = course.lessonIds.filter(id => completedLessons.includes(id)).length
                    return <button className="path-card" key={course.id} onClick={() => setSelectedTrack(course.id)}>
                      <div className="path-card-top"><span className="path-number">{String(index + 1).padStart(2, '0')}</span><span className="level-badge">{course.level}</span></div>
                      <div className="course-card-meta"><span>{course.category}</span><span>{completed}/{course.lessonIds.length} مكتمل</span></div>
                      <div className="course-progress" role="progressbar" aria-label={`تقدم مسار ${course.name}`} aria-valuemin={0} aria-valuemax={course.lessonIds.length} aria-valuenow={completed}>
                        <i style={{ width: `${course.lessonIds.length ? (completed / course.lessonIds.length) * 100 : 0}%` }} />
                      </div>
                      <h2>{course.name}</h2><p>{course.description}</p>
                      <span className="path-action">عرض المنهج والدروس <ArrowLeft size={15} /></span>
                    </button>
                  })}{filteredCourses.length === 0 && <div className="empty-state">لا توجد لغة مطابقة لبحثك.</div>}</div>
                </>
              ))}
            </section>
          )}

          {activePage === 'cyber' && (
            <section className="content-page">
              <div className="page-heading"><span className="section-kicker">الأمن السيبراني</span><h1>الأمن السيبراني<span>.</span></h1><p>منهج دفاعي متدرج يجمع المفاهيم الأساسية والتطبيق الآمن وتحليل الأدلة والاستجابة للحوادث.</p></div>
              <div className="info-callout">التجارب تعمل على بيانات مصطنعة داخل التطبيق. لا توجد عمليات فحص لأهداف خارجية أو اتصال بأجهزة لا تملكها.</div>
              <Suspense fallback={<RouteLoading />}><CyberLab /></Suspense>
            </section>
          )}

          {activePage === 'studio' && <Suspense fallback={<RouteLoading />}><CodeStudio onBackToLesson={lessonReturn ? returnToLesson : undefined} onAskAssistant={(text) => { setAssistantDraftRequest({ text, at: Date.now() }); setAssistantOpen(true) }} /></Suspense>}

          {activePage === 'cards' && <Suspense fallback={<RouteLoading />}><Flashcards /></Suspense>}

          {activePage === 'study' && <Suspense fallback={<RouteLoading />}><StudyBoard /></Suspense>}
          {activePage === 'privacy' && <Suspense fallback={<RouteLoading />}><PrivacyScreen /></Suspense>}

          {activePage === 'challenges' && (
            <section className="content-page">
              <div className="page-heading"><span className="section-kicker">مركز الاختبارات</span><h1>الاختبارات والتحديات<span>.</span></h1><p>بنك أسئلة متعدد اللغات. اختر مسارًا أو اختبارًا شاملًا، وستُسحب الأسئلة عشوائيًا مع تفسير الإجابات.</p></div>
              {!assessmentReady && (assessmentLoading ? <RouteLoading /> : <div className="empty-state">تعذر تحميل بنك الأسئلة.</div>)}
              {dataLoadError && <SectionError message={dataLoadError} onRetry={() => setReloadNonce(value => value + 1)} />}
              {examRestartPrompt !== null && <div className="exam-restart-confirm" role="alertdialog" aria-label="تأكيد بدء اختبار جديد">
                <span>عندك اختبار شغّال فيه {answers.length} إجابة. لو بدأت واحد جديد، ده هيتلغى ويروح.</span>
                <div>
                  <button type="button" className="primary-button" onClick={() => { const course = examRestartPrompt; setExamRestartPrompt(null); startExam(course) }}>ابدأ الجديد</button>
                  <button type="button" className="secondary-button" onClick={() => setExamRestartPrompt(null)}>كمّل الحالي</button>
                </div>
              </div>}
              <div className="exam-controls">                <label>المادة / اللغة
                  <select value={examCourse} onChange={(event) => requestStartExam(event.target.value)} disabled={!assessmentReady || !courseOptionsReady}>
                    <option value="all">اختبار شامل من كل اللغات</option>
                    {courseOptions.map((course) => <option key={course.id} value={course.id}>{course.name}</option>)}
                  </select>
                </label>
                <div><strong>{assessmentReady ? assessmentQuestions.length : '…'}</strong><span>سؤالًا في بنك الأسئلة</span></div>
                <button className="secondary-button" onClick={restartQuiz} disabled={!assessmentReady}><RotateCcw size={14} /> اختبار جديد</button>
              </div>
              {assessmentReady && questions.length > 0 && <div className="quiz-panel">
                {!quizFinished ? (
                  <>
                    <div className="quiz-top"><span>السؤال {questionIndex + 1} من {questions.length}</span><span>{answers.length} إجابات مكتملة · {questions[questionIndex]?.difficulty === 'hard' ? 'متقدم' : questions[questionIndex]?.difficulty === 'medium' ? 'متوسط' : 'أساسي'}</span></div>
                    <div className="quiz-progress"><i style={{ width: `${(answers.length / questions.length) * 100}%` }} /></div>
                    <h2>{questions[questionIndex].question}</h2>
                    <div className="answer-list">{questions[questionIndex].options.map((option, index) => <button key={option} className={answers.length > questionIndex && answers[questionIndex] === index ? 'answer-option selected' : 'answer-option'} onClick={() => chooseAnswer(index)} disabled={answers.length > questionIndex}><span>{String.fromCharCode(65 + index)}</span>{option}</button>)}</div>
                    {answers.length > questionIndex && <div className="answer-feedback"><strong>{answers[questionIndex] === questions[questionIndex].answer ? 'إجابة صحيحة' : 'مش الإجابة الصحيحة'}</strong><p>{questions[questionIndex].explanation}</p><button className="primary-button" onClick={advanceExam}>{questionIndex === questions.length - 1 ? "عرض النتيجة" : "السؤال التالي"} <ArrowLeft size={15} /></button></div>}
                  </>
                ) : (
                  <div className="quiz-result" role="status" aria-live="polite" aria-label="نتيجة الاختبار">
                    <div className="result-icon"><Trophy size={30} /></div>
                    <span className="section-kicker">خلصت التقييم</span>
                    <h2>نتيجتك {score} من {questions.length}</h2>
                    <p>{Math.round((score / Math.max(questions.length, 1)) * 100)}% · {score === questions.length ? 'ممتاز! كل إجاباتك صحيحة.' : 'راجع تفسير كل سؤال ثم أعد الاختبار.'}</p>
                    {weakestTopics.length > 0 && <style>{WEAK_TOPIC_STYLES}</style>
                    <section className="weak-topic-summary" aria-label="أضعف ثلاثة موضوعات في الاختبار">
                      <h3>3 موضوعات محتاجة مراجعة</h3>
                      <ol>{weakestTopics.map(topic => <li key={topic.key}>
                        <div><strong>{topic.label}</strong><small>{topic.wrongCount} إجابات غلط</small></div>
                        {topic.courseId === 'baccalaureate' && topic.lessonIds[0] && <button type="button" onClick={() => openBaccalaureateLesson(topic.lessonIds[0])}>راجع الدرس <ArrowLeft size={14}/></button>}
                      </li>)}</ol>
                    </section>}
                    {weakestTopics.length === 0 && <p className="weak-topic-perfect">مفيش موضوعات ضعيفة في الاختبار ده. نتيجة ممتازة!</p>}
                    <button className="primary-button" onClick={restartQuiz}><RotateCcw size={15} /> اختبار جديد بأسئلة مختلفة</button>
                    <div className="quiz-review-list">
                      {questions.map((question, index) => (
                        <article key={question.id} className={answers[index] === question.answer ? 'quiz-review-item correct' : 'quiz-review-item incorrect'}>
                          <div><strong>{index + 1}. {question.question}</strong><span>{answers[index] === question.answer ? 'إجابة صحيحة' : 'الإجابة الصحيحة: ' + question.options[question.answer]}</span></div>
                          <p>{question.explanation}</p>
                        </article>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              }
              {assessmentReady && questions.length === 0 && <div className="empty-state">لا توجد أسئلة متاحة لهذا المسار حاليًا.</div>}
              <MistakesList entries={mistakes} onRetry={retryMistakes} onClear={() => { clearMistakes(); setMistakes([]) }} />
            </section>
          )}

          <footer className="footer"><span>© 2026 CODEVERSE</span><span>MADE BY DEV MOHAMED SAMIR <span className="footer-star">✦</span></span></footer>
        </div>
      </main>

      <nav
        className="tab-bar"
        aria-label="التنقل السريع"
        data-tab-index={tabBarItems.findIndex((item) => item.id === activePage)}
        style={{ ['--tab-index' as string]: tabBarItems.findIndex((item) => item.id === activePage) }}
      >
        <span className="tab-indicator" aria-hidden="true" />
        {tabBarItems.map(({ id, title, icon: Icon }) => (
          <button
            type="button"
            key={id}
            className={'tab-item' + (activePage === id || (id === 'ai' && assistantOpen) ? ' active' : '')}
            onClick={() => navigate(id)}
            aria-current={activePage === id || (id === 'ai' && assistantOpen) ? 'page' : undefined}
          >
            <Icon size={20} /><span>{title}</span>
          </button>
        ))}
        <button type="button" className={'tab-item' + (menuOpen ? ' active' : '')} onClick={() => setMenuOpen(true)} aria-label="بقية الأقسام" aria-expanded={menuOpen} aria-controls="primary-sidebar">
          <Menu size={20} /><span>المزيد</span>
        </button>
      </nav>
      {bookPage !== null && <div className="book-overlay" role="dialog" aria-modal="true" aria-label="قارئ كتاب الوزارة">
        <Suspense fallback={<RouteLoading />}>
          <LocalBookViewer key={bookPage} startPage={bookPage} onClose={() => setBookPage(null)} />
        </Suspense>
      </div>}
      {profileDialogOpen && Capacitor.isNativePlatform() && <Suspense fallback={<RouteLoading />}>
        <LocalProfileDialog
          open={profileDialogOpen}
          profile={localProfile}
          onClose={() => { dismissProfileDialog(); setProfileDialogOpen(false) }}
          onSave={saveLocalProfile}
        />
      </Suspense>}
      <Suspense fallback={null}>
        <AIAssistantDock open={assistantOpen} onOpenChange={setAssistantOpen} draftRequest={assistantDraftRequest} workspaceContext={assistantWorkspaceContext} />
      </Suspense>
    </div>
  )
}

export default App

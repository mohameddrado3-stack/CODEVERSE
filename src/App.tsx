import { lazy, Suspense, useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { Capacitor } from '@capacitor/core'
import type { LanguageCourse } from './data/language-curriculum'
import type { CourseLibraryEntry } from './data/course-library'
import type { AssessmentQuestion } from './data/assessment-bank'
import type { GlossaryItem } from './data/technical-glossary'
import type { LocalProfile } from './components/LocalProfileDialog'
import { CURRICULUM_STATS, loadCourseDirectory } from './data/course-directory'
import { readOfflineLearningPayload } from './data/offline-learning-store'
const CodeStudio = lazy(() => import('./components/CodeStudio'))
const BaccalaureateAcademy = lazy(() => import('./components/BaccalaureateAcademy'))
const LearningSuite = lazy(() => import('./components/LearningSuite'))
const AIAssistantDock = lazy(() => import('./components/AIAssistantDock'))
const CyberLab = lazy(() => import('./components/CyberLab'))
const DeveloperTools = lazy(() => import('./components/DeveloperTools'))
const BuildLabs = lazy(() => import('./components/BuildLabs'))
const SkillTree = lazy(() => import('./components/SkillTree'))
const LocalProfileDialog = lazy(() => import('./components/LocalProfileDialog'))
import type { ExamAttempt } from './components/ProgressCenter'
const ProgressCenter = lazy(() => import('./components/ProgressCenter'))
import {
  Activity, ArrowLeft, ArrowUpLeft, BookOpen, Bot, Braces, BrainCircuit,
  Check, ChevronLeft, Code2, Compass, Copy, Cpu, FileJson, GraduationCap,
  Home, Layers3, LockKeyhole, Menu, RotateCcw, Save, Search,
  ShieldCheck, Sparkles, Terminal, Trash2, Trophy, Wrench, X, Moon, Sun, UserRound,
} from 'lucide-react'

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

type PageId = 'home' | 'academy' | 'learning' | 'baccalaureate' | 'cyber' | 'studio' | 'tools' | 'ai' | 'challenges' | 'library' | 'workspace'
type Note = { id: string; text: string; createdAt: number }
type Snippet = { id: string; title: string; language: string; code: string; createdAt: number }
type WorkspaceProject = { id: string; name: string; stack: string; description: string; status: 'active' | 'completed'; createdAt: number }

const readExamHistory = (): ExamAttempt[] => {
  try {
    const value: unknown = JSON.parse(localStorage.getItem('codeverse-exam-history-v1') ?? '[]')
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
    const value: unknown = JSON.parse(localStorage.getItem('codeverse-activity-days-v1') ?? '[]')
    return Array.isArray(value) ? Array.from(new Set(value.filter((item): item is string => typeof item === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(item)))).slice(-365) : []
  } catch { return [] }
}

const getCairoDateKey = () => {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date())
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]))
  return values.year + '-' + values.month + '-' + values.day
}

const STUDIO_PROJECTS_KEY = 'codeverse-studio-projects-v1'
type StudioBackupFile = { id: string; name: string; language: string; content: string; folder?: string }
type StudioBackupProject = { id: string; name: string; language: string; files: StudioBackupFile[]; folders?: string[]; activeFileId: string; updatedAt: number; lessonId?: string }

const isStudioBackupFile = (item: unknown): item is StudioBackupFile =>
  !!item && typeof item === 'object' &&
  'id' in item && typeof item.id === 'string' &&
  'name' in item && typeof item.name === 'string' && item.name.trim().length > 0 && item.name.length <= 100 &&
  'language' in item && typeof item.language === 'string' &&
  'content' in item && typeof item.content === 'string' && item.content.length <= 200000 &&
  (!('folder' in item) || typeof item.folder === 'string')

const isStudioBackupProject = (item: unknown): item is StudioBackupProject =>
  !!item && typeof item === 'object' &&
  'id' in item && typeof item.id === 'string' &&
  'name' in item && typeof item.name === 'string' && item.name.trim().length > 0 && item.name.length <= 80 &&
  'language' in item && typeof item.language === 'string' &&
  'files' in item && Array.isArray(item.files) && item.files.every(isStudioBackupFile) &&
  'activeFileId' in item && typeof item.activeFileId === 'string' &&
  'updatedAt' in item && typeof item.updatedAt === 'number' && Number.isFinite(item.updatedAt) &&
  (!('lessonId' in item) || typeof item.lessonId === 'string')

const readStudioProjects = (): StudioBackupProject[] => {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(STUDIO_PROJECTS_KEY) ?? '[]')
    if (!Array.isArray(value)) return []
    return value.filter(isStudioBackupProject).slice(0, 100)
  } catch { return [] }
}

const navigation: { id: PageId; title: string; icon: typeof Compass }[] = [
  { id: 'home', title: 'الرئيسية', icon: Compass },
  { id: 'academy', title: 'أكاديمية البرمجة', icon: GraduationCap },
  { id: 'learning', title: 'مركز التعلم الذكي', icon: BrainCircuit },
  { id: 'baccalaureate', title: 'منهج البكالوريا', icon: BookOpen },
  { id: 'studio', title: 'المحرر الرئيسي', icon: Code2 }, 
  { id: 'cyber', title: 'الأمن السيبراني', icon: LockKeyhole },
  { id: 'tools', title: 'أدوات المطور', icon: Wrench },
  { id: 'ai', title: 'مساعد الذكاء الاصطناعي', icon: Bot },
  { id: 'challenges', title: 'التحديات والمسابقات', icon: Trophy },
  { id: 'library', title: 'المكتبة التقنية', icon: BookOpen },
  { id: 'workspace', title: 'مساحة العمل', icon: Layers3 },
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
  { page: 'learning' as const, icon: BrainCircuit, title: 'مركز التعلم الذكي', description: 'مدرس شخصي ومراجع كود وخريطة معرفة ومراجعة دون إنترنت', tag: 'طوّر', color: 'blue' },
  { page: 'baccalaureate' as const, icon: BookOpen, title: 'منهج البرمجة والذكاء الاصطناعي', description: 'شرح الجزء الأول من منهج الصف الثاني بكالوريا مع امتحانات تراكمية', tag: 'ذاكر', color: 'gold' },
  { page: 'studio' as const, icon: Code2, title: 'المحرر الرئيسي', description: 'اكتب ملفات متعددة وشغّل معاينة مشاريع الويب واحفظ عملك', tag: 'ابنِ', color: 'blue' }, 
  { page: 'cyber' as const, icon: ShieldCheck, title: 'الأمن السيبراني', description: 'مسارات دفاعية ومختبرات تدريب آمنة', tag: 'احمِ', color: 'blue' },
  { page: 'tools' as const, icon: Wrench, title: 'أدوات المطور', description: 'أدوات يومية تساعدك تكتب وتفهم الكود', tag: 'أنجز', color: 'orange' },
  { page: 'ai' as const, icon: Bot, title: 'مساعد الذكاء الاصطناعي', description: 'مساحة مخصصة لمساعد برمجي ذكي', tag: 'اسأل', color: 'violet' },
  { page: 'challenges' as const, icon: Trophy, title: 'التحديات والمسابقات', description: 'اختبر مهاراتك وتدرّج في مستوياتك', tag: 'تحدَّ', color: 'gold' },
  { page: 'library' as const, icon: BookOpen, title: 'المكتبة التقنية', description: 'مراجع وتوثيق ومفاهيم في مكان واحد', tag: 'اكتشف', color: 'pink' },
]


let languageCoursesPromise: Promise<LanguageCourse[]> | null = null
let courseLibraryPromise: Promise<Record<string, CourseLibraryEntry>> | null = null
let assessmentBankPromise: Promise<AssessmentQuestion[]> | null = null
let glossaryPromise: Promise<GlossaryItem[]> | null = null

const loadLanguageCourses = () => languageCoursesPromise ??= (async () => { const offline = await readOfflineLearningPayload(); if (offline?.curriculum) return offline.curriculum; return (await import('./data/full-curriculum')).languageCourses })().catch(error => { languageCoursesPromise = null; throw error })
const loadCourseLibrary = () => courseLibraryPromise ??= (async () => { const offline = await readOfflineLearningPayload(); if (offline?.library) return offline.library; return (await import('./data/course-library')).courseLibraryById })().catch(error => { courseLibraryPromise = null; throw error })
const loadAssessmentBank = () => assessmentBankPromise ??= (async () => { const offline = await readOfflineLearningPayload(); if (offline?.assessment) return offline.assessment; return (await import('./data/full-assessment-bank')).assessmentQuestions })().catch(error => { assessmentBankPromise = null; throw error })
const loadGlossary = () => glossaryPromise ??= import('./data/technical-glossary').then(module => module.technicalGlossary).catch(error => { glossaryPromise = null; throw error })

const LOCAL_PROFILE_KEY = 'codeverse-local-profile-v1'

const readLocalProfile = (): LocalProfile | null => {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(LOCAL_PROFILE_KEY) ?? 'null')
    if (!value || typeof value !== 'object' || !('name' in value) || !('email' in value)) return null
    const name = typeof value.name === 'string' ? value.name.trim().slice(0, 50) : ''
    const email = typeof value.email === 'string' ? value.email.trim().toLowerCase().slice(0, 254) : ''
    return name.length >= 2 && /^[a-z0-9._%+-]+@gmail\.com$/i.test(email)
      ? { name, email, updatedAt: Date.now() }
      : null
  } catch { return null }
}

const RECENT_QUESTION_IDS_KEY = 'codeverse-recent-question-ids-v1'

const readRecentQuestionIds = (): string[] => {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(RECENT_QUESTION_IDS_KEY) ?? '[]')
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string').slice(-30) : []
  } catch {
    return []
  }
}

const shuffleQuestions = (items: AssessmentQuestion[]) => {
  const shuffled = [...items]
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    ;[shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]]
  }
  return shuffled
}

const createExam = (questions: AssessmentQuestion[], courseId: string, recentIds: string[] = [], weakQuestionIds: string[] = []): AssessmentQuestion[] => {
  const pool = courseId === 'all' ? questions : questions.filter((question) => question.courseId === courseId)
  if (pool.length === 0) return []
  const required = Math.min(10, pool.length)
  const unseen = pool.filter(question => !recentIds.includes(question.id))
  const source = unseen.length >= required ? unseen : pool
  const selected: AssessmentQuestion[] = []
  const weak = shuffleQuestions(source.filter(question => weakQuestionIds.includes(question.id)))
  selected.push(...weak.slice(0, Math.min(3, Math.ceil(required * 0.3))))
  const quotas: Record<AssessmentQuestion['difficulty'], number> = {
    easy: Math.round(required * 0.3),
    medium: Math.round(required * 0.4),
    hard: required - Math.round(required * 0.3) - Math.round(required * 0.4),
  }
  const counts = { easy: 0, medium: 0, hard: 0 }
  selected.forEach(question => { counts[question.difficulty] += 1 })
  for (const difficulty of ['easy', 'medium', 'hard'] as const) {
    const candidates = shuffleQuestions(source.filter(question => question.difficulty === difficulty && !selected.some(item => item.id === question.id)))
    const needed = Math.max(0, quotas[difficulty] - counts[difficulty])
    selected.push(...candidates.slice(0, needed))
  }
  if (selected.length < required) {
    const remaining = shuffleQuestions(source.filter(question => !selected.some(item => item.id === question.id)))
    selected.push(...remaining.slice(0, required - selected.length))
  }
  return shuffleQuestions(selected).slice(0, required)
}


function App() {
  const [activePage, setActivePage] = useState<PageId>('home')
  const [navDirection, setNavDirection] = useState<'fwd' | 'back'>('fwd')
  const [assistantOpen, setAssistantOpen] = useState(false)
  const [languageCourses, setLanguageCourses] = useState<LanguageCourse[]>([])
  const [courseOptions, setCourseOptions] = useState<Array<{ id: string; name: string }>>([])
  const [courseOptionsReady, setCourseOptionsReady] = useState(false)
  const [courseDataLoading, setCourseDataLoading] = useState(false)
  const [courseLibraryLoading, setCourseLibraryLoading] = useState(false)
  const [assessmentLoading, setAssessmentLoading] = useState(false)
  const [libraryLoading, setLibraryLoading] = useState(false)
  const [courseDataReady, setCourseDataReady] = useState(false)
  const [courseLibraryById, setCourseLibraryById] = useState<Record<string, CourseLibraryEntry>>({})
  const [courseLibraryReady, setCourseLibraryReady] = useState(false)
  const [assessmentQuestions, setAssessmentQuestions] = useState<AssessmentQuestion[]>([])
  const [assessmentReady, setAssessmentReady] = useState(false)
  const [libraryItems, setLibraryItems] = useState<GlossaryItem[]>([])
  const [libraryReady, setLibraryReady] = useState(false)
  const [dataLoadError, setDataLoadError] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [localProfile, setLocalProfile] = useState<LocalProfile | null>(() => readLocalProfile())
  const [profileDialogOpen, setProfileDialogOpen] = useState(() => Capacitor.isNativePlatform() && !readLocalProfile())
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try { return localStorage.getItem('codeverse-theme-v1') === 'light' ? 'light' : 'dark' } catch { return 'dark' }
  })
  const [homeQuery, setHomeQuery] = useState('')
  const [libraryQuery, setLibraryQuery] = useState('')
  const [academyQuery, setAcademyQuery] = useState('')
  const [completedLessons, setCompletedLessons] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('codeverse-learning-progress-v1') ?? '[]') as string[] } catch { return [] }
  })
  const [selectedTrack, setSelectedTrack] = useState<string | null>(null)
  const [lessonOpen, setLessonOpen] = useState(false)
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null)
  const [lessonAnswer, setLessonAnswer] = useState<number | null>(null)
  const [lessonReturn, setLessonReturn] = useState<{ track: string; lessonId: string } | null>(null)
  const [jsonInput, setJsonInput] = useState('{\n  "name": "CODEVERSE",\n  "version": 1,\n  "active": true\n}')
  const [jsonOutput, setJsonOutput] = useState('')
  const [jsonError, setJsonError] = useState('')
  const [copyState, setCopyState] = useState('')
  const [questionIndex, setQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState<number[]>([])
  const [examCourse, setExamCourse] = useState('all')
  const [questions, setQuestions] = useState<AssessmentQuestion[]>([])
  const [examHistory, setExamHistory] = useState<ExamAttempt[]>(readExamHistory)
  const [activityDays, setActivityDays] = useState<string[]>(readActivityDays)
  const [notes, setNotes] = useState<Note[]>(() => {
    try {
      const saved = localStorage.getItem('codeverse-notes-v1')
      return saved ? JSON.parse(saved) as Note[] : []
    } catch {
      return []
    }
  })
  const [snippets, setSnippets] = useState<Snippet[]>(() => {
    try {
      const saved = localStorage.getItem('codeverse-snippets-v1')
      return saved ? JSON.parse(saved) as Snippet[] : []
    } catch {
      return []
    }
  })
  const [projects, setProjects] = useState<WorkspaceProject[]>(() => {
    try {
      const saved = localStorage.getItem('codeverse-projects-v1')
      return saved ? JSON.parse(saved) as WorkspaceProject[] : []
    } catch {
      return []
    }
  })
  const [noteDraft, setNoteDraft] = useState('')
  const [snippetTitle, setSnippetTitle] = useState('')
  const [snippetLanguage, setSnippetLanguage] = useState('JavaScript')
  const [snippetCode, setSnippetCode] = useState('')
  const [projectName, setProjectName] = useState('')
  const [projectStack, setProjectStack] = useState('')
  const [projectDescription, setProjectDescription] = useState('')
  const [backupMessage, setBackupMessage] = useState('')

  useEffect(() => {
    let active = true
    const load = async () => {
      setDataLoadError('')
      const jobs: Promise<void>[] = []
      if (activePage === 'academy' && !courseDataReady) {
        setCourseDataLoading(true)
        jobs.push(loadLanguageCourses().then(data => {
          if (active) { setLanguageCourses(data); setCourseDataReady(true) }
        }).catch(() => {
          if (active) setDataLoadError('تعذر تحميل مسارات التعلم. تحقق من مساحة التخزين ثم أعد فتح القسم.')
        }).finally(() => { if (active) setCourseDataLoading(false) }))
      }
      if (activePage === 'challenges' && !courseOptionsReady) {
        jobs.push(loadCourseDirectory().then(data => {
          if (active) { setCourseOptions(data); setCourseOptionsReady(true) }
        }).catch(() => {
          if (active) setDataLoadError('تعذر تحميل قائمة المسارات. أعد فتح قسم الاختبارات.')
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
            setQuestions(createExam(data, 'all', readRecentQuestionIds()))
            setAssessmentReady(true)
          }
        }).catch(() => {
          if (active) setDataLoadError('تعذر تحميل بنك الأسئلة. أعد فتح قسم الاختبارات.')
        }).finally(() => { if (active) setAssessmentLoading(false) }))
      }
      if (activePage === 'library' && !libraryReady) {
        setLibraryLoading(true)
        jobs.push(loadGlossary().then(data => {
          if (active) { setLibraryItems(data); setLibraryReady(true) }
        }).catch(() => {
          if (active) setDataLoadError('تعذر تحميل المكتبة التقنية.')
        }).finally(() => { if (active) setLibraryLoading(false) }))
      }
      await Promise.all(jobs)
    }
    void load()
    return () => { active = false }
  }, [activePage, courseDataReady, courseOptionsReady, courseLibraryReady, assessmentReady, libraryReady])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    const themeColor = document.querySelector('meta[name="theme-color"]')
    themeColor?.setAttribute('content', theme === 'dark' ? '#0b111a' : '#f2f6f8')
    try { localStorage.setItem('codeverse-theme-v1', theme) } catch { /* Theme remains available for this session. */ }
  }, [theme])

  const saveLocalProfile = (nextProfile: LocalProfile) => {
    try {
      localStorage.setItem(LOCAL_PROFILE_KEY, JSON.stringify(nextProfile))
      setLocalProfile(nextProfile)
      setProfileDialogOpen(false)
      setBackupMessage('تم حفظ ملفك الشخصي محليًا على هذا الجهاز.')
    } catch {
      setBackupMessage('تعذر حفظ الملف الشخصي. تحقق من مساحة التخزين المتاحة.')
    }
  }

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
    try { localStorage.setItem('codeverse-exam-history-v1', JSON.stringify(examHistory.slice(0, 100))) } catch { return }
  }, [examHistory])

  useEffect(() => {
    try { localStorage.setItem('codeverse-activity-days-v1', JSON.stringify(activityDays.slice(-365))) } catch { return }
  }, [activityDays])

  useEffect(() => {
    try {
      localStorage.setItem('codeverse-notes-v1', JSON.stringify(notes))
    } catch {
      return
    }
  }, [notes])

  useEffect(() => {
    try {
      localStorage.setItem('codeverse-snippets-v1', JSON.stringify(snippets))
    } catch {
      return
    }
  }, [snippets])

  useEffect(() => {
    try {
      localStorage.setItem('codeverse-learning-progress-v1', JSON.stringify(completedLessons))
    } catch {
      return
    }
  }, [completedLessons])

  useEffect(() => {
    try {
      localStorage.setItem('codeverse-projects-v1', JSON.stringify(projects))
    } catch {
      return
    }
  }, [projects])

  const activeTitle = navigation.find((item) => item.id === activePage)?.title ?? 'الرئيسية'
  const selectedCourse = languageCourses.find((course) => course.id === selectedTrack)
  const lesson = selectedCourse?.lessons.find((item) => item.id === activeLessonId) ?? selectedCourse?.lessons[0]
  const assistantWorkspaceContext = [
    'القسم المفتوح الآن في CODEVERSE: ' + activeTitle + ' (' + activePage + ').',
    selectedCourse ? 'المسار الدراسي الحالي: ' + selectedCourse.name + '.' : '',
    lessonOpen && lesson?.title ? 'الدرس المفتوح حاليًا: ' + lesson.title + '.' : '',
    activePage === 'studio' ? 'مساحة العمل الحالية هي محرر الأكواد. افحص الكود أو الخطأ الذي يرسله المستخدم، ولا تفترض أن الكود الحالي هو كامل المشروع.' : '',
    activePage === 'baccalaureate' ? 'القسم الحالي هو أكاديمية البكالوريا. أعطِ الأولوية للمنهج والدرس والاختبار المعروض.' : '',
    activePage === 'cyber' ? 'القسم الحالي هو الأمن السيبراني. ركّز على الدفاع والتعلّم داخل مختبرات مصرح بها.' : '',
  ].filter(Boolean).join('\n').slice(0, 5000)
  const filteredCourses = languageCourses.filter((course) =>
    (course.name + course.category + course.description + course.level).toLowerCase().includes(academyQuery.trim().toLowerCase()),
  )
  const filteredSections = sections.filter((section) =>
    (section.title + section.description).toLowerCase().includes(homeQuery.trim().toLowerCase()),
  )
  const filteredLibrary = libraryItems.filter((item) =>
    (item.term + item.category + item.definition).toLowerCase().includes(libraryQuery.trim().toLowerCase()),
  )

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

  const openLessonInEditor = (language: string, fileName: string, code: string, lessonId?: string) => {
    if (selectedTrack && activeLessonId) setLessonReturn({ track: selectedTrack, lessonId: activeLessonId })
    try {
      sessionStorage.setItem('codeverse-studio-pending', JSON.stringify({ language, fileName, code, title: language + ' lesson project', ...(lessonId ? { lessonId } : {}) }))
    } catch {
      setBackupMessage('تعذر تمرير الدرس إلى المحرر.')
      return
    }
    navigate('studio')
  }

  const formatJson = (compact = false) => {
    try {
      const parsed: unknown = JSON.parse(jsonInput)
      setJsonOutput(JSON.stringify(parsed, null, compact ? 0 : 2))
      setJsonError('')
      setCopyState('')
    } catch (error) {
      setJsonOutput('')
      setJsonError(error instanceof Error ? error.message : 'JSON غير صالح.')
    }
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

  const addNote = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const text = noteDraft.trim()
    if (!text) return
    if (text.length > 20000) {
      setBackupMessage('الملاحظة أطول من الحد المسموح.')
      return
    }
    setNotes((current) => [{ id: Date.now().toString(), text, createdAt: Date.now() }, ...current].slice(0, 500))
    setNoteDraft('')
  }

  const addSnippet = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const title = snippetTitle.trim()
    const code = snippetCode.trim()
    if (!title || !code) return
    if (title.length > 100 || code.length > 10000) {
      setBackupMessage('راجع طول اسم المقطع أو الكود.')
      return
    }
    if (snippets.length >= 200) {
      setBackupMessage('وصلت للحد الأقصى لمقاطع الكود المحفوظة.')
      return
    }
    setSnippets((current) => [{
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      title,
      language: snippetLanguage,
      code,
      createdAt: Date.now(),
    }, ...current])
    setSnippetTitle('')
    setSnippetCode('')
    setBackupMessage('تم حفظ مقطع الكود على هذا الجهاز.')
  }

  const addProject = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const name = projectName.trim()
    const stack = projectStack.trim()
    const description = projectDescription.trim()
    if (!name) return
    if (name.length > 100 || stack.length > 100 || description.length > 1000) {
      setBackupMessage('راجع طول اسم المشروع أو التقنيات أو الوصف.')
      return
    }
    if (projects.length >= 100) {
      setBackupMessage('وصلت للحد الأقصى للمشاريع المحفوظة.')
      return
    }
    setProjects((current) => [{
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name,
      stack,
      description,
      status: 'active',
      createdAt: Date.now(),
    }, ...current])
    setProjectName('')
    setProjectStack('')
    setProjectDescription('')
    setBackupMessage('تم حفظ المشروع على هذا الجهاز.')
  }

  // A finished cumulative exam belongs in the same history as every other quiz.
  const recordBaccalaureateExam = (attempt: ExamAttempt) => {
    setExamHistory(current => [attempt, ...current].slice(0, 100))
    recordLearningActivity()
  }

  const recordLearningActivity = () => {
    const today = getCairoDateKey()
    setActivityDays(current => current.includes(today) ? current : [...current, today].sort().slice(-365))
  }

  const toggleProjectStatus = (id: string) => {
    setProjects((current) => current.map((project) => project.id === id
      ? { ...project, status: project.status === 'active' ? 'completed' : 'active' }
      : project))
  }

  const exportWorkspace = () => {
    try {
      const payload = {
        format: 'CODEVERSE_BACKUP',
        version: 6,
        exportedAt: new Date().toISOString(),
        notes,
        snippets,
        projects,
        completedLessons,
        examHistory,
        activityDays,
        studioProjects: readStudioProjects(),
      }
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = `codeverse-backup-${new Date().toISOString().slice(0, 10)}.json`
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
      setBackupMessage('تم إنشاء نسخة احتياطية للملاحظات والمقاطع ومشاريع مساحة العمل ومشاريع المحرر والتقدم وسجل الاختبارات.')
    } catch {
      setBackupMessage('تعذر إنشاء النسخة الاحتياطية.')
    }
  }

  const importWorkspace = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      if (file.size > 25 * 1024 * 1024) throw new Error('حجم الملف أكبر من الحد المسموح.')
      const parsed: unknown = JSON.parse(await file.text())
      if (!parsed || typeof parsed !== 'object' || !('format' in parsed) || !('version' in parsed) || !('notes' in parsed)) {
        throw new Error('صيغة الملف غير صحيحة.')
      }
      const backup = parsed as { format: unknown; version: unknown; notes: unknown; snippets?: unknown; projects?: unknown; completedLessons?: unknown; examHistory?: unknown; activityDays?: unknown; studioProjects?: unknown }
      if (backup.format !== 'CODEVERSE_BACKUP' || (backup.version !== 1 && backup.version !== 2 && backup.version !== 3 && backup.version !== 4 && backup.version !== 5 && backup.version !== 6) || !Array.isArray(backup.notes)) {
        throw new Error('ملف النسخة الاحتياطية غير مدعوم.')
      }
      if (backup.version >= 2 && !Array.isArray(backup.snippets)) {
        throw new Error('ملف النسخة لا يحتوي على قائمة مقاطع كود صالحة.')
      }
      if (backup.version >= 3 && !Array.isArray(backup.projects)) {
        throw new Error('ملف النسخة لا يحتوي على قائمة مشاريع صالحة.')
      }
      if (backup.version >= 4 && !Array.isArray(backup.completedLessons)) {
        throw new Error('ملف النسخة لا يحتوي على تقدم تعلّم صالح.')
      }
      if (backup.version >= 5 && (!Array.isArray(backup.examHistory) || !Array.isArray(backup.activityDays))) {
        throw new Error('ملف النسخة لا يحتوي على سجل التقدم والإنجازات صالح.')
      }
      const importedNotes = backup.notes.filter((item): item is Note =>
        !!item &&
        typeof item === 'object' &&
        'id' in item && typeof item.id === 'string' &&
        'text' in item && typeof item.text === 'string' &&
        'createdAt' in item && typeof item.createdAt === 'number' &&
        item.text.trim().length > 0 &&
        item.text.length <= 20000 &&
        Number.isFinite(item.createdAt),
      ).slice(0, 500)
      const rawSnippets = backup.version >= 2 ? backup.snippets as unknown[] : []
      const importedSnippets = rawSnippets.filter((item): item is Snippet =>
        !!item &&
        typeof item === 'object' &&
        'id' in item && typeof item.id === 'string' &&
        'title' in item && typeof item.title === 'string' &&
        'language' in item && typeof item.language === 'string' &&
        'code' in item && typeof item.code === 'string' &&
        'createdAt' in item && typeof item.createdAt === 'number' &&
        item.title.trim().length > 0 &&
        item.title.length <= 100 &&
        item.language.length <= 40 &&
        item.code.trim().length > 0 &&
        item.code.length <= 10000 &&
        Number.isFinite(item.createdAt),
      ).slice(0, 200)
      const rawProjects = backup.version >= 3 ? backup.projects as unknown[] : []
      const { languageCourses: importCourses } = await import('./data/full-curriculum')
      const knownLessonIds = new Set(importCourses.flatMap((course) => course.lessons.map((lesson) => lesson.id)))
      const importedProgress = backup.version >= 4
        ? (backup.completedLessons as unknown[]).filter((id): id is string => typeof id === 'string' && knownLessonIds.has(id))
        : []
      const rawAttempts = backup.version >= 5 ? backup.examHistory as unknown[] : []
      const importedAttempts = rawAttempts.filter((item): item is ExamAttempt =>
        !!item && typeof item === 'object' &&
        'id' in item && typeof item.id === 'string' &&
        'courseId' in item && typeof item.courseId === 'string' && (item.courseId === 'all' || typeof item.courseId === 'string') &&
        'score' in item && typeof item.score === 'number' && Number.isInteger(item.score) && item.score >= 0 &&
        'total' in item && typeof item.total === 'number' && Number.isInteger(item.total) && item.total > 0 && item.score <= item.total &&
        'completedAt' in item && typeof item.completedAt === 'number' && Number.isFinite(item.completedAt) &&
        (!('wrongQuestionIds' in item) || (Array.isArray(item.wrongQuestionIds) && item.wrongQuestionIds.every((id: unknown) => typeof id === 'string'))),
      ).slice(0, 100)
      const importedActivityDays = backup.version >= 5
        ? Array.from(new Set((backup.activityDays as unknown[]).filter((item): item is string => typeof item === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(item)))).slice(-365)
        : []
      const rawStudioProjects = backup.version >= 6 && Array.isArray(backup.studioProjects) ? backup.studioProjects as unknown[] : []
      const importedStudioProjects = rawStudioProjects.filter(isStudioBackupProject).slice(0, 100)
      const importedProjects = rawProjects.filter((item): item is WorkspaceProject =>
        !!item &&
        typeof item === 'object' &&
        'id' in item && typeof item.id === 'string' &&
        'name' in item && typeof item.name === 'string' &&
        'stack' in item && typeof item.stack === 'string' &&
        'description' in item && typeof item.description === 'string' &&
        'status' in item && (item.status === 'active' || item.status === 'completed') &&
        'createdAt' in item && typeof item.createdAt === 'number' &&
        item.name.trim().length > 0 &&
        item.name.length <= 100 &&
        item.stack.length <= 100 &&
        item.description.length <= 1000 &&
        Number.isFinite(item.createdAt),
      ).slice(0, 100)
      if (importedNotes.length === 0 && backup.notes.length > 0) {
        throw new Error('لم يتم العثور على ملاحظات صالحة داخل الملف.')
      }
      if (rawSnippets.length > 0 && importedSnippets.length === 0) {
        throw new Error('لم يتم العثور على مقاطع كود صالحة داخل الملف.')
      }
      if (rawProjects.length > 0 && importedProjects.length === 0) {
        throw new Error('لم يتم العثور على مشاريع صالحة داخل الملف.')
      }
      if (rawStudioProjects.length > 0 && importedStudioProjects.length === 0) {
        throw new Error('لم يتم العثور على مشاريع محرر صالحة داخل الملف.')
      }
      setNotes((current) => {
        const byId = new Map(current.map((note) => [note.id, note]))
        importedNotes.forEach((note) => byId.set(note.id, note))
        return Array.from(byId.values()).sort((a, b) => b.createdAt - a.createdAt).slice(0, 500)
      })
      setSnippets((current) => {
        const byId = new Map(current.map((snippet) => [snippet.id, snippet]))
        importedSnippets.forEach((snippet) => byId.set(snippet.id, snippet))
        return Array.from(byId.values()).sort((a, b) => b.createdAt - a.createdAt).slice(0, 200)
      })
      setProjects((current) => {
        const byId = new Map(current.map((project) => [project.id, project]))
        importedProjects.forEach((project) => byId.set(project.id, project))
        return Array.from(byId.values()).sort((a, b) => b.createdAt - a.createdAt).slice(0, 100)
      })
      setCompletedLessons((current) => Array.from(new Set([...current, ...importedProgress])))
      setExamHistory(current => [...importedAttempts, ...current].reduce((items, attempt) => {
        if (!items.some(item => item.id === attempt.id)) items.push(attempt)
        return items
      }, [] as ExamAttempt[]).sort((a, b) => b.completedAt - a.completedAt).slice(0, 100))
      setActivityDays(current => Array.from(new Set([...current, ...importedActivityDays])).sort().slice(-365))
      let restoredStudioProjects = 0
      if (importedStudioProjects.length > 0) {
        try {
          const byId = new Map(readStudioProjects().map(project => [project.id, project]))
          importedStudioProjects.forEach(project => byId.set(project.id, project))
          const merged = Array.from(byId.values()).sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 100)
          localStorage.setItem(STUDIO_PROJECTS_KEY, JSON.stringify(merged))
          restoredStudioProjects = importedStudioProjects.length
        } catch { restoredStudioProjects = 0 }
      }
      setBackupMessage(`تم استيراد ${importedNotes.length} ملاحظة و${importedSnippets.length} مقطع كود و${importedProjects.length} مشروع و${importedProgress.length} درس مكتمل و${importedAttempts.length} اختبار.` + (importedStudioProjects.length === 0 ? '' : restoredStudioProjects === importedStudioProjects.length ? ' تمت استعادة مشاريع المحرر.' : ' تعذر حفظ مشاريع المحرر لأن مساحة التخزين ممتلئة.'))
    } catch (error) {
      setBackupMessage(error instanceof Error ? error.message : 'تعذر قراءة ملف النسخة الاحتياطية.')
    } finally {
      event.target.value = ''
    }
  }

  const chooseAnswer = (answer: number) => {
    if (answers.length === questionIndex) setAnswers((current) => [...current, answer])
  }

  const startExam = (courseId = examCourse) => {
    setExamCourse(courseId)
    const recentIds = readRecentQuestionIds()
    if (!assessmentReady || assessmentQuestions.length === 0) { setDataLoadError('بنك الأسئلة لم يكتمل تحميله بعد. أعد فتح قسم الاختبارات.'); return }
    const weakQuestionIds = examHistory.slice(0, 5).flatMap(attempt => attempt.wrongQuestionIds ?? [])
    const nextQuestions = createExam(assessmentQuestions, courseId, recentIds, weakQuestionIds)
    setQuestions(nextQuestions)
    try {
      localStorage.setItem(RECENT_QUESTION_IDS_KEY, JSON.stringify([...recentIds, ...nextQuestions.map(question => question.id)].slice(-30)))
    } catch {
      setBackupMessage('تعذر حفظ سجل تدوير الأسئلة، لكن الاختبار الحالي جاهز.')
    }
    setQuestionIndex(0)
    setAnswers([])
  }

  const restartQuiz = () => startExam(examCourse)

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
    }
    setQuestionIndex(current => current + 1)
  }

  const score = answers.reduce((total, answer, index) => total + (answer === questions[index]?.answer ? 1 : 0), 0)
  const quizFinished = questionIndex >= questions.length

  return (
    <div className="app-shell">
      <aside id="primary-sidebar" className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`} aria-label="القائمة الرئيسية">
        <div className="brand">
          <div className="brand-mark"><img src="/codeverse-icon.svg" alt="" /></div>
          <div><strong>CODE<span>VERSE</span></strong><small>YOUR DEVELOPER SPACE</small><small className="brand-author">DEV MOHAMED SAMIR</small></div>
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
          <div><strong>{localProfile?.name ?? (Capacitor.isNativePlatform() ? 'إعداد الملف الشخصي' : 'مساحة المطوّر')}</strong><small>{localProfile?.email ?? (Capacitor.isNativePlatform() ? 'ملف محلي على الجهاز' : 'حفظ محلي على الجهاز')}</small></div>
          <span className={localProfile ? 'online-dot' : 'profile-idle-dot'} />
        </button>

        <p className="nav-caption">القائمة الرئيسية</p>
        <nav className="side-nav" aria-label="التنقل الرئيسي">
          {navigation.map(({ id, title, icon: Icon }) => (
            <button type="button" key={id} className={activePage === id || (id === 'ai' && assistantOpen) ? 'nav-item active' : 'nav-item'} onClick={() => navigate(id)} aria-current={activePage === id || (id === 'ai' && assistantOpen) ? 'page' : undefined}>
              <Icon size={18} /><span>{title}</span>{activePage === id && <span className="active-mark" />}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="version-chip"><span /> الإصدار التأسيسي <b>0.2.0</b></div>
          <p>ابنِ مهارتك. فكرة وراء فكرة.</p>
        </div>
      </aside>

      {menuOpen && <button className="scrim" onClick={() => setMenuOpen(false)} aria-label="إغلاق القائمة" />}

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-start">
            <button type="button" className="icon-button mobile-menu" onClick={() => setMenuOpen(true)} aria-label="فتح القائمة" aria-expanded={menuOpen} aria-controls="primary-sidebar"><Menu size={21} /></button>
            <div className="breadcrumb">CODEVERSE <ChevronLeft size={14} /> <span>{activeTitle}</span></div>
          </div>
          <div className="topbar-actions">
            <div className="status-pill"><span /> نسخة تجريبية محلية</div>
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
                  <div className="eyebrow"><Sparkles size={14} /> مساحة واحدة لعالم التقنية</div>
                  <h1>أهلاً بك في<br /><span>CODEVERSE</span></h1>
                  <p>مش مجرد مكان تتعلم فيه كود؛ دي مساحتك عشان تفهم، تجرّب،<br className="desktop-break" /> وتبني أدوات ومشاريع تقدر تفتخر بيها.</p>
                  <button className="primary-button" onClick={() => navigate('academy')}>ابدأ رحلتك <ArrowLeft size={17} /></button>
                </div>
                <div className="hero-art" aria-hidden="true">
                  <div className="orbit orbit-one" /><div className="orbit orbit-two" />
                  <div className="core"><Braces size={58} strokeWidth={1.35} /></div>
                  <div className="float-card float-code"><Code2 size={18} /><span>CODE</span></div>
                  <div className="float-card float-cpu"><Cpu size={20} /></div>
                  <div className="float-card float-activity"><Activity size={19} /></div>
                  <div className="spark spark-one">✦</div><div className="spark spark-two">✧</div>
                </div>
                <div className="hero-foot"><span>01 / 06</span><div className="hero-progress"><i /></div><span>EXPLORE YOUR POTENTIAL</span></div>
              </section>

              <section className="quick-stats" aria-label="ملخص مساحة العمل">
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
                <article className="stat-card">
                  <span className="stat-icon orange"><Layers3 size={18} /></span>
                  <div><strong>{notes.length + snippets.length + projects.length}</strong><span>عنصر محفوظ</span></div>
                  <small>في مساحة عملك</small>
                </article>
              </section>
              <Suspense fallback={<RouteLoading />}><ProgressCenter completedLessons={completedLessons.length} examHistory={examHistory} activityDays={activityDays} /></Suspense>

              <section className="welcome-row">
                <div><span className="section-kicker">اكتشف إمكانياتك</span><h2>كل أدواتك في مكان واحد<span>.</span></h2><p>اختار نقطة البداية، والباقي هيتبني خطوة بخطوة.</p></div>
                <label className="search-box"><Search size={18} /><input type="search" aria-label="ابحث في أقسام CODEVERSE" value={homeQuery} onChange={(event) => setHomeQuery(event.target.value)} placeholder="ابحث في أقسام CODEVERSE..." /><kbd>⌕</kbd></label>
              </section>

              <section className="section-grid">
                {filteredSections.map(({ page, icon: Icon, title, description, tag, color }, index) => (
                  <button className="feature-card" key={page} onClick={() => navigate(page)}>
                    <div className={`feature-icon ${color}`}><Icon size={22} strokeWidth={1.8} /></div>
                    <div className="feature-copy"><span className="feature-tag">{tag}</span><h3>{title}</h3><p>{description}</p></div>
                    <span className="card-arrow"><ArrowLeft size={17} /></span>
                    <span className="card-index">0{index + 1}</span>
                  </button>
                ))}
                {filteredSections.length === 0 && <div className="empty-state">مفيش نتائج مطابقة للبحث ده.</div>}
              </section>

              <section className="bottom-banner">
                <div className="banner-icon"><Terminal size={22} /></div>
                <div><strong>فكرتك تستحق إنها تتحول لكود.</strong><p>اكتب ملاحظاتك واحتفظ بأفكارك داخل مساحة العمل على جهازك.</p></div>
                <button onClick={() => navigate('workspace')}>افتح مساحة العمل <ArrowLeft size={16} /></button>
              </section>
            </>
          )}

          {activePage === 'learning' && <Suspense fallback={<RouteLoading />}><LearningSuite completedLessonIds={completedLessons} examHistory={examHistory} activityDays={activityDays} /></Suspense>}

          {activePage === 'baccalaureate' && <Suspense fallback={<RouteLoading />}><BaccalaureateAcademy onExamFinished={recordBaccalaureateExam} /></Suspense>}

          {activePage === 'academy' && (
            <section className="content-page">
              <div className="page-heading"><span className="section-kicker">MULTI-LANGUAGE ACADEMY</span><h1>أكاديمية البرمجة<span>.</span></h1><p>مناهج منظمة للغات وتقنيات مختلفة، مع شرح وأمثلة وتمارين واختبارات قصيرة. تقدمك يُحفظ محليًا على جهازك.</p></div>
              {!courseDataReady && (courseDataLoading ? <RouteLoading /> : <div className="empty-state">تعذر تحميل المنهج. أعد فتح القسم.</div>)}
              {dataLoadError && <div className="bac-exam-error" role="alert">{dataLoadError}</div>}
              {courseDataReady && <div className="academy-summary">
                <div><strong>{languageCourses.length}</strong><span>مسارًا تقنيًا</span></div>
                <div><strong>{languageCourses.reduce((total, course) => total + course.lessons.length, 0)}</strong><span>درسًا تفصيليًا متاحًا</span></div>
                <div><strong>{completedLessons.length}</strong><span>درسًا مكتملًا</span></div>
              </div>}
              {courseDataReady && (selectedCourse ? (
                <div className="detail-panel">
                  {lessonOpen ? (
                    <div className="lesson-content">
                      <button className="back-link" onClick={() => { setLessonOpen(false); setLessonAnswer(null) }}><ArrowLeft size={16} /> العودة إلى {selectedCourse.name}</button>
                      {lesson && (
                        <article>
                          <div className="lesson-meta"><span className="feature-tag">{selectedCourse.name.toUpperCase()} · LESSON {String(selectedCourse.lessons.findIndex((item) => item.id === lesson.id) + 1).padStart(2, '0')}</span><span className="level-badge">{lesson.duration}</span></div>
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
                                    <span className="section-kicker">TASK {String(taskIndex + 1).padStart(2, '0')}</span>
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
                            <span className="section-kicker">KNOWLEDGE CHECK</span>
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
                      <Suspense fallback={<RouteLoading />}><SkillTree course={selectedCourse} completedLessonIds={completedLessons} /></Suspense>
                      <h3 className="subheading">المنهج التفصيلي للمسار</h3>
                      {courseLibraryLoading && <RouteLoading />}
              {courseLibraryReady && <div className="course-module-list">
                        {(courseLibraryById[selectedCourse.id]?.modules ?? []).map((module, moduleIndex) => (
                          <details className="course-module" key={module.id}>
                            <summary><span className="course-module-index">{String(moduleIndex + 1).padStart(2, '0')}</span><span className="course-module-title"><strong>{module.title}</strong><small>{module.objective}</small></span><span className="course-module-count">{module.topics.length} موضوعات</span></summary>
                            <ol>{module.topics.map((topic, topicIndex) => <li key={topic}><span>{String(topicIndex + 1).padStart(2, '0')}</span>{topic}</li>)}</ol>
                            {selectedCourse.lessons.some((lesson) => lesson.moduleId === module.id) && (
                              <div className="module-linked-lessons">
                                <strong>الدروس المرتبطة بهذه الوحدة</strong>
                                {selectedCourse.lessons.filter((lesson) => lesson.moduleId === module.id).map((lesson) => (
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
                      {selectedCourse.lessons.map((lesson) => (
                        <article className="available-lesson" key={lesson.id}>
                          <div><span className="lesson-number">{String(selectedCourse.lessons.findIndex((item) => item.id === lesson.id) + 1).padStart(2, '0')}</span><div><strong>{lesson.title}</strong><small>{lesson.duration} · {lesson.stage ?? 'تأسيس'}</small></div></div>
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
                    const completed = course.lessons.filter((lesson) => completedLessons.includes(lesson.id)).length
                    return <button className="path-card" key={course.id} onClick={() => setSelectedTrack(course.id)}>
                      <div className="path-card-top"><span className="path-number">{String(index + 1).padStart(2, '0')}</span><span className="level-badge">{course.level}</span></div>
                      <div className="course-card-meta"><span>{course.category}</span><span>{completed}/{course.lessons.length} مكتمل</span></div>
                      <div className="course-progress" role="progressbar" aria-label={`تقدم مسار ${course.name}`} aria-valuemin={0} aria-valuemax={course.lessons.length} aria-valuenow={completed}>
                        <i style={{ width: `${course.lessons.length ? (completed / course.lessons.length) * 100 : 0}%` }} />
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
              <div className="page-heading"><span className="section-kicker">CYBER SECURITY</span><h1>الأمن السيبراني<span>.</span></h1><p>منهج دفاعي متدرج يجمع المفاهيم الأساسية والتطبيق الآمن وتحليل الأدلة والاستجابة للحوادث.</p></div>
              <div className="info-callout">التجارب تعمل على بيانات مصطنعة داخل التطبيق. لا توجد عمليات فحص لأهداف خارجية أو اتصال بأجهزة لا تملكها.</div>
              <Suspense fallback={<RouteLoading />}><CyberLab /></Suspense>
            </section>
          )}

          {activePage === 'studio' && <Suspense fallback={<RouteLoading />}><CodeStudio onBackToLesson={lessonReturn ? returnToLesson : undefined} /></Suspense>}

          {activePage === 'tools' && (
            <section className="content-page">
              <div className="page-heading"><span className="section-kicker">DEVELOPER TOOLKIT</span><h1>أدوات المطور<span>.</span></h1><p>أدوات صغيرة تنفذ مهامًا حقيقية مباشرة داخل المتصفح، دون إرسال البيانات إلى خادم.</p></div>
              <div className="tool-panel">
                <div className="tool-title"><div className="feature-icon orange"><FileJson size={22} /></div><div><h2>منسّق JSON</h2><p>تحقق من صحة JSON، ثم رتّبه أو اضغطه.</p></div><span className="local-badge">محلي</span></div>
                <label className="field-label" htmlFor="json-input">JSON input</label>
                <textarea id="json-input" className="code-area" dir="ltr" spellCheck={false} value={jsonInput} onChange={(event) => setJsonInput(event.target.value)} />
                <div className="tool-actions"><button className="primary-button" onClick={() => formatJson(false)}>تنسيق JSON</button><button className="secondary-button" onClick={() => formatJson(true)}>ضغط JSON</button><button className="secondary-button" onClick={() => { setJsonInput(''); setJsonOutput(''); setJsonError(''); }}>مسح</button></div>
                {jsonError && <div className="error-message">JSON غير صالح: {jsonError}</div>}
                {jsonOutput && <div className="output-wrap"><div className="output-heading"><span>النتيجة</span><button className="copy-button" onClick={() => copyText(jsonOutput, 'تم النسخ')}><Copy size={14} /> {copyState || 'نسخ'}</button></div><pre className="code-output" dir="ltr">{jsonOutput}</pre></div>}
              </div>
              <Suspense fallback={<RouteLoading />}><DeveloperTools /></Suspense>
              <Suspense fallback={<RouteLoading />}><BuildLabs onOpenInStudio={openLessonInEditor} /></Suspense>
            </section>
          )}


          {activePage === 'challenges' && (
            <section className="content-page">
              <div className="page-heading"><span className="section-kicker">ASSESSMENT CENTER</span><h1>الاختبارات والتحديات<span>.</span></h1><p>بنك أسئلة متعدد اللغات. اختر مسارًا أو اختبارًا شاملًا، وستُسحب الأسئلة عشوائيًا مع تفسير الإجابات.</p></div>
              {!assessmentReady && (assessmentLoading ? <RouteLoading /> : <div className="empty-state">تعذر تحميل بنك الأسئلة.</div>)}
              {dataLoadError && <div className="bac-exam-error" role="alert">{dataLoadError}</div>}
              <div className="exam-controls">
                <label>المادة / اللغة
                  <select value={examCourse} onChange={(event) => startExam(event.target.value)} disabled={!assessmentReady || !courseOptionsReady}>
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
                  <div className="quiz-result">
                    <div className="result-icon"><Trophy size={30} /></div>
                    <span className="section-kicker">ASSESSMENT COMPLETED</span>
                    <h2>نتيجتك {score} من {questions.length}</h2>
                    <p>{Math.round((score / Math.max(questions.length, 1)) * 100)}% · {score === questions.length ? 'ممتاز! كل إجاباتك صحيحة.' : 'راجع تفسير كل سؤال ثم أعد الاختبار.'}</p>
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
            </section>
          )}

          {activePage === 'library' && (
            <section className="content-page">
              <div className="page-heading"><span className="section-kicker">TECH LIBRARY</span><h1>المكتبة التقنية<span>.</span></h1><p>قاموس تأسيسي للمفاهيم المتكررة في البرمجة والشبكات والأمن.</p></div>
              <label className="search-box library-search"><Search size={18} /><input type="search" aria-label="ابحث في المكتبة التقنية" value={libraryQuery} onChange={(event) => setLibraryQuery(event.target.value)} placeholder="ابحث عن مصطلح أو شرح..." /></label>
              {!libraryReady && (libraryLoading ? <RouteLoading /> : <div className="empty-state">تعذر تحميل المكتبة التقنية.</div>)}
              {dataLoadError && <div className="bac-exam-error" role="alert">{dataLoadError}</div>}
              {libraryReady && <div className="library-list">{filteredLibrary.map((item) => <article className="library-item" key={item.term}><div><span className="library-category">{item.category}</span><h2>{item.term}</h2></div><p>{item.definition}</p></article>)}{filteredLibrary.length === 0 && <div className="empty-state">لم يتم العثور على مصطلح مطابق.</div>}</div>}
            </section>
          )}

          {activePage === 'workspace' && (
            <section className="content-page">
              <div className="page-heading"><span className="section-kicker">PERSONAL WORKSPACE</span><h1>مساحة العمل<span>.</span></h1><p>احتفظ بأفكارك وملاحظاتك البرمجية على هذا الجهاز.</p></div>
              <div className="storage-notice"><ShieldCheck size={18} /><p>الحفظ محلي داخل المتصفح على هذا الجهاز فقط. لا يوجد حساب أو مزامنة سحابية. صدّر نسخة احتياطية يدويًا للاحتفاظ بملاحظاتك ومقاطع الكود ومشاريعك.</p></div>
              <div className="backup-card">
                <div><strong>النسخ الاحتياطي لمساحة العمل</strong><p>صدّر ملف JSON أو استورد نسخة سابقة. النسخة تضم الملاحظات ومقاطع الكود والمشاريع، ولا تُرسل أي بيانات إلى خادم.</p></div>
                <div className="backup-actions">
                  <button className="secondary-button" type="button" onClick={exportWorkspace}><Save size={14} /> تصدير نسخة</button>
                  <label className="secondary-button import-button"><RotateCcw size={14} /> استيراد نسخة<input type="file" accept="application/json,.json" onChange={importWorkspace} /></label>
                </div>
                {backupMessage && <p className="backup-message" role="status">{backupMessage}</p>}
              </div>
              <form className="note-form" onSubmit={addNote}><label htmlFor="note-draft">ملاحظة جديدة</label><textarea id="note-draft" value={noteDraft} onChange={(event) => setNoteDraft(event.target.value)} placeholder="اكتب فكرة مشروع أو أمرًا تريد تذكره..." rows={4} /><button className="primary-button" type="submit" disabled={!noteDraft.trim()}><Save size={15} /> حفظ الملاحظة</button></form>
              <div className="notes-heading"><h2>ملاحظاتي</h2><span>{notes.length} ملاحظة</span></div>
              <div className="notes-list">{notes.map((note) => <article className="note-card" key={note.id}><p>{note.text}</p><div><time>{new Date(note.createdAt).toLocaleDateString('ar-EG')}</time><button className="delete-button" onClick={() => setNotes((current) => current.filter((item) => item.id !== note.id))} aria-label="حذف الملاحظة"><Trash2 size={15} /></button></div></article>)}{notes.length === 0 && <div className="empty-state">لسه مفيش ملاحظات. اكتب أول فكرة واحتفظ بيها هنا.</div>}</div>
              <div className="workspace-section-heading"><div><h2>مكتبة مقاطع الكود</h2><span>{snippets.length} مقطع محفوظ</span></div></div>
              <form className="snippet-form" onSubmit={addSnippet}>
                <label htmlFor="snippet-title">اسم المقطع</label>
                <input id="snippet-title" value={snippetTitle} onChange={(event) => setSnippetTitle(event.target.value)} maxLength={100} placeholder="مثال: Fetch API request" />
                <div className="snippet-field-row">
                  <label htmlFor="snippet-language">اللغة</label>
                  <select id="snippet-language" value={snippetLanguage} onChange={(event) => setSnippetLanguage(event.target.value)}>
                    {['JavaScript', 'TypeScript', 'Python', 'HTML', 'CSS', 'Kotlin', 'C++', 'SQL', 'Bash', 'Other'].map((language) => <option key={language}>{language}</option>)}
                  </select>
                </div>
                <label htmlFor="snippet-code">الكود</label>
                <textarea id="snippet-code" className="snippet-code-input" dir="ltr" spellCheck={false} value={snippetCode} onChange={(event) => setSnippetCode(event.target.value)} maxLength={10000} rows={6} placeholder="Paste or write your code here..." />
                <button className="primary-button" type="submit" disabled={!snippetTitle.trim() || !snippetCode.trim()}><Save size={15} /> حفظ مقطع الكود</button>
              </form>
              <div className="snippets-list">{snippets.map((snippet) => <article className="snippet-card" key={snippet.id}>
                <div className="snippet-card-heading"><div><strong>{snippet.title}</strong><span>{snippet.language}</span></div><time>{new Date(snippet.createdAt).toLocaleDateString('ar-EG')}</time></div>
                <pre dir="ltr">{snippet.code}</pre>
                <div className="snippet-card-actions"><button className="copy-button" onClick={() => copyText(snippet.code, 'تم نسخ مقطع الكود')}><Copy size={14} /> {copyState === 'تم نسخ مقطع الكود' ? copyState : 'نسخ الكود'}</button><button className="delete-button" onClick={() => setSnippets((current) => current.filter((item) => item.id !== snippet.id))} aria-label="حذف مقطع الكود"><Trash2 size={15} /></button></div>
              </article>)}{snippets.length === 0 && <div className="empty-state">احفظ أول مقطع كود مهم بالنسبة لك، وهتلاقيه هنا بعد كده.</div>}</div>
              <div className="workspace-section-heading"><div><h2>مشاريعي</h2><span>{projects.length} مشروع محفوظ</span></div></div>
              <form className="project-form" onSubmit={addProject}>
                <label htmlFor="project-name">اسم المشروع</label>
                <input id="project-name" value={projectName} onChange={(event) => setProjectName(event.target.value)} maxLength={100} placeholder="مثال: تطبيق إدارة المهام" />
                <label htmlFor="project-stack">التقنيات المستخدمة</label>
                <input id="project-stack" value={projectStack} onChange={(event) => setProjectStack(event.target.value)} maxLength={100} placeholder="مثال: React, TypeScript, SQLite" />
                <label htmlFor="project-description">وصف مختصر</label>
                <textarea id="project-description" value={projectDescription} onChange={(event) => setProjectDescription(event.target.value)} maxLength={1000} rows={3} placeholder="اكتب فكرة المشروع والهدف منه..." />
                <button className="primary-button" type="submit" disabled={!projectName.trim()}><Save size={15} /> حفظ المشروع</button>
              </form>
              <div className="projects-list">{projects.map((project) => <article className="project-card" key={project.id}>
                <div className="project-card-top"><div><h3>{project.name}</h3><span className={project.status === 'completed' ? 'project-status completed' : 'project-status'}>{project.status === 'completed' ? 'مكتمل' : 'قيد التطوير'}</span></div><time>{new Date(project.createdAt).toLocaleDateString('ar-EG')}</time></div>
                {project.stack && <p className="project-stack">{project.stack}</p>}
                {project.description && <p className="project-description">{project.description}</p>}
                <div className="project-card-actions"><button className="secondary-button" onClick={() => toggleProjectStatus(project.id)}>{project.status === 'completed' ? 'إعادة فتح المشروع' : 'تحديد كمكتمل'}</button><button className="delete-button" onClick={() => setProjects((current) => current.filter((item) => item.id !== project.id))} aria-label="حذف المشروع"><Trash2 size={15} /></button></div>
              </article>)}{projects.length === 0 && <div className="empty-state">أضف أول مشروع وسجّل تقنياته والهدف منه.</div>}</div>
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
      {profileDialogOpen && Capacitor.isNativePlatform() && <Suspense fallback={<RouteLoading />}>
        <LocalProfileDialog
          open={profileDialogOpen}
          profile={localProfile}
          onClose={() => setProfileDialogOpen(false)}
          onSave={saveLocalProfile}
        />
      </Suspense>}
      <Suspense fallback={null}>
        <AIAssistantDock open={assistantOpen} onOpenChange={setAssistantOpen} workspaceContext={assistantWorkspaceContext} />
      </Suspense>
    </div>
  )
}

export default App

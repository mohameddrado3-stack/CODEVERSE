import { proxyUrl as getProxyUrl } from '../lib/assistantConfig'
import '../styles/academy.css'
import { useEffect, useMemo, useState } from 'react'
import { baccalaureateLessons, schoolChapters, type SchoolLesson, type SchoolQuestion } from '../data/baccalaureate-curriculum'
import { enrichBaccalaureateLessons } from '../data/baccalaureate-curriculum-extensions'
import { ArrowLeft, BookOpen, CheckCircle2, ChevronDown, CircleAlert, FileQuestion, FileText, GraduationCap, LoaderCircle, RefreshCw, Sparkles } from 'lucide-react'
import type { ExamAttempt } from './ProgressCenter'
import ExamRecords from './ExamRecords'
import { addExamRecord, createExamRecordId } from '../lib/examRecords'
import { gradeAbortController, gradeExam } from '../lib/examGrading'
import { readResumeState, saveResumeEntry } from '../data/resume-state'
import { lessonKey, noteLessonOpened, noteLessonQuestionAnswered } from '../data/completion-store'
import { EXAMS_SERVICE_DOWN, serviceFailure } from '../lib/service-errors'
import { appStorage } from '../lib/appStorage'


type ExamQuestion = {
  id: string; type: 'mcq' | 'essay'; prompt: string; options?: string[]; answerIndex?: number
  explanation: string; level: 'أساسي' | 'متوسط' | 'عليا'; marks?: number; rubric?: Array<{criterion:string;marks:number}>; modelAnswer?: string; lessonId?: string
}
type GeneratedExam = { title: string; questions: ExamQuestion[] }
type ExamDraft = { exam: GeneratedExam; answers: Record<string, number>; essayDrafts: Record<string, string>; submitted: boolean; count: number; selected: string[] }

const EXAM_DRAFT_KEY = 'codeverse-bac-exam-draft-v1'

// Two questions count as the same when their word sets overlap this much, which
// catches the model asking the same thing twice in different words.
const examQuestionWords = (prompt: string): Set<string> => {
  const stop = new Set(['من', 'في', 'على', 'إلى', 'عن', 'ما', 'هو', 'هي', 'التي', 'الذي', 'أي', 'مع', 'أن', 'لا', 'هذا', 'هذه', 'كل', 'بين', 'ثم', 'قد'])
  const normalized = prompt.toLocaleLowerCase('ar').replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
    .replace(/[^\p{L}\p{N} ]+/gu, ' ').replace(/\s+/g, ' ').trim()
  return new Set(normalized.split(' ').filter(word => word.length > 2 && !stop.has(word)))
}

const isSameExamQuestion = (left: string, right: string): boolean => {
  const leftWords = examQuestionWords(left)
  const rightWords = examQuestionWords(right)
  if (!leftWords.size || !rightWords.size) return false
  if (leftWords.size < 3 || rightWords.size < 3) return leftWords.size === rightWords.size && [...leftWords].every(word => rightWords.has(word))
  let shared = 0
  for (const word of leftWords) if (rightWords.has(word)) shared += 1
  const union = leftWords.size + rightWords.size - shared
  return union > 0 && shared / union >= 0.75
}

// A cumulative exam costs two minutes of generation and the learner's answers.
// It lives in localStorage, not sessionStorage: sessionStorage dies when Android
// reclaims the WebView, and that is exactly the case this has to survive.
function readExamDraft(): ExamDraft | null {
  try {
    const value = JSON.parse(appStorage.getItem(EXAM_DRAFT_KEY) ?? 'null') as Partial<ExamDraft> | null
    if (!value || typeof value !== 'object' || !value.exam || !Array.isArray(value.exam.questions) || !value.exam.questions.length) return null
    const isNumberMap = (item: unknown) => !!item && typeof item === 'object' && !Array.isArray(item) && Object.values(item as Record<string, unknown>).every(entry => typeof entry === 'number')
    const isTextMap = (item: unknown) => !!item && typeof item === 'object' && !Array.isArray(item) && Object.values(item as Record<string, unknown>).every(entry => typeof entry === 'string')
    return {
      exam: value.exam as GeneratedExam,
      answers: isNumberMap(value.answers) ? value.answers as Record<string, number> : {},
      essayDrafts: isTextMap(value.essayDrafts) ? value.essayDrafts as Record<string, string> : {},
      submitted: value.submitted === true,
      count: value.count === 20 ? 20 : 10,
      selected: Array.isArray(value.selected) ? value.selected.filter((id): id is string => typeof id === 'string') : ['1-1'],
    }
  } catch { return null }
}

const lessons = enrichBaccalaureateLessons(baccalaureateLessons)


function lessonContext(lesson: SchoolLesson, compact = false): string {
  const shorten = (value: string, limit: number) => value.length > limit ? value.slice(0, limit).trimEnd() + '…' : value
  return [
    'الدرس: ' + lesson.id + ' — ' + lesson.title,
    'الأهداف: ' + lesson.objectives.join(' | '),
    ...lesson.sections.map((section, index) => compact
      ? 'المحور ' + (index + 1) + ': ' + section.title + '\n' + shorten(section.explanation, 180) + '\nمثال: ' + shorten(section.example, 90)
      : 'المحور ' + (index + 1) + ': ' + section.title + '\n' + section.explanation + '\nمثال: ' + section.example),
    'المصطلحات: ' + lesson.terms.map(term => term.term + ': ' + term.meaning).join(' | '),
    'أمثلة محلولة: ' + lesson.workedExamples.map(example => compact
      ? example.title + ': ' + shorten(example.case, 120) + ' ' + shorten(example.conclusion, 120)
      : example.title + ': ' + example.case + ' ' + example.reasoning.join('؛ ') + ' ' + example.conclusion).join('\n'),
    'أخطاء شائعة: ' + lesson.mistakes.map(item => compact ? shorten(item, 100) : item).join(' | '),
  ].join('\n\n')
}

function validateGeneratedExam(raw: string, expected: number): GeneratedExam {
  const cleaned = raw.trim().replace(/^\x60{3}(?:json)?\s*/i, '').replace(/\s*\x60{3}$/, '')
  const first = cleaned.indexOf('{'), last = cleaned.lastIndexOf('}')
  if (first < 0 || last <= first) throw new Error('النموذج لم يُرجع JSON صالحًا.')
  const value = JSON.parse(cleaned.slice(first, last + 1)) as Partial<GeneratedExam>
  if (!Array.isArray(value.questions) || value.questions.length !== expected) throw new Error('عدد الأسئلة لا يطابق العدد المطلوب؛ لم نعرض امتحانًا ناقصًا.')
  const mcq = value.questions.filter(question => question.type === 'mcq')
  const essay = value.questions.filter(question => question.type === 'essay')
  if (mcq.length !== expected / 2 || essay.length !== expected / 2) throw new Error('التوزيع لم يحقق 50% اختيار و50% مقالي.')
  mcq.forEach(question => {
    if (!question.prompt?.trim() || !Array.isArray(question.options) || question.options.length !== 4 ||
      new Set((question.options as string[]).map(option => option.trim().toLocaleLowerCase('ar'))).size !== 4 ||
      !Number.isInteger(question.answerIndex) || (question.answerIndex as number) < 0 || (question.answerIndex as number) > 3 || !question.explanation?.trim()) {
      throw new Error('يوجد سؤال اختياري غير مكتمل أو بلا أربعة اختيارات وإجابة محددة.')
    }
  })
  essay.forEach(question => {
    if (!question.prompt?.trim() || !Array.isArray(question.rubric) || question.rubric.length < 3 ||
      !Number.isInteger(question.marks) || (question.marks as number) < 4 || (question.marks as number) > 8 ||
      question.rubric.some(point => !point || typeof point.criterion !== 'string' || !point.criterion.trim() || !Number.isInteger(point.marks) || point.marks < 1) ||
      question.rubric.reduce((sum, point) => sum + point.marks, 0) !== question.marks) {
      throw new Error('يوجد سؤال مقالي بلا عناصر تصحيح أو درجة واضحة.')
    }
  })
  return { title: value.title?.trim() || 'امتحان تراكمي', questions: value.questions.map((question, index) => ({ ...question, id: question.id || 'generated-' + index })) }
}

function PracticeQuestion({ question, index, onAnswered }: { question: SchoolQuestion; index: number; onAnswered?: (questionId: string) => void }) {
  const [answer, setAnswer] = useState<number | null>(null)
  const [showRubric, setShowRubric] = useState(false)
  const [draft, setDraft] = useState('')
  const isMcq = Boolean(question.options)
  return <article className="bac-question-card">
    <div className="bac-question-meta"><span>{isMcq ? 'اختيار من متعدد' : 'مقالي'}</span><span className={'bac-level ' + (question.level === 'عليا' ? 'advanced' : '')}>{question.level}</span><span>{index + 1}</span></div>
    <h4>{question.prompt}</h4>
    {isMcq && question.options && <div className="bac-options">{question.options.map((option, optionIndex) => <button type="button" key={optionIndex}
      className={'bac-option' + (answer !== null && question.answerIndex === optionIndex ? ' correct' : '') + (answer === optionIndex && answer !== question.answerIndex ? ' wrong' : '')}
      disabled={answer !== null} onClick={() => { setAnswer(optionIndex); onAnswered?.(question.id) }}><span>{['أ', 'ب', 'ج', 'د'][optionIndex]}</span>{option}</button>)}</div>}
    {!isMcq && <div className="bac-essay-practice"><textarea value={draft} onChange={event => setDraft(event.target.value)} rows={4} placeholder="اكتب إجابتك ثم راجع عناصر التصحيح..." />
      <button type="button" className="bac-inline-button" onClick={() => setShowRubric(value => !value)}>{showRubric ? 'إخفاء عناصر التصحيح' : 'عرض عناصر التصحيح'}</button>
      {showRubric && <div className="bac-rubric"><strong>الدرجة: {question.marks ?? '—'}</strong><ul>{(question.rubric ?? []).map((item, i) => <li key={i}>{item}</li>)}</ul></div>}</div>}
    {answer !== null && <div className="bac-feedback"><strong>{answer === question.answerIndex ? 'إجابة صحيحة' : 'راجع الإجابة الصحيحة'}</strong><p>{question.explanation}</p></div>}
  </article>
}

export default function BaccalaureateAcademy({ initialLessonId, onExamFinished }: { initialLessonId?: string; onExamFinished?: (attempt: ExamAttempt) => void }) {
  const [tab, setTab] = useState<'lessons' | 'exam' | 'book'>('lessons')
  // Resume: the lesson he stopped on is the one the page opens with, so
  // "أكمل من حيث توقفت" lands inside the lesson rather than at lesson 1-1.
  const [activeId, setActiveId] = useState(() => {
    const saved = readResumeState().baccalaureate?.lessonId
    return saved && lessons.some(item => item.id === saved) ? saved : '1-1'
  })
  const [search, setSearch] = useState('')
  const [questionsOpen, setQuestionsOpen] = useState(true)
  const [lessonListOpen, setLessonListOpen] = useState(true)
  const [draft] = useState(readExamDraft)
  const [selected, setSelected] = useState<string[]>(() => draft?.selected.length ? draft.selected : ['1-1'])
  const [count, setCount] = useState(() => draft?.count ?? 10)
  const [exam, setExam] = useState<GeneratedExam | null>(() => draft?.exam ?? null)
  const [answers, setAnswers] = useState<Record<string, number>>(() => draft?.answers ?? {})
  const [essayDrafts, setEssayDrafts] = useState<Record<string, string>>(() => draft?.essayDrafts ?? {})
  const [submitted, setSubmitted] = useState(() => draft?.submitted ?? false)
  const [restored] = useState(() => !!draft?.exam)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [grading, setGrading] = useState(false)
  const [gradeNote, setGradeNote] = useState('')
  const [recordsKey, setRecordsKey] = useState(0)
  const [openRecordId, setOpenRecordId] = useState<string | null>(null)

  // A lesson counts as opened once he is actually looking at it, not when the
  // section loads behind the lesson list. The completion store credits it only
  // after something inside the lesson is finished too.
  useEffect(() => {
    if (!initialLessonId || !lessons.some(item => item.id === initialLessonId)) return
    setActiveId(initialLessonId)
    setTab('lessons')
    setLessonListOpen(false)
    setQuestionsOpen(false)
  }, [initialLessonId])

  useEffect(() => {
    if (!lessonListOpen) noteLessonOpened(lessonKey.baccalaureate(activeId))
  }, [activeId, lessonListOpen])

  useEffect(() => {
    try {
      if (!exam) { appStorage.removeItem(EXAM_DRAFT_KEY); return }
      appStorage.setItem(EXAM_DRAFT_KEY, JSON.stringify({ exam, answers, essayDrafts, submitted, count, selected }))
    } catch { /* storage can be full or blocked; the exam still works without it */ }
  }, [exam, answers, essayDrafts, submitted, count, selected])

  const lesson = lessons.find(item => item.id === activeId) ?? lessons[0]
  const filtered = useMemo(() => lessons.filter(item => (item.id + item.title + item.sections.map(s => s.title).join(' ')).toLowerCase().includes(search.trim().toLowerCase())), [search])
  const mcqTotal = exam?.questions.filter(question => question.type === 'mcq').length ?? 0
  const essayTotal = exam?.questions.filter(question => question.type === 'essay').length ?? 0
  const mcqScore = exam?.questions.filter(question => question.type === 'mcq' && answers[question.id] === question.answerIndex).length ?? 0
  const answered = exam?.questions.filter(question => question.type === 'mcq' && answers[question.id] !== undefined).length ?? 0

  const selectLesson = (id: string) => {
    setActiveId(id); setQuestionsOpen(true); setLessonListOpen(false)
    saveResumeEntry({ subject: 'baccalaureate', label: 'درس ' + id + ' · ' + (lessons.find(item => item.id === id)?.title ?? ''), lessonId: id, updatedAt: Date.now() })
    window.scrollTo({ top: 0, behavior: 'auto' })
  }
  const resetExam = () => { setExam(null); setSubmitted(false); setAnswers({}); setEssayDrafts({}); setError('') }
  const toggleSelected = (id: string) => {
    setSelected(current => current.includes(id) ? current.filter(value => value !== id) : [...current, id])
    resetExam()
  }

  const requestQuestions = async (type: 'mcq' | 'essay', lessonPayload: Array<{ id: string; title: string; content: string }>, batch: number, avoid: string[]): Promise<ExamQuestion[]> => {
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), 120000)
    try {
      const response = await fetch(getProxyUrl() + '/exam', {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({ lessons: lessonPayload, count, type, batch, avoid: avoid.slice(0, 40) }),
        cache: 'no-store',
        signal: controller.signal,
      })
      const raw = await response.text()
      let data: { exam?: GeneratedExam; error?: string } = {}
      try { data = raw ? JSON.parse(raw) as { exam?: GeneratedExam; error?: string } : {} }
      catch { throw new Error('خدمة الامتحانات أرسلت استجابة غير مفهومة. لم يتم إنشاء امتحان ناقص.') }
      // A status code is not something a learner can act on. 503 in particular used to
      // tell him to check a rate-limiter binding, which reads as a broken app. The service
      // now says, in the same words the assistant uses, that it is us and not his phone.
      if (!response.ok) throw new Error(serviceFailure(response.status, data.error, EXAMS_SERVICE_DOWN))
      if (!data.exam || !Array.isArray(data.exam.questions)) throw new Error('الخادم لم يرسل امتحانًا.')
      return data.exam.questions.filter(question => question.type === type)
    } catch (cause) {
      if (controller.signal.aborted) throw new Error('استغرق إنشاء هذا الجزء من الامتحان أكثر من دقيقتين. لم يتم اعتماد نتيجة ناقصة؛ أعد المحاولة.')
      throw cause
    } finally {
      window.clearTimeout(timeout)
    }
  }

  // Two questions per model call, several calls in flight: every call is short
  // enough to come back well inside the abort window, and a call that returns
  // nothing usable no longer wastes the whole exam.
  // One shared pool for the whole exam: a question already served in this exam
  // never comes back, whether it repeats exactly, in different words, or across
  // the two halves. The prompts already written are sent with every call so the
  // model avoids them instead of relying on us to drop them.
  const collectExamQuestions = async (lessonPayload: Array<{ id: string; title: string; content: string }>) => {
    const need = count / 2
    const size = Math.min(2, need)
    const accepted: ExamQuestion[] = []
    const fill = async (type: 'mcq' | 'essay') => {
      let firstError: unknown = null
      for (let round = 0; round < 3; round += 1) {
        const mine = accepted.filter(question => question.type === type).length
        if (mine >= need) return
        const missing = need - mine
        const plan: number[] = []
        for (let left = missing; left > 0; left -= size) plan.push(Math.min(size, left))
        const avoid = accepted.map(question => question.prompt)
        const settled = await Promise.allSettled(plan.map(batch => requestQuestions(type, lessonPayload, batch, avoid)))
        for (const result of settled) {
          if (result.status === 'rejected') { firstError ??= result.reason; continue }
          for (const question of result.value) {
            if (accepted.some(existing => isSameExamQuestion(existing.prompt, question.prompt))) continue
            accepted.push(question)
          }
        }
      }
      if (accepted.filter(question => question.type === type).length < need) {
        if (firstError instanceof Error) throw firstError
        throw new Error('تعذر إكمال ' + (type === 'mcq' ? 'الاختيار من متعدد' : 'الأسئلة المقالية') + ' بعد عدة محاولات. أعد المحاولة.')
      }
    }
    await Promise.all([fill('mcq'), fill('essay')])
    return {
      mcq: accepted.filter(question => question.type === 'mcq').slice(0, need),
      essay: accepted.filter(question => question.type === 'essay').slice(0, need),
    }
  }

  const createExam = async () => {
    if (busy) return
    if (!selected.length) { setError('اختر درسًا واحدًا على الأقل.'); return }
    const chosenLessons = lessons.filter(item => selected.includes(item.id))
    const maxExamContextChars = 70000
    let lessonPayload = chosenLessons.map(item => ({ id: item.id, title: item.title, content: lessonContext(item) }))
    let sourceLength = lessonPayload.reduce((sum, item) => sum + item.content.length, 0)
    if (sourceLength > maxExamContextChars) {
      lessonPayload = chosenLessons.map(item => ({ id: item.id, title: item.title, content: lessonContext(item, true) }))
      sourceLength = lessonPayload.reduce((sum, item) => sum + item.content.length, 0)
    }
    if (sourceLength > maxExamContextChars) {
      setError('المحتوى المختار ما زال أكبر من الحد الآمن للطلب. اختر عددًا أقل من الدروس وحاول مرة أخرى.'); return
    }
    setBusy(true); setError(''); setExam(null); setSubmitted(false); setAnswers({}); setEssayDrafts({})
    try {
      // One half per request. The Worker finishes a single batch well inside the
      // two minute abort window, where both halves in one request did not.
      const { mcq, essay } = await collectExamQuestions(lessonPayload)
      const questions: ExamQuestion[] = []
      for (let index = 0; index < Math.max(mcq.length, essay.length); index += 1) {
        if (mcq[index]) questions.push(mcq[index])
        if (essay[index]) questions.push(essay[index])
      }
      setExam(validateGeneratedExam(JSON.stringify({ title: 'امتحان تراكمي — ' + chosenLessons.length + ' درس', questions }), count))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'حدث خطأ أثناء إنشاء الامتحان.')
    } finally {
      setBusy(false)
    }
  }

  // Submitting a half-finished paper is allowed: blanks go up as blanks, they score zero
  // and the record is flagged incomplete rather than treated as a failed paper.
  const submitExam = async () => {
    if (!exam || submitted || grading) return
    // Submitted is set only once the record is on the device. Until then the paper
    // stays open: a reload, a kill, or a grade that never comes back must leave him
    // with "your paper is still here, submit again", never a locked empty screen.
    setGrading(true)
    setGradeNote('')
    const wrongQuestionIds = exam.questions.filter(question => question.type === 'mcq' && answers[question.id] !== question.answerIndex).map(question => question.id)
    const attempt: ExamAttempt = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      courseId: 'baccalaureate',
      score: mcqScore,
      total: mcqTotal,
      completedAt: Date.now(),
      wrongQuestionIds,
    }
    const paper = exam.questions.map(question => ({
      question: question.prompt,
      maxMarks: question.type === 'mcq' ? 1 : (question.marks ?? 0),
      studentAnswer: question.type === 'mcq'
        ? (answers[question.id] === undefined ? '' : (question.options?.[answers[question.id]] ?? ''))
        : (essayDrafts[question.id] ?? '').trim(),
    }))
    const incomplete = paper.some(item => item.studentAnswer === '')
    const lessonText = lessons
      .filter(item => selected.includes(item.id))
      .map(item => item.title + ': ' + item.sections.map(section => section.title + ' — ' + section.explanation).join(' '))
      .join('\n')
      .slice(0, 8000)
    const gradeAttempt = gradeAbortController()
    const outcome = await gradeExam(exam.title, lessonText, paper, gradeAttempt.controller.signal).finally(gradeAttempt.clear)
    setGrading(false)
    const base = exam.questions.map((question, index) => ({
      id: question.id,
      type: question.type,
      prompt: question.prompt,
      answer: paper[index].studentAnswer,
      maxMarks: paper[index].maxMarks,
    }))
    if (outcome.status === 'graded') {
      addExamRecord({
        id: createExamRecordId(),
        title: exam.title,
        completedAt: Date.now(),
        score: outcome.total,
        total: outcome.maxTotal,
        incomplete,
        ungraded: false,
        lessonText,
        questions: base.map((question, index) => ({
          ...question,
          marks: outcome.results[index].marks,
          feedback: outcome.results[index].feedback,
          why: outcome.results[index].why,
          graded: true,
        })),
      })
      setRecordsKey(key => key + 1)
      setSubmitted(true)
      onExamFinished?.(attempt)
      setGradeNote('النتيجة الكلية: ' + outcome.total + ' من ' + outcome.maxTotal + '. اتحفظت في سجل الامتحانات.' + (incomplete ? ' الامتحان متسلّم ناقص.' : ''))
      return
    }
    // Grading failed: that is not a zero. The mcq part is marked here, the essay part is
    // saved unmarked and flagged, and the record is still kept so the paper is not lost.
    const savedId = createExamRecordId()
    addExamRecord({
      id: savedId,
      title: exam.title,
      completedAt: Date.now(),
      score: mcqScore,
      total: mcqTotal,
      incomplete,
      ungraded: true,
      lessonText,
      questions: base.map((question, index) => {
        const source = exam.questions[index]
        const correct = source.type === 'mcq' && answers[source.id] === source.answerIndex
        return source.type === 'mcq'
          ? { ...question, marks: correct ? 1 : 0, feedback: correct ? 'إجابة صحيحة' : 'راجع الإجابة الصحيحة', why: '', graded: true }
          : { ...question, marks: 0, feedback: '', why: '', graded: false }
      }),
    })
    setRecordsKey(key => key + 1)
    setSubmitted(true)
    onExamFinished?.(attempt)
    setOpenRecordId(savedId)
    setGradeNote(outcome.reason + ' حفظنا الامتحان في السجل بدرجة الاختيار من متعدد. المقالي لسه مش مصحح، وتقدر تصححه بنفسك من عناصر التصحيح تحت.')
  }

  const currentIndex = lessons.findIndex(item => item.id === lesson.id)

  return <section className={'content-page bac-page' + (tab === 'lessons' && !lessonListOpen ? ' lesson-open' : '')}>
    <header className="bac-hero"><div><span className="section-kicker">البكالوريا المصرية · الفصل الدراسي الأول</span><h1>البرمجة والذكاء الاصطناعي<span>.</span></h1>
      <p>شرح منهجي للجزء الأول: الفصول الأربعة، أمثلة محلولة، تدريب متدرج، واختبارات تراكمية تختار دروسها بنفسك.</p></div>
      <div className="bac-hero-icon"><GraduationCap size={35}/><strong>14</strong><small>درسًا</small></div></header>
    <div className="bac-source-note"><BookOpen size={17}/><span>الشرح والأمثلة والأسئلة مكتوبة بصياغة تعليمية أصلية داخل CODEVERSE. استخدمنا خريطة موضوعات المنهج لتنظيم الدروس، وتقدر تراجع المرجع الرسمي من موقع الوزارة.</span></div>
    <div className="bac-tabs" role="tablist" aria-label="أقسام المنهج">
      <button type="button" role="tab" aria-selected={tab === 'lessons'} className={tab === 'lessons' ? 'active' : ''} onClick={() => setTab('lessons')}><BookOpen size={16}/> شرح الدروس والتدريب</button>
      <button type="button" role="tab" aria-selected={tab === 'exam'} className={tab === 'exam' ? 'active' : ''} onClick={() => setTab('exam')}><FileQuestion size={16}/> امتحان تراكمي بالذكاء الاصطناعي</button>
      <button type="button" role="tab" aria-selected={tab === 'book'} className={tab === 'book' ? 'active' : ''} onClick={() => setTab('book')}><FileText size={16}/> خريطة المحتوى الأصلي</button>
    </div>

    {tab === 'lessons' && <div className={'bac-learning-layout' + (lessonListOpen ? ' lesson-list-open' : '')}>
      <aside className="bac-lesson-nav"><label className="bac-search"><span>ابحث في الدروس</span><input value={search} onChange={event => setSearch(event.target.value)} placeholder="اسم الدرس أو موضوعه..."/></label>
        {schoolChapters.map(chapter => {
          const list = filtered.filter(item => item.chapter === chapter.id)
          if (!list.length) return null
          return <div className="bac-chapter-group" key={chapter.id}><h3><span>الفصل {chapter.id}</span>{chapter.title}</h3>
            {list.map(item => <button type="button" key={item.id} className={'bac-lesson-link' + (item.id === activeId ? ' active' : '')} onClick={() => selectLesson(item.id)}><span>{item.id}</span>{item.title}</button>)}
          </div>
        })}
      </aside>
      <article className="bac-lesson-content">
        <button type="button" className="bac-lesson-back" onClick={() => setLessonListOpen(true)}><ChevronDown size={17} className="bac-back-icon"/> كل الدروس</button>
        <div className="bac-lesson-heading"><span className="section-kicker">الدرس {lesson.id}</span><h2>{lesson.title}</h2><p>ادرس المحاور بالترتيب، وحاول شرح كل فكرة بلغتك قبل حل الأسئلة.</p></div>
        <section className="bac-panel"><h3>أهداف التعلم</h3><ul className="bac-objectives">{lesson.objectives.map((item, i) => <li key={i}><CheckCircle2 size={16}/>{item}</li>)}</ul></section>
        <div className="bac-sections">{lesson.sections.map((section, i) => <section className="bac-explain-card" key={i}><div className="bac-explain-index">{String(i + 1).padStart(2, '0')}</div><div><h3>{section.title}</h3><p>{section.explanation}</p><div className="bac-example"><strong>مثال توضيحي</strong><p>{section.example}</p></div></div></section>)}</div>
        <section className="bac-panel"><h3>أمثلة محلولة خطوة بخطوة</h3>{lesson.workedExamples.map((item, i) => <div className="bac-worked-example" key={i}><h4>{i + 1}. {item.title}</h4><p><strong>الموقف:</strong> {item.case}</p><ol>{item.reasoning.map((step, j) => <li key={j}>{step}</li>)}</ol><div className="bac-conclusion"><strong>الاستنتاج:</strong> {item.conclusion}</div></div>)}</section>
        <section className="bac-panel"><h3>مصطلحات الدرس</h3><div className="bac-terms">{lesson.terms.map((term, i) => <div key={i}><strong>{term.term}</strong><p>{term.meaning}</p></div>)}</div></section>
        <section className="bac-panel"><h3>أخطاء شائعة يجب تجنبها</h3><ul className="bac-mistakes">{lesson.mistakes.map((item, i) => <li key={i}>{item}</li>)}</ul></section>
        <section className="bac-panel bac-practice-panel"><button type="button" className="bac-section-toggle" onClick={() => setQuestionsOpen(value => !value)}><span><FileQuestion size={18}/> بنك أسئلة الدرس ({lesson.mcq.length} اختيارية + {lesson.essay.length} مقالية)</span><ChevronDown size={17} className={questionsOpen ? 'turned' : ''}/></button>
          {questionsOpen && <div className="bac-question-list"><h3>أولًا: اختر الإجابة الصحيحة</h3>{lesson.mcq.map((question, i) => <PracticeQuestion key={question.id} question={question} index={i} onAnswered={id => noteLessonQuestionAnswered(lessonKey.baccalaureate(lesson.id), id)}/>)}<h3>ثانيًا: الأسئلة المقالية</h3>{lesson.essay.map((question, i) => <PracticeQuestion key={question.id} question={question} index={lesson.mcq.length + i}/>)}</div>}
        </section>
        <div className="bac-lesson-pager"><button type="button" className="bac-inline-button" disabled={currentIndex <= 0} onClick={() => selectLesson(lessons[currentIndex - 1].id)}>الدرس السابق</button>
          <button type="button" className="primary-button" disabled={currentIndex >= lessons.length - 1} onClick={() => selectLesson(lessons[currentIndex + 1].id)}>الدرس التالي</button></div>
      </article>
    </div>}

    {tab === 'book' && <section className="bac-original-guide">
      <div className="bac-panel bac-original-intro">
        <span className="section-kicker">محتوى CODEVERSE الأصلي</span>
        <h2>خريطة دروس المنهج</h2>
        <p>بدل عرض صور صفحات الكتاب، بنرتّب المحتوى في دروس أصلية فيها أهداف وشرح وأمثلة محلولة ومصطلحات وأسئلة. اختار الفصل وبعده الدرس عشان تفتحه مباشرة.</p>
        <a className="bac-inline-button" href="https://ellibrary.moe.gov.eg/EgyptianBaccalaureate/" target="_blank" rel="noreferrer">افتح المصدر الرسمي للوزارة <ArrowLeft size={15}/></a>
      </div>
      {schoolChapters.map(chapter => {
        const chapterLessons = lessons.filter(item => item.chapter === chapter.id)
        return <section className="bac-exam-chapter bac-original-chapter" key={chapter.id}>
          <h3>الفصل {chapter.id}: {chapter.title}</h3>
          <div className="bac-original-lessons">
            {chapterLessons.map(item => <button type="button" key={item.id} onClick={() => { selectLesson(item.id); setTab('lessons'); setLessonListOpen(false) }}>
              <span className="bac-original-number">{item.id}</span>
              <span><strong>{item.title}</strong><small>{item.objectives.length} أهداف · {item.sections.length} محاور شرح · {item.mcq.length + item.essay.length} سؤال</small></span>
              <ArrowLeft size={16}/>
            </button>)}
          </div>
        </section>
      })}
    </section>}

    {tab === 'exam' && <div className="bac-exam-builder">
      <div className="bac-exam-intro"><Sparkles size={22}/><div><h2>كوّن امتحانك التراكمي</h2><p>محتوى الدروس التي تختارها يُرسل إلى النموذج لبناء امتحان جديد. يتم فحص عدد الأسئلة ونوعها وبنية الاختيارات والتصحيح قبل العرض.</p></div></div>
      <div className="bac-exam-controls"><label>عدد الأسئلة <select value={count} onChange={event => { setCount(Number(event.target.value)); resetExam() }}><option value={10}>10 أسئلة (5 اختيار + 5 مقالي)</option><option value={20}>20 سؤالًا (10 اختيار + 10 مقالي)</option></select></label><span>العدد زوجي حتى يكون التقسيم نصفًا بنصف بدقة.</span></div>
      <div className="bac-select-all"><strong>اختر الدروس الداخلة في الامتحان</strong><div><button type="button" className="bac-inline-button" onClick={() => { setSelected(lessons.map(item => item.id)); resetExam() }}>اختيار الكل</button><button type="button" className="bac-inline-button" onClick={() => { setSelected([]); resetExam() }}>إلغاء الكل</button></div></div>
      {schoolChapters.map(chapter => <div className="bac-exam-chapter" key={chapter.id}><h3>الفصل {chapter.id}: {chapter.title}</h3><div className="bac-exam-lessons">{lessons.filter(item => item.chapter === chapter.id).map(item => <label key={item.id} className={selected.includes(item.id) ? 'selected' : ''}><input type="checkbox" checked={selected.includes(item.id)} onChange={() => toggleSelected(item.id)}/><span><b>{item.id}</b>{item.title}</span></label>)}</div></div>)}
      <div className="bac-generate-row"><span>{selected.length} درس محدد · {count / 2} اختيار + {count / 2} مقالي</span><button type="button" className="primary-button" onClick={() => void createExam()} disabled={busy || !selected.length}>{busy ? <><LoaderCircle size={17} className="bac-spin"/> جارٍ إعداد الأسئلة...</> : <><Sparkles size={17}/> إنشاء الامتحان</>}</button></div>
      {error && <div className="bac-exam-error" role="alert"><CircleAlert size={17}/>{error}</div>}
      {restored && exam && !submitted && <p className="bac-exam-restored">تم استعادة الامتحان وإجاباتك من الجلسة السابقة.</p>}
      {exam && <section className="bac-generated-exam"><div className="bac-generated-heading"><div><span className="section-kicker">GENERATED EXAM</span><h2>{exam.title}</h2><p>{mcqTotal} اختيار من متعدد · {essayTotal} مقالي · {selected.length} درس</p></div><button type="button" className="bac-inline-button" onClick={resetExam}><RefreshCw size={15}/> امتحان جديد</button></div>
        {!submitted && <p className="bac-exam-reminder">لن تظهر صحة الإجابات أو عناصر التصحيح قبل تسليم الامتحان.</p>}
        {exam.questions.map((question, index) => <article className="bac-generated-question" key={question.id}><div className="bac-question-meta"><span>{question.type === 'mcq' ? 'اختيار من متعدد' : 'مقالي'}</span>{question.lessonId ? <span>الدرس {question.lessonId}</span> : null}<span className={'bac-level ' + (question.level === 'عليا' ? 'advanced' : '')}>{question.level}</span><span>{index + 1}</span></div><h3>{question.prompt}</h3>
          {question.type === 'mcq' && question.options && <div className="bac-options">{question.options.map((option, i) => <button type="button" key={i} disabled={submitted || grading} className={'bac-option' + (!submitted && answers[question.id] === i ? ' selected' : '') + (submitted && i === question.answerIndex ? ' correct' : '') + (submitted && answers[question.id] === i && i !== question.answerIndex ? ' wrong' : '')} aria-pressed={answers[question.id] === i} onClick={() => setAnswers(current => ({ ...current, [question.id]: i }))}><span>{['أ', 'ب', 'ج', 'د'][i]}</span>{option}</button>)}</div>}
          {question.type === 'essay' && <div className="bac-generated-essay"><p>الدرجة المقترحة: {question.marks}</p><textarea rows={5} disabled={submitted || grading} value={essayDrafts[question.id] ?? ''} onChange={event => setEssayDrafts(current => ({ ...current, [question.id]: event.target.value }))} placeholder="اكتب إجابتك المقالية هنا..."/></div>}
          {submitted && <div className="bac-feedback"><strong>{question.type === 'mcq' ? (answers[question.id] === question.answerIndex ? 'إجابة صحيحة' : 'راجع الإجابة الصحيحة') : 'عناصر تقييم الإجابة المقالية'}</strong><p>{question.explanation}</p>{question.type === 'mcq' && <p>الإجابة الصحيحة: {question.options?.[question.answerIndex ?? -1] ?? 'غير محددة'}</p>}{question.type === 'essay' && <ul>{(question.rubric ?? []).map((item, i) => <li key={i}>{item.criterion} — {item.marks} درجات</li>)}</ul>}{question.type === 'essay' && question.modelAnswer && <p><strong>إجابة استرشادية:</strong> {question.modelAnswer}</p>}</div>}
        </article>)}
        {submitted ? <div className="bac-exam-result"><strong>نتيجة الاختيار من متعدد: {mcqScore} / {mcqTotal}</strong><span>أجبت عن {answered} من {mcqTotal}. تصحيح المقالات بيجي من النموذج وبيظهر في سجل الامتحانات.</span></div> : <button type="button" className="primary-button bac-submit-exam" onClick={() => void submitExam()} disabled={grading}>{grading ? <><LoaderCircle size={17} className="bac-spin"/> بنصحح الامتحان...</> : 'تسليم الامتحان وإظهار التصحيح'}</button>}
        {grading && <p className="bac-exam-restored"><LoaderCircle size={15} className="bac-spin"/> بنجهّز تصحيح المقالات، لحظة.</p>}
        {!grading && gradeNote && <p className="bac-exam-restored">{gradeNote}</p>}
      </section>}
      <ExamRecords refreshKey={recordsKey} openRecordId={openRecordId} />
    </div>}
    <footer className="bac-footer">المحتوى التعليمي هنا مكتوب بصياغة أصلية. المرجع الرسمي متاح من مكتبة الوزارة، وعند وجود تعارض يُقدّم المصدر الرسمي.</footer>
  </section>
}

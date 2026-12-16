import '../styles/exam-records.css'
import { useEffect, useState } from 'react'
import { ChevronRight, ListChecks, Trash2 } from 'lucide-react'
import { deleteExamRecord, readExamRecords, updateExamRecord, type ExamRecord } from '../lib/examRecords'
import { gradeAbortController, gradeExam } from '../lib/examGrading'

const dayFormat = new Intl.DateTimeFormat('ar-EG', { timeZone: 'Africa/Cairo', day: 'numeric', month: 'long' })
const timeFormat = new Intl.DateTimeFormat('ar-EG', { timeZone: 'Africa/Cairo', hour: 'numeric', minute: '2-digit' })

const dateLabel = (value: number) => {
  const date = new Date(value)
  return dayFormat.format(date) + ' — ' + timeFormat.format(date)
}

const answerLabel = (answer: string) => (answer.trim() ? answer : 'سايبها فاضية')

const TICKS_KEY = 'codeverse-exam-selfmark-ticks-v1'

const readTicks = (): Record<string, number[]> => {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(TICKS_KEY) ?? '{}')
    if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
    const clean: Record<string, number[]> = {}
    for (const [questionId, list] of Object.entries(value as Record<string, unknown>)) {
      if (!Array.isArray(list)) continue
      const indexes = list.filter((item): item is number => typeof item === 'number' && Number.isInteger(item) && item >= 0)
      if (indexes.length) clean[questionId] = indexes
    }
    return clean
  } catch { return {} }
}

const writeTicks = (ticks: Record<string, number[]>) => {
  try { localStorage.setItem(TICKS_KEY, JSON.stringify(ticks)) } catch { /* ticks are a convenience */ }
}

export default function ExamRecords({ refreshKey = 0, openRecordId }: { refreshKey?: number; openRecordId?: string | null }) {
  const [records, setRecords] = useState<ExamRecord[]>(readExamRecords)
  const [openId, setOpenId] = useState<string | null>(null)
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [retrying, setRetrying] = useState(false)
  // Criterion indexes ticked per question, before the self-mark is saved.
  const [ticks, setTicks] = useState<Record<string, number[]>>(readTicks)
  // A half-marked paper must survive a reload the same way his answers do: the ticks
  // are written as he ticks, not only when he saves the mark.
  useEffect(() => {
    writeTicks(ticks)
  }, [ticks])
  const [retryNote, setRetryNote] = useState('')

  useEffect(() => {
    setRecords(readExamRecords())
  }, [refreshKey])

  // The paper screen sends him here when a grade fails, so the self-marking offer is
  // where the failure happened instead of a place he has to go looking for.
  useEffect(() => {
    if (!openRecordId) return
    setOpenId(openRecordId)
    setRetryNote('')
    const panel = document.querySelector('.exam-records')
    if (panel) panel.scrollIntoView({ block: 'start', behavior: 'smooth' })
  }, [openRecordId])

  const opened = records.find(record => record.id === openId) ?? null

  // The grade can fail for reasons that pass: a quota wall, a dropped connection. The paper
  // is already saved, so the fix is to send the same paper again and update this record in
  // place, never to make a second one.
  const retryGrading = async (record: ExamRecord) => {
    if (retrying) return
    setRetrying(true)
    setRetryNote('')
    const attempt = gradeAbortController()
    const outcome = await gradeExam(
      record.title,
      record.lessonText,
      record.questions.map(question => ({ question: question.prompt, maxMarks: question.maxMarks, studentAnswer: question.answer })),
      attempt.controller.signal,
    ).finally(attempt.clear)
    setRetrying(false)
    if (outcome.status === 'failed') {
      setRetryNote(outcome.reason)
      return
    }
    setRecords(updateExamRecord({
      ...record,
      ungraded: false,
      score: outcome.total,
      total: outcome.maxTotal,
      questions: record.questions.map((question, index) => ({
        ...question,
        marks: outcome.results[index].marks,
        feedback: outcome.results[index].feedback,
        why: outcome.results[index].why,
        graded: true,
      })),
    }))
    setRetryNote('اتصحح. الدرجة الكلية: ' + outcome.total + ' من ' + outcome.maxTotal + '.')
  }

  const remove = (id: string) => {
    setRecords(deleteExamRecord(id))
    setConfirmId(null)
    if (openId === id) setOpenId(null)
  }

  const confirmRow = (id: string) => (
    <div className="exam-record-confirm" role="group" aria-label="تأكيد حذف الامتحان">
      <span>هيتحذف خالص ومش هيرجع. متأكد؟</span>
      <button type="button" className="exam-record-danger" onClick={() => remove(id)}>أيوة، احذفه</button>
      <button type="button" className="exam-record-plain" onClick={() => setConfirmId(null)}>لا، سيبه</button>
    </div>
  )

  if (opened) {
    return (
      <section className="exam-records" aria-label="سجل الامتحانات">
        <div className="exam-records-head">
          <button type="button" className="exam-records-back" onClick={() => { setOpenId(null); setConfirmId(null); setRetryNote('') }}>
            <ChevronRight size={16} /> السجل
          </button>
          <strong>{opened.title}</strong>
        </div>
        <div className="exam-record-summary">
          <span>{dateLabel(opened.completedAt)}</span>
          <strong>{(() => {
            const essayMax = opened.questions.filter(question => question.type === 'essay').reduce((sum, question) => sum + question.maxMarks, 0)
            const selfTotal = opened.questions.reduce((sum, question) => sum + (question.selfMarks ?? 0), 0)
            if (!essayMax) return opened.score + ' من ' + opened.total
            const base = opened.score + ' من ' + opened.total + ' اختيار'
            return selfTotal > 0 ? base + ' + ' + selfTotal + ' من ' + essayMax + ' مقالي' : base
          })()}</strong>
          {opened.incomplete && <span className="exam-record-flag">ناقص</span>}
          {opened.ungraded && (opened.questions.some(question => question.selfMarked)
            ? <span className="exam-record-flag is-self">المقالي مصحح بنفسك</span>
            : <span className="exam-record-flag">المقالي مش مصحح</span>)}
        </div>
        {opened.incomplete && <p className="exam-record-note">الامتحان ده متسلّم ناقص. اللي سيبته فاضي خد صفر ومحسبش رسوب.</p>}
        {opened.ungraded && <p className="exam-record-note">{opened.questions.some(question => question.selfMarked)
          ? 'الدرجة فوق جزءين: الاختيار من متعدد من التطبيق، والمقالي بعلامة حطتها بنفسك من عناصر التصحيح. علامتك الشخصية مش علامة من المساعد.'
          : 'التصحيح مرجعش وقت التسليم، فالدرجة دي للاختيار من متعدد بس. المقالي لسه محتاج تصحيح، وتقدر تصححه بنفسك من عناصره تحت.'}</p>}
        <ul className="exam-record-questions">
          {opened.questions.map((question, index) => (
            <li key={question.id} className="exam-record-question">
              <div className="exam-record-question-head">
                <span>{index + 1}</span>
                <small>{question.type === 'essay' ? 'مقالي' : 'اختيار من متعدد'}</small>
                <b>{question.graded
                  ? question.marks + ' من ' + question.maxMarks
                  : question.selfMarked ? 'مصحح بنفسك: ' + (question.selfMarks ?? 0) + ' من ' + question.maxMarks : 'مش مصحح'}</b>
              </div>
              <p className="exam-record-prompt">{question.prompt}</p>
              <p className="exam-record-answer">إجابتك: {answerLabel(question.answer)}</p>
              {question.feedback.trim() && <p className="exam-record-feedback">{question.feedback}</p>}
              {question.why.trim() && <p className="exam-record-why">{question.why}</p>}
              {question.type === 'essay' && !question.graded && question.rubric && question.rubric.length > 0 && (() => {
                const picked = ticks[question.id] ?? []
                const total = picked.reduce((sum, index) => sum + (question.rubric?.[index]?.marks ?? 0), 0)
                const full = picked.length === question.rubric!.length && total >= question.maxMarks
                return <div className="exam-record-self">
                  <div className="exam-record-self-head">
                    <strong>صحّح بنفسك</strong>
                    <span>{total} من {question.maxMarks}</span>
                  </div>
                  <p className="exam-record-self-note">علّم على كل عنصر تحقّق في إجابتك. العلامة دي بتتحفظ كتصحيح شخصي، ومش بتتحسب كتصحيح من المساعد.</p>
                  <ul>
                    {question.rubric!.map((point, index) => {
                      const on = picked.includes(index)
                      const wouldExceed = !on && total + point.marks > question.maxMarks
                      return <li key={index}>
                        <button type="button" className={'exam-record-criterion' + (on ? ' on' : '')} aria-pressed={on} disabled={wouldExceed}
                          onClick={() => setTicks(current => {
                            const list = current[question.id] ?? []
                            return { ...current, [question.id]: on ? list.filter(item => item !== index) : [...list, index] }
                          })}>
                          <span>{on ? '✓' : '+'}</span>{point.criterion}<b>{point.marks}</b>
                        </button>
                      </li>
                    })}
                  </ul>
                  <button type="button" className="exam-record-self-save" disabled={!picked.length}
                    onClick={() => {
                      setRecords(updateExamRecord({
                        ...opened,
                        questions: opened.questions.map(item => item.id === question.id
                          ? { ...item, selfMarked: true, selfMarks: total, rubric: question.rubric }
                          : item),
                      }))
                      setTicks(current => ({ ...current, [question.id]: [] }))
                      setRetryNote('اتحفظت علامتك الشخصية: ' + total + ' من ' + question.maxMarks + '. دي مش علامة من المساعد.')
                    }}>
                    {question.selfMarked ? 'حدّث علامتي الشخصية' : 'احفظ علامتي الشخصية'}
                  </button>
                  {full && <p className="exam-record-self-note">دي أعلى درجة ممكنة للسؤال ده.</p>}
                </div>
              })()}
            </li>
          ))}
        </ul>
        {(opened.ungraded || retryNote) && <div className="exam-record-retry">
          {opened.ungraded && <button type="button" className="exam-record-retry-button" onClick={() => void retryGrading(opened)} disabled={retrying}>
            {retrying ? 'بنصحح…' : 'صحّح المقالي'}
          </button>}
          {retrying && <span className="exam-record-retry-note">بنبعت الورقة تاني للتصحيح.</span>}
          {!retrying && retryNote && <span className="exam-record-retry-note">{retryNote}</span>}
        </div>}
        {confirmId === opened.id
          ? confirmRow(opened.id)
          : <button type="button" className="exam-record-delete" onClick={() => setConfirmId(opened.id)}><Trash2 size={14} /> حذف الامتحان</button>}
      </section>
    )
  }

  return (
    <section className="exam-records" aria-label="سجل الامتحانات">
      <div className="exam-records-head">
        <ListChecks size={16} />
        <strong>سجل الامتحانات</strong>
        <span>{records.length} محفوظ</span>
      </div>
      {records.length === 0
        ? <p className="exam-records-empty">مفيش امتحانات محفوظة لسه. أول امتحان تسلّمه هيظهر هنا.</p>
        : <ul className="exam-records-list">
          {records.map(record => (
            <li key={record.id} className="exam-record">
              <button type="button" className="exam-record-open" onClick={() => { setRetryNote(''); setConfirmId(null); setOpenId(record.id) }}>
                <span className="exam-record-main">
                  <strong>{record.title}</strong>
                  <small>{dateLabel(record.completedAt)}</small>
                </span>
                <span className="exam-record-score">{record.score} من {record.total}</span>
                {record.incomplete && <span className="exam-record-flag">ناقص</span>}
                {record.ungraded && (record.questions.some(question => question.selfMarked)
                  ? <span className="exam-record-flag is-self">المقالي مصحح بنفسك</span>
                  : <span className="exam-record-flag">المقالي مش مصحح</span>)}
              </button>
              <button type="button" className="exam-record-delete" onClick={() => setConfirmId(record.id)} aria-label={'حذف ' + record.title}><Trash2 size={14} /></button>
              {confirmId === record.id && confirmRow(record.id)}
            </li>
          ))}
        </ul>}
    </section>
  )
}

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

export default function ExamRecords({ refreshKey = 0 }: { refreshKey?: number }) {
  const [records, setRecords] = useState<ExamRecord[]>(readExamRecords)
  const [openId, setOpenId] = useState<string | null>(null)
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [retrying, setRetrying] = useState(false)
  const [retryNote, setRetryNote] = useState('')

  useEffect(() => {
    setRecords(readExamRecords())
  }, [refreshKey])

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
          <strong>{opened.score} من {opened.total}</strong>
          {opened.incomplete && <span className="exam-record-flag">ناقص</span>}
          {opened.ungraded && <span className="exam-record-flag">المقالي مش مصحح</span>}
        </div>
        {opened.incomplete && <p className="exam-record-note">الامتحان ده متسلّم ناقص. اللي سيبته فاضي خد صفر ومحسبش رسوب.</p>}
        {opened.ungraded && <p className="exam-record-note">التصحيح مرجعش وقت التسليم، فالدرجة دي للاختيار من متعدد بس. المقالي لسه محتاج تصحيح.</p>}
        <ul className="exam-record-questions">
          {opened.questions.map((question, index) => (
            <li key={question.id} className="exam-record-question">
              <div className="exam-record-question-head">
                <span>{index + 1}</span>
                <small>{question.type === 'essay' ? 'مقالي' : 'اختيار من متعدد'}</small>
                <b>{question.graded ? question.marks + ' من ' + question.maxMarks : 'مش مصحح'}</b>
              </div>
              <p className="exam-record-prompt">{question.prompt}</p>
              <p className="exam-record-answer">إجابتك: {answerLabel(question.answer)}</p>
              {question.feedback.trim() && <p className="exam-record-feedback">{question.feedback}</p>}
              {question.why.trim() && <p className="exam-record-why">{question.why}</p>}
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
                {record.ungraded && <span className="exam-record-flag">المقالي مش مصحح</span>}
              </button>
              <button type="button" className="exam-record-delete" onClick={() => setConfirmId(record.id)} aria-label={'حذف ' + record.title}><Trash2 size={14} /></button>
              {confirmId === record.id && confirmRow(record.id)}
            </li>
          ))}
        </ul>}
    </section>
  )
}

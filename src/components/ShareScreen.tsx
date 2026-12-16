import '../styles/share-card.css'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, Copy, ImageDown, Share2 } from 'lucide-react'
import { readExamRecords } from '../lib/examRecords'
import { canShareImage, copyShareText, drawShareCard, shareCardImage, shareCardText, type ShareCardContent } from '../lib/share-card'
import { useCompletionReport } from '../lib/use-completion-report'
import type { LessonProgress } from '../data/completion-store'

type ShareKind = 'lesson' | 'flashcards' | 'exam'

const cairoDate = (timestamp: number) =>
  new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Cairo' })
    .format(new Date(timestamp))

const currentTheme = (): 'dark' | 'light' =>
  typeof document !== 'undefined' && document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'

const lessonLine = (lesson: LessonProgress): string => {
  const marked = lesson.flashcardKnown + lesson.flashcardReview
  if (lesson.group === 'academy') {
    return lesson.completed ? 'حلّيت سؤال الدرس وسجّلته كمكتمل.' : 'بدأت الدرس ده ولسه مكمّلتوش.'
  }
  if (lesson.completed) {
    if (lesson.flashcardsDone && lesson.quizDone) return 'الدرس مكتمل: ' + lesson.flashcardTotal + ' مصطلح معلّم و' + lesson.quizTotal + ' سؤال متحلّلين.'
    if (lesson.flashcardsDone) return 'خلّصت كل بطاقاته: ' + lesson.flashcardTotal + ' مصطلح معلّم.'
    return 'حلّيت كل أسئلته: ' + lesson.quizTotal + ' سؤال.'
  }
  if (marked > 0 || lesson.quizAnswered > 0) {
    return 'لسه في النص: ' + marked + ' من ' + lesson.flashcardTotal + ' بطاقة، و' + lesson.quizAnswered + ' من ' + lesson.quizTotal + ' سؤال.'
  }
  return 'بدأت الدرس ده النهاردة.'
}

export default function ShareScreen() {
  const { report } = useCompletionReport()
  const records = useMemo(() => readExamRecords(), [])
  const [kind, setKind] = useState<ShareKind>('lesson')
  const [lessonKey, setLessonKey] = useState('')
  const [examId, setExamId] = useState('')
  const [card, setCard] = useState<ShareCardContent | null>(null)
  const [preview, setPreview] = useState('')
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const canShare = useMemo(() => canShareImage(), [])

  const lessons = report?.lessons ?? []
  const lessonOptions = kind === 'flashcards'
    ? lessons.filter(lesson => lesson.flashcardTotal > 0)
    : lessons

  // Default to what he touched last, so the screen opens on something real
  // rather than on lesson 1-1 of a curriculum he may not have started. A card
  // about a lesson should be about a lesson he finished; a deck card about a
  // deck he actually marked.
  useEffect(() => {
    if (!report || lessonKey) return
    const opened = report.lessons.filter(lesson => lesson.opened).sort((left, right) => (right.openedAt ?? 0) - (left.openedAt ?? 0))
    const preferred = kind === 'flashcards'
      ? report.lessons.filter(lesson => lesson.flashcardKnown + lesson.flashcardReview > 0)
      : [...report.lessons.filter(lesson => lesson.completed), ...opened]
    const first = (kind === 'flashcards' ? preferred.sort((left, right) => (right.flashcardKnown + right.flashcardReview) - (left.flashcardKnown + left.flashcardReview)) : preferred)[0] ?? lessonOptions[0]
    if (first) setLessonKey(first.key)
  }, [report, kind, lessonKey, lessonOptions])

  useEffect(() => {
    if (kind !== 'exam' || examId || !records.length) return
    setExamId(records[0].id)
  }, [kind, examId, records])

  const content = useMemo<ShareCardContent | null>(() => {
    if (kind === 'exam') {
      const record = records.find(item => item.id === examId)
      if (!record) return null
      return {
        eyebrow: 'سجل الامتحانات',
        title: record.title,
        line: record.ungraded
          ? 'امتحان: ' + record.score + ' من ' + record.total + '، والمقالي لسه مش مصحح.'
          : 'نتيجة الامتحان: ' + record.score + ' من ' + record.total + '.',
        detail: record.incomplete ? 'تسلّم ناقص' : 'امتحان مكتمل',
        date: cairoDate(record.completedAt),
      }
    }
    const lesson = lessons.find(item => item.key === lessonKey)
    if (!lesson) return null
    if (kind === 'flashcards') {
      const marked = lesson.flashcardKnown + lesson.flashcardReview
      return {
        eyebrow: lesson.subjectTitle,
        title: 'بطاقات ' + lesson.title,
        line: 'راجعت ' + marked + ' بطاقة: ' + lesson.flashcardKnown + ' أعرفها و' + lesson.flashcardReview + ' للمراجعة.',
        detail: marked + ' من ' + lesson.flashcardTotal + ' بطاقة',
        date: cairoDate(Date.now()),
      }
    }
    return {
      eyebrow: lesson.subjectTitle,
      title: lesson.title,
      line: lessonLine(lesson),
      detail: lesson.completed ? 'درس مكتمل' : 'شغّال عليه',
      date: cairoDate(Date.now()),
    }
  }, [kind, lessons, lessonKey, records, examId])

  // The card is drawn on the device, after the fonts settle: the app's Arabic
  // face comes from a stylesheet, and drawing before it lands is what gives you
  // boxes. With no network the face never arrives, the check comes back false,
  // and the card still draws in the phone's own Arabic face.
  useEffect(() => {
    let live = true
    const draw = async () => {
      if (!content) { setCard(null); setPreview(''); return }
      try {
        if (document.fonts) {
          await Promise.all([
            document.fonts.load('700 68px "Cairo"'),
            document.fonts.load('400 42px "Cairo"'),
            document.fonts.load('600 34px "Cairo"'),
          ])
          await document.fonts.ready
        }
      } catch {
        /* No fonts API, or the face never arrived: the fallback face still draws. */
      }
      if (!live) return
      const canvas = drawShareCard(content, currentTheme())
      canvasRef.current = canvas
      // The preview is half size: the same picture at a quarter of the pixels,
      // so a phone does not hold a 1.5 MB data URL on screen for every change.
      const preview = document.createElement('canvas')
      preview.width = canvas.width / 2
      preview.height = canvas.height / 2
      preview.getContext('2d')?.drawImage(canvas, 0, 0, preview.width, preview.height)
      setCard(content)
      setPreview(preview.toDataURL('image/png'))
    }
    void draw()
    return () => { live = false }
  }, [content])

  const copyText = async () => {
    if (!card) return
    const copied = await copyShareText(card)
    setStatus(copied ? 'اتنسخ النص. ابعته على واتساب.' : 'المتصفح منع النسخ. حدّد النص تحت وانسخه بنفسك.')
  }

  const shareImage = async () => {
    if (!canvasRef.current || !card || busy) return
    setBusy(true)
    const outcome = await shareCardImage(canvasRef.current, card, 'codeverse-' + card.title.slice(0, 20) + '.png')
    setBusy(false)
    setStatus(
      outcome === 'shared' ? 'اتفتحت نافذة المشاركة.'
        : outcome === 'saved' ? 'اتحفظت الصورة على الجهاز.'
          : outcome === 'cancelled' ? 'اتلغت المشاركة.'
            : 'المشاركة مش متاحة على الجهاز ده. انسخ النص أو خد سكرين شوت للكارت.',
    )
  }

  return <div className="share-screen">
    <section className="share-picker" aria-labelledby="share-picker-title">
      <h2 id="share-picker-title">هتبعت إيه؟</h2>
      <div className="share-kinds" role="tablist" aria-label="نوع المحتوى">
        {([['lesson', 'درس'], ['flashcards', 'مجموعة بطاقات'], ['exam', 'سجل امتحان']] as Array<[ShareKind, string]>).map(([id, title]) => (
          <button type="button" key={id} role="tab" aria-selected={kind === id} className={kind === id ? 'active' : ''}
            onClick={() => { setKind(id); setStatus(''); if (id !== 'exam') setLessonKey('') }}>
            {title}
          </button>
        ))}
      </div>

      {kind === 'exam'
        ? (records.length
          ? <label className="share-field">الامتحان
            <select value={examId} onChange={event => { setExamId(event.target.value); setStatus('') }}>
              {records.map(record => <option value={record.id} key={record.id}>{record.title} · {record.score}/{record.total} · {cairoDate(record.completedAt)}</option>)}
            </select>
          </label>
          : <p className="share-empty">مفيش امتحان مسجّل لسه. خلّص امتحان تراكمي وسجّله، وبعدين ارجع هنا.</p>)
        : (lessonOptions.length
          ? <label className="share-field">{kind === 'flashcards' ? 'مجموعة البطاقات' : 'الدرس'}
            <select value={lessonKey} onChange={event => { setLessonKey(event.target.value); setStatus('') }}>
              {lessonOptions.map(lesson => <option value={lesson.key} key={lesson.key}>{lesson.subjectTitle} · {lesson.lessonId} · {lesson.title}</option>)}
            </select>
          </label>
          : <p className="share-empty">{report ? 'مفيش دروس متاحة للمشاركة لسه.' : 'بنجهّز الدروس…'}</p>)}
    </section>

    {preview && <section className="share-preview" aria-label="معاينة الكارت">
      <img src={preview} alt={'كارت مشاركة: ' + (card?.title ?? '')} width={1080} height={1350} />
    </section>}

    {card && <div className="share-actions">
      <button type="button" className="primary-button" onClick={() => void copyText()}><Copy size={16} /> انسخ النص</button>
      {canShare && <button type="button" className="secondary-button" onClick={() => void shareImage()} disabled={busy}><Share2 size={16} /> {busy ? 'بنفتح المشاركة…' : 'شارك الصورة'}</button>}
      <p className="share-hint">
        {canShare
          ? 'الصورة بتتعمل على جهازك من غير إنترنت. لو المشاركة مش متاحة، خد سكرين شوت للكارت أو ابعت النص.'
          : 'الصورة بتتعمل على جهازك من غير إنترنت. خد سكرين شوت للكارت من فوق وابعتها على واتساب، أو ابعت النص.'}
      </p>
      {status && <p className="share-status" role="status"><Check size={14} /> {status}</p>}
    </div>}

    {card && <section className="share-text" aria-label="نص المشاركة">
      <span className="share-text-label">النص اللي هيتبعت</span>
      <pre dir="rtl">{shareCardText(card)}</pre>
    </section>}

    {!card && <p className="share-empty"><ImageDown size={15} /> اختار حاجة فوق عشان نجهّز الكارت.</p>}
  </div>
}

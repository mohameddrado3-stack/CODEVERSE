import '../styles/study-board.css'
import { useEffect, useMemo, useState } from 'react'
import { CheckCircle2, CircleDashed, Info, Target } from 'lucide-react'
import { COMPLETION_CHANGED_EVENT, loadCompletionReport, type CompletionReport, type LessonProgress } from '../data/completion-store'

// One board for the study figures. The completion tab is the honest percentage;
// the other tabs are added feature by feature on top of the same report.

type StudyTab = 'completion'

const tabs: Array<{ id: StudyTab; title: string; icon: typeof Target }> = [
  { id: 'completion', title: 'نسبة الإنجاز', icon: Target },
]

const useCompletionReport = () => {
  const [report, setReport] = useState<CompletionReport | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let live = true
    const load = () => {
      loadCompletionReport()
        .then(next => { if (live) { setReport(next); setFailed(false) } })
        .catch(() => { if (live) setFailed(true) })
    }
    load()
    window.addEventListener(COMPLETION_CHANGED_EVENT, load)
    return () => {
      live = false
      window.removeEventListener(COMPLETION_CHANGED_EVENT, load)
    }
  }, [])
  return { report, failed }
}

const badge = (lesson: LessonProgress) => {
  if (lesson.completed) return { className: 'study-badge done', label: 'مكتمل', Icon: CheckCircle2 }
  if (lesson.opened) return { className: 'study-badge partial', label: 'ناقص', Icon: CircleDashed }
  return { className: 'study-badge idle', label: 'مفتوحش', Icon: CircleDashed }
}

function LessonRow({ lesson }: { lesson: LessonProgress }) {
  const state = badge(lesson)
  return <div className="study-lesson">
    <div className="study-lesson-copy">
      <strong>{lesson.lessonId} · {lesson.title}</strong>
      <small>{lesson.reason}</small>
    </div>
    <span className={state.className}><state.Icon size={12} /> {state.label}</span>
  </div>
}

function CompletionDetail({ report }: { report: CompletionReport }) {
  const baccalaureateSubjects = useMemo(() => report.subjects.filter(subject => subject.group === 'baccalaureate'), [report])
  const academySubjects = useMemo(() => report.subjects.filter(subject => subject.group === 'academy'), [report])
  const started = report.lessons.filter(lesson => lesson.opened && !lesson.completed).length
  const untouched = report.lessons.filter(lesson => !lesson.opened).length

  return <>
    <section className="study-hero" aria-labelledby="study-overall-title">
      <div className="study-ring" style={{ ['--p' as string]: report.overall.percent }} role="img" aria-label={'نسبة الإنجاز ' + report.overall.percent + ' بالمئة'}>
        <strong>{report.overall.percent}<span>%</span></strong>
      </div>
      <div className="study-hero-copy">
        <h2 id="study-overall-title">{report.overall.completed} من {report.overall.lessonCount} درس خلصتها فعلًا</h2>
        <ul className="study-counts">
          <li><span>مكتمل</span><b>{report.overall.completed}</b></li>
          <li><span>بدأته ولسه ناقص</span><b>{started}</b></li>
          <li><span>لسه ما فتحتوش</span><b>{untouched}</b></li>
        </ul>
      </div>
    </section>

    <div className="study-rule">
      <Info size={15} />
      <span>{report.rule}</span>
    </div>

    {report.overall.completed === 0 && <div className="study-empty">
      مفيش درس مكتمل لحد الآن. ابدأ من أي درس في البكالوريا: افتحه، وبعدين خلّص بطاقاته أو أسئلته، والنسبة هتتحرك لوحدها.
    </div>}

    {baccalaureateSubjects.length > 0 && <section className="study-group" aria-labelledby="study-bac-title">
      <h3 id="study-bac-title">منهج البكالوريا<small>{report.groups.find(group => group.group === 'baccalaureate')?.completed ?? 0} من {report.groups.find(group => group.group === 'baccalaureate')?.lessonCount ?? 0} درس · نسبة {report.groups.find(group => group.group === 'baccalaureate')?.percent ?? 0}%</small></h3>
      {baccalaureateSubjects.map((subject, subjectIndex) => <details className="study-subject" key={subject.id} open={subjectIndex === 0}>
        <summary>
          <span className="study-subject-title">
            <strong>{subject.title}</strong>
            <small>{subject.completed} من {subject.lessonCount} درس</small>
          </span>
          <span className="study-subject-percent">{subject.percent}%</span>
          <span className="study-subject-bar"><i style={{ width: subject.percent + '%' }} /></span>
        </summary>
        <div className="study-lessons">
          {report.lessons.filter(lesson => lesson.group === 'baccalaureate' && lesson.subjectId === subject.subjectId).map(lesson => <LessonRow key={lesson.key} lesson={lesson} />)}
        </div>
      </details>)}
    </section>}

    {academySubjects.length > 0 && <section className="study-group" aria-labelledby="study-academy-title">
      <h3 id="study-academy-title">أكاديمية البرمجة<small>المسار بيتحسب لما تحل سؤال الدرس وتسجّله كمكتمل · {report.groups.find(group => group.group === 'academy')?.percent ?? 0}%</small></h3>
      <div className="study-academy">
        {academySubjects.map(subject => <span key={subject.id} className={subject.completed > 0 ? 'done' : ''}>
          <i dir="ltr">{subject.title}</i><b>{subject.percent}%</b>
        </span>)}
      </div>
    </section>}
  </>
}

export default function StudyBoard({ initialTab = 'completion' }: { initialTab?: StudyTab }) {
  const [tab, setTab] = useState<StudyTab>(initialTab)
  const { report, failed } = useCompletionReport()

  return <section className="content-page study-board">
    <div className="page-heading">
      <span className="section-kicker">YOUR REAL PROGRESS</span>
      <h1>دراستي<span>.</span></h1>
      <p>الأرقام هنا من شغلك الفعلي: الدروس اللي فتحتها وخلّصت اللي جواها. فتح الدرس لوحده مش إنجاز، والنسبة محفوظة على جهازك.</p>
    </div>

    {tabs.length > 1 && <div className="study-tabs" role="tablist" aria-label="أقسام دراستي">
      {tabs.map(({ id, title, icon: Icon }) => <button type="button" key={id} role="tab" aria-selected={tab === id} className={tab === id ? 'active' : ''} onClick={() => setTab(id)}>
        <Icon size={15} /> {title}
      </button>)}
    </div>}

    {tab === 'completion' && (!report
      ? <div className="study-empty">{failed ? 'تعذر حساب النسبة من البيانات المحفوظة. أعد فتح الصفحة.' : 'بنحسب نسبتك من البيانات المحفوظة على جهازك…'}</div>
      : <CompletionDetail report={report} />)}
  </section>
}

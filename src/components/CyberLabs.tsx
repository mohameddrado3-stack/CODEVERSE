import '../styles/cyber-academy.css'
import { useState } from 'react'
import { Activity, AlertTriangle, Check, CheckCircle2, ClipboardCheck, RotateCcw, ShieldCheck, Target } from 'lucide-react'
import { calculateRisk, canChooseIncidentStep, classifyTrainingEvents, incidentOrder, nextIncidentStep } from '../lib/cyber-labs'

type LabTab = 'logs' | 'risk' | 'incident'

const events = [
  { time: '09:15:00Z', type: 'LOGIN_FAILED', account: 'U-104', source: 'Training Portal', note: 'محاولة دخول مرفوضة', flag: false },
  { time: '09:16:12Z', type: 'LOGIN_FAILED', account: 'U-104', source: 'Training Portal', note: 'محاولة دخول مرفوضة ثانية', flag: false },
  { time: '09:18:04Z', type: 'LOGIN_SUCCESS', account: 'U-104', source: 'New Device', note: 'دخول ناجح من جهاز غير معتاد', flag: true },
  { time: '09:19:31Z', type: 'PROFILE_CHANGE', account: 'U-104', source: 'Training Portal', note: 'تغيير إعداد في الملف الشخصي', flag: true }
]

const incidentSteps = [
  { id: 'contain', title: 'تقييد الجلسة أو الحساب المتأثر وفق الصلاحيات والخطة' },
  { id: 'review', title: 'مراجعة ما بعد الحادث وتحديد تحسينات لها مسؤول' },
  { id: 'record', title: 'تسجيل البلاغ والحقائق الأولية والوقت والأصل المتأثر' },
  { id: 'recover', title: 'معالجة السبب واستعادة الخدمة والتحقق من سلامتها' },
  { id: 'preserve', title: 'حفظ السجلات والأدلة المتاحة وتوثيق من تعامل معها' }
]

export default function CyberLabs() {
  const [tab, setTab] = useState<LabTab>('logs')
  const [logsAnalyzed, setLogsAnalyzed] = useState(false)
  const [likelihood, setLikelihood] = useState(3)
  const [impact, setImpact] = useState(3)
  const [sequence, setSequence] = useState<string[]>([])
  const [sequenceError, setSequenceError] = useState('')

  const { score: riskScore, level: riskLevel } = calculateRisk(likelihood, impact)
  const riskLabel = riskLevel === 'high' ? 'مرتفع — يحتاج معالجة ذات أولوية' : riskLevel === 'medium' ? 'متوسط — يحتاج خطة متابعة' : 'منخفض — استمر في المراقبة'
  const nextStep = nextIncidentStep(sequence)

  const chooseIncidentStep = (id: string) => {
    if (sequence.includes(id) || sequence.length === incidentOrder.length) return
    if (canChooseIncidentStep(sequence, id)) {
      setSequence(current => [...current, id])
      setSequenceError('')
    } else {
      setSequenceError('هذه ليست الخطوة التالية في هذا السيناريو. راجع تسلسل التوثيق وحفظ الدليل والاحتواء والتعافي.')
    }
  }

  const resetIncident = () => {
    setSequence([])
    setSequenceError('')
  }

  return <section className="cyber-practice" aria-label="معامل الأمن السيبراني">
    <header className="cyber-practice-heading">
      <div><span className="cyber-academy-kicker">SAFE PRACTICE RANGE</span><h2>المعامل الدفاعية التفاعلية</h2><p>تجارب صغيرة ببيانات تدريبية وهمية. كل الحسابات والأحداث هنا اصطناعية.</p></div>
      <div className="cyber-practice-local"><ShieldCheck size={15} /> تعمل محليًا</div>
    </header>
    <nav className="cyber-practice-tabs" aria-label="اختيار المعمل">
      <button type="button" className={tab === 'logs' ? 'active' : ''} onClick={() => setTab('logs')}><Activity size={16} /> تحليل السجلات</button>
      <button type="button" className={tab === 'risk' ? 'active' : ''} onClick={() => setTab('risk')}><Target size={16} /> حاسبة المخاطر</button>
      <button type="button" className={tab === 'incident' ? 'active' : ''} onClick={() => setTab('incident')}><ClipboardCheck size={16} /> ترتيب الاستجابة</button>
    </nav>

    {tab === 'logs' && <div className="cyber-practice-panel">
      <div className="cyber-practice-panel-heading"><div><span className="cyber-practice-label">LAB 01 · LOG TRIAGE</span><h3>حلّل نمط تسجيل دخول تجريبي</h3><p>اقرأ تسلسلًا مصطنعًا من أربعة أحداث وحدد هل يستحق مراجعة دفاعية.</p></div><span className="cyber-practice-chip">4 أحداث وهمية</span></div>
      <div className="cyber-log-table">
        <div className="cyber-log-row cyber-log-header"><span>الوقت UTC</span><span>الحدث</span><span>الحساب</span><span>المصدر والنتيجة</span></div>
        {events.map((event, index) => <div className={'cyber-log-row' + (logsAnalyzed && event.flag ? ' flagged' : '')} key={event.time}>
          <span className="cyber-log-time">{event.time}</span><span><strong>{event.type}</strong><small>{event.note}</small></span><span>{event.account}</span><span>{event.source}</span>
          {logsAnalyzed && event.flag && <AlertTriangle size={15} />}
          <span className="cyber-log-index">{String(index + 1).padStart(2, '0')}</span>
        </div>)}
      </div>
      {!logsAnalyzed ? <button type="button" className="primary-button cyber-practice-action" onClick={() => setLogsAnalyzed(true)}>حلّل الأحداث <Activity size={15} /></button> : <div className="cyber-practice-result warning" role="status">
        <strong><AlertTriangle size={17} /> النتيجة: نمط يستحق التحقق — وليس إثباتًا قاطعًا على اختراق</strong>
        <p>هناك محاولتا دخول مرفوضتان، ثم نجاح من جهاز غير معتاد، ثم تغيير في الملف. اجتماع هذه الإشارات يرفع أولوية المراجعة، لكنه قد يكون نشاطًا مشروعًا؛ يلزم التحقق من صاحب الحساب والسياق.</p>
        <div className="cyber-practice-checklist"><span>الإجراء الدفاعي المقترح</span><p><CheckCircle2 size={14} /> تحقق من المستخدم عبر قناة موثوقة.</p><p><CheckCircle2 size={14} /> احتفظ بالسجلات وراجع الجلسة والتغييرات المرتبطة.</p><p><CheckCircle2 size={14} /> صعّد وفق خطة المؤسسة إذا تعذر التحقق أو استمر النشاط.</p></div>
        <button type="button" className="secondary-button" onClick={() => setLogsAnalyzed(false)}><RotateCcw size={14} /> إعادة التجربة</button>
      </div>}
      <p className="cyber-practice-footnote">لا تُرسل هذه التجربة أي سجلات ولا تتصل بخدمة فعلية؛ كل البيانات معرّفة داخل التطبيق للتعلم فقط.</p>
    </div>}

    {tab === 'risk' && <div className="cyber-practice-panel">
      <div className="cyber-practice-panel-heading"><div><span className="cyber-practice-label">LAB 02 · RISK ESTIMATION</span><h3>قدّر مستوى خطر تعليمي</h3><p>اختر الاحتمال والأثر لأصل افتراضي، ثم ناقش نوع المعالجة المناسب.</p></div><span className="cyber-practice-chip">مقياس 1–5</span></div>
      <div className="cyber-risk-context"><strong>السيناريو</strong><p>بوابة تعليمية افتراضية تعتمد على حسابات مستخدمين. يوجد حساب قديم بصلاحيات أوسع مما تحتاجه وظيفته.</p></div>
      <div className="cyber-risk-controls">
        <label><span>احتمال الحدوث</span><strong>{likelihood} / 5</strong><input type="range" min="1" max="5" value={likelihood} onChange={event => setLikelihood(Number(event.target.value))} /><small>1 نادر · 5 مرجّح جدًا</small></label>
        <label><span>حجم الأثر</span><strong>{impact} / 5</strong><input type="range" min="1" max="5" value={impact} onChange={event => setImpact(Number(event.target.value))} /><small>1 محدود · 5 شديد</small></label>
      </div>
      <div className={'cyber-risk-result ' + riskLevel}>
        <div><span>الدرجة التعليمية</span><strong>{riskScore} <small>/ 25</small></strong></div>
        <p>{riskLabel}</p>
        <small>الدرجة = الاحتمال × الأثر. هذا نموذج مبسط للتعلم، وليس معيار تقييم رسميًا.</small>
      </div>
      <div className="cyber-practice-checklist"><span>ضوابط يمكن دراستها لهذا السيناريو</span><p><CheckCircle2 size={14} /> إزالة الصلاحيات التي لا تحتاجها الوظيفة.</p><p><CheckCircle2 size={14} /> مراجعة الحسابات غير النشطة ومالك كل حساب.</p><p><CheckCircle2 size={14} /> تفعيل تسجيل تغييرات الصلاحيات والتنبيه عليها.</p></div>
      <p className="cyber-practice-footnote">في الواقع، لا تعتمد على رقم منفرد. وثّق الافتراضات وقيمة الأصل والضوابط الحالية ومالك قرار قبول الخطر.</p>
    </div>}

    {tab === 'incident' && <div className="cyber-practice-panel">
      <div className="cyber-practice-panel-heading"><div><span className="cyber-practice-label">LAB 03 · INCIDENT WORKFLOW</span><h3>رتّب الاستجابة لحادث افتراضي</h3><p>اختر الخطوة التالية الأنسب. يجب أن تضع الخطوات في ترتيب عملي يحافظ على التوثيق والأدلة ويقلل الأثر.</p></div><span className="cyber-practice-chip">{sequence.length}/5 خطوات</span></div>
      <div className="cyber-incident-progress">{incidentOrder.map((id, index) => <span key={id} className={sequence.length > index ? 'done' : ''}>{sequence.length > index ? <Check size={13} /> : index + 1}</span>)}</div>
      <div className="cyber-incident-options">
        {incidentSteps.map(step => {
          const done = sequence.includes(step.id)
          return <button type="button" key={step.id} disabled={done || sequence.length === incidentOrder.length} onClick={() => chooseIncidentStep(step.id)} className={done ? 'done' : ''}>
            <span>{done ? <CheckCircle2 size={16} /> : <span className="cyber-incident-radio" />}</span>{step.title}
          </button>
        })}
      </div>
      {sequenceError && <p className="cyber-practice-error" role="alert">{sequenceError}</p>}
      {sequence.length === incidentOrder.length ? <div className="cyber-practice-result success" role="status"><strong><CheckCircle2 size={17} /> أحسنت — اكتمل التسلسل</strong><p>وثّق البلاغ، حافظ على الأدلة، احتوِ الضرر وفق الصلاحية، عالج السبب واستعد الخدمة، ثم راجع الدروس المستفادة.</p><button type="button" className="secondary-button" onClick={resetIncident}><RotateCcw size={14} /> إعادة التمرين</button></div> : <p className="cyber-practice-hint">الخطوة التالية المطلوبة: {sequence.length === 0 ? 'تسجيل الوقائع الأولية' : sequence.length === 1 ? 'حفظ الأدلة' : sequence.length === 2 ? 'الاحتواء وفق الخطة' : sequence.length === 3 ? 'المعالجة والتعافي' : 'المراجعة والتحسين'}.</p>}
      <p className="cyber-practice-footnote">ترتيب التمرين مبسط. القرارات الفعلية تعتمد على نوع الحادث وخطة المؤسسة وصلاحيات فريق الاستجابة.</p>
    </div>}
  </section>
}

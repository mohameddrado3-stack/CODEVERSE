import '../styles/cyber-tools.css'
import { useEffect, useMemo, useState } from 'react'
import { Activity, CheckCircle2, CircleAlert, LockKeyhole, RotateCcw, ShieldCheck, Sparkles } from 'lucide-react'

type Scenario = {
  id: string
  title: string
  area: string
  summary: string
  question: string
  options: string[]
  answer: number
  explanation: string
  takeaway: string
}

const scenarios: Scenario[] = [
  {
    id: 'log-triage',
    title: 'فرز سجلات الدخول',
    area: 'مراقبة السجلات',
    summary: 'بيانات تدريبية مصطنعة عن نشاط تسجيل الدخول إلى نظام تجريبي.',
    question: 'ظهرت محاولات دخول فاشلة كثيرة لحساب واحد، ثم تبعها دخول ناجح من جهاز غير معروف. ما أول تصرف دفاعي مناسب؟',
    options: [
      'تجاهل الأحداث لأن الدخول أصبح ناجحًا.',
      'التحقق من صاحب الحساب، ومراجعة الجلسة والأحداث المرتبطة، ثم اتباع إجراء الاستجابة المعتمد.',
      'حذف السجلات حتى لا تظهر تنبيهات أخرى.',
      'مشاركة بيانات الحساب مع الفريق في محادثة عامة.'
    ],
    answer: 1,
    explanation: 'تتابع محاولات الفشل ثم نجاح غير مألوف يستحق التحقق. احتفظ بالأدلة، وتحقق عبر قناة موثوقة، وطبّق إجراء الاستجابة المتبع بدل حذف السجلات أو افتراض أن النشاط طبيعي.',
    takeaway: 'السجلات وسيلة لفهم التسلسل الزمني، لا مجرد رسائل منفصلة.'
  },
  {
    id: 'input-validation',
    title: 'مراجعة التحقق من المدخلات',
    area: 'تطوير آمن',
    summary: 'مراجعة تصميم نموذج تسجيل في تطبيق تدريبي محلي.',
    question: 'ما النهج الأفضل للتعامل مع قيمة يرسلها المستخدم إلى الخادم؟',
    options: [
      'الثقة في القيمة لأن الواجهة تحتوي على حقل إدخال محدد.',
      'التحقق من النوع والطول والنطاق في الخادم، واستخدام استعلامات مُعلّمة عند التعامل مع قاعدة البيانات.',
      'إخفاء رسائل الخطأ فقط دون فحص القيمة.',
      'السماح بأي قيمة ثم تنظيف قاعدة البيانات لاحقًا.'
    ],
    answer: 1,
    explanation: 'التحقق في الواجهة يحسن تجربة الاستخدام، لكنه لا يحل محل التحقق في الخادم. يجب فحص النوع والطول والنطاق، واستخدام الاستعلامات المعلّمة بدل تركيب SQL من نصوص المستخدم.',
    takeaway: 'كل مدخل خارجي غير موثوق حتى يتم التحقق منه في الجهة التي تنفّذ القرار.'
  },
  {
    id: 'http-hardening',
    title: 'تقوية إعدادات الويب',
    area: 'أمن تطبيقات الويب',
    summary: 'اختيار إجراء يحسن حماية تطبيق ويب افتراضي.',
    question: 'أي مجموعة من الإجراءات تعطي أساسًا أفضل لحماية جلسات المستخدم؟',
    options: [
      'استخدام HTTPS، وضبط خصائص Cookie مثل Secure وHttpOnly وSameSite، وتجديد الجلسة عند تسجيل الدخول.',
      'وضع رمز الجلسة داخل عنوان URL ليسهل نسخه.',
      'تخزين كلمات المرور كنص واضح لتسهيل استعادتها.',
      'الاعتماد على إخفاء زر تسجيل الخروج.'
    ],
    answer: 0,
    explanation: 'HTTPS يحمي النقل، وخصائص ملفات الارتباط تقلل فرص كشف الجلسة أو استخدامها في سياقات غير مرغوبة، وتجديد معرّف الجلسة بعد المصادقة يساعد على تقليل مخاطر تثبيت الجلسة.',
    takeaway: 'أمن الجلسات مجموعة ضوابط مترابطة، وليس إعدادًا واحدًا.'
  },
  {
    id: 'incident-response',
    title: 'ترتيب الاستجابة للحوادث',
    area: 'الاستجابة للحوادث',
    summary: 'سيناريو مكتبي افتراضي لملاحظة ملف إعدادات مكشوف.',
    question: 'اكتشف الفريق أن ملف إعدادات تجريبيًا يحتوي على بيانات وصول. ما الخطوة العملية الأولى؟',
    options: [
      'نشر الملف في قناة عامة لطلب المساعدة.',
      'توثيق الواقعة، وتقييد الوصول إلى الملف، وإبطال بيانات الوصول المتأثرة عبر الإجراء المعتمد.',
      'إعادة تسمية الملف فقط واعتبار المشكلة منتهية.',
      'حذف سجل الواقعة حتى لا يتكرر التنبيه.'
    ],
    answer: 1,
    explanation: 'ينبغي تقليل التعرض، وتوثيق ما حدث، وإبطال بيانات الوصول التي ربما انكشفت، ثم فحص الأثر وتحسين سبب التسريب. إعادة التسمية أو إخفاء السجل لا يعالجان المشكلة.',
    takeaway: 'الاستجابة الجيدة تحفظ الأدلة وتقلل الأثر وتعالج السبب.'
  }
]

const STORAGE_KEY = 'codeverse-cyber-lab-progress-v1'

function readCompleted(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string' && scenarios.some(scenario => scenario.id === item)) : []
  } catch {
    return []
  }
}

export default function CyberLab() {
  const [completed, setCompleted] = useState<string[]>(readCompleted)
  const [activeId, setActiveId] = useState(scenarios[0].id)
  const [selected, setSelected] = useState<number | null>(null)
  const [revealed, setRevealed] = useState(false)
  const activeScenario = useMemo(() => scenarios.find(item => item.id === activeId) ?? scenarios[0], [activeId])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(completed))
    } catch {
      return
    }
  }, [completed])

  const chooseScenario = (id: string) => {
    setActiveId(id)
    setSelected(null)
    setRevealed(false)
  }

  const submitAnswer = () => {
    if (selected === null) return
    setRevealed(true)
    if (selected === activeScenario.answer) {
      setCompleted(current => current.includes(activeScenario.id) ? current : [...current, activeScenario.id])
    }
  }

  const resetProgress = () => {
    setCompleted([])
    setSelected(null)
    setRevealed(false)
  }

  return (
    <section className="cyber-lab" aria-labelledby="cyber-lab-title">
      <div className="cyber-lab-heading">
        <div>
          <span className="section-kicker">LOCAL CYBER RANGE</span>
          <h2 id="cyber-lab-title">مختبر الدفاع التفاعلي</h2>
          <p>سيناريوهات تدريبية محلية ببيانات مصطنعة. لا يوجد اتصال بأهداف أو أنظمة خارجية.</p>
        </div>
        <div className="cyber-lab-progress"><strong>{completed.length}/{scenarios.length}</strong><span>سيناريو مكتمل</span></div>
      </div>
      <div className="cyber-lab-layout">
        <nav className="cyber-lab-list" aria-label="سيناريوهات المختبر">
          {scenarios.map((scenario, index) => (
            <button type="button" key={scenario.id} className={activeId === scenario.id ? 'cyber-lab-choice active' : 'cyber-lab-choice'} onClick={() => chooseScenario(scenario.id)} aria-pressed={activeId === scenario.id}>
              <span className="cyber-lab-choice-number">{String(index + 1).padStart(2, '0')}</span>
              <span className="cyber-lab-choice-copy"><strong>{scenario.title}</strong><small>{scenario.area}</small></span>
              {completed.includes(scenario.id) && <CheckCircle2 size={17} className="cyber-lab-done" />}
            </button>
          ))}
          <button type="button" className="cyber-lab-reset" onClick={resetProgress}><RotateCcw size={14} /> إعادة تعيين تقدم المختبر</button>
        </nav>
        <article className="cyber-lab-scenario">
          <div className="cyber-lab-scenario-meta"><span><LockKeyhole size={14} /> {activeScenario.area}</span><span><Activity size={14} /> محاكاة محلية</span></div>
          <h3>{activeScenario.title}</h3>
          <p className="cyber-lab-summary">{activeScenario.summary}</p>
          <div className="cyber-lab-question"><strong>الموقف</strong><p>{activeScenario.question}</p></div>
          <div className="cyber-lab-options">
            {activeScenario.options.map((option, index) => {
              const isCorrect = revealed && index === activeScenario.answer
              const isWrongChoice = revealed && selected === index && index !== activeScenario.answer
              return (
                <button type="button" key={option} onClick={() => { if (!revealed) setSelected(index) }} disabled={revealed} aria-pressed={selected === index} className={'cyber-lab-option' + (selected === index ? ' selected' : '') + (isCorrect ? ' correct' : '') + (isWrongChoice ? ' incorrect' : '')}>
                  <span>{String.fromCharCode(65 + index)}</span><span>{option}</span>
                  {isCorrect && <CheckCircle2 size={17} />}
                  {isWrongChoice && <CircleAlert size={17} />}
                </button>
              )
            })}
          </div>
          {!revealed ? (
            <button type="button" className="primary-button cyber-lab-submit" disabled={selected === null} onClick={submitAnswer}>تحقق من الإجابة <Sparkles size={15} /></button>
          ) : (
            <div className={selected === activeScenario.answer ? 'cyber-lab-feedback correct' : 'cyber-lab-feedback incorrect'} role="status">
              <strong>{selected === activeScenario.answer ? 'إجابة صحيحة — تم تسجيل السيناريو' : 'ليست الإجابة الأفضل — راجع التفسير'}</strong>
              <p>{activeScenario.explanation}</p>
              <small><ShieldCheck size={14} /> {activeScenario.takeaway}</small>
              <div className="cyber-lab-feedback-actions">
                <button type="button" className="secondary-button" onClick={() => { setSelected(null); setRevealed(false) }}>حاول مرة أخرى</button>
                <button type="button" className="primary-button" onClick={() => chooseScenario(scenarios[(scenarios.findIndex(item => item.id === activeId) + 1) % scenarios.length].id)}>السيناريو التالي</button>
              </div>
            </div>
          )}
        </article>
      </div>
    </section>
  )
}

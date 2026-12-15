import '../styles/algorithm.css'
import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, Pause, Play, RotateCcw, StepBack, StepForward } from 'lucide-react'

type Algorithm = 'bubble' | 'selection'
type AlgorithmStep = {
  values: number[]
  active: number[]
  sorted: number[]
  message: string
}

const buildSteps = (input: number[], algorithm: Algorithm): AlgorithmStep[] => {
  const values = [...input]
  const steps: AlgorithmStep[] = [{ values: [...values], active: [], sorted: [], message: 'هذه هي المصفوفة قبل بدء الترتيب.' }]
  const sorted = new Set<number>()

  if (algorithm === 'bubble') {
    for (let end = values.length - 1; end > 0; end -= 1) {
      for (let index = 0; index < end; index += 1) {
        steps.push({ values: [...values], active: [index, index + 1], sorted: [...sorted], message: `نقارن ${values[index]} مع ${values[index + 1]}.` })
        if (values[index] > values[index + 1]) {
          ;[values[index], values[index + 1]] = [values[index + 1], values[index]]
          steps.push({ values: [...values], active: [index, index + 1], sorted: [...sorted], message: 'القيمة اليسرى أكبر؛ تم تبديل العنصرين.' })
        } else {
          steps.push({ values: [...values], active: [index, index + 1], sorted: [...sorted], message: 'العنصران في الترتيب الصحيح؛ لا نحتاج إلى تبديل.' })
        }
      }
      sorted.add(end)
      steps.push({ values: [...values], active: [], sorted: [...sorted], message: 'استقر أكبر عنصر متبقٍ في آخر الجزء غير المرتب.' })
    }
    sorted.add(0)
  } else {
    for (let start = 0; start < values.length - 1; start += 1) {
      let minimum = start
      for (let index = start + 1; index < values.length; index += 1) {
        steps.push({ values: [...values], active: [minimum, index], sorted: [...sorted], message: `نبحث عن الأصغر بين ${values[minimum]} و${values[index]}.` })
        if (values[index] < values[minimum]) {
          minimum = index
          steps.push({ values: [...values], active: [start, minimum], sorted: [...sorted], message: `وجدنا قيمة أصغر: ${values[minimum]}.` })
        }
      }
      if (minimum !== start) {
        ;[values[start], values[minimum]] = [values[minimum], values[start]]
        steps.push({ values: [...values], active: [start, minimum], sorted: [...sorted], message: 'نضع أصغر عنصر في بداية الجزء غير المرتب.' })
      } else {
        steps.push({ values: [...values], active: [start], sorted: [...sorted], message: 'العنصر الحالي هو الأصغر بالفعل.' })
      }
      sorted.add(start)
    }
    sorted.add(values.length - 1)
  }

  steps.push({ values: [...values], active: [], sorted: values.map((_, index) => index), message: 'اكتمل الترتيب. أصبحت كل العناصر في مواضعها الصحيحة.' })
  return steps
}

export default function AlgorithmVisualizer() {
  const [input, setInput] = useState('38, 12, 45, 9, 27, 16')
  const [values, setValues] = useState([38, 12, 45, 9, 27, 16])
  const [algorithm, setAlgorithm] = useState<Algorithm>('bubble')
  const [stepIndex, setStepIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [error, setError] = useState('')
  const steps = useMemo(() => buildSteps(values, algorithm), [values, algorithm])
  const step = steps[stepIndex] ?? steps[0]
  const finished = stepIndex === steps.length - 1

  useEffect(() => {
    if (!playing) return
    if (finished) { setPlaying(false); return }
    const timer = window.setInterval(() => {
      setStepIndex(current => Math.min(current + 1, steps.length - 1))
    }, 700)
    return () => window.clearInterval(timer)
  }, [playing, finished, steps.length])

  useEffect(() => {
    if (finished && playing) setPlaying(false)
  }, [finished, playing])

  const loadArray = () => {
    const tokens = input.split(/[\s,،]+/).filter(Boolean)
    const parsed = tokens.map(token => Number(token))
    if (parsed.length < 2 || parsed.length > 12 || parsed.some(value => !Number.isInteger(value) || value < 1 || value > 99)) {
      setError('أدخل من 2 إلى 12 عددًا صحيحًا بين 1 و99، وافصل بينها بفاصلة أو مسافة.')
      return
    }
    setError('')
    setPlaying(false)
    setValues(parsed)
    setStepIndex(0)
  }

  const changeAlgorithm = (value: Algorithm) => {
    setAlgorithm(value)
    setPlaying(false)
    setStepIndex(0)
  }

  const reset = () => {
    setPlaying(false)
    setStepIndex(0)
  }

  return (
    <section className="algorithm-visualizer" aria-labelledby="algorithm-visualizer-title">
      <div className="algorithm-visualizer-heading">
        <div><span className="section-kicker">CODE VISUALIZER</span><h2 id="algorithm-visualizer-title">مُصوّر الخوارزميات</h2><p>تابع كيف تتغير المصفوفة خطوة بخطوة أثناء الترتيب.</p></div>
        <span className="local-badge">Local execution</span>
      </div>
      <div className="algorithm-controls">
        <label>الخوارزمية
          <select value={algorithm} onChange={event => changeAlgorithm(event.target.value as Algorithm)}>
            <option value="bubble">Bubble Sort</option>
            <option value="selection">Selection Sort</option>
          </select>
        </label>
        <label className="algorithm-input-label">المصفوفة
          <input value={input} onChange={event => setInput(event.target.value)} maxLength={80} dir="ltr" spellCheck={false} />
        </label>
        <button type="button" className="secondary-button" onClick={loadArray}>تحديث البيانات</button>
      </div>
      {error && <p className="developer-tool-error" role="alert">{error}</p>}
      <div className="algorithm-chart" role="img" aria-label="تمثيل مرئي لقيم المصفوفة أثناء الترتيب">
        {step.values.map((value, index) => <div className="algorithm-bar-column" key={index}>
          <div className={'algorithm-bar' + (step.sorted.includes(index) ? ' sorted' : step.active.includes(index) ? ' active' : '')} style={{ height: (value * 2) + 'px' }}><span>{value}</span></div>
          <small>{index}</small>
        </div>)}
      </div>
      <div className="algorithm-step-caption"><strong>الخطوة {stepIndex + 1} من {steps.length}</strong><p>{step.message}</p></div>
      <div className="algorithm-player">
        <button type="button" className="secondary-button" onClick={() => { setPlaying(false); setStepIndex(current => Math.max(0, current - 1)) }} disabled={stepIndex === 0}><StepBack size={15} /> السابق</button>
        <button type="button" className="primary-button" onClick={() => finished ? reset() : setPlaying(value => !value)}>{finished ? <RotateCcw size={15} /> : playing ? <Pause size={15} /> : <Play size={15} />} {finished ? 'إعادة' : playing ? 'إيقاف مؤقت' : 'تشغيل تلقائي'}</button>
        <button type="button" className="secondary-button" onClick={() => { setPlaying(false); setStepIndex(current => Math.min(steps.length - 1, current + 1)) }} disabled={finished}><StepForward size={15} /> التالي <ArrowLeft size={13} /></button>
      </div>
      <div className="algorithm-complexity"><div><strong>{algorithm === 'bubble' ? 'O(n²)' : 'O(n²)'}</strong><span>متوسط الزمن</span></div><div><strong>O(1)</strong><span>مساحة إضافية</span></div><div><strong>{step.sorted.length}/{values.length}</strong><span>عناصر مستقرة</span></div></div>
    </section>
  )
}

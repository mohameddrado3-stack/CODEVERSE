import '../styles/cyber-tools.css'
import { lazy, Suspense, useState } from 'react'
import { BookOpen, FlaskConical, ShieldCheck } from 'lucide-react'

const CyberAcademy = lazy(() => import('./CyberAcademy'))
const CyberLabs = lazy(() => import('./CyberLabs'))

function CyberLoading() {
  return <div className="route-loading" role="status" aria-live="polite"><span className="route-loading-mark" /><span>جارٍ تجهيز محتوى الأمن السيبراني...</span></div>
}

export default function CyberLab() {
  const [activeTab, setActiveTab] = useState<'learn' | 'labs'>('learn')

  return <section className="cyber-lab" aria-labelledby="cyber-lab-title">
    <header className="cyber-lab-heading">
      <div>
        <span className="section-kicker">مختبر الأمن السيبراني الدفاعي</span>
        <h2 id="cyber-lab-title">التعلّم والتطبيق</h2>
        <p>منهج مرتب، رسومات توضيحية، وأسئلة تثبت الفهم؛ ثم معامل دفاعية تفاعلية ببيانات تجريبية محلية.</p>
      </div>
      <div className="cyber-academy-safe"><ShieldCheck size={17} /><span>بيئة تدريب آمنة</span></div>
    </header>
    <nav className="cyber-hub-tabs" aria-label="أقسام الأمن السيبراني">
      <button type="button" className={activeTab === 'learn' ? 'active' : ''} onClick={() => setActiveTab('learn')} aria-pressed={activeTab === 'learn'}>
        <BookOpen size={17} /><span>الأكاديمية والدروس</span><small>20 درسًا · 10 مسارات</small>
      </button>
      <button type="button" className={activeTab === 'labs' ? 'active' : ''} onClick={() => setActiveTab('labs')} aria-pressed={activeTab === 'labs'}>
        <FlaskConical size={17} /><span>المعامل العملية</span><small>3 تجارب تفاعلية</small>
      </button>
    </nav>
    <Suspense fallback={<CyberLoading />}>
      {activeTab === 'learn' ? <CyberAcademy /> : <CyberLabs />}
    </Suspense>
  </section>
}

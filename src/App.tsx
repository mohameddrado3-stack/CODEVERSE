import { useState } from 'react'
import {
  Activity, ArrowLeft, ArrowUpLeft, Atom, BookOpen, Bot, Braces,
  ChevronLeft, Code2, Compass, Cpu, GraduationCap, Layers3, LockKeyhole,
  Menu, Search, ShieldCheck, Sparkles, Terminal, Trophy, Wrench, X,
} from 'lucide-react'

const sections = [
  { icon: GraduationCap, title: 'أكاديمية البرمجة', description: 'اتعلم من الصفر لحد بناء مشاريع حقيقية', tag: 'تعلّم', color: 'mint' },
  { icon: ShieldCheck, title: 'الأمن السيبراني', description: 'مسارات دفاعية ومختبرات تدريب آمنة', tag: 'احمِ', color: 'blue' },
  { icon: Wrench, title: 'أدوات المطور', description: 'أدوات يومية تساعدك تكتب وتفهم الكود', tag: 'أنجز', color: 'orange' },
  { icon: Bot, title: 'مساعد الذكاء الاصطناعي', description: 'افهم الأفكار وحسّن حلولك البرمجية', tag: 'اسأل', color: 'violet' },
  { icon: Trophy, title: 'التحديات والمسابقات', description: 'اختبر مهاراتك وتدرّج في مستوياتك', tag: 'تحدَّ', color: 'gold' },
  { icon: BookOpen, title: 'المكتبة التقنية', description: 'مراجع وتوثيق ومفاهيم في مكان واحد', tag: 'اكتشف', color: 'pink' },
]

const quickLinks = [
  { icon: Code2, label: 'مساحة الأكواد' },
  { icon: Terminal, label: 'ساحة التجارب' },
  { icon: Layers3, label: 'مشاريعي' },
]

function App() {
  const [active, setActive] = useState('الرئيسية')
  const [menuOpen, setMenuOpen] = useState(false)
  const [query, setQuery] = useState('')
  const filteredSections = sections.filter((section) =>
    (section.title + section.description).includes(query.trim()),
  )

  const navItems = ['الرئيسية', 'التعلّم', 'الأمن السيبراني', 'الأدوات', 'المكتبة']

  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><Atom size={25} strokeWidth={1.8} /></div>
          <div><strong>CODE<span>VERSE</span></strong><small>YOUR DEVELOPER SPACE</small></div>
          <button className="icon-button close-menu" onClick={() => setMenuOpen(false)} aria-label="إغلاق القائمة"><X size={19} /></button>
        </div>

        <div className="profile-card">
          <div className="profile-avatar"><Code2 size={21} /></div>
          <div><strong>مساحة المطوّر</strong><small>ابدأ رحلتك التقنية</small></div>
          <span className="online-dot" />
        </div>

        <p className="nav-caption">القائمة الرئيسية</p>
        <nav className="side-nav">
          {navItems.map((item, index) => {
            const Icon = [Compass, GraduationCap, LockKeyhole, Wrench, BookOpen][index]
            return (
              <button key={item} className={active === item ? 'nav-item active' : 'nav-item'} onClick={() => { setActive(item); setMenuOpen(false) }}>
                <Icon size={18} /><span>{item}</span>{active === item && <span className="active-mark" />}
              </button>
            )
          })}
        </nav>

        <p className="nav-caption quick-caption">مساحة العمل</p>
        <div className="side-nav">
          {quickLinks.map(({ icon: Icon, label }) => (
            <button className="nav-item" key={label} onClick={() => setActive(label)}><Icon size={18} /><span>{label}</span></button>
          ))}
        </div>

        <div className="sidebar-bottom">
          <div className="version-chip"><span /> الإصدار التأسيسي <b>0.1.0</b></div>
          <p>ابنِ مهارتك. فكرة وراء فكرة.</p>
        </div>
      </aside>

      {menuOpen && <button className="scrim" onClick={() => setMenuOpen(false)} aria-label="إغلاق القائمة" />}

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-start">
            <button className="icon-button mobile-menu" onClick={() => setMenuOpen(true)} aria-label="فتح القائمة"><Menu size={21} /></button>
            <div className="breadcrumb">CODEVERSE <ChevronLeft size={14} /> <span>{active}</span></div>
          </div>
          <div className="topbar-actions">
            <div className="status-pill"><span /> النظام جاهز</div>
            <button className="help-button" onClick={() => setActive('عن CODEVERSE')}>عن المنصة <ArrowUpLeft size={15} /></button>
          </div>
        </header>

        <div className="page-wrap">
          <section className="hero">
            <div className="hero-grid" />
            <div className="hero-content">
              <div className="eyebrow"><Sparkles size={14} /> مساحة واحدة لعالم التقنية</div>
              <h1>أهلاً بك في<br /><span>CODEVERSE</span></h1>
              <p>مش مجرد مكان تتعلم فيه كود؛ دي مساحتك عشان تفهم، تجرّب،<br className="desktop-break" /> وتبني أدوات ومشاريع تقدر تفتخر بيها.</p>
              <button className="primary-button" onClick={() => setActive('التعلّم')}>ابدأ رحلتك <ArrowLeft size={17} /></button>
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

          <section className="welcome-row">
            <div><span className="section-kicker">اكتشف إمكانياتك</span><h2>كل أدواتك في مكان واحد<span>.</span></h2><p>اختار نقطة البداية، والباقي هيتبني خطوة بخطوة.</p></div>
            <label className="search-box"><Search size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="ابحث في أقسام CODEVERSE..." /><kbd>⌕</kbd></label>
          </section>

          <section className="section-grid">
            {filteredSections.map(({ icon: Icon, title, description, tag, color }, index) => (
              <button className="feature-card" key={title} onClick={() => setActive(title)}>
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
            <div><strong>فكرتك تستحق إنها تتحول لكود.</strong><p>مساحة العمل الشخصية هتجمع مشاريعك وملاحظاتك وأكوادك في مكان واحد.</p></div>
            <button onClick={() => setActive('مساحة الأكواد')}>اكتشف مساحة العمل <ArrowLeft size={16} /></button>
          </section>

          <footer className="footer"><span>© 2026 CODEVERSE</span><span>MADE FOR CURIOUS MINDS <span className="footer-star">✦</span></span></footer>
        </div>
      </main>
    </div>
  )
}

export default App

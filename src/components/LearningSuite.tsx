import { isDue, normaliseCards, review, type CardState } from '../lib/spaced-repetition'
import '../styles/learning-suite.css'
import { useEffect, useMemo, useState } from 'react'
import { Activity, ArrowLeft, ArrowRight, BrainCircuit, Check, CheckCircle2, Clock3, Code2, Database, Download, GraduationCap, Network, ShieldCheck, Sparkles, Target, Trash2, Trophy, WifiOff } from 'lucide-react'
import AIAssistant, { type ChatMode } from './AIAssistant'
import type { ExamAttempt } from './ProgressCenter'
import { appStorage } from '../lib/appStorage'

type Props = { completedLessonIds: string[]; examHistory: ExamAttempt[]; activityDays: string[] }
type Tab = 'mentor' | 'review' | 'graph' | 'spaced' | 'dashboard' | 'offline'
type ReviewState = CardState
type Pack = { id: string; createdAt: number; bytes: number; courses: number; lessons: number; modules: number; questions: number; payload: unknown }

const cards = [
 {id:'html-semantic',topic:'HTML',question:'ما الفرق بين العنصر الدلالي والعنصر العام؟',answer:'العنصر الدلالي يصف معنى الجزء ووظيفته مثل main وnav وarticle. العنصر العام مثل div لا يضيف معنى دلاليًا بمفرده.'},
 {id:'css-cascade',topic:'CSS',question:'كيف تحسم CSS التعارض بين قاعدتين؟',answer:'بمقارنة الأهمية ثم المصدر والطبقة، وبعدها الخصوصية، ثم ترتيب الظهور عند التعادل. لا تختزل المسألة في قاعدة الأحدث دائمًا.'},
 {id:'js-scope',topic:'JavaScript',question:'ما الفرق الأساسي بين let وconst وvar؟',answer:'let وconst لهما نطاق كتلي، بينما var نطاقه دالي أو عام. const يمنع إعادة إسناد المتغير لكنه لا يجعل محتوى الكائن غير قابل للتغيير.'},
 {id:'http-request',topic:'HTTP',question:'ما الأجزاء الأساسية لطلب HTTP؟',answer:'سطر الطلب الذي يحدد الطريقة والمسار والإصدار، ثم الرؤوس، وقد يوجد جسم للطلب. التفاصيل تختلف حسب الطريقة والمحتوى.'},
 {id:'api-contract',topic:'APIs',question:'ما المقصود بعقد API؟',answer:'اتفاق موثق يحدد المسارات والطرق والمدخلات والمخرجات والمصادقة والأخطاء والسلوك المتوقع بين العميل والخادم.'},
 {id:'sql-key',topic:'Databases',question:'لماذا نستخدم المفتاح الأساسي؟',answer:'لتمييز كل سجل بصورة فريدة، ومنع التكرار غير المقصود، وتوفير مرجع ثابت للعلاقات مع الجداول الأخرى.'}
]
const nodes = [
 {id:'html',title:'HTML',group:'الواجهة',pre:[],next:['css','javascript'],detail:'بنية المحتوى والعناصر الدلالية والنماذج.'},
 {id:'css',title:'CSS',group:'الواجهة',pre:['html'],next:['javascript','react'],detail:'التنسيق والتخطيط والاستجابة وإتاحة الاستخدام.'},
 {id:'javascript',title:'JavaScript',group:'المنطق',pre:['html','css'],next:['typescript','apis','react'],detail:'المتغيرات والدوال والأحداث والبرمجة غير المتزامنة.'},
 {id:'typescript',title:'TypeScript',group:'المنطق',pre:['javascript'],next:['react'],detail:'أنواع ثابتة تساعد على اكتشاف أخطاء كثيرة قبل التشغيل.'},
 {id:'react',title:'React',group:'الواجهة',pre:['javascript','css'],next:['apis','testing'],detail:'المكونات والحالة والتأثيرات وإدارة واجهة المستخدم.'},
 {id:'apis',title:'HTTP & APIs',group:'الاتصال',pre:['javascript'],next:['backend','auth'],detail:'الطلبات والاستجابات والعقود وتبادل البيانات.'},
 {id:'backend',title:'Backend',group:'الخادم',pre:['apis'],next:['database','auth'],detail:'منطق الخادم والتحقق من المدخلات وإدارة الموارد.'},
 {id:'database',title:'Databases',group:'البيانات',pre:['backend'],next:['auth'],detail:'النمذجة والاستعلامات والعلاقات والفهارس والنسخ الاحتياطي.'},
 {id:'auth',title:'Authentication',group:'الأمان',pre:['apis','backend','database'],next:['security'],detail:'إثبات الهوية والجلسات والتفويض بأقل صلاحية.'},
 {id:'security',title:'Secure Development',group:'الأمان',pre:['auth'],next:['testing'],detail:'نمذجة التهديدات والتحقق من المدخلات وحماية الأسرار.'},
 {id:'testing',title:'Testing',group:'الجودة',pre:['react','security'],next:[],detail:'اختبارات الوحدات والتكامل وتجربة الاستخدام.'},
 {id:'git',title:'Git',group:'الأدوات',pre:[],next:['testing'],detail:'تاريخ التغييرات والفروع والدمج ومراجعة الشيفرة.'}
]
const readMastered=()=>{try{const v:unknown=JSON.parse(appStorage.getItem('codeverse-knowledge-mastered-v1')||'[]');return Array.isArray(v)?v.filter((x):x is string=>typeof x==='string'):[]}catch{return []}}
const readReviews=():Record<string,ReviewState>=>{try{return normaliseCards(JSON.parse(appStorage.getItem('codeverse-spaced-repetition-v1')||'{}'))}catch{return {}}}
const openDb=()=>new Promise<IDBDatabase>((resolve,reject)=>{const r=indexedDB.open('codeverse-learning-packs-v1',1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains('packs'))r.result.createObjectStore('packs',{keyPath:'id'})};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})
const savePack=async(pack:Pack)=>{const db=await openDb();await new Promise<void>((resolve,reject)=>{const tx=db.transaction('packs','readwrite');tx.objectStore('packs').put(pack);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error)});db.close()}
const loadPack=async()=>{const db=await openDb();const value=await new Promise<Pack|undefined>((resolve,reject)=>{const r=db.transaction('packs','readonly').objectStore('packs').get('core');r.onsuccess=()=>resolve(r.result as Pack|undefined);r.onerror=()=>reject(r.error)});db.close();return value}
const deletePack=async()=>{const db=await openDb();await new Promise<void>((resolve,reject)=>{const tx=db.transaction('packs','readwrite');tx.objectStore('packs').delete('core');tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error)});db.close()}

export default function LearningSuite({completedLessonIds,examHistory,activityDays}:Props){
 const [tab,setTab]=useState<Tab>('mentor')
 const [reviewLevel,setReviewLevel]=useState<'beginner'|'professional'>('beginner')
 const [selectedNode,setSelectedNode]=useState('javascript')
 const [mastered,setMastered]=useState<string[]>(readMastered)
 const [reviewState,setReviewState]=useState<Record<string,ReviewState>>(readReviews)
 const [showAnswer,setShowAnswer]=useState(false)
 const [confirmReset,setConfirmReset]=useState(false)
 const [pack,setPack]=useState<Pack|null>(null)
 const [busy,setBusy]=useState(false)
 const [progress,setProgress]=useState(0)
 const [message,setMessage]=useState('')
 const [error,setError]=useState('')
 const [weakQuestionContext,setWeakQuestionContext]=useState('')
 useEffect(()=>{try{appStorage.setItem('codeverse-knowledge-mastered-v1',JSON.stringify(mastered))}catch{}},[mastered])
 useEffect(()=>{try{appStorage.setItem('codeverse-spaced-repetition-v1',JSON.stringify(reviewState))}catch{}},[reviewState])
 useEffect(()=>{void loadPack().then(value=>setPack(value??null)).catch(()=>setError('تعذر قراءة الحزمة المحلية.'))},[])
 useEffect(()=>{
  let active=true
  const wrong=examHistory.slice(0,5).flatMap(attempt=>attempt.wrongQuestionIds??[])
  const counts=new Map<string,number>()
  wrong.forEach(id=>counts.set(id,(counts.get(id)??0)+1))
  void import('../data/full-assessment-bank').then(async ({loadAssessmentQuestions})=>{
   const assessmentQuestions=await loadAssessmentQuestions()
   if(!active)return
   const repeated=Array.from(counts.entries()).filter(([,count])=>count>=2).sort((a,b)=>b[1]-a[1]).slice(0,5)
   const selected=repeated.length?repeated: Array.from(counts.entries()).sort((a,b)=>b[1]-a[1]).slice(0,5)
   setWeakQuestionContext(selected.map(([id,count])=>{const question=assessmentQuestions.find(item=>item.id===id);return question?question.question+' (تكرار الخطأ: '+count+')':''}).filter(Boolean).join(' | '))
  }).catch(()=>{if(active)setWeakQuestionContext('')})
  return ()=>{active=false}
 },[examHistory])
 const due=useMemo(()=>cards.filter(c=>isDue(reviewState[c.id],Date.now())),[reviewState])
 const activeCard=due[0]
 const selected=nodes.find(n=>n.id===selectedNode)||nodes[0]
 const mentorContext='الدروس المكتملة: '+completedLessonIds.length+'. آخر نتائج الاختبارات: '+(examHistory.slice(0,5).map(a=>a.score+'/'+a.total).join('، ')||'لا توجد محاولات')+'. أيام النشاط: '+activityDays.length+'. المفاهيم التي علّمها المتعلم كمتقنة: '+(mastered.join(', ')||'لم يحدد بعد')+'. أسئلة ظهرت فيها أخطاء متكررة: '+(weakQuestionContext||'لا توجد بيانات كافية بعد')+'. بطاقات مراجعة مستحقة: '+due.length+'. استخدمها كمؤشرات محدودة لا كحكم نهائي.'
 const average=examHistory.length?Math.round(examHistory.reduce((n,a)=>n+a.score/Math.max(1,a.total),0)/examHistory.length*100):0
 const gradeCard=(grade:'again'|'hard'|'good'|'easy')=>{if(!activeCard)return;setReviewState(current=>({...current,[activeCard.id]:review(current[activeCard.id],grade,Date.now())}));setShowAnswer(false)}
 const downloadPack=async()=>{if(busy)return;setBusy(true);setProgress(5);setError('');setMessage('');try{const curriculum=await import('../data/full-curriculum');setProgress(35);const library=await import('../data/course-library');setProgress(60);const bank=await import('../data/full-assessment-bank');const assessment=await bank.loadAssessmentQuestions();setProgress(82);const payload={curriculum:curriculum.languageCourses,library:library.courseLibraryById,assessment};const serialized=JSON.stringify(payload);const bytes=new Blob([serialized]).size;if(bytes>45*1024*1024)throw new Error('حجم المحتوى تجاوز الحد الآمن للحزمة المحلية (45 MB).');const lessons=curriculum.languageCourses.reduce((n,c)=>n+c.lessons.length,0);const saved:Pack={id:'core',createdAt:Date.now(),bytes,courses:curriculum.languageCourses.length,lessons,modules:Object.values(library.courseLibraryById).reduce((n,c)=>n+c.modules.length,0),questions:assessment.length,payload};await savePack(saved);setPack(saved);setProgress(100);setMessage('تم حفظ المحتوى في IndexedDB. كما تم تحميل وحدات البيانات، وسيحاول Service Worker الاحتفاظ بملفاتها محليًا عند دعم المتصفح.')}catch(e){setError(e instanceof Error?e.message:'فشل تجهيز الحزمة.')}finally{setBusy(false)}}
 const tabs:{id:Tab;label:string;icon:typeof BrainCircuit}[]=[{id:'mentor',label:'AI Mentor',icon:BrainCircuit},{id:'review',label:'مراجع الأكواد',icon:Code2},{id:'graph',label:'خريطة المعرفة',icon:Network},{id:'spaced',label:'المراجعة الذكية',icon:Clock3},{id:'dashboard',label:'لوحة المعرفة',icon:Activity},{id:'offline',label:'التعلم دون إنترنت',icon:WifiOff}]
 const mode:ChatMode=tab==='review'?(reviewLevel==='beginner'?'code-review-beginner':'code-review-professional'):'mentor'
 return <section className="learning-suite">
  <header className="learning-suite-head"><div><span className="section-kicker">LEARNING INTELLIGENCE</span><h2>مركز التعلم الذكي</h2><p>مساعد تعليمي ومراجع كود وخريطة مفاهيم ومراجعة متباعدة ولوحة تقدم.</p></div><div className="learning-suite-badge"><Sparkles size={16}/> مسار تعلّم متصل</div></header>
  <nav className="learning-suite-tabs" aria-label="أدوات التعلم الذكي">{tabs.map(item=><button key={item.id} type="button" className={tab===item.id?'active':''} aria-pressed={tab===item.id} onClick={()=>setTab(item.id)}><item.icon size={16}/><span>{item.label}</span></button>)}</nav>
  {(tab==='mentor'||tab==='review')&&<div className="learning-assistant-wrap">
   {tab==='review'&&<div className="review-level-switch"><div><strong>مستوى المراجعة</strong><small>اختر عمق التحليل المناسب.</small></div><div><button type="button" className={reviewLevel==='beginner'?'active':''} onClick={()=>setReviewLevel('beginner')}>Beginner Review</button><button type="button" className={reviewLevel==='professional'?'active':''} onClick={()=>setReviewLevel('professional')}>Professional Review</button></div></div>}
   <AIAssistant key={tab+mode} storageKey={'learning-'+tab} initialMode={mode} workspaceContext={tab==='mentor'?mentorContext:'راجع الكود المرفق داخل نطاق CODEVERSE. اطلب الكود إذا لم يكن موجودًا، ولا تدّع تشغيله.'} heading={tab==='review'?'AI Code Reviewer':'CODEVERSE AI Mentor'} description={tab==='review'?'ارفق الكود أو الصقه واختر مستوى المراجعة.':'مدرس يشرح المفاهيم بطرق مختلفة ويختبر فهمك. بيبني شرحه على القسم اللي فاتحه، مش على سجل تقدمك.'}/>
  </div>}
  {tab==='graph'&&<section className="knowledge-graph-panel">
   <div className="knowledge-graph-intro"><div><span className="section-kicker">CONCEPT DEPENDENCIES</span><h3>شبكة المفاهيم التقنية</h3><p>اختر مفهومًا لعرض متطلباته السابقة وما يفتحه من موضوعات. علّمه كمتقن بعد أن تستطيع شرحه وتطبيقه.</p></div><div className="knowledge-graph-count"><strong>{mastered.length}</strong><small>مفهوم متقن ذاتيًا</small></div></div>
   <div className="knowledge-graph-grid">{nodes.map((node,index)=><button type="button" key={node.id} onClick={()=>setSelectedNode(node.id)} className={'knowledge-node '+(selectedNode===node.id?'selected ':'')+(mastered.includes(node.id)?'mastered':'')}><span>{String(index+1).padStart(2,'0')}</span><strong>{node.title}</strong><small>{node.group}</small>{mastered.includes(node.id)&&<CheckCircle2 size={14}/>}</button>)}</div>
   <article className="knowledge-node-detail"><span className="section-kicker">SELECTED CONCEPT</span><h3>{selected.title}</h3><p>{selected.detail}</p><div className="knowledge-relations"><div><strong>المتطلبات السابقة</strong>{selected.pre.length?selected.pre.map(id=><button key={id} onClick={()=>setSelectedNode(id)}>{nodes.find(n=>n.id===id)?.title}<ArrowRight size={12}/></button>):<small>لا توجد متطلبات محددة.</small>}</div><div><strong>يفتح الطريق إلى</strong>{selected.next.length?selected.next.map(id=><button key={id} onClick={()=>setSelectedNode(id)}>{nodes.find(n=>n.id===id)?.title}<ArrowLeft size={12}/></button>):<small>نهاية هذا المسار في الخريطة.</small>}</div></div><button type="button" className="learning-primary" onClick={()=>setMastered(current=>current.includes(selected.id)?current.filter(id=>id!==selected.id):[...current,selected.id])}>{mastered.includes(selected.id)?'إلغاء علامة الإتقان':'علّم المفهوم كمتقن'} <Check size={15}/></button></article>
   <p className="learning-note">الخريطة نموذج للعلاقات الشائعة وليست شرطًا صارمًا لكل مشروع؛ قد تختلف المتطلبات حسب التقنية.</p>
  </section>}
  {tab==='spaced'&&<section className="spaced-panel">
   <div className="knowledge-graph-intro"><div><span className="section-kicker">SPACED REPETITION</span><h3>مراجعتك المستحقة</h3><p>راجع البطاقة ثم قيّم سهولة تذكّرها. المواعيد تحفظ على هذا الجهاز.</p></div><div className="knowledge-graph-count"><strong>{due.length}</strong><small>بطاقة مستحقة</small></div></div>
   {activeCard?<article className="spaced-card"><div className="spaced-card-meta"><span>{activeCard.topic}</span><small>بطاقة من {due.length}</small></div><h3>{activeCard.question}</h3>{showAnswer?<div className="spaced-answer"><strong>الإجابة</strong><p>{activeCard.answer}</p></div>:<button type="button" className="learning-primary" onClick={()=>setShowAnswer(true)}>اعرض الإجابة</button>}{showAnswer&&<div className="spaced-grades"><button onClick={()=>gradeCard('again')}>مرة أخرى · يوم</button><button onClick={()=>gradeCard('hard')}>صعبة · يومان</button><button onClick={()=>gradeCard('good')}>جيدة · 5 أيام</button><button onClick={()=>gradeCard('easy')}>سهلة · 12 يومًا</button></div>}</article>:<div className="learning-empty"><CheckCircle2 size={25}/><strong>لا توجد بطاقات مستحقة الآن</strong><p>عد لاحقًا عندما يحين موعد المراجعة.</p>{confirmReset?<div className="spaced-confirm" role="alertdialog" aria-label="تأكيد إعادة الجدولة"><span>كل مواعيد المراجعة هترجع للصفر. متأكد؟</span><button onClick={()=>{setReviewState({});setConfirmReset(false)}}>أيوة، جدولها تاني</button><button onClick={()=>setConfirmReset(false)}>لا، سيبها</button></div>:<button onClick={()=>setConfirmReset(true)}>إعادة جدولة البطاقات</button>}</div>}
   <div className="spaced-list">{cards.map(card=><div key={card.id}><span>{card.topic}</span><strong>{card.question}</strong><small>{reviewState[card.id]?'المراجعات: '+reviewState[card.id].reviews+(reviewState[card.id].lapses?' · نسيتها '+reviewState[card.id].lapses+' مرة':'')+' · الموعد: '+new Date(reviewState[card.id].dueAt).toLocaleDateString('ar-EG'):'لم تتم المراجعة بعد'}</small></div>)}</div>
  </section>}
  {tab==='dashboard'&&<section className="knowledge-dashboard">
   <div className="knowledge-graph-intro"><div><span className="section-kicker">LEARNING ANALYTICS</span><h3>مؤشرات التقدم</h3><p>بيانات محلية مسجلة، وليست قياسًا كاملًا للمعرفة.</p></div><div className="knowledge-graph-count"><strong>{average}%</strong><small>متوسط نتائج الاختبارات</small></div></div>
   <div className="knowledge-stats"><article><GraduationCap/><strong>{completedLessonIds.length}</strong><span>درس مكتمل</span></article><article><Trophy/><strong>{examHistory.length}</strong><span>اختبار مسجل</span></article><article><Activity/><strong>{activityDays.length}</strong><span>يوم نشاط</span></article><article><BrainCircuit/><strong>{mastered.length}</strong><span>مفهوم متقن ذاتيًا</span></article></div>
   <div className="dashboard-chart"><div className="dashboard-chart-head"><strong>نتائج آخر الاختبارات</strong><small>النسبة المئوية · الأحدث يمينًا</small></div><div className="dashboard-bars">{examHistory.slice(0,8).reverse().length?examHistory.slice(0,8).reverse().map((attempt,index)=><div key={attempt.id} title={attempt.score+'/'+attempt.total}><span style={{height:Math.max(4,attempt.score/Math.max(1,attempt.total)*100)+'%'}}/><small>{index+1}</small></div>):<p>أكمل اختبارًا حتى يظهر تطور النتائج هنا.</p>}</div></div>
   <div className="dashboard-recommendation"><Target size={17}/><div><strong>الخطوة المقترحة</strong><p>{due.length?'ابدأ بمراجعة '+due.length+' بطاقة مستحقة قبل درس جديد.':completedLessonIds.length?'اختر مفهومًا من الخريطة واشرحه دون الرجوع للمصدر.':'ابدأ بأول درس وسجّل تقدمك؛ ستظهر المؤشرات مع الاستخدام.'}</p></div></div>
  </section>}
  {tab==='offline'&&<section className="offline-pack-panel">
   <div className="knowledge-graph-intro"><div><span className="section-kicker">OFFLINE LEARNING ENGINE</span><h3>حزمة التعلم الأساسية</h3><p>حفظ المناهج ومكتبتها وبنك الأسئلة محليًا. لا تشمل ملفات PDF الخارجية أو خدمات الذكاء الاصطناعي.</p></div><div className="knowledge-graph-count"><Database size={20}/><small>IndexedDB</small></div></div>
   <div className="offline-pack-content"><div className="offline-pack-icon"><Download size={23}/></div><div><strong>{pack?'الحزمة محفوظة على هذا الجهاز':'لا توجد حزمة محلية بعد'}</strong><p>{pack?pack.courses+' مسار · '+pack.lessons+' درس · '+pack.modules+' وحدة · '+pack.questions+' سؤال':'تتضمن المحتوى النصي والبيانات التعليمية التي يحمّلها CODEVERSE عند فتح الأكاديمية.'}</p>{pack&&<small>{(pack.bytes/1024/1024).toFixed(2)} MB · آخر تحديث {new Date(pack.createdAt).toLocaleString('ar-EG')}</small>}</div></div>
   {busy&&<div className="offline-progress"><div><span>تجهيز المحتوى</span><strong>{progress}%</strong></div><i><b style={{width:progress+'%'}}/></i></div>}
   <div className="offline-pack-actions"><button type="button" className="learning-primary" onClick={()=>void downloadPack()} disabled={busy}><Download size={15}/>{busy?'جارٍ التحميل...':pack?'تحديث الحزمة':'تحميل الحزمة'}</button>{pack&&<button type="button" className="learning-danger" onClick={()=>void deletePack().then(()=>{setPack(null);setMessage('تم حذف الحزمة المحلية.')}).catch(()=>setError('تعذر حذف الحزمة.'))} disabled={busy}><Trash2 size={15}/> حذف الحزمة</button>}</div>
   {message&&<p className="offline-message" role="status">{message}</p>}{error&&<p className="offline-error" role="alert">{error}</p>}
   <div className="learning-note"><ShieldCheck size={15}/> الحزمة محفوظة في IndexedDB. بقاء ملفات JavaScript المساعدة يعتمد على مساحة المتصفح وسياسة التخزين؛ قد يمسح النظام البيانات عند ضغط المساحة. اختبر وضع الطيران على جهازك قبل الاعتماد عليها.</div>
  </section>}
 </section>
}

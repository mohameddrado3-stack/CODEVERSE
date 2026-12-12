import '../styles/build-labs.css'
import { useEffect, useState } from 'react'
import { Activity, AlertTriangle, ArrowRight, Check, CheckCircle2, Code2, GitBranch, GitCommit, GitMerge, Play, Plus, RotateCcw, ShieldCheck, Terminal } from 'lucide-react'

type Tab='sandbox'|'projects'|'debugger'|'git'
type Template={id:string;title:string;description:string;language:string;fileName:string;code:string;steps:string[]}
type Commit={id:string;message:string;parent:string|null;branch:string;createdAt:number}
type GitState={commits:Commit[];branches:Record<string,string>;currentBranch:string;conflict:boolean}

const templates:Template[]=[
{id:'todo',title:'تطبيق مهام',description:'واجهة قائمة مهام مع إضافة العناصر وتغيير حالتها.',language:'HTML',fileName:'index.html',code:"<!doctype html><html lang=\"ar\" dir=\"rtl\"><meta charset=\"UTF-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>قائمة المهام</title><style>body{font:16px system-ui;background:#0b1725;color:#eef8f6;padding:24px}main{max-width:520px;margin:auto;background:#14283a;padding:24px;border-radius:16px}form{display:flex;gap:8px}input{flex:1;min-width:0;padding:10px}button{padding:10px;border:0;border-radius:8px;background:#79ead5}li{padding:8px;cursor:pointer}li.done{text-decoration:line-through;opacity:.6}</style><main><h1>مهامي</h1><form id=\"form\"><input id=\"task\" placeholder=\"مهمة جديدة\" required><button>إضافة</button></form><ul id=\"list\"></ul></main><script>const form=document.querySelector(\"#form\"),input=document.querySelector(\"#task\"),list=document.querySelector(\"#list\");form.addEventListener(\"submit\",event=>{event.preventDefault();const text=input.value.trim();if(!text)return;const item=document.createElement(\"li\");item.textContent=text;item.addEventListener(\"click\",()=>item.classList.toggle(\"done\"));list.append(item);input.value=\"\";input.focus()});</script></html>",steps:['حدد البيانات التي تمثل المهمة','أنشئ نموذج إدخال يتحقق من النص','أضف المهمة إلى القائمة','أضف إمكانية إكمال المهمة','اختبر الإدخال الفارغ والتكرار']},
{id:'calculator',title:'آلة حاسبة',description:'آلة حاسبة تعليمية بعمليات أساسية والتحقق من المدخلات.',language:'JavaScript',fileName:'main.js',code:'function calculate(a, operator, b) {\n  if (!Number.isFinite(a) || !Number.isFinite(b)) {\n    throw new TypeError("الأرقام يجب أن تكون صالحة");\n  }\n  if (operator === "+") return a + b;\n  if (operator === "-") return a - b;\n  if (operator === "*") return a * b;\n  if (operator === "/") {\n    if (b === 0) throw new RangeError("لا يمكن القسمة على صفر");\n    return a / b;\n  }\n  throw new Error("عملية غير مدعومة");\n}\n\nconsole.log(calculate(12, "*", 4));',steps:['حدد العمليات المطلوبة','تحقق من نوع الأرقام','نفذ الجمع والطرح','نفذ الضرب والقسمة','اختبر القسمة على صفر والعملية غير المدعومة']},
{id:'login-demo',title:'نموذج دخول تجريبي',description:'واجهة محلية توضح التحقق من المدخلات دون حسابات حقيقية أو تخزين كلمات مرور.',language:'JavaScript',fileName:'validation.js',code:'function validateLoginInput(username, password) {\n  const errors = [];\n  if (username.trim().length < 3) errors.push("اسم المستخدم قصير");\n  if (password.length < 8) errors.push("كلمة المرور التجريبية قصيرة");\n  return { valid: errors.length === 0, errors };\n}\n\nconsole.log(validateLoginInput("student", "demo-only"));',steps:['افهم الفرق بين التحقق والمصادقة','تحقق من وجود اسم مستخدم','تحقق من طول كلمة المرور دون تسجيلها','اعرض أخطاء واضحة','ناقش لماذا لا يكفي التحقق داخل المتصفح وحده']}
]
const initialGit:GitState={commits:[{id:'c1',message:'Initial project',parent:null,branch:'main',createdAt:Date.now()-300000},{id:'c2',message:'Add README',parent:'c1',branch:'main',createdAt:Date.now()-200000}],branches:{main:'c2'},currentBranch:'main',conflict:false}
const readGit=():GitState=>{try{const value:unknown=JSON.parse(localStorage.getItem('codeverse-git-lab-v1')||'null');if(value&&typeof value==='object'&&'commits'in value&&'branches'in value&&'currentBranch'in value)return value as GitState}catch{}return initialGit}

export default function BuildLabs({onOpenInStudio}:{onOpenInStudio:(language:string,fileName:string,code:string)=>void}){
 const [tab,setTab]=useState<Tab>('sandbox')
 const [code,setCode]=useState('console.log("Hello from CODEVERSE");\nconst total = [2, 4, 6].reduce((sum, value) => sum + value, 0);\nconsole.log("total:", total);')
 const [output,setOutput]=useState<string[]>([])
 const [sandboxError,setSandboxError]=useState('')
 const [running,setRunning]=useState(false)
 const [templateId,setTemplateId]=useState('todo')
 const [completedSteps,setCompletedSteps]=useState<string[]>([])
 const [debugLimit,setDebugLimit]=useState(4)
 const [debugIndex,setDebugIndex]=useState(-1)
 const [git,setGit]=useState<GitState>(readGit)
 const [commitMessage,setCommitMessage]=useState('')
 const [branchName,setBranchName]=useState('')
 const [gitNotice,setGitNotice]=useState('')
 const template=templates.find(item=>item.id===templateId)||templates[0]
 useEffect(()=>{try{localStorage.setItem('codeverse-git-lab-v1',JSON.stringify(git))}catch{}},[git])

 const runSandbox=()=>{
  if(running)return
  setRunning(true);setOutput([]);setSandboxError('')
  const iframe=document.createElement('iframe')
  iframe.setAttribute('sandbox','allow-scripts')
  iframe.setAttribute('title','CODEVERSE isolated JavaScript sandbox')
  iframe.style.cssText='position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;left:-10px;top:-10px'
  const safeCode=JSON.stringify(code.slice(0,12000)).replace(/</g,'\\u003c')
  iframe.srcdoc='<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; worker-src blob:; connect-src \'none\'; img-src data:; style-src \'unsafe-inline\'"><script>const send=(type,value)=>parent.postMessage({source:"codeverse-sandbox",type,value:String(value).slice(0,3000)},"*");try{const source="self.console={log:(...args)=>postMessage({type:\\"log\\",value:args.map(x=>typeof x===\\"object\\"?JSON.stringify(x):String(x)).join(\\" \\")}),error:(...args)=>postMessage({type:\\"error\\",value:args.join(\\" \\")})};try{"+'+safeCode+'+"}catch(e){postMessage({type:\\"error\\",value:e.message})}postMessage({type:\\"done\\",value:\\"Execution finished\\"});";const blob=new Blob([source],{type:"text/javascript"});const workerUrl=URL.createObjectURL(blob);const worker=new Worker(workerUrl);const stop=()=>{worker.terminate();URL.revokeObjectURL(workerUrl)};const timeout=setTimeout(()=>{stop();send("timeout","Execution stopped after 2.5 seconds")},2500);worker.onmessage=e=>{send(e.data.type,e.data.value);if(e.data.type==="done"){clearTimeout(timeout);stop()}};worker.onerror=e=>{clearTimeout(timeout);send("error",e.message);stop()}}catch(e){send("error",e.message)}</script>'
  const listener=(event:MessageEvent)=>{if(event.source!==iframe.contentWindow||event.data?.source!=='codeverse-sandbox')return;if(event.data.type==='log')setOutput(current=>[...current,event.data.value].slice(-30));if(event.data.type==='error')setSandboxError(String(event.data.value));if(event.data.type==='timeout'){setSandboxError(String(event.data.value));setRunning(false);window.removeEventListener('message',listener);iframe.remove()}if(event.data.type==='done'){setRunning(false);window.removeEventListener('message',listener);iframe.remove()}}
  window.addEventListener('message',listener);document.body.append(iframe)
  window.setTimeout(()=>{if(iframe.isConnected){window.removeEventListener('message',listener);iframe.remove();setSandboxError('انتهت مهلة التشغيل بعد 3 ثوانٍ. أوقفنا بيئة التجربة.');setRunning(false)}},3000)
 }
 const toggleStep=(step:string)=>setCompletedSteps(current=>current.includes(step)?current.filter(x=>x!==step):[...current,step])
 const addCommit=()=>{
  const message=commitMessage.trim();if(!message){setGitNotice('اكتب وصفًا للتغيير أولًا.');return}
  const id='c'+(git.commits.length+1)
  const commit:Commit={id,message,parent:git.branches[git.currentBranch]||null,branch:git.currentBranch,createdAt:Date.now()}
  setGit(current=>({...current,commits:[...current.commits,commit],branches:{...current.branches,[current.currentBranch]:id},conflict:false}))
  setCommitMessage('');setGitNotice('تم إنشاء commit تجريبي داخل المحاكاة.')
 }
 const createBranch=()=>{
  const name=branchName.trim().replace(/[^a-zA-Z0-9/_-]/g,'-').slice(0,32)
  if(!name||git.branches[name]){setGitNotice('اسم الفرع غير صالح أو موجود بالفعل.');return}
  setGit(current=>({...current,branches:{...current.branches,[name]:current.branches[current.currentBranch]},currentBranch:name}))
  setBranchName('');setGitNotice('تم إنشاء الفرع التجريبي والتحويل إليه.')
 }
 const mergeBranch=(name:string)=>{
  if(name===git.currentBranch)return
  const currentHead=git.branches[git.currentBranch],otherHead=git.branches[name]
  if(!currentHead||!otherHead)return
  const conflict=name==='feature/conflict'
  if(conflict){setGit(current=>({...current,conflict:true}));setGitNotice('محاكاة تعارض: عدّل الملف التجريبي واختر الاحتفاظ بنسخة الفرع الحالي أو الوارد.');return}
  const id='c'+(git.commits.length+1)
  const commit:Commit={id,message:'Merge '+name+' into '+git.currentBranch,parent:currentHead,branch:git.currentBranch,createdAt:Date.now()}
  setGit(current=>({...current,commits:[...current.commits,commit],branches:{...current.branches,[current.currentBranch]:id}}));setGitNotice('تم إنشاء merge commit تجريبي.')
 }
 const resolveConflict=(choice:'ours'|'theirs')=>{
  const id='c'+(git.commits.length+1)
  const commit:Commit={id,message:'Resolve simulated conflict: '+choice,parent:git.branches[git.currentBranch]||null,branch:git.currentBranch,createdAt:Date.now()}
  setGit(current=>({...current,commits:[...current.commits,commit],branches:{...current.branches,[current.currentBranch]:id},conflict:false}));setGitNotice('تم تسجيل قرار حل التعارض في التاريخ.')
 }
 const resetGit=()=>{setGit(initialGit);setGitNotice('أعيدت المحاكاة إلى الحالة الابتدائية.')}

 return <section className="build-labs">
  <header className="build-labs-head"><div><span className="section-kicker">CODEVERSE BUILD WORKBENCH</span><h2>مختبر البناء والتجربة</h2><p>بيئات تدريب محلية ومحاكاة تعليمية منفصلة عن ملفات التطبيق.</p></div><span className="build-safe-badge"><ShieldCheck size={15}/> Local training</span></header>
  <nav className="build-labs-tabs" aria-label="مختبرات البرمجة">{[{id:'sandbox',label:'Sandbox',icon:Terminal},{id:'projects',label:'Project Builder',icon:Code2},{id:'debugger',label:'Visual Debugger',icon:Activity},{id:'git',label:'Git Lab',icon:GitBranch}].map(item=><button type="button" key={item.id} className={tab===item.id?'active':''} onClick={()=>setTab(item.id as Tab)}><item.icon size={16}/>{item.label}</button>)}</nav>
  {tab==='sandbox'&&<section className="build-lab-panel">
   <div className="build-panel-heading"><div><span className="section-kicker">ISOLATED JAVASCRIPT</span><h3>بيئة تشغيل معزولة</h3><p>JavaScript فقط في هذه النسخة. التشغيل داخل iframe مع sandbox ومنع اتصالات الشبكة وسياسة CSP ومهلة زمنية.</p></div><span className="build-local-tag">بدون خادم</span></div>
   <label className="build-code-label">JavaScript editor<textarea dir="ltr" spellCheck={false} maxLength={12000} value={code} onChange={e=>setCode(e.target.value)}/></label>
   <div className="build-actions"><button type="button" className="build-primary" onClick={runSandbox} disabled={running||!code.trim()}><Play size={15}/>{running?'جارٍ التشغيل...':'تشغيل الكود'}</button><button type="button" className="build-secondary" onClick={()=>{setCode('');setOutput([]);setSandboxError('')}}><RotateCcw size={14}/> مسح</button></div>
   <div className="build-console"><div><Terminal size={14}/> Console <small>{output.length} output</small></div>{output.map((line,index)=><pre key={index}>{line}</pre>)}{sandboxError&&<p className="build-error" role="alert">{sandboxError}</p>}{!output.length&&!sandboxError&&<p>نتائج console.log ستظهر هنا.</p>}</div>
   <p className="build-safety-note"><ShieldCheck size={14}/> لا تستخدم التجربة مع أكواد غير موثوقة. العزل يقلل الصلاحيات لكنه ليس بديلًا عن بيئة تشغيل احترافية أو ضمانًا مطلقًا.</p>
  </section>}
  {tab==='projects'&&<section className="build-lab-panel">
   <div className="build-panel-heading"><div><span className="section-kicker">GUIDED PROJECTS</span><h3>من الفكرة إلى مشروع قابل للبناء</h3><p>اختر قالبًا، نفّذ المراحل، ثم افتح نقطة البداية في المحرر الرئيسي.</p></div><span className="build-local-tag">{completedSteps.length}/{template.steps.length} مراحل</span></div>
   <div className="build-template-grid">{templates.map(item=><button type="button" key={item.id} className={templateId===item.id?'selected':''} onClick={()=>{setTemplateId(item.id);setCompletedSteps([])}}><strong>{item.title}</strong><small>{item.description}</small></button>)}</div>
   <div className="build-project-progress"><span>تقدم المشروع</span><strong>{Math.round(completedSteps.length/template.steps.length*100)}%</strong><i><b style={{width:(completedSteps.length/template.steps.length*100)+'%'}}/></i></div>
   <ol className="build-project-steps">{template.steps.map((step,index)=><li key={step}><button type="button" onClick={()=>toggleStep(step)} className={completedSteps.includes(step)?'done':''}><span>{completedSteps.includes(step)?<Check size={14}/>:index+1}</span><strong>{step}</strong></button></li>)}</ol>
   <div className="build-project-actions"><button type="button" className="build-primary" onClick={()=>onOpenInStudio(template.language,template.fileName,template.code)}><Code2 size={15}/> فتح في المحرر</button><button type="button" className="build-secondary" onClick={()=>setCompletedSteps([])}><RotateCcw size={14}/> إعادة المراحل</button></div>
  </section>}
  {tab==='debugger'&&<section className="build-lab-panel">
   <div className="build-panel-heading"><div><span className="section-kicker">STEP EXECUTION TRACE</span><h3>مصحح أخطاء مرئي</h3><p>تتبّع حلقة جمع قيم مصفوفة. خطوة بخطوة، مع قيمة الفهرس والمجموع الحالي.</p></div><span className="build-local-tag">5 خطوات أساسية</span></div>
   <div className="debugger-code" dir="ltr"><div><span>01</span> const values = [3, 6, 9, 12];</div><div><span>02</span> let total = 0;</div><div className={debugIndex>=0&&debugIndex<debugLimit?'active':''}><span>03</span> for (let i = 0; i &lt; values.length; i++) {'{'}</div><div className={debugIndex>=0&&debugIndex<debugLimit?'active indent':''}><span>04</span> total += values[i];</div><div className={debugIndex>=0&&debugIndex<debugLimit?'active indent':''}><span>05</span> console.log(i, values[i], total);</div><div><span>06</span> {'}'}</div><div className={debugIndex>=debugLimit?'active':''}><span>07</span> console.log("sum", total);</div></div>
   <div className="debugger-controls"><label>عدد القيم<input type="range" min="1" max="4" value={debugLimit} onChange={e=>{setDebugLimit(Number(e.target.value));setDebugIndex(-1)}}/><strong>{debugLimit}</strong></label><div><button type="button" className="build-secondary" onClick={()=>setDebugIndex(-1)}><RotateCcw size={14}/> البداية</button><button type="button" className="build-primary" onClick={()=>setDebugIndex(current=>Math.min(debugLimit,current+1))} disabled={debugIndex>=debugLimit}><ArrowRight size={14}/> الخطوة التالية</button></div></div>
   <div className="debugger-state"><div><small>i</small><strong>{debugIndex<0?'—':debugIndex>=debugLimit?'انتهت':debugIndex}</strong></div><div><small>values[i]</small><strong>{debugIndex<0||debugIndex>=debugLimit?'—':[3,6,9,12][debugIndex]}</strong></div><div><small>total</small><strong>{debugIndex<0?0:[3,9,18,30].slice(0,debugIndex+1).at(-1)??0}</strong></div><div><small>الحالة</small><strong>{debugIndex<0?'جاهز':debugIndex>=debugLimit?'مكتمل':'تنفيذ الحلقة'}</strong></div></div>
   <p className="build-safety-note">هذا متتبع تعليمي لحلقة محددة، وليس مصحح JavaScript عامًا. سيتم توسيع دعم الشروط والدوال والمصفوفات تدريجيًا.</p>
  </section>}
  {tab==='git'&&<section className="build-lab-panel">
   <div className="build-panel-heading"><div><span className="section-kicker">VERSION CONTROL SIMULATOR</span><h3>مختبر Git</h3><p>محاكاة محلية للمستودعات والفروع والالتزامات والدمج والتعارضات. لا تتصل بـ GitHub.</p></div><span className="build-local-tag">{git.currentBranch}</span></div>
   <div className="git-current-branch"><GitBranch size={16}/><span>الفرع الحالي</span><strong>{git.currentBranch}</strong></div>
   <div className="git-create-row"><input value={commitMessage} onChange={e=>setCommitMessage(e.target.value)} maxLength={100} placeholder="وصف commit..."/><button type="button" className="build-primary" onClick={addCommit}><GitCommit size={14}/> Commit</button></div>
   <div className="git-create-row"><input value={branchName} onChange={e=>setBranchName(e.target.value)} maxLength={32} placeholder="اسم فرع جديد..."/><button type="button" className="build-secondary" onClick={createBranch}><Plus size={14}/> Branch</button></div>
   <div className="git-branches"><strong>الفروع</strong>{Object.entries(git.branches).map(([name,head])=><div key={name}><button type="button" className={git.currentBranch===name?'active':''} onClick={()=>setGit(current=>({...current,currentBranch:name}))}><GitBranch size={13}/>{name}</button><small>{head}</small>{name!=='main'&&<button type="button" className="git-merge-button" onClick={()=>mergeBranch(name)}><GitMerge size={13}/> Merge</button>}</div>)}</div>
   {git.conflict&&<div className="git-conflict" role="alert"><AlertTriangle size={16}/><div><strong>تعارض دمج تدريبي</strong><p>تغيّر السطر نفسه في الفرعين. اختر النسخة التي تريد الاحتفاظ بها لتسجيل قرار الحل.</p><div><button onClick={()=>resolveConflict('ours')}>استخدم نسخة الفرع الحالي</button><button onClick={()=>resolveConflict('theirs')}>استخدم النسخة الواردة</button></div></div></div>}
   <div className="git-history"><strong>سجل الالتزامات</strong>{[...git.commits].reverse().map(commit=><article key={commit.id}><GitCommit size={15}/><div><strong>{commit.message}</strong><small>{commit.id} · {commit.branch}</small></div><time>{new Date(commit.createdAt).toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit'})}</time></article>)}</div>
   {gitNotice&&<p className="git-notice" role="status">{gitNotice}</p>}
   <button type="button" className="build-secondary" onClick={resetGit}><RotateCcw size={14}/> إعادة ضبط المحاكاة</button>
  </section>}
 </section>
}

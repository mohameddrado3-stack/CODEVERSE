import '../styles/build-labs.css'
import { useEffect, useState } from 'react'
import { Activity, AlertTriangle, ArrowRight, Cable, Check, Code2, Download, FileSearch, GitBranch, GitCommit, GitMerge, HardDrive, Network, Play, Plus, RotateCcw, ShieldCheck, Terminal } from 'lucide-react'

type Tab='sandbox'|'projects'|'debugger'|'git'|'network'|'forensics'
type NetworkNode={id:string;label:string;kind:'computer'|'router'|'switch'|'server';ip:string}
type ForensicLog={time:string;source:string;event:string;detail:string;category:'auth'|'system'|'file';suspicious:boolean}
type Template={id:string;title:string;description:string;language:string;fileName:string;code:string;steps:string[]}
type Commit={id:string;message:string;parent:string|null;branch:string;createdAt:number}
type GitState={commits:Commit[];branches:Record<string,string>;currentBranch:string;conflict:boolean}

const templates:Template[]=[
{id:'todo',title:'تطبيق مهام',description:'واجهة قائمة مهام مع إضافة العناصر وتغيير حالتها.',language:'HTML',fileName:'index.html',code:"<!doctype html><html lang=\"ar\" dir=\"rtl\"><meta charset=\"UTF-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>قائمة المهام</title><style>body{font:16px system-ui;background:#0b1725;color:#eef8f6;padding:24px}main{max-width:520px;margin:auto;background:#14283a;padding:24px;border-radius:16px}form{display:flex;gap:8px}input{flex:1;min-width:0;padding:10px}button{padding:10px;border:0;border-radius:8px;background:#79ead5}li{padding:8px;cursor:pointer}li.done{text-decoration:line-through;opacity:.6}</style><main><h1>مهامي</h1><form id=\"form\"><input id=\"task\" placeholder=\"مهمة جديدة\" required><button>إضافة</button></form><ul id=\"list\"></ul></main><script>const form=document.querySelector(\"#form\"),input=document.querySelector(\"#task\"),list=document.querySelector(\"#list\");form.addEventListener(\"submit\",event=>{event.preventDefault();const text=input.value.trim();if(!text)return;const item=document.createElement(\"li\");item.textContent=text;item.addEventListener(\"click\",()=>item.classList.toggle(\"done\"));list.append(item);input.value=\"\";input.focus()});</script></html>",steps:['حدد البيانات التي تمثل المهمة','أنشئ نموذج إدخال يتحقق من النص','أضف المهمة إلى القائمة','أضف إمكانية إكمال المهمة','اختبر الإدخال الفارغ والتكرار']},
{id:'calculator',title:'آلة حاسبة',description:'آلة حاسبة تعليمية بعمليات أساسية والتحقق من المدخلات.',language:'JavaScript',fileName:'main.js',code:'function calculate(a, operator, b) {\n  if (!Number.isFinite(a) || !Number.isFinite(b)) {\n    throw new TypeError("الأرقام يجب أن تكون صالحة");\n  }\n  if (operator === "+") return a + b;\n  if (operator === "-") return a - b;\n  if (operator === "*") return a * b;\n  if (operator === "/") {\n    if (b === 0) throw new RangeError("لا يمكن القسمة على صفر");\n    return a / b;\n  }\n  throw new Error("عملية غير مدعومة");\n}\n\nconsole.log(calculate(12, "*", 4));',steps:['حدد العمليات المطلوبة','تحقق من نوع الأرقام','نفذ الجمع والطرح','نفذ الضرب والقسمة','اختبر القسمة على صفر والعملية غير المدعومة']},
{id:'login-demo',title:'نموذج دخول تجريبي',description:'واجهة محلية توضح التحقق من المدخلات دون حسابات حقيقية أو تخزين كلمات مرور.',language:'JavaScript',fileName:'validation.js',code:'function validateLoginInput(username, password) {\n  const errors = [];\n  if (username.trim().length < 3) errors.push("اسم المستخدم قصير");\n  if (password.length < 8) errors.push("كلمة المرور التجريبية قصيرة");\n  return { valid: errors.length === 0, errors };\n}\n\nconsole.log(validateLoginInput("student", "demo-only"));',steps:['افهم الفرق بين التحقق والمصادقة','تحقق من وجود اسم مستخدم','تحقق من طول كلمة المرور دون تسجيلها','اعرض أخطاء واضحة','ناقش لماذا لا يكفي التحقق داخل المتصفح وحده']}
]
const readProjectProgress=():Record<string,string[]>=>{
 try{
  const value:unknown=JSON.parse(localStorage.getItem('codeverse-build-labs-progress-v1')||'null')
  if(!value||typeof value!=='object'||Array.isArray(value))return {}
  const stored=value as Record<string,unknown>
  const result:Record<string,string[]>={}
  for(const template of templates){
   const steps=stored[template.id]
   if(Array.isArray(steps))result[template.id]=Array.from(new Set(steps.filter((step):step is string=>typeof step==='string'&&template.steps.includes(step))))
  }
  return result
 }catch{return {}}
}
const initialGit:GitState={commits:[{id:'c1',message:'Initial project',parent:null,branch:'main',createdAt:Date.now()-300000},{id:'c2',message:'Add README',parent:'c1',branch:'main',createdAt:Date.now()-200000}],branches:{main:'c2'},currentBranch:'main',conflict:false}
const readGit=():GitState=>{
 try{
  const value:unknown=JSON.parse(localStorage.getItem('codeverse-git-lab-v1')||'null')
  if(!value||typeof value!=='object'||Array.isArray(value)||!('commits'in value)||!Array.isArray(value.commits)||!('branches'in value)||!value.branches||typeof value.branches!=='object'||Array.isArray(value.branches)||!('currentBranch'in value)||typeof value.currentBranch!=='string')return initialGit
  const commits=value.commits.filter((item):item is Commit=>!!item&&typeof item==='object'&&
   typeof item.id==='string'&&item.id.length>0&&typeof item.message==='string'&&item.message.length<=1000&&
   (item.parent===null||typeof item.parent==='string')&&typeof item.branch==='string'&&
   typeof item.createdAt==='number'&&Number.isFinite(item.createdAt)).slice(-500)
  const knownIds=new Set(commits.map(item=>item.id))
  const branches=Object.fromEntries(Object.entries(value.branches).filter(([name,head])=>
   /^[a-zA-Z0-9/_-]{1,32}$/.test(name)&&typeof head==='string'&&knownIds.has(head)))
  if(!Object.keys(branches).length||!branches[value.currentBranch])return initialGit
  return {commits,branches,currentBranch:value.currentBranch,conflict:'conflict'in value&&value.conflict===true}
 }catch{return initialGit}
}

export default function BuildLabs({onOpenInStudio}:{onOpenInStudio:(language:string,fileName:string,code:string)=>void}){
 const [tab,setTab]=useState<Tab>('sandbox')
 const [code,setCode]=useState('console.log("Hello from CODEVERSE");\nconst total = [2, 4, 6].reduce((sum, value) => sum + value, 0);\nconsole.log("total:", total);')
 const [output,setOutput]=useState<string[]>([])
 const [sandboxError,setSandboxError]=useState('')
 const [running,setRunning]=useState(false)
 const [templateId,setTemplateId]=useState('todo')
 const [projectProgress,setProjectProgress]=useState<Record<string,string[]>>(readProjectProgress)
 const completedSteps=projectProgress[templateId]??[]
 const [progressSaveError,setProgressSaveError]=useState('')
 const [debugLimit,setDebugLimit]=useState(4)
 const [debugIndex,setDebugIndex]=useState(-1)
 const [git,setGit]=useState<GitState>(readGit)
 const [commitMessage,setCommitMessage]=useState('')
 const [branchName,setBranchName]=useState('')
 const [gitNotice,setGitNotice]=useState('')
 const [networkNodes,setNetworkNodes]=useState<NetworkNode[]>([{id:'pc',label:'Student PC',kind:'computer',ip:'192.168.1.10'},{id:'router',label:'Router',kind:'router',ip:'192.168.1.1'},{id:'switch',label:'Switch',kind:'switch',ip:'192.168.1.2'},{id:'server',label:'Web Server',kind:'server',ip:'192.168.1.20'}])
 const [networkLinks,setNetworkLinks]=useState<Array<[string,string]>>([['pc','router'],['router','switch'],['switch','server']])
 const [newNodeKind,setNewNodeKind]=useState<NetworkNode['kind']>('computer')
 const [linkFrom,setLinkFrom]=useState('pc')
 const [linkTo,setLinkTo]=useState('server')
 const [packetProtocol,setPacketProtocol]=useState('HTTP')
 const [packetPath,setPacketPath]=useState<string[]>([])
 const [networkNotice,setNetworkNotice]=useState('')
 const [forensicFilter,setForensicFilter]=useState<'all'|'auth'|'system'|'file'|'alerts'>('all')
 const [forensicReport,setForensicReport]=useState('')
 const forensicLogs:ForensicLog[]=[
  {time:'08:42:10',source:'AUTH-SIM-01',event:'LOGIN_SUCCESS',detail:'تسجيل دخول اعتيادي للحساب student-04',category:'auth',suspicious:false},
  {time:'08:51:33',source:'AUTH-SIM-01',event:'LOGIN_FAILED',detail:'فشل مصادقة واحد؛ كلمة المرور غير مطابقة',category:'auth',suspicious:false},
  {time:'08:52:04',source:'AUTH-SIM-01',event:'LOGIN_FAILED',detail:'محاولة فاشلة ثانية خلال فترة قصيرة',category:'auth',suspicious:true},
  {time:'08:52:40',source:'AUTH-SIM-01',event:'LOGIN_SUCCESS',detail:'دخول ناجح من جهاز تدريبي جديد',category:'auth',suspicious:true},
  {time:'08:55:18',source:'FILE-SIM-02',event:'FILE_PERMISSION_CHANGED',detail:'تغيير صلاحية ملف تجريبي من read إلى write',category:'file',suspicious:true},
  {time:'09:03:11',source:'SYS-SIM-01',event:'SERVICE_RESTART',detail:'إعادة تشغيل خدمة تعليمية وفق سجل الصيانة',category:'system',suspicious:false},
  {time:'09:11:27',source:'FILE-SIM-02',event:'BACKUP_CREATED',detail:'إنشاء نسخة احتياطية دورية',category:'file',suspicious:false}
 ]
 const template=templates.find(item=>item.id===templateId)||templates[0]
 useEffect(()=>{try{localStorage.setItem('codeverse-git-lab-v1',JSON.stringify(git))}catch{}},[git])
 useEffect(()=>{try{localStorage.setItem('codeverse-build-labs-progress-v1',JSON.stringify(projectProgress));setProgressSaveError('')}catch{setProgressSaveError('تعذر حفظ تقدم المشروع؛ مساحة التخزين قد تكون ممتلئة.')}},[projectProgress])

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
 const toggleStep=(step:string)=>setProjectProgress(current=>{const steps=current[templateId]??[];return {...current,[templateId]:steps.includes(step)?steps.filter(item=>item!==step):[...steps,step]}})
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
 const addNetworkNode=()=>{
  if(networkNodes.length>=8){setNetworkNotice('وصلت المحاكاة إلى 8 أجهزة كحد أقصى.');return}
  const index=networkNodes.length+1
  const kindLabel={computer:'Computer',router:'Router',switch:'Switch',server:'Server'}[newNodeKind]
  const node:NetworkNode={id:'node-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),label:kindLabel+' '+index,kind:newNodeKind,ip:'192.168.1.'+(20+index)}
  setNetworkNodes(current=>[...current,node]);setNetworkNotice('تمت إضافة '+node.label+' إلى الشبكة الافتراضية.')
 }
 const addNetworkLink=()=>{
  if(linkFrom===linkTo){setNetworkNotice('اختر جهازين مختلفين.');return}
  if(networkLinks.some(([a,b])=>(a===linkFrom&&b===linkTo)||(a===linkTo&&b===linkFrom))){setNetworkNotice('الاتصال موجود بالفعل.');return}
  setNetworkLinks(current=>[...current,[linkFrom,linkTo]]);setPacketPath([]);setNetworkNotice('تم إنشاء اتصال افتراضي بين الجهازين.')
 }
 const simulatePacket=()=>{
  const queue=[linkFrom],previous:Record<string,string|null>={[linkFrom]:null}
  while(queue.length){const current=queue.shift()!;if(current===linkTo)break;for(const [a,b] of networkLinks){const next=a===current?b:b===current?a:null;if(next&&!Object.prototype.hasOwnProperty.call(previous,next)){previous[next]=current;queue.push(next)}}}
  if(!Object.prototype.hasOwnProperty.call(previous,linkTo)){setPacketPath([]);setNetworkNotice('لا يوجد مسار متصل بين الجهازين. أضف وصلة أو راجع الرسم.');return}
  const path:string[]=[];let cursor:string|null=linkTo;while(cursor){path.unshift(cursor);cursor=previous[cursor]??null}
  setPacketPath(path);setNetworkNotice('تمت محاكاة انتقال '+packetProtocol+' عبر '+path.length+' أجهزة/عقد.')
 }
 const exportForensicReport=()=>{
  const selected=forensicLogs.filter(log=>forensicFilter==='all'||(forensicFilter==='alerts'?log.suspicious:log.category===forensicFilter))
  const report=['CODEVERSE DIGITAL FORENSICS TRAINING REPORT','Dataset: synthetic training events only','Generated: '+new Date().toISOString(),'Events reviewed: '+selected.length,'','TIMELINE',...selected.map(log=>log.time+' | '+log.source+' | '+log.event+' | '+log.detail+' | '+(log.suspicious?'REVIEW':'NORMAL')),'','ASSESSMENT','Flags are review indicators, not proof of compromise. Verify context and preserve original records.'].join('\n')
  const url=URL.createObjectURL(new Blob([report],{type:'text/plain;charset=utf-8'}));const anchor=document.createElement('a');anchor.href=url;anchor.download='codeverse-forensics-training-report.txt';document.body.append(anchor);anchor.click();anchor.remove();window.setTimeout(()=>URL.revokeObjectURL(url),1000);setForensicReport('تم إنشاء تقرير تدريبي من '+selected.length+' أحداث مصطنعة.')
 }

 return <section className="build-labs">
  <header className="build-labs-head"><div><span className="section-kicker">CODEVERSE BUILD WORKBENCH</span><h2>مختبر البناء والتجربة</h2><p>بيئات تدريب محلية ومحاكاة تعليمية منفصلة عن ملفات التطبيق.</p></div><span className="build-safe-badge"><ShieldCheck size={15}/> Local training</span></header>
  <nav className="build-labs-tabs" aria-label="مختبرات البرمجة">{[{id:'sandbox',label:'Sandbox',icon:Terminal},{id:'projects',label:'Project Builder',icon:Code2},{id:'debugger',label:'Visual Debugger',icon:Activity},{id:'git',label:'Git Lab',icon:GitBranch},{id:'network',label:'Network Simulator',icon:Network},{id:'forensics',label:'Digital Forensics',icon:FileSearch}].map(item=><button type="button" key={item.id} className={tab===item.id?'active':''} onClick={()=>setTab(item.id as Tab)}><item.icon size={16}/>{item.label}</button>)}</nav>
  {tab==='sandbox'&&<section className="build-lab-panel">
   <div className="build-panel-heading"><div><span className="section-kicker">ISOLATED JAVASCRIPT</span><h3>بيئة تشغيل معزولة</h3><p>JavaScript فقط في هذه النسخة. التشغيل داخل iframe مع sandbox ومنع اتصالات الشبكة وسياسة CSP ومهلة زمنية.</p></div><span className="build-local-tag">بدون خادم</span></div>
   <label className="build-code-label">JavaScript editor<textarea dir="ltr" spellCheck={false} maxLength={12000} value={code} onChange={e=>setCode(e.target.value)}/></label>
   <div className="build-actions"><button type="button" className="build-primary" onClick={runSandbox} disabled={running||!code.trim()}><Play size={15}/>{running?'جارٍ التشغيل...':'تشغيل الكود'}</button><button type="button" className="build-secondary" onClick={()=>{setCode('');setOutput([]);setSandboxError('')}}><RotateCcw size={14}/> مسح</button></div>
   <div className="build-console"><div><Terminal size={14}/> Console <small>{output.length} output</small></div>{output.map((line,index)=><pre key={index}>{line}</pre>)}{sandboxError&&<p className="build-error" role="alert">{sandboxError}</p>}{!output.length&&!sandboxError&&<p>نتائج console.log ستظهر هنا.</p>}</div>
   <p className="build-safety-note"><ShieldCheck size={14}/> لا تستخدم التجربة مع أكواد غير موثوقة. العزل يقلل الصلاحيات لكنه ليس بديلًا عن بيئة تشغيل احترافية أو ضمانًا مطلقًا.</p>
  </section>}
  {tab==='projects'&&<section className="build-lab-panel">
   <div className="build-panel-heading"><div><span className="section-kicker">GUIDED PROJECTS</span><h3>من الفكرة إلى مشروع قابل للبناء</h3><p>اختر قالبًا، نفّذ المراحل، ثم افتح نقطة البداية في المحرر الرئيسي.</p></div><span className="build-local-tag">{completedSteps.length}/{template.steps.length} مراحل</span></div>
   <div className="build-template-grid">{templates.map(item=><button type="button" key={item.id} className={templateId===item.id?'selected':''} onClick={()=>setTemplateId(item.id)}><strong>{item.title}</strong><small>{item.description}</small></button>)}</div>
   <div className="build-project-progress"><span>تقدم المشروع</span><strong>{Math.round(completedSteps.length/template.steps.length*100)}%</strong><i><b style={{width:(completedSteps.length/template.steps.length*100)+'%'}}/></i></div>
   <ol className="build-project-steps">{template.steps.map((step,index)=><li key={step}><button type="button" onClick={()=>toggleStep(step)} className={completedSteps.includes(step)?'done':''}><span>{completedSteps.includes(step)?<Check size={14}/>:index+1}</span><strong>{step}</strong></button></li>)}</ol>
   <div className="build-project-actions"><button type="button" className="build-primary" onClick={()=>onOpenInStudio(template.language,template.fileName,template.code)}><Code2 size={15}/> فتح في المحرر</button><button type="button" className="build-secondary" onClick={()=>setProjectProgress(current=>({...current,[templateId]:[]}))}><RotateCcw size={14}/> إعادة المراحل</button></div>{progressSaveError&&<p className="build-error" role="alert">{progressSaveError}</p>}
  </section>}
  {tab==='debugger'&&<section className="build-lab-panel">
   <div className="build-panel-heading"><div><span className="section-kicker">STEP EXECUTION TRACE</span><h3>مصحح أخطاء مرئي</h3><p>تتبّع حلقة جمع قيم مصفوفة. خطوة بخطوة، مع قيمة الفهرس والمجموع الحالي.</p></div><span className="build-local-tag">5 خطوات أساسية</span></div>
   <div className="debugger-code" dir="ltr"><div><span>01</span> const values = [3, 6, 9, 12];</div><div><span>02</span> let total = 0;</div><div className={debugIndex>=0&&debugIndex<debugLimit?'active':''}><span>03</span> for (let i = 0; i &lt; values.length; i++) {'{'}</div><div className={debugIndex>=0&&debugIndex<debugLimit?'active indent':''}><span>04</span> total += values[i];</div><div className={debugIndex>=0&&debugIndex<debugLimit?'active indent':''}><span>05</span> console.log(i, values[i], total);</div><div><span>06</span> {'}'}</div><div className={debugIndex>=debugLimit?'active':''}><span>07</span> console.log("sum", total);</div></div>
   <div className="debugger-controls"><label>عدد القيم<input type="range" min="1" max="4" value={debugLimit} onChange={e=>{setDebugLimit(Number(e.target.value));setDebugIndex(-1)}}/><strong>{debugLimit}</strong></label><div><button type="button" className="build-secondary" onClick={()=>setDebugIndex(-1)}><RotateCcw size={14}/> البداية</button><button type="button" className="build-primary" onClick={()=>setDebugIndex(current=>Math.min(debugLimit,current+1))} disabled={debugIndex>=debugLimit}><ArrowRight size={14}/> الخطوة التالية</button></div></div>
   <div className="debugger-state"><div><small>i</small><strong>{debugIndex<0?'—':debugIndex>=debugLimit?'انتهت':debugIndex}</strong></div><div><small>values[i]</small><strong>{debugIndex<0||debugIndex>=debugLimit?'—':[3,6,9,12][debugIndex]}</strong></div><div><small>total</small><strong>{debugIndex<0?0:[3,9,18,30].slice(0,debugIndex+1).at(-1)??0}</strong></div><div><small>الحالة</small><strong>{debugIndex<0?'جاهز':debugIndex>=debugLimit?'مكتمل':'تنفيذ الحلقة'}</strong></div></div>
   <p className="build-safety-note">هذا متتبع تعليمي لحلقة محددة، وليس مصحح JavaScript عامًا. سيتم توسيع دعم الشروط والدوال والمصفوفات تدريجيًا.</p>
  </section>}
  {tab==='network'&&<section className="build-lab-panel">
   <div className="build-panel-heading"><div><span className="section-kicker">VIRTUAL NETWORK TOPOLOGY</span><h3>محاكي الشبكات</h3><p>ابنِ شبكة افتراضية وشاهد مسار حزمة تجريبية بين الأجهزة. لا توجد اتصالات حقيقية.</p></div><span className="build-local-tag">Simulation only</span></div>
   <div className="network-controls"><label>إضافة جهاز<select value={newNodeKind} onChange={e=>setNewNodeKind(e.target.value as NetworkNode['kind'])}><option value="computer">Computer</option><option value="router">Router</option><option value="switch">Switch</option><option value="server">Server</option></select></label><button type="button" className="build-secondary" onClick={addNetworkNode}><Plus size={14}/> إضافة جهاز</button></div>
   <div className="network-map"><svg viewBox="0 0 680 230" role="img" aria-label="رسم تخطيطي للشبكة الافتراضية">{networkLinks.map(([a,b],index)=>{const ai=networkNodes.findIndex(n=>n.id===a),bi=networkNodes.findIndex(n=>n.id===b);if(ai<0||bi<0)return null;const ax=85+(ai%4)*170,ay=65+Math.floor(ai/4)*115,bx=85+(bi%4)*170,by=65+Math.floor(bi/4)*115;const active=packetPath.includes(a)&&packetPath.includes(b)&&Math.abs(packetPath.indexOf(a)-packetPath.indexOf(b))===1;return <line key={index} x1={ax} y1={ay} x2={bx} y2={by} className={active?'network-edge active':'network-edge'}/>})}{networkNodes.map((node,index)=>{const x=85+(index%4)*170,y=65+Math.floor(index/4)*115;return <g key={node.id} className={packetPath.includes(node.id)?'network-node active':'network-node'}><rect x={x-56} y={y-28} width="112" height="56" rx="10"/><text x={x} y={y-3} textAnchor="middle">{node.label.slice(0,15)}</text><text x={x} y={y+13} textAnchor="middle" className="network-ip">{node.ip}</text></g>})}</svg></div>
   <div className="network-route-controls"><label>من<select value={linkFrom} onChange={e=>setLinkFrom(e.target.value)}>{networkNodes.map(n=><option key={n.id} value={n.id}>{n.label}</option>)}</select></label><label>إلى<select value={linkTo} onChange={e=>setLinkTo(e.target.value)}>{networkNodes.map(n=><option key={n.id} value={n.id}>{n.label}</option>)}</select></label><label>Protocol<select value={packetProtocol} onChange={e=>setPacketProtocol(e.target.value)}><option>DNS</option><option>TCP</option><option>HTTP</option></select></label></div>
   <div className="build-actions"><button type="button" className="build-secondary" onClick={addNetworkLink}><Cable size={14}/> إضافة اتصال</button><button type="button" className="build-primary" onClick={simulatePacket}><Play size={14}/> محاكاة انتقال حزمة</button><button type="button" className="build-secondary" onClick={()=>{setNetworkNodes([{id:'pc',label:'Student PC',kind:'computer',ip:'192.168.1.10'},{id:'router',label:'Router',kind:'router',ip:'192.168.1.1'},{id:'switch',label:'Switch',kind:'switch',ip:'192.168.1.2'},{id:'server',label:'Web Server',kind:'server',ip:'192.168.1.20'}]);setNetworkLinks([['pc','router'],['router','switch'],['switch','server']]);setPacketPath([])}}><RotateCcw size={14}/> إعادة الشبكة</button></div>
   {packetPath.length>0&&<div className="network-packet-result"><strong>مسار الحزمة</strong><p>{packetPath.map(id=>networkNodes.find(n=>n.id===id)?.label).join('  →  ')}</p><small>{packetPath.map(id=>networkNodes.find(n=>n.id===id)?.ip).join(' · ')}</small></div>}{networkNotice&&<p className="git-notice" role="status">{networkNotice}</p>}
   <p className="build-safety-note"><Network size={14}/> تمثيل تعليمي مبسط لـ IP والاتصال والمسار. لا يحاكي كل تفاصيل التوجيه أو البروتوكولات الحقيقية.</p>
  </section>}
  {tab==='forensics'&&<section className="build-lab-panel">
   <div className="build-panel-heading"><div><span className="section-kicker">SYNTHETIC DIGITAL EVIDENCE</span><h3>مختبر الأدلة الرقمية</h3><p>حلّل خطًا زمنيًا وسجلات وبيانات وصفية اصطناعية، ثم أنشئ تقريرًا فنيًا مختصرًا.</p></div><span className="build-local-tag">بيانات وهمية</span></div>
   <div className="forensic-summary"><div><strong>{forensicLogs.length}</strong><small>أحداث تدريبية</small></div><div><strong>{forensicLogs.filter(log=>log.suspicious).length}</strong><small>إشارات للمراجعة</small></div><div><strong>3</strong><small>مصادر سجلات</small></div></div>
   <div className="forensic-filter">{[{id:'all',label:'الكل'},{id:'alerts',label:'إشارات للمراجعة'},{id:'auth',label:'المصادقة'},{id:'file',label:'الملفات'},{id:'system',label:'النظام'}].map(item=><button type="button" key={item.id} className={forensicFilter===item.id?'active':''} onClick={()=>setForensicFilter(item.id as typeof forensicFilter)}>{item.label}</button>)}</div>
   <div className="forensic-timeline">{forensicLogs.filter(log=>forensicFilter==='all'||(forensicFilter==='alerts'?log.suspicious:log.category===forensicFilter)).map(log=><article key={log.time} className={log.suspicious?'review':''}><time>{log.time}</time><div><strong>{log.event}</strong><small>{log.source}</small><p>{log.detail}</p></div><span>{log.suspicious?'راجع':'طبيعي'}</span></article>)}</div>
   <div className="forensic-metadata"><div className="build-panel-heading"><div><h3>بيانات وصفية لملف تجريبي</h3><p>مثال اصطناعي لقراءة خصائص الملف دون فحص ملفات أشخاص.</p></div><HardDrive size={18}/></div><dl><div><dt>File name</dt><dd>lesson-notes.txt</dd></div><div><dt>Size</dt><dd>18.4 KB</dd></div><div><dt>Created</dt><dd>2026-12-10 08:20 UTC</dd></div><div><dt>Modified</dt><dd>2026-12-11 14:05 UTC</dd></div><div><dt>SHA-256</dt><dd dir="ltr">a4f1...9c2e (masked training value)</dd></div></dl></div>
   <div className="build-actions"><button type="button" className="build-primary" onClick={exportForensicReport}><Download size={14}/> تصدير التقرير</button></div>{forensicReport&&<p className="git-notice" role="status">{forensicReport}</p>}
   <p className="build-safety-note"><ShieldCheck size={14}/> الإشارات المشبوهة ليست دليلًا قاطعًا. حافظ على المصدر الأصلي وسجّل السياق وسلسلة التعامل مع الأدلة في الحالات الواقعية.</p>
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

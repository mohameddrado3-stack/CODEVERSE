import puppeteer from 'puppeteer-core'
import fs from 'node:fs'
const sleep = ms => new Promise(r => setTimeout(r, ms))
const LONG_USER = 'اشرح لي فكرة مشروع البكالوريا بالتفصيل، وأنا طالب في الصف الثاني الثانوي وأفكر في موضوع عن أثر الذكاء الاصطناعي على التعليم في مصر، وعايز أعرف إزاي أصيغ الفكرة وأجمع المصادر وأعرض النتائج، وكمان إزاي أربطها بالمنهج اللي درسته، وإيه الأسئلة اللي المفروض أسألها لنفسي قبل ما أبدأ التنفيذ، وإيه الأخطاء الشائعة اللي بتخلي المشروع يبان ضعيف قدام اللجنة، وإزاي أوزع الوقت بين البحث والتنفيذ والكتابة، وإيه شكل الفصل الأول اللي المفروض يكون فيه المشكلة وأهميتها وأهداف البحث والفروض والحدود، وإزاي أكتب المراجع بطريقة صحيحة، وإيه الفرق بين المشروع النظري والمشروع التطبيقي في حالتنا دي، وإزاي أقيس الأثر بشكل عملي لو مش قادر أوزع استبيان في مدرسة، وإيه البدائل المتاحة، وإزاي أعرض النتائج بشكل واضح في العرض النهائي، وإيه اللي اللجنة بتبص عليه أول حاجة لما المشروع يكون مرتب.'
const LONG_CODE = '<div class="container" style="display:flex;align-items:center;justify-content:space-between;gap:16px;padding:24px;border-radius:18px;background:linear-gradient(135deg,#100f17,#1d1b27);box-shadow:0 14px 38px rgba(0,0,0,.28)"><span>CODEVERSE_WITHOUT_ANY_BREAKS_IN_THIS_VERY_LONG_IDENTIFIER_FOR_THE_TEST</span></div>'
const REPLY = 'أول حاجة: المشروع مش بحث عن الذكاء الاصطناعي، المشروع سؤال محدد تقدر تجاوب عليه بدليل. ابدأ من مشكلة تشوفها في مدرستك.\n\nمثال للكود اللي هتستخدمه في العرض:\n' + LONG_CODE + '\n\nبعد كده حدد الأدوات: استبيان صغير، مقابلات، أو تحليل نتائج موجودة. اللي يهم اللجنة إن كل رقم في مشروعك له مصدر تقدر توريه.'

const scale = process.argv[2] || '1'
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', userDataDir: '/tmp/p6/aip' + scale + '-' + Date.now(), args: ['--no-sandbox', '--disable-dev-shm-usage'] })
const page = await browser.newPage()
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
await page.setRequestInterception(true)
page.on('request', req => {
  if (req.url().includes('codeverse-ai-proxy')) {
    req.respond({ status: 200, contentType: 'application/json', body: JSON.stringify({ response: REPLY }) })
    return
  }
  req.continue()
})
await page.goto(`http://localhost:4173/?fontScale=${scale}`, { waitUntil: 'networkidle2', timeout: 60000 })
await page.evaluate(() => { localStorage.setItem('codeverse-theme-v1', 'dark') })
await page.reload({ waitUntil: 'networkidle2' })
await sleep(900)
await page.evaluate(() => document.querySelector('[aria-label="فتح القائمة"]')?.click())
await sleep(400)
await page.evaluate(() => { const el = [...document.querySelectorAll('aside button, aside a')].find(x => (x.textContent || '').includes('مساعد الذكاء')); el?.click() })
await sleep(1500)
const accept = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => (x.textContent || '').includes('موافق')); if (b) { b.click(); return true } return false })
if (accept) await sleep(800)
await page.type('.ai-composer-row textarea', LONG_USER.slice(0, 1200), { delay: 0 })
await sleep(300)
await page.evaluate(() => document.querySelector('.ai-composer-row textarea')?.form?.requestSubmit())
await sleep(900)
const accepted = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => (x.textContent || '').includes('موافق')); if (b) { b.click(); return true } return false })
if (accepted) await sleep(2500)
const metrics = await page.evaluate(() => {
  const shell = document.querySelector('.ai-chat-shell').getBoundingClientRect()
  const head = document.querySelector('.ai-chat-head').getBoundingClientRect()
  const msgs = document.querySelector('.ai-messages').getBoundingClientRect()
  const composer = document.querySelector('.ai-composer').getBoundingClientRect()
  const controls = document.querySelector('.ai-head-controls').getBoundingClientRect()
  const title = document.querySelector('.ai-head-title').getBoundingClientRect()
  const bubbles = [...document.querySelectorAll('.ai-msg-bubble')].map(b => { const r = b.getBoundingClientRect(); return { w: Math.round(r.width), right: Math.round(r.right), left: Math.round(r.left) } })
  const msgScroll = { h: Math.round(msgs.height), sh: document.querySelector('.ai-messages').scrollHeight, st: document.querySelector('.ai-messages').scrollTop, overflow: getComputedStyle(document.querySelector('.ai-messages')).overflowY }
  const overlapHeadMsgs = head.bottom > msgs.top + 1
  const overlapTitleControls = controls.top < title.bottom - 1
  const composerVisible = composer.bottom <= window.innerHeight + 1 && composer.top >= 0
  const pageWide = document.documentElement.scrollWidth > window.innerWidth + 1
  return { shellW: Math.round(shell.width), headBottom: Math.round(head.bottom), msgsTop: Math.round(msgs.top), overlapHeadMsgs, overlapTitleControls, composerVisible, pageWide, msgScroll, bubbles, innerW: window.innerWidth }
})
const chain = await page.evaluate(() => {
  const sel = document.querySelector('.ai-mode-select')
  const comp = document.querySelector('.ai-composer')
  const shell = document.querySelector('.ai-chat-shell')
  const msgs = document.querySelector('.ai-messages')
  const out = []
  let el = sel
  while (el && out.length < 8) { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); out.push({ t: (el.className || el.tagName).toString().slice(0, 34), top: Math.round(r.top), bottom: Math.round(r.bottom), h: Math.round(r.height), sh: el.scrollHeight, ov: cs.overflowY, minH: cs.minHeight, maxH: cs.maxHeight, flex: cs.flex }); el = el.parentElement }
  return { innerH: window.innerHeight, out }
})
console.log('CHAIN', JSON.stringify(chain))
console.log(JSON.stringify(metrics))
await page.screenshot({ path: `/tmp/p6/ai-error-${scale}x.png` })
await page.evaluate(() => { const m = document.querySelector('.ai-messages'); const u = document.querySelector('.ai-msg.user'); m.scrollTop = Math.round(m.scrollHeight * 0.42) })
await sleep(400)
await page.screenshot({ path: `/tmp/p6/ai-msg-${scale}x.png` })
await page.evaluate(() => { const m = document.querySelector('.ai-messages'); const pre = document.querySelector('.ai-messages pre'); m.scrollTop = Math.round(m.scrollHeight * 0.72) })
await sleep(400)
await page.screenshot({ path: `/tmp/p6/ai-code-${scale}x.png` })
console.log('accepted', accepted)
await browser.close()

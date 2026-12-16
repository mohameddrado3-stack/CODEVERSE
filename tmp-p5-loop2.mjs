import puppeteer from 'puppeteer-core'
const sleep = ms => new Promise(r => setTimeout(r, ms))
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', userDataDir: '/tmp/p5/profile4', args: ['--no-sandbox', '--disable-dev-shm-usage'] })
const page = await browser.newPage()
await page.setViewport({ width: 390, height: 1400 })
const posts = []
page.on('console', m => { const t = m.text(); if (t.includes('codeverse') || t.includes('stopped')) posts.push(t) })
await page.goto('http://localhost:4173/', { waitUntil: 'networkidle2', timeout: 60000 })
await page.evaluate(async () => { for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); for (const k of await caches.keys()) await caches.delete(k) })
await page.reload({ waitUntil: 'networkidle2' })
await sleep(1500)
await page.evaluate(() => { const btn = [...document.querySelectorAll('button')].find(b => b.textContent?.trim() === 'المحرر'); btn?.click() })
await sleep(1200)
if (!(await page.$('.cm-content'))) {
  await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => x.textContent?.includes('إنشاء مشروع')); b?.click() })
  await sleep(700)
  await page.evaluate(() => {
    const input = document.querySelector('.studio-modal input'); const form = document.querySelector('.studio-modal')
    if (!input || !form) return
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
    setter.call(input, 'loop'); input.dispatchEvent(new Event('input', { bubbles: true }))
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
  })
  await sleep(1600)
}
await page.evaluate(() => { document.querySelector('.cm-content')?.focus() })
await page.keyboard.down('Control'); await page.keyboard.press('KeyA'); await page.keyboard.up('Control')
await page.evaluate(() => document.execCommand('insertText', false, 'while (true) { }'))
await sleep(600)
const t0 = Date.now()
await page.evaluate(() => { const run = [...document.querySelectorAll('button')].find(b => /تشغيل/.test(b.textContent || '') && !b.disabled); run?.click() })
// the interface has to keep answering while the loop spins
await sleep(400)
const clickStart = Date.now()
const answered = await page.evaluate(() => { const tab = [...document.querySelectorAll('.studio-output-tabs button')].find(b => b.textContent === 'Console'); if (!tab) return false; tab.click(); return true })
const clickLatencyMs = Date.now() - clickStart
let stopAtMs = null
for (let i = 0; i < 60; i += 1) {
  const out = await page.evaluate(() => document.querySelector('.studio-console')?.textContent ?? '')
  if (/تم إيقاف التنفيذ/.test(out)) { stopAtMs = Date.now() - t0; break }
  await sleep(100)
}
await page.screenshot({ path: '/tmp/p5/while-true.png' })
// and a normal run still prints
await page.evaluate(() => { document.querySelector('.cm-content')?.focus() })
await page.keyboard.down('Control'); await page.keyboard.press('KeyA'); await page.keyboard.up('Control')
await page.evaluate(() => document.execCommand('insertText', false, "console.log('مرحبا من CODEVERSE')"))
await sleep(500)
await page.evaluate(() => { const run = [...document.querySelectorAll('button')].find(b => /تشغيل/.test(b.textContent || '') && !b.disabled); run?.click() })
await sleep(1500)
const normalOutput = await page.evaluate(() => document.querySelector('.studio-console')?.textContent ?? '')
console.log(JSON.stringify({ clickLatencyMs, tabAnswered: answered, stopAtMs, normalOutput: normalOutput.slice(0, 200) }, null, 1))
await sleep(200)
const frames = page.frames().map(f => f.url().slice(0, 40))
let iframeText = null
for (const frame of page.frames()) {
  try {
    const t = await frame.evaluate(() => document.getElementById('output')?.textContent ?? null)
    if (t) iframeText = t
  } catch { /* opaque frame */ }
}
const consoleText = await page.evaluate(() => document.querySelector('.studio-console')?.textContent ?? '')
console.log(JSON.stringify({ elapsedMs: Date.now() - t0, consoleText, posts }, null, 1))
await browser.close()

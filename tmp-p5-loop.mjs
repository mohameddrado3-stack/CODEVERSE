import puppeteer from 'puppeteer-core'
import fs from 'node:fs'
const sleep = ms => new Promise(r => setTimeout(r, ms))
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', userDataDir: '/tmp/p5/profile3', args: ['--no-sandbox', '--disable-dev-shm-usage'] })
const page = await browser.newPage()
await page.setViewport({ width: 390, height: 1400, deviceScaleFactor: 1.5 })
await page.goto('http://localhost:4173/', { waitUntil: 'networkidle2', timeout: 60000 })
await page.evaluate(async () => { for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); for (const k of await caches.keys()) await caches.delete(k) })
await page.reload({ waitUntil: 'networkidle2' })
await sleep(1500)
await page.evaluate(() => { const btn = [...document.querySelectorAll('button')].find(b => b.textContent?.trim() === 'المحرر'); btn?.click() })
await sleep(1200)
const log = []
if (!(await page.$('.cm-content'))) {
  log.push('no editor yet, creating a project')
  await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => x.textContent?.includes('إنشاء مشروع')); b?.click() })
  await sleep(800)
  const ok = await page.evaluate(() => {
    const input = document.querySelector('.studio-modal input')
    const select = document.querySelector('.studio-modal select')
    const form = document.querySelector('.studio-modal')
    if (!input || !form) return false
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
    setter.call(input, 'حلقة لا نهائية')
    input.dispatchEvent(new Event('input', { bubbles: true }))
    if (select) {
      const sel = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set
      sel.call(select, 'JavaScript')
      select.dispatchEvent(new Event('change', { bubbles: true }))
    }
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
    return true
  })
  log.push('project created: ' + ok)
  await sleep(1800)
}
log.push('editor present: ' + Boolean(await page.$('.cm-content')))
await page.evaluate(() => { const editor = document.querySelector('.cm-content'); editor?.focus() })
await page.keyboard.down('Control'); await page.keyboard.press('KeyA'); await page.keyboard.up('Control')
await page.evaluate(() => document.execCommand('insertText', false, 'while (true) { }'))
await sleep(800)
const fileNow = await page.evaluate(() => document.querySelector('.cm-content')?.textContent ?? '')
log.push('editor content: ' + JSON.stringify(fileNow.slice(0, 60)))
const started = Date.now()
const runButtons = await page.evaluate(() => [...document.querySelectorAll('button')].map(b => (b.textContent || '').trim()).filter(t => t).slice(0, 40))
const clicked = await page.evaluate(() => {
  const run = [...document.querySelectorAll('button')].find(b => /تشغيل/.test(b.textContent || '') && !b.disabled)
  if (!run) return false
  run.click()
  return true
})
await sleep(250)
const tabStart = Date.now()
const tabAnswered = await page.evaluate(() => { const tab = [...document.querySelectorAll('.studio-output-tabs button')].find(b => b.textContent === 'Console'); if (!tab) return false; tab.click(); return true })
const tabLatency = Date.now() - tabStart
let stoppedAfterMs = null
let consoleText = ''
for (let i = 0; i < 90; i += 1) {
  const out = await page.evaluate(() => document.querySelector('.studio-console')?.textContent ?? '')
  if (/stopped|إيقاف|safety|limit/i.test(out)) { stoppedAfterMs = Date.now() - started; consoleText = out.slice(0, 300); break }
  await sleep(100)
}
if (!consoleText) consoleText = await page.evaluate(() => document.querySelector('.studio-console')?.textContent ?? '')
await page.screenshot({ path: '/tmp/p5/while-true.png' })
const proof = { log, runClicked: clicked, runButtons, consoleTabAnswered: tabAnswered, tabLatencyMs: tabLatency, stoppedAfterMs, consoleText }
fs.writeFileSync('/tmp/p5/loop-proof.json', JSON.stringify(proof, null, 1))
console.log(JSON.stringify(proof, null, 1))
await browser.close()

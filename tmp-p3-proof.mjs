import puppeteer from 'puppeteer-core'
import fs from 'node:fs'
const phase = process.argv[2]
const sleep = ms => new Promise(r => setTimeout(r, ms))
const cairo = d => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d)
const today = new Date()
const days = Array.from({ length: 9 }, (_, i) => cairo(new Date(today.getTime() - (8 - i) * 86400000)))
const seed = {
  'codeverse-learning-progress-v1': JSON.stringify(['html-01','css-01','js-01','ts-01']),
  'codeverse-exam-history-v1': JSON.stringify([
    { id: 'a1', courseId: 'c1', score: 8, total: 10, completedAt: Date.now() - 86400000, wrongQuestionIds: ['q1', 'q2'] },
    { id: 'a2', courseId: 'c1', score: 6, total: 10, completedAt: Date.now() - 2 * 86400000, wrongQuestionIds: ['q3'] }]),
  'codeverse-activity-days-v1': JSON.stringify(days),
  'codeverse-mistakes-v1': JSON.stringify([]),
  'codeverse-completion-signals-v1': JSON.stringify({ opened: { 'bac:1-1': Date.now() - 86400000, 'academy:html-01': Date.now() - 86400000 }, answers: { 'bac:1-1': ['1-1-m1', '1-1-m2', '1-1-m3', '1-1-m4'] } }),
  'codeverse-book-last-page-v1': '37',
}
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', userDataDir: '/tmp/p3/profile', args: ['--no-sandbox', '--disable-dev-shm-usage'] })
const page = await browser.newPage()
await page.setViewport({ width: 390, height: 1400, deviceScaleFactor: 1.5 })
await page.goto('http://localhost:4173/', { waitUntil: 'networkidle2', timeout: 60000 })
if (phase === 'new') {
  // the web build's service worker still serves the old bundle; the native app has none
  await page.evaluate(async () => { for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); for (const k of await caches.keys()) await caches.delete(k) })
  await page.reload({ waitUntil: 'networkidle2' })
}
if (phase === 'old') {
  await page.evaluate(s => { for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v) }, seed)
  await page.reload({ waitUntil: 'networkidle2' })
}
await sleep(1500)
const text = await page.evaluate(() => document.body.innerText)
const where = await page.evaluate(async () => {
  const ls = Object.keys(localStorage).filter(k => k.startsWith('codeverse')).sort()
  const dbs = await indexedDB.databases()
  let kv = []
  if (dbs.some(d => d.name === 'codeverse-app')) {
    const db = await new Promise(res => { const r = indexedDB.open('codeverse-app'); r.onsuccess = () => res(r.result) })
    kv = await new Promise(res => { const r = db.transaction('kv').objectStore('kv').getAllKeys(); r.onsuccess = () => res(r.result) }); db.close()
  }
  return { localStorageKeys: ls, indexedDbKeys: kv.sort(), persisted: await navigator.storage.persisted?.() }
})
fs.writeFileSync(`/tmp/p3/${phase}.txt`, text); fs.writeFileSync(`/tmp/p3/${phase}-where.json`, JSON.stringify(where, null, 1))
await page.screenshot({ path: `/tmp/p3/${phase}.png` })
console.log(phase, JSON.stringify(where))
const el = await page.$('.completion-summary, [class*=completion]'); if (el) await el.screenshot({ path: `/tmp/p3/${phase}-card.png` })
console.log((text.match(/[^\n]*درس مكتمل[^\n]*/g) || []).slice(0, 4))
await browser.close()

import puppeteer from 'puppeteer-core'
const sleep = ms => new Promise(r => setTimeout(r, ms))
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', userDataDir: '/tmp/p5/profileA', args: ['--no-sandbox', '--disable-dev-shm-usage'] })
const page = await browser.newPage()
await page.setViewport({ width: 390, height: 1400 })
const logs = []
page.on('console', m => logs.push(m.text().slice(0, 140)))
page.on('pageerror', e => logs.push('PAGEERROR: ' + String(e).slice(0, 300)))
await page.goto('http://localhost:4173/', { waitUntil: 'networkidle2', timeout: 60000 })
await page.evaluate(async () => { for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); for (const k of await caches.keys()) await caches.delete(k) })
const project = {
  id: 'proj-page-check', name: 'درس صفحة', language: 'HTML',
  files: [{ id: 'file-1', name: 'index.html', language: 'HTML', content: '<!doctype html><html lang="ar" dir="rtl"><body><div id="app"><h1>مرحبا</h1></div></body></html>' }],
  folders: [], activeFileId: 'file-1', updatedAt: Date.now(),
  lessonId: 'html-01', lessonCode: '<div id="app">\n  <h1>مرحبا</h1>\n</div>',
}
await page.evaluate(p => { localStorage.setItem('codeverse-studio-projects-v1', JSON.stringify([p])); localStorage.setItem('codeverse-studio-active-project-v1', p.id) }, project)
await page.reload({ waitUntil: 'networkidle2' })
await sleep(2200)
await page.evaluate(() => {
  window.__seen = []
  window.addEventListener('message', e => { window.__seen.push({ type: e.data && e.data.type, result: e.data && e.data.result }) })
})
await page.evaluate(() => { const btn = [...document.querySelectorAll('button')].find(b => b.textContent?.trim() === 'المحرر'); btn?.click() })
await sleep(1500)
await page.evaluate(() => { const b = [...document.querySelectorAll('.studio-task button')].find(x => /افحص/.test(x.textContent || '')); b?.click() })
await sleep(3500)
let bodyTail = null
for (const frame of page.frames()) {
  if (!frame.url().includes('preview-host')) continue
  bodyTail = await frame.evaluate(() => document.body.innerHTML.slice(-400))
}
const seen = await page.evaluate(() => window.__seen)
const checks = await page.evaluate(() => [...document.querySelectorAll('.studio-task-checks li')].map(li => li.textContent?.trim()))
console.log(JSON.stringify({ seen, checks, bodyTail, logs: logs.slice(-6) }, null, 1))
await browser.close()

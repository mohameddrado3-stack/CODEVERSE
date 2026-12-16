import puppeteer from 'puppeteer-core'
const sleep = ms => new Promise(r => setTimeout(r, ms))
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', userDataDir: '/tmp/p5/profile7', args: ['--no-sandbox', '--disable-dev-shm-usage'] })
const page = await browser.newPage()
await page.setViewport({ width: 390, height: 1400 })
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
await page.evaluate(() => { const btn = [...document.querySelectorAll('button')].find(b => b.textContent?.trim() === 'المحرر'); btn?.click() })
await sleep(1500)
const info = await page.evaluate(() => ({
  taskButtons: [...document.querySelectorAll('.studio-task button')].map(b => ({ text: b.textContent?.trim(), disabled: b.disabled })),
  taskText: document.querySelector('.studio-task')?.textContent?.slice(0, 200),
}))
const clicked = await page.evaluate(() => {
  const b = [...document.querySelectorAll('.studio-task button')].find(x => /افحص/.test(x.textContent || ''))
  if (!b) return 'no button'
  b.click()
  return 'clicked'
})
await sleep(3000)
const after = await page.evaluate(() => ({
  checks: [...document.querySelectorAll('.studio-task-checks li')].map(li => li.textContent?.trim()),
  tab: [...document.querySelectorAll('.studio-output-tabs button')].find(b => b.classList.contains('active'))?.textContent,
  previewText: document.querySelector('.studio-preview')?.getAttribute('srcdoc')?.slice(-300) ?? '',
}))
console.log(JSON.stringify({ info, clicked, after }, null, 1))
await browser.close()

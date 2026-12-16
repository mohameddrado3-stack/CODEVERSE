import puppeteer from 'puppeteer-core'
const sleep = ms => new Promise(r => setTimeout(r, ms))
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', userDataDir: '/tmp/p5/profile8', args: ['--no-sandbox', '--disable-dev-shm-usage'] })
const page = await browser.newPage()
await page.setViewport({ width: 390, height: 1400 })
const logs = []
page.on('console', m => logs.push(m.text().slice(0, 120)))
page.on('pageerror', e => logs.push('pageerror: ' + String(e).slice(0, 120)))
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
await page.evaluate(() => { const b = [...document.querySelectorAll('.studio-task button')].find(x => /افحص/.test(x.textContent || '')); b?.click() })
await sleep(2500)
const frameInfo = []
for (const frame of page.frames()) {
  if (!frame.url().startsWith('about:srcdoc')) continue
  try {
    const probe = await frame.evaluate(() => {
      let hasElement = false
      try { hasElement = Boolean(document.querySelector('#app')) } catch { hasElement = false }
      return { hasElement, body: document.body ? document.body.innerHTML.slice(0, 120) : null }
    })
    frameInfo.push(probe)
    await frame.evaluate(() => { parent.postMessage({ type: 'codeverse-assert', result: { ok: true, detail: 'probe from frame' } }, '*') })
  } catch (error) {
    frameInfo.push({ error: String(error).slice(0, 120) })
  }
}
await sleep(1200)
const checks = await page.evaluate(() => [...document.querySelectorAll('.studio-task-checks li')].map(li => li.textContent?.trim()))
console.log(JSON.stringify({ frameInfo, checks, logs: logs.slice(-8) }, null, 1))
await browser.close()

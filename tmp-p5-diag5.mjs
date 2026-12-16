import puppeteer from 'puppeteer-core'
const sleep = ms => new Promise(r => setTimeout(r, ms))
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', userDataDir: '/tmp/p5/profileD', args: ['--no-sandbox', '--disable-dev-shm-usage'] })
const page = await browser.newPage()
await page.setViewport({ width: 390, height: 1200 })
const logs = []
page.on('console', m => logs.push(m.text().slice(0, 120)))
page.on('pageerror', e => logs.push('PAGEERROR ' + String(e).slice(0, 200)))
await page.goto('http://localhost:4173/', { waitUntil: 'networkidle2', timeout: 60000 })
await page.evaluate(async () => { for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); for (const k of await caches.keys()) await caches.delete(k) })
const project = { id: 'p1', name: 'x', language: 'HTML', files: [{ id: 'f1', name: 'index.html', language: 'HTML', content: '<!doctype html><html><body><div id="app"><h1>hi</h1></div></body></html>' }], folders: [], activeFileId: 'f1', updatedAt: Date.now(), lessonId: 'html-01', lessonCode: '<div id="app"></div>' }
await page.evaluate(p => { localStorage.setItem('codeverse-studio-projects-v1', JSON.stringify([p])); localStorage.setItem('codeverse-studio-active-project-v1', p.id) }, project)
await page.reload({ waitUntil: 'networkidle2' })
await sleep(2000)
await page.evaluate(() => { [...document.querySelectorAll('button')].find(b => b.textContent?.trim() === 'المحرر')?.click() })
await sleep(1500)
const click = async () => page.evaluate(() => { const b = [...document.querySelectorAll('.studio-task button')].find(x => /افحص/.test(x.textContent || '')); const disabled = b?.disabled; b?.click(); return disabled })
const state = async () => page.evaluate(() => ({
  checks: [...document.querySelectorAll('.studio-task-checks li')].map(li => li.textContent?.trim()),
  buttonDisabled: [...document.querySelectorAll('.studio-task button')].find(x => /افحص/.test(x.textContent || ''))?.disabled,
  buttonText: [...document.querySelectorAll('.studio-task button')].find(x => /افحص/.test(x.textContent || ''))?.textContent?.trim(),
  frameKey: document.querySelectorAll('.studio-preview').length,
}))
const first = await click()
await sleep(3000)
const afterFirst = await state()
// edit the file
await page.evaluate(() => { document.querySelector('.cm-content')?.focus() })
await page.keyboard.down('Control'); await page.keyboard.press('KeyA'); await page.keyboard.up('Control')
await page.evaluate(() => document.execCommand('insertText', false, '<!doctype html><html><body><p>no element</p></body></html>'))
await sleep(1000)
const second = await click()
const samples = []
for (let i = 0; i < 8; i += 1) { await sleep(1000); samples.push(await page.evaluate(() => ({ n: document.querySelectorAll('.studio-task-checks li').length }))) }
const afterSecond = await state()
const panelHtml = await page.evaluate(() => document.querySelector('.studio-task')?.innerHTML?.slice(0, 300) ?? 'NO PANEL')
let frameBody = null
for (const frame of page.frames()) { if (frame.url().includes('preview-host')) { try { frameBody = await frame.evaluate(() => document.body.innerHTML.slice(0, 120)) } catch (e) { frameBody = 'err ' + String(e).slice(0, 60) } } }
const afterSecondFull = { ...afterSecond, frameBody }
console.log(JSON.stringify({ first, afterFirst, second, samples, panelHtml, afterSecond: afterSecondFull, logs: logs.slice(-8) }, null, 1))
await browser.close()

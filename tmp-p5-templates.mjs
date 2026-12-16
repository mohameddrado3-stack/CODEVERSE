import puppeteer from 'puppeteer-core'
const sleep = ms => new Promise(r => setTimeout(r, ms))
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', userDataDir: '/tmp/p5/profileT', args: ['--no-sandbox', '--disable-dev-shm-usage'] })
const page = await browser.newPage()
await page.setViewport({ width: 390, height: 1400 })
const logs = []
page.on('console', m => logs.push(m.text().slice(0, 100)))
await page.goto('http://localhost:4173/', { waitUntil: 'networkidle2', timeout: 60000 })
await page.evaluate(async () => { for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); for (const k of await caches.keys()) await caches.delete(k) })
await page.reload({ waitUntil: 'networkidle2' })
await sleep(1800)
await page.evaluate(() => { [...document.querySelectorAll('button')].find(b => b.textContent?.trim() === 'المحرر')?.click() })
await sleep(1200)
await page.evaluate(() => { [...document.querySelectorAll('button')].find(x => x.textContent?.includes('إنشاء مشروع'))?.click() })
await sleep(700)
const created = await page.evaluate(() => {
  const form = document.querySelector('.studio-modal')
  if (!form) return 'no modal'
  const input = form.querySelector('input')
  const select = form.querySelector('select')
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
  setter.call(input, 'لعبة من قالب')
  input.dispatchEvent(new Event('input', { bubbles: true }))
  const sel = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set
  sel.call(select, 'game')
  select.dispatchEvent(new Event('change', { bubbles: true }))
  form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
  return 'submitted'
})
await sleep(1600)
const files = await page.evaluate(() => [...document.querySelectorAll('.studio-file, .studio-rail button')].map(b => b.textContent?.trim()).filter(t => t && /\./.test(t)).slice(0, 6))
await page.evaluate(() => { [...document.querySelectorAll('button')].find(b => /تشغيل \/ معاينة/.test(b.textContent || ''))?.click() })
await sleep(2500)
let frameBody = null
for (const frame of page.frames()) { if (frame.url().includes('preview-host')) { try { frameBody = await frame.evaluate(() => document.body.innerHTML.slice(0, 160)) } catch {} } }
await page.evaluate(() => { [...document.querySelectorAll('button')].find(b => /اسأل المساعد/.test(b.textContent || ''))?.click() })
await sleep(1500)
const draft = await page.evaluate(() => {
  const box = document.querySelector('#codeverse-assistant-drawer textarea, .assistant-drawer textarea, textarea')
  return box ? box.value.slice(0, 160) : 'NO TEXTAREA'
})
console.log(JSON.stringify({ created, files, frameBody, draft, logs: logs.slice(-4) }, null, 1))
await browser.close()

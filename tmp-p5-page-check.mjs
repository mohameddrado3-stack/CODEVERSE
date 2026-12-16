import puppeteer from 'puppeteer-core'
import fs from 'node:fs'
const sleep = ms => new Promise(r => setTimeout(r, ms))
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', userDataDir: '/tmp/p5/profileC', args: ['--no-sandbox', '--disable-dev-shm-usage'] })
const page = await browser.newPage()
await page.setViewport({ width: 390, height: 1400 })
await page.goto('http://localhost:4173/', { waitUntil: 'networkidle2', timeout: 60000 })
await page.evaluate(async () => { for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); for (const k of await caches.keys()) await caches.delete(k) })

const lessonCode = '<div id="app">\n  <h1>مرحبا</h1>\n</div>'
const project = {
  id: 'proj-page-check',
  name: 'درس صفحة',
  language: 'HTML',
  files: [{ id: 'file-1', name: 'index.html', language: 'HTML', content: '<!doctype html>\n<html lang="ar" dir="rtl"><head><meta charset="UTF-8"><title>تجربة</title></head><body><div id="app"><h1>مرحبا</h1></div></body></html>' }],
  folders: [],
  activeFileId: 'file-1',
  updatedAt: Date.now(),
  lessonId: 'html-01',
  lessonCode,
}
await page.evaluate(seed => {
  localStorage.setItem('codeverse-studio-projects-v1', JSON.stringify([seed.project]))
  localStorage.setItem('codeverse-studio-active-project-v1', seed.project.id)
}, { project })
await page.reload({ waitUntil: 'networkidle2' })
await sleep(2200)

const openStudio = async () => {
  await page.evaluate(() => { const btn = [...document.querySelectorAll('button')].find(b => b.textContent?.trim() === 'المحرر'); btn?.click() })
  await sleep(1500)
}
await openStudio()
const panelPresent = await page.evaluate(() => Boolean(document.querySelector('.studio-task')))
const clickCheck = async () => {
  await page.evaluate(() => { const b = [...document.querySelectorAll('.studio-task button')].find(x => /افحص/.test(x.textContent || '')); b?.click() })
}
await clickCheck()
await sleep(3500)
const passState = await page.evaluate(() => ({
  checks: [...document.querySelectorAll('.studio-task-checks li')].map(li => ({ text: li.textContent?.trim(), ok: li.classList.contains('ok') })),
  notice: document.querySelector('.studio-notice')?.textContent ?? document.body.innerText.match(/الفحص[^\n]*/)?.[0] ?? '',
}))
await page.screenshot({ path: '/tmp/p5/page-check-pass.png' })

// now break the page: remove the element the lesson asks for
await page.evaluate(() => {
  const editor = document.querySelector('.cm-content')
  editor?.focus()
})
await page.keyboard.down('Control'); await page.keyboard.press('KeyA'); await page.keyboard.up('Control')
await page.evaluate(() => document.execCommand('insertText', false, '<!doctype html><html><body><p>مفيش العنصر</p></body></html>'))
await sleep(900)
await clickCheck()
await sleep(3500)
const failState = await page.evaluate(() => ({
  checks: [...document.querySelectorAll('.studio-task-checks li')].map(li => ({ text: li.textContent?.trim(), ok: li.classList.contains('ok') })),
}))
await page.screenshot({ path: '/tmp/p5/page-check-fail.png' })
const completion = await page.evaluate(async () => {
  const db = await new Promise(res => { const r = indexedDB.open('codeverse-app'); r.onsuccess = () => res(r.result) })
  const rows = await new Promise(res => { const r = db.transaction('kv').objectStore('kv').getAll(); r.onsuccess = () => res(r.result) })
  const studio = rows.find(row => row.key === 'codeverse-completion-signals-v1')
  db.close()
  return studio ? JSON.parse(studio.value).studio ?? null : null
})
const proof = { panelPresent, passState, failState, completionSignalsStudio: completion }
fs.writeFileSync('/tmp/p5/page-check-proof.json', JSON.stringify(proof, null, 1))
console.log(JSON.stringify(proof, null, 1))
await browser.close()

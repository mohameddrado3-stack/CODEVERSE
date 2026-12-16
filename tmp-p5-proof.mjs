import puppeteer from 'puppeteer-core'
import fs from 'node:fs'
const sleep = ms => new Promise(r => setTimeout(r, ms))
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', userDataDir: '/tmp/p5/profile', args: ['--no-sandbox', '--disable-dev-shm-usage'] })
const page = await browser.newPage()
await page.setViewport({ width: 390, height: 1400, deviceScaleFactor: 1.5 })
await page.goto('http://localhost:4173/', { waitUntil: 'networkidle2', timeout: 60000 })
await page.evaluate(async () => { for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); for (const k of await caches.keys()) await caches.delete(k) })
await page.reload({ waitUntil: 'networkidle2' })
await sleep(1500)
const openStudio = async () => {
  await page.evaluate(() => { const btn = [...document.querySelectorAll('button')].find(b => b.textContent?.trim() === 'المحرر'); if (btn) btn.click() })
  await sleep(1200)
}
const state = async () => page.evaluate(async () => {
  const dbs = await indexedDB.databases()
  const kv = {}
  if (dbs.some(d => d.name === 'codeverse-app')) {
    const db = await new Promise(res => { const r = indexedDB.open('codeverse-app'); r.onsuccess = () => res(r.result) })
    const rows = await new Promise(res => { const r = db.transaction('kv').objectStore('kv').getAll(); r.onsuccess = () => res(r.result) })
    for (const row of rows) if (String(row.key).startsWith('codeverse-studio')) kv[row.key] = row.value
    db.close()
  }
  return kv
})
await openStudio()
const created = await page.evaluate(() => {
  const open = [...document.querySelectorAll('button')].find(x => x.textContent?.includes('إنشاء مشروع'))
  open?.click()
  return Boolean(open)
})
await sleep(800)
const submitted = await page.evaluate(() => {
  const input = document.querySelector('.studio-modal input')
  const form = document.querySelector('.studio-modal')
  if (!input || !form) return false
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
  setter.call(input, 'مشروع إثبات الحفظ')
  input.dispatchEvent(new Event('input', { bubbles: true }))
  form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
  return true
})
await sleep(1800)
const marker = 'const codeverseRestoreProof = 4711'
await page.evaluate(text => {
  const editor = document.querySelector('.cm-content')
  if (!editor) return
  editor.focus()
  document.execCommand('insertText', false, text)
}, marker)
await sleep(2500)
const before = await state()
const beforeText = await page.evaluate(() => document.body.innerText.includes('codeverseRestoreProof'))
await page.screenshot({ path: '/tmp/p5/before-reload.png' })
await page.reload({ waitUntil: 'networkidle2' })
await sleep(2200)
await openStudio()
const afterText = await page.evaluate(() => document.body.innerText.includes('codeverseRestoreProof'))
const after = await state()
await page.screenshot({ path: '/tmp/p5/after-reload.png' })
const proof = {
  openedStudio: created, submittedProject: submitted,
  markerVisibleBeforeReload: beforeText,
  markerVisibleAfterColdReload: afterText,
  storageKeysBefore: Object.keys(before).sort(),
  markerInStoredProjectBefore: (before['codeverse-studio-projects-v1'] ?? '').includes('codeverseRestoreProof'),
  activeProjectStoredBefore: before['codeverse-studio-active-project-v1'] ?? null,
  storageKeysAfter: Object.keys(after).sort(),
}
fs.writeFileSync('/tmp/p5/proof.json', JSON.stringify(proof, null, 1))
console.log(JSON.stringify(proof, null, 1))
await browser.close()

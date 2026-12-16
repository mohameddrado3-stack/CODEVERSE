// A browser check that the preview frame actually runs the learner's script, and that the page task
// reports on what the browser rendered. It exists because the emulator matrix passed for two phases
// while every inline script in the preview was blocked by the app's CSP: nothing asserted that a
// script in the preview ran.
//
// Run after a build, with the app served:  node scripts/verify-preview-frame.mjs [url]
// Chrome is expected at CHROME_PATH or /usr/bin/google-chrome.

import puppeteer from 'puppeteer-core'

const url = process.argv[2] ?? 'http://localhost:4173/'
const chromePath = process.env.CHROME_PATH || '/usr/bin/google-chrome'
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
let failed = false
const fail = message => { console.error('FAIL: ' + message); failed = true }

const project = html => ({
  id: 'preview-frame-check',
  name: 'فحص المعاينة',
  language: 'HTML',
  files: [{ id: 'file-1', name: 'index.html', language: 'HTML', content: html }],
  folders: [],
  activeFileId: 'file-1',
  updatedAt: Date.now(),
  lessonId: 'html-01',
  lessonCode: '<div id="app">\n  <h1>مرحبا</h1>\n</div>',
})

// One case per page load: the preview host replaces itself when it writes, so each case starts from
// a fresh app session. (Repeating the check inside one session is a known open bug.)
const runCase = async (html, profile, checkTwice = false) => {
  // A fresh profile per case: the app keeps projects in IndexedDB, so clearing localStorage is not
  // enough to start a case from nothing.
  const browser = await puppeteer.launch({ executablePath: chromePath, headless: 'new', userDataDir: profile, args: ['--no-sandbox', '--disable-dev-shm-usage'] })
  const page = await browser.newPage()
  await page.setViewport({ width: 390, height: 1200 })
  const consoleLines = []
  page.on('console', message => consoleLines.push(message.text()))
  await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 })
  await page.evaluate(async () => {
    for (const registration of await navigator.serviceWorker.getRegistrations()) await registration.unregister()
    for (const key of await caches.keys()) await caches.delete(key)
    for (const key of Object.keys(localStorage)) if (key.startsWith('codeverse-studio')) localStorage.removeItem(key)
  })
  await page.evaluate(seed => {
    localStorage.setItem('codeverse-studio-projects-v1', JSON.stringify([seed]))
    localStorage.setItem('codeverse-studio-active-project-v1', seed.id)
  }, project(html))
  await page.reload({ waitUntil: 'networkidle2' })
  await sleep(2000)
  await page.evaluate(() => {
    const button = [...document.querySelectorAll('button')].find(item => item.textContent?.trim() === 'المحرر')
    button?.click()
  })
  await sleep(1500)
  const panel = await page.$('.studio-task')
  if (!panel) fail('the lesson task panel is not on the editor for a page lesson')
  await page.evaluate(() => {
    const button = [...document.querySelectorAll('.studio-task button')].find(item => /افحص/.test(item.textContent || ''))
    button?.click()
  })
  await sleep(4000)
  const checks = await page.evaluate(() => [...document.querySelectorAll('.studio-task-checks li')].map(item => ({ text: item.textContent?.trim() ?? '', ok: item.classList.contains('ok') })))
  let secondChecks = null
  if (checkTwice) {
    await page.evaluate(() => { document.querySelector('.cm-content')?.focus() })
    await page.keyboard.down('Control'); await page.keyboard.press('KeyA'); await page.keyboard.up('Control')
    await page.evaluate(() => document.execCommand('insertText', false, '<!doctype html><html><body><p>مفيش العنصر</p></body></html>'))
    await sleep(900)
    await page.evaluate(() => {
      const button = [...document.querySelectorAll('.studio-task button')].find(item => /افحص/.test(item.textContent || ''))
      button?.click()
    })
    await sleep(4000)
    secondChecks = await page.evaluate(() => [...document.querySelectorAll('.studio-task-checks li')].map(item => ({ text: item.textContent?.trim() ?? '', ok: item.classList.contains('ok') })))
  }
  await browser.close()
  return { checks, secondChecks, consoleLines }
}

try {
  const good = await runCase('<!doctype html><html lang="ar" dir="rtl"><body><div id="app"><h1>مرحبا</h1></div><script>console.log("PREVIEW-SCRIPT-RAN")</script></body></html>', '/tmp/codeverse-preview-good', true)
  if (!good.checks.length) fail('the page check reported nothing on a page that has the element')
  if (good.checks.length && !good.checks.some(check => check.ok)) fail('the page check did not pass on a page that has the element: ' + JSON.stringify(good.checks))
  if (!good.consoleLines.some(line => line.includes('PREVIEW-SCRIPT-RAN'))) fail("the learner's own script did not run inside the preview frame")
  if (!good.secondChecks || !good.secondChecks.length) fail('the second check in the same session reported nothing')
  if (good.secondChecks && good.secondChecks.some(check => check.ok)) fail('the second check in the same session still passed after the element was removed: ' + JSON.stringify(good.secondChecks))

  const broken = await runCase('<!doctype html><html><body><p>مفيش العنصر</p></body></html>', '/tmp/codeverse-preview-broken')
  if (!broken.checks.length) fail('the page check reported nothing after the element was removed')
  if (broken.checks.some(check => check.ok)) fail('the page check passed after the element was removed')

  console.log(JSON.stringify({ good: good.checks, secondCheckSameSession: good.secondChecks, broken: broken.checks, previewScriptRan: good.consoleLines.some(line => line.includes('PREVIEW-SCRIPT-RAN')) }, null, 1))
} catch (error) {
  fail('the check threw: ' + String(error).slice(0, 300))
}
if (failed) process.exitCode = 1

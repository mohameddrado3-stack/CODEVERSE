// Photographs every screen of the app at 320x640 in both themes, with an assertion per screen.
//
// It drives the web build in a real Chrome, so it can read the DOM: each step navigates, waits for
// the element that only that screen has, and fails when the element is not there instead of saving
// whatever happened to be on the page. The Android tour cannot do this (uiautomator does not walk
// the WebView), which is why the same job runs here.
//
// Usage: node scripts/capture-screens.mjs <url> <out-dir>
// The caller starts the preview server; this only drives it.

import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const url = process.argv[2] ?? 'http://localhost:4173/'
const onlyTheme = (process.argv[4] || '').trim()
const outDir = process.argv[3] ?? 'screens'
const chrome = process.env.CHROME_PATH || '/usr/bin/google-chrome'
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

mkdirSync(outDir, { recursive: true })

// Each screen: how to get there, and the one thing that proves we are there.
const SCREENS = [
  { id: 'home', nav: null, wait: '.hero, .home-hero', label: 'الرئيسية' },
  { id: 'academy', nav: 'أكاديمية البرمجة', wait: '.path-grid .path-card', label: 'قائمة المسارات' },
  { id: 'course', after: 'academy', click: '.path-card', wait: '.detail-panel h2', label: 'صفحة المسار' },
  { id: 'lesson', after: 'course', click: '.course-module summary', thenClick: '.module-linked-lessons button', wait: '.lesson-content', label: 'الدرس' },
  { id: 'baccalaureate', nav: 'منهج البكالوريا', wait: '.bac-panel, .bac-question-card, .bac-exam-chapter', label: 'منهج البكالوريا' },
  { id: 'book', after: 'baccalaureate', clickText: 'كتاب الوزارة', wait: '.book-page-text, .book-local-status, .book-empty-state', label: 'قارئ الكتاب' },
  { id: 'exam', after: 'baccalaureate', clickText: 'امتحان تراكمي', wait: '.bac-exam-builder, .bac-generated-exam', label: 'الاختبار' },
  { id: 'progress', nav: 'دراستي', wait: '.dashboard-chart, .progress-center, .study-board', label: 'دراستي' },
  { id: 'flashcards', nav: 'بطاقات المصطلحات', wait: '.flashcards-page, .flash-card', label: 'البطاقات' },
  { id: 'assistant', nav: 'مساعد الذكاء الاصطناعي', wait: '.ai-chat-shell .ai-composer', label: 'المساعد' },
  { id: 'studio', nav: 'المحرر الرئيسي', wait: '.studio-workbench, .studio-project-rail', label: 'المحرر' },
  { id: 'privacy', nav: 'الخصوصية', wait: '.privacy-page', label: 'الخصوصية' },
]

const results = []
const failures = []

const browser = await puppeteer.launch({ executablePath: chrome, headless: 'new', userDataDir: '/tmp/capture-' + Date.now(), args: ['--no-sandbox', '--disable-dev-shm-usage'] })
const page = await browser.newPage()
await page.setViewport({ width: 320, height: 640, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 })
await sleep(1500)
await page.evaluate(() => {
  for (const button of document.querySelectorAll('button')) {
    if ((button.textContent || '').includes('تخطي') || (button.textContent || '').includes('إغلاق')) button.click()
  }
})
await sleep(600)

const openNav = async label => {
  const opened = await page.evaluate(target => {
    const direct = [...document.querySelectorAll('aside button, aside a, nav button, nav a')]
      .find(item => (item.textContent || '').trim() === target && item.offsetParent)
    if (direct) { direct.click(); return 'direct' }
    const menu = [...document.querySelectorAll('button')].find(b => (b.getAttribute('aria-label') || '').includes('فتح القائمة'))
    if (menu) { menu.click(); return 'menu' }
    return null
  }, label)
  await sleep(700)
  if (opened === 'menu') {
    await page.evaluate(target => {
      const item = [...document.querySelectorAll('aside button, aside a, nav button, nav a')]
        .find(el => (el.textContent || '').trim() === target)
      item?.click()
    }, label)
    await sleep(1200)
  }
  return opened
}

const capture = async (name, selector) => {
  const file = join(outDir, name + '.png')
  // Put the element the assertion is about in the picture. Without this the shot is the top of the
  // page and the asserted element can be a screen below it, which is how a picture of the wrong
  // thing passes a check about the right one.
  await page.evaluate(sel => { document.querySelector(sel)?.scrollIntoView({ block: 'start' }) }, selector)
  await sleep(350)
  await page.screenshot({ path: file })
  const present = await page.evaluate(sel => !!document.querySelector(sel), selector)
  if (!present) failures.push({ screen: name, problem: 'expected element missing: ' + selector })
  results.push({ screen: name, file, present })
  return present
}

const runTheme = async theme => {
  if (theme === 'light') {
    const label = await page.evaluate(() => {
      const button = [...document.querySelectorAll('button')].find(b => (b.getAttribute('aria-label') || '').includes('الوضع'))
      return button ? button.getAttribute('aria-label') : null
    })
    if (!label) { failures.push({ screen: 'theme', problem: 'theme control not found in the DOM' }); return }
    await page.evaluate(() => {
      const button = [...document.querySelectorAll('button')].find(b => (b.getAttribute('aria-label') || '').includes('تفعيل الوضع الفاتح'))
      button?.click()
    })
    await sleep(900)
  }

  for (const screen of SCREENS) {
    try {
      if (screen.after) {
        // Navigate to the parent screen again, then take the one step down.
        const parent = SCREENS.find(item => item.id === screen.after)
        if (parent?.nav) { await openNav(parent.nav); await sleep(1200) }
        if (parent?.click) { await page.click(parent.click).catch(() => {}); await sleep(1200) }
        if (screen.click) { await page.click(screen.click).catch(() => {}); await sleep(900) }
        if (screen.thenClick) { await page.click(screen.thenClick).catch(() => {}); await sleep(1500) }
        if (screen.clickText) {
          await page.evaluate(text => {
            const target = [...document.querySelectorAll('button, [role="tab"]')]
              .find(el => (el.textContent || '').includes(text))
            target?.click()
          }, screen.clickText)
          await sleep(1500)
        }
      } else if (screen.nav) {
        await openNav(screen.nav)
        await sleep(1000)
      }
      await page.waitForSelector(screen.wait, { timeout: 3000 }).catch(() => {})
      await sleep(400)
      await capture(`${theme}-${screen.id}`, screen.wait)
    } catch (error) {
      failures.push({ screen: `${theme}-${screen.id}`, problem: String(error).slice(0, 160) })
    }
  }
}

if (!onlyTheme || onlyTheme === 'dark') await runTheme('dark')
if (!onlyTheme || onlyTheme === 'light') await runTheme('light')
await browser.close()

writeFileSync(join(outDir, 'manifest.json'), JSON.stringify({ url, results, failures }, null, 2))
console.log(`captured ${results.filter(r => r.present).length}/${results.length} screens; ${failures.length} problem(s)`)
for (const failure of failures) console.log('  ' + failure.screen + ': ' + failure.problem)
process.exitCode = failures.length ? 1 : 0

// Phone screenshots of CODEVERSE at 390x844 for every screen the redesign touches.
import puppeteer from 'puppeteer-core'
import fs from 'node:fs'

const URL = process.env.APP_URL || 'http://localhost:5173/'
const OUT = process.env.OUT_DIR
const PREFIX = process.env.PREFIX || ''

fs.mkdirSync(OUT, { recursive: true })

const seed = () => {
  const now = Date.now()
  localStorage.setItem('codeverse-theme-v1', 'dark')
  localStorage.setItem('codeverse-notes-v1', JSON.stringify([
    { id: 'n1', text: 'مراجعة closure وthis قبل مقابلة الأسبوع الجاي، وكتابة مثال صغير لكل حالة.', createdAt: now - 86400000 },
    { id: 'n2', text: 'خطة: أبني صفحة portfolio بـ React وأربطها بـ API بسيط على Cloudflare Worker.', createdAt: now - 3600000 },
  ]))
  localStorage.setItem('codeverse-snippets-v1', JSON.stringify([
    { id: 's1', title: 'Fetch with retry', language: 'JavaScript', code: 'const res = await fetch(url, { headers: { "Accept": "application/json" } });\nif (!res.ok) throw new Error(`HTTP ${res.status}`);', createdAt: now - 7200000 },
  ]))
  localStorage.setItem('codeverse-projects-v1', JSON.stringify([
    { id: 'p1', name: 'متتبع المصاريف', stack: 'React, TypeScript, SQLite', description: 'تطبيق صغير لتسجيل المصاريف اليومية وعرض تقرير شهري.', status: 'active', createdAt: now - 172800000 },
  ]))
  localStorage.setItem('codeverse-activity-days-v1', JSON.stringify(['2026-12-10', '2026-12-11', '2026-12-13', '2026-12-14', '2026-12-15']))
  localStorage.setItem('codeverse-exam-history-v1', JSON.stringify([
    { id: 'e1', courseId: 'python', score: 7, total: 10, completedAt: now - 90000000, wrongQuestionIds: [] },
    { id: 'e2', courseId: 'javascript', score: 9, total: 10, completedAt: now - 4000000, wrongQuestionIds: [] },
  ]))
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms))

const nav = async (page, index, waitFor) => {
  await page.evaluate((i) => {
    document.querySelectorAll('.side-nav .nav-item')[i]?.click()
  }, index)
  await wait(900)
  if (waitFor) {
    await page.waitForSelector(waitFor, { timeout: 20000 }).catch(() => console.error('missing', waitFor))
    await wait(700)
  }
}

const clickSel = async (page, sel, nth = 0) => {
  await page.evaluate((s, n) => {
    const el = document.querySelectorAll(s)[n]
    el?.scrollIntoView({ block: 'center' })
    el?.click()
  }, sel, nth)
  await wait(800)
}

const scrollToSel = async (page, sel) => {
  await page.evaluate((s) => {
    document.querySelector(s)?.scrollIntoView({ block: 'start', behavior: 'instant' })
  }, sel)
  await wait(600)
}

const steps = [
  { name: '01-home', run: async () => {} },
  { name: '02-home-light', run: async (page) => { await clickSel(page, '.preference-button'); await scrollToSel(page, '.hero') } },
  { name: '03-academy-list', run: async (page) => { await nav(page, 1, '.path-card') } },
  { name: '04-academy-course', run: async (page) => { await nav(page, 1, '.path-card'); await clickSel(page, '.path-card', 0); await wait(600) } },
  { name: '05-lesson', run: async (page) => { await nav(page, 1, '.path-card'); await clickSel(page, '.path-card', 0); await wait(500); await clickSel(page, '.available-lesson .primary-button', 0); await wait(500); await scrollToSel(page, '.lesson-content') } },
  { name: '06-exam', run: async (page) => { await nav(page, 8, '.quiz-panel') } },
  { name: '07-studio-skeleton', run: async (page) => { await nav(page, 4, null); await page.screenshot({ path: `${OUT}/${PREFIX}07-studio-skeleton.png` }) } },
  { name: '08-studio', run: async (page) => { await nav(page, 4, '.studio-layout') } },
  { name: '09-ai', run: async (page) => { await nav(page, 7, '.ai-chat-shell') } },
  { name: '10-progress', run: async (page) => {
      await nav(page, 2, '.learning-suite')
      await page.evaluate(() => {
        const tab = [...document.querySelectorAll('.learning-suite-tabs button')].find((b) => /لوحة|تقدم|dashboard/i.test(b.textContent || ''))
        tab?.click()
      })
      await wait(900)
    } },
  { name: '11-notes', run: async (page) => { await nav(page, 10, '.notes-heading'); await scrollToSel(page, '.notes-heading') } },
  { name: '12-workspace-forms', run: async (page) => { await nav(page, 10, '.snippet-form'); await scrollToSel(page, '.snippet-form') } },
  { name: '13-tools', run: async (page) => { await nav(page, 6, '.tool-panel') } },
  { name: '14-baccalaureate', run: async (page) => { await nav(page, 3, '.bac-hero') } },
  { name: '15-library', run: async (page) => { await nav(page, 9, '.library-item') } },
  { name: '16-cyber', run: async (page) => { await nav(page, 5, '.cyber-lab') } },
  { name: '17-notes-light', run: async (page) => { await clickSel(page, '.preference-button'); await nav(page, 10, '.notes-heading'); await scrollToSel(page, '.notes-heading') } },
  { name: '18-lesson-light', run: async (page) => { await clickSel(page, '.preference-button'); await nav(page, 1, '.path-card'); await clickSel(page, '.path-card', 0); await wait(500); await clickSel(page, '.available-lesson .primary-button', 0); await wait(500); await scrollToSel(page, '.lesson-content') } },
]
const WIDTH = Number(process.env.WIDTH || 390)
const SAVE = process.env.SHOTS === '1'
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars','--force-color-profile=srgb'] })
const page = await browser.newPage()
await page.setViewport({ width: WIDTH, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
await page.evaluateOnNewDocument(seed)
page.on('pageerror', (e) => console.error('pageerror:', e.message))
await page.goto(URL, { waitUntil: 'networkidle2', timeout: 90000 })
await wait(1500)
const probe = () => {
  const out = { topbar: null, hitsTop: [], hitsBottom: [], heads: [], clipped: [], overflowX: 0 }
  const vw = window.innerWidth
  out.overflowX = document.documentElement.scrollWidth - vw
  let bar = null
  for (const el of document.querySelectorAll('body *')) {
    const cs = getComputedStyle(el), r = el.getBoundingClientRect()
    if ((cs.position === 'sticky' || cs.position === 'fixed') && r.top <= 1 && r.height >= 44 && r.width > 300 && !el.closest('.sidebar')) { bar = el; break }
  }
  const content = document.querySelector('.content-page') || document.querySelector('main')
  const scroller = (() => {
    let sc = document.scrollingElement, best = sc.scrollHeight - sc.clientHeight
    for (const el of document.querySelectorAll('body *')) {
      const cs = getComputedStyle(el)
      if (!/(auto|scroll)/.test(cs.overflowY)) continue
      const d = el.scrollHeight - el.clientHeight
      if (d > best + 20) { best = d; sc = el }
    }
    return sc
  })()
  const scan = () => {
    if (!bar || !content) return []
    const br = bar.getBoundingClientRect()
    const hits = []
    for (const el of content.querySelectorAll('*')) {
      const cs = getComputedStyle(el), r = el.getBoundingClientRect()
      if (r.height < 6 || r.width < 6) continue
      if (cs.display === 'none' || cs.visibility === 'hidden' || cs.position === 'fixed' || cs.position === 'sticky') continue
      if (el.closest('.tab-bar') || el.closest('.assistant-dock-panel') || el.closest('.sidebar')) continue
      if (r.top < br.bottom - 2 && r.bottom > br.top + 2) hits.push((el.className && el.className.toString().slice(0, 34)) || el.tagName)
    }
    return hits.slice(0, 5)
  }
  if (bar) out.topbar = Math.round(bar.getBoundingClientRect().height)
  window.scrollTo(0, 0)
  document.documentElement.scrollTop = 0
  document.body.scrollTop = 0
  for (const el of document.querySelectorAll('body *')) {
    const cs = getComputedStyle(el)
    if (/(auto|scroll)/.test(cs.overflowY) && el.scrollTop) el.scrollTop = 0
  }
  scroller.scrollTop = 0
  out.hitsTop = scan()
  scroller.scrollTop = scroller.scrollHeight
  out.hitsBottom = scan()
  scroller.scrollTop = 0
  for (const el of document.querySelectorAll('h1, h2, h3')) {
    const cs = getComputedStyle(el), rr = el.getBoundingClientRect()
    if (cs.display === 'none' || cs.visibility === 'hidden' || rr.width < 4 || rr.height < 4) continue
    const t = (el.textContent || '').trim().slice(0, 22)
    if (el.scrollWidth > el.clientWidth + 1) out.heads.push({ t, sw: el.scrollWidth, cw: el.clientWidth })
    let p = el.parentElement
    while (p) {
      const pcs = getComputedStyle(p)
      if (/(hidden|clip)/.test(pcs.overflowX)) {
        const a = el.getBoundingClientRect(), b = p.getBoundingClientRect()
        if (a.left < b.left - 1 || a.right > b.right + 1) out.clipped.push({ t, cls: (p.className || '').toString().slice(0, 28) })
        break
      }
      p = p.parentElement
    }
  }
  out.heads = out.heads.slice(0, 4); out.clipped = out.clipped.slice(0, 4)
  return out
}
const rows = []
for (const step of steps) {
  try {
    await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 60000 })
    await wait(1100)
    await step.run(page)
    await page.evaluate(() => { document.scrollingElement.scrollTop = 0 })
    await wait(250)
    if (SAVE) await page.screenshot({ path: `${OUT}/${PREFIX}${step.name}.png` })
    const r = await page.evaluate(probe)
    rows.push({ screen: step.name, ...r })
    const bad = r.overflowX || r.hitsTop.length || r.hitsBottom.length || r.heads.length || r.clipped.length
    console.log((bad ? 'FAIL ' : 'ok   ') + step.name + ' ' + JSON.stringify({ ox: r.overflowX, top: r.hitsTop, bottom: r.hitsBottom, heads: r.heads, clipped: r.clipped, bar: r.topbar }))
  } catch (err) { console.error('ERR', step.name, err.message) }
}
fs.writeFileSync(`${OUT}/verify-${WIDTH}.json`, JSON.stringify(rows, null, 1))
await browser.close()

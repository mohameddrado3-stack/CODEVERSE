import puppeteer from 'puppeteer-core'
import fs from 'node:fs'
const sleep = ms => new Promise(r => setTimeout(r, ms))
const scale = process.argv[2] || '2'
const width = Number(process.argv[3] || 390)
const outDir = process.argv[4] || '/tmp/p6/scale'
fs.mkdirSync(outDir, { recursive: true })
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', userDataDir: '/tmp/p6/profile', args: ['--no-sandbox', '--disable-dev-shm-usage'] })
const page = await browser.newPage()
await page.setViewport({ width, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
const screens = [
  ['home', 'الرئيسية'], ['baccalaureate', 'البكالوريا'], ['studio', 'المحرر'], ['ai', 'المساعد'],
]
const report = {}
for (const theme of ['dark', 'light']) {
  for (const [id, label] of screens) {
    await page.goto(`http://localhost:4173/?fontScale=${scale}`, { waitUntil: 'networkidle2', timeout: 60000 })
    await page.evaluate(t => { localStorage.setItem('codeverse-theme-v1', t) }, theme)
    await page.reload({ waitUntil: 'networkidle2' })
    await sleep(1200)
    if (id !== 'home') {
      await page.evaluate(l => {
        const target = [...document.querySelectorAll('button, a')].find(b => (b.textContent || '').trim().startsWith(l))
        target?.click()
      }, label)
      await sleep(1400)
    }
    const metrics = await page.evaluate(() => {
      const root = document.documentElement
      const scaleValue = getComputedStyle(root).getPropertyValue('--fs-scale').trim()
      const bodySize = getComputedStyle(document.body).fontSize
      const clipped = []
      for (const el of document.querySelectorAll('body *')) {
        const style = getComputedStyle(el)
        if (style.display === 'none' || style.visibility === 'hidden') continue
        if (!el.textContent || !el.textContent.trim()) continue
        if (el.children.length > 0) continue
        if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1) {
          const rect = el.getBoundingClientRect()
          clipped.push({ text: el.textContent.trim().slice(0, 40), w: el.clientWidth, sw: el.scrollWidth, h: el.clientHeight, sh: el.scrollHeight, x: Math.round(rect.x), y: Math.round(rect.y) })
        }
      }
      const wide = document.documentElement.scrollWidth > window.innerWidth + 1 ? { page: document.documentElement.scrollWidth, win: window.innerWidth } : null
      return { scaleValue, bodySize, clipped: clipped.slice(0, 12), clippedCount: clipped.length, wide }
    })
    const file = `${outDir}/${theme}-${id}-${scale}x-${width}.png`
    await page.screenshot({ path: file, fullPage: false })
    report[`${theme}-${id}`] = metrics
    console.log(theme, id, JSON.stringify({ scale: metrics.scaleValue, body: metrics.bodySize, clipped: metrics.clippedCount, wide: metrics.wide }))
    if (metrics.clipped.length) console.log('   ', metrics.clipped.map(c => `${c.text}|${c.w}/${c.sw}|${c.h}/${c.sh}`).join(' ;; '))
  }
}
fs.writeFileSync(`${outDir}/report-${scale}x-${width}.json`, JSON.stringify(report, null, 2))
await browser.close()

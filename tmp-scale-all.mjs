import puppeteer from 'puppeteer-core'
import fs from 'node:fs'
const sleep = ms => new Promise(r => setTimeout(r, ms))
const scale = process.argv[2] || '2'
const width = Number(process.argv[3] || 390)
const outDir = process.argv[4] || '/tmp/p6/all'
fs.mkdirSync(outDir, { recursive: true })
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', userDataDir: '/tmp/p6/profile', args: ['--no-sandbox','--disable-dev-shm-usage'] })
const page = await browser.newPage()
await page.setViewport({ width, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
const screens = [
  ['home', null], ['academy', 'أكاديمية البرمجة'], ['learning', 'مركز التعلم الذكي'],
  ['cards', 'بطاقات المصطلحات'], ['baccalaureate', 'منهج البكالوريا'], ['studio', 'المحرر الرئيسي'],
  ['cyber', 'الأمن السيبراني'], ['ai', 'مساعد الذكاء الاصطناعي'], ['challenges', 'التحديات والمسابقات'], ['study', 'دراستي'],
]
for (const theme of (process.argv[5] || 'dark,light').split(',')) {
  for (const [id, label] of screens) {
    await page.goto(`http://localhost:4173/?fontScale=${scale}`, { waitUntil: 'networkidle2', timeout: 60000 })
    await page.evaluate(t => { localStorage.setItem('codeverse-theme-v1', t) }, theme)
    await page.reload({ waitUntil: 'networkidle2' })
    await sleep(900)
    if (label) {
      // The menu opens the sidebar on a phone; the item is inside it.
      const opened = await page.evaluate(() => {
        const btn = document.querySelector('[aria-label="فتح القائمة"]')
        if (btn) { btn.click(); return true }
        return false
      })
      await sleep(500)
      const clicked = await page.evaluate(l => {
        const items = [...document.querySelectorAll('aside button, aside a')]
        const target = items.find(el => (el.textContent || '').trim().startsWith(l))
        if (target) { target.click(); return true }
        return false
      }, label)
      if (!clicked && !opened) {
        await page.evaluate(l => {
          const target = [...document.querySelectorAll('button, a')].find(el => (el.textContent || '').trim().startsWith(l))
          target?.click()
        }, label)
      }
      await sleep(1600)
    }
    await page.screenshot({ path: `${outDir}/${theme}-${id}-${scale}x-${width}.png`, fullPage: false })
    const heading = await page.evaluate(() => (document.querySelector('h1')?.textContent || '').slice(0, 30))
    console.log(theme, id, '->', heading)
  }
}
await browser.close()

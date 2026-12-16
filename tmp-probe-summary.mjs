import puppeteer from 'puppeteer-core'
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', userDataDir: '/tmp/p6/profile3', args: ['--no-sandbox','--disable-dev-shm-usage'] })
const page = await browser.newPage()
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
await page.goto('http://localhost:4173/?fontScale=2', { waitUntil: 'networkidle2', timeout: 60000 })
await new Promise(r => setTimeout(r, 1200))
await page.evaluate(() => { document.querySelector('[aria-label="فتح القائمة"]')?.click() })
await new Promise(r => setTimeout(r, 500))
await page.evaluate(() => { [...document.querySelectorAll('aside button, aside a')].find(el => (el.textContent||'').trim().startsWith('أكاديمية البرمجة'))?.click() })
await new Promise(r => setTimeout(r, 1500))
console.log(await page.evaluate(() => {
  const el = document.querySelector('.academy-summary')
  if (!el) return 'none'
  const cs = getComputedStyle(el)
  return { display: cs.display, cols: cs.gridTemplateColumns, width: el.getBoundingClientRect().width, innerW: window.innerWidth, children: el.children.length }
}))
await browser.close()

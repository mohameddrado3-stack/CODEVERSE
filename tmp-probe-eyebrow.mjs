import puppeteer from 'puppeteer-core'
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', userDataDir: '/tmp/p6/profile2', args: ['--no-sandbox','--disable-dev-shm-usage'] })
const page = await browser.newPage()
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
await page.goto('http://localhost:4173/?fontScale=2', { waitUntil: 'networkidle2', timeout: 60000 })
await new Promise(r => setTimeout(r, 1500))
console.log(await page.evaluate(() => {
  const el = document.querySelector('.hero .eyebrow')
  if (!el) return 'no eyebrow'
  const cs = getComputedStyle(el)
  const parent = el.parentElement
  const pcs = getComputedStyle(parent)
  return {
    display: cs.display, whiteSpace: cs.whiteSpace, maxWidth: cs.maxWidth, width: el.getBoundingClientRect().width,
    parentWidth: parent.getBoundingClientRect().width, parentPad: pcs.paddingLeft + '/' + pcs.paddingRight,
    parentDisplay: pcs.display, fontSize: cs.fontSize, cls: document.documentElement.className,
  }
}))
await browser.close()

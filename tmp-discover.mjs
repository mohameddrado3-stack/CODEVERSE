import puppeteer from 'puppeteer-core'
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'] })
const page = await browser.newPage()
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 })
await page.goto('http://localhost:4173/', { waitUntil: 'networkidle2', timeout: 60000 })
await new Promise(r => setTimeout(r, 2500))
const items = await page.evaluate(() => Array.from(document.querySelectorAll('button, [role="button"], a')).slice(0, 40).map(el => ({ tag: el.tagName, text: (el.textContent || '').trim().slice(0, 30), aria: el.getAttribute('aria-label') })))
console.log(JSON.stringify(items))
await browser.close()

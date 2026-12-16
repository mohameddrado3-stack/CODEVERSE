import puppeteer from 'puppeteer-core'
const question = 'اشرح لي الفرق بين let و const في JavaScript في نقاط مرقمة، واذكر مثال كود صغير.'
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage'] })
const page = await browser.newPage()
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 })
const errors = []
page.on('pageerror', e => errors.push(String(e)))
await page.goto('http://localhost:4173/', { waitUntil: 'networkidle2', timeout: 60000 })
await new Promise(r => setTimeout(r, 2000))
// open the assistant from the nav so the panel is in its normal state
const opened = await page.evaluate(() => {
  const btn = Array.from(document.querySelectorAll('button')).find(b => (b.getAttribute('aria-label') || '') === 'فتح مساعد CODEVERSE')
  if (btn) { btn.click(); return true }
  return false
})
await new Promise(r => setTimeout(r, 800))
const area = await page.$('textarea')
if (!area) throw new Error('no composer textarea')
await area.click()
await area.type(question, { delay: 8 })
const before = await page.evaluate(() => document.querySelectorAll('.ai-msg.assistant').length)
await page.keyboard.press('Enter')
let ok = false
for (let i = 0; i < 40; i += 1) {
  await new Promise(r => setTimeout(r, 1500))
  const state = await page.evaluate(() => ({
    count: document.querySelectorAll('.ai-msg.assistant').length,
    thinking: !!document.querySelector('.ai-thinking'),
    md: !!document.querySelector('.ai-md'),
    error: (document.querySelector('.ai-error')?.textContent || '').trim(),
  }))
  if (state.error) { console.log('UI ERROR:', state.error); break }
  if (state.count > 0 && state.md && !state.thinking) { ok = true; break }
}
await new Promise(r => setTimeout(r, 600))
const last = await page.evaluate(() => {
  const bubbles = Array.from(document.querySelectorAll('.ai-msg.assistant .ai-msg-bubble'))
  const bubble = bubbles[bubbles.length - 1]
  return bubble ? bubble.innerHTML : null
})
const el = await page.$('.ai-msg.assistant:last-of-type .ai-msg-bubble') || await page.$('.ai-msg-bubble')
if (el) await el.screenshot({ path: '/downloads/assistant-markdown-bubble.png' })
await page.screenshot({ path: '/downloads/assistant-markdown-panel.png' })
console.log('openedFromNav:', opened, 'answered:', ok, 'errors:', JSON.stringify(errors))
console.log('BUBBLE_HTML_START')
console.log(last)
console.log('BUBBLE_HTML_END')
await browser.close()

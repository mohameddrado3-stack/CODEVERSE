import puppeteer from 'puppeteer-core'
import fs from 'node:fs'
const OUT = '/tmp/p2/shots'; fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync('/tmp/p2/dl', { recursive: true })
for (const f of fs.readdirSync('/tmp/p2/dl')) fs.unlinkSync('/tmp/p2/dl/' + f)
const sleep = ms => new Promise(r => setTimeout(r, ms))
const log = []; const say = (k, v) => { log.push([k, v]); console.log(k + ':', typeof v === 'string' ? v : JSON.stringify(v)) }
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage', '--ignore-certificate-errors', '--host-resolver-rules=MAP codeverse-ai-proxy.mohameddrado3.workers.dev 127.0.0.1:8443'] })
const page = await browser.newPage()
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 })
const cdp = await page.createCDPSession()
await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: '/tmp/p2/dl' })
const errors = []; page.on('pageerror', e => errors.push(String(e)))
const shot = name => page.screenshot({ path: `${OUT}/${name}.png` })
const state = async () => (await fetch('https://127.0.0.1:8443/__state').catch(() => null)) // placeholder
const stubState = async () => page.evaluate(async () => (await fetch('https://codeverse-ai-proxy.mohameddrado3.workers.dev/__state')).json())
const open = async () => {
  await page.goto('http://localhost:4173/', { waitUntil: 'networkidle2', timeout: 60000 })
  await sleep(1500)
  await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.getAttribute('aria-label') === 'فتح مساعد CODEVERSE'); b?.click() })
  await page.waitForSelector('textarea', { timeout: 10000 })
  await page.waitForFunction(() => !document.querySelector('textarea').disabled, { timeout: 10000 })
}
const type = async text => { const a = await page.$('textarea'); await a.click(); await a.type(text, { delay: 4 }); await page.keyboard.press('Enter') }
const lastAssistant = () => page.evaluate(() => { const b = [...document.querySelectorAll('.ai-msg.assistant .ai-msg-bubble')]; return b.length ? b[b.length - 1].innerText : '' })
const errorText = () => page.evaluate(() => document.querySelector('.ai-error')?.innerText ?? '')

await open()
// 1 consent
await type('ايه هو المتغير؟')
await page.waitForSelector('.ai-consent', { timeout: 5000 })
say('consent-shown', await page.$eval('.ai-consent', e => e.innerText))
await shot('1-consent')
await page.$eval('.ai-consent input[type=checkbox]', e => e.click()) // turn page text OFF
await page.evaluate(() => [...document.querySelectorAll('.ai-consent button')].find(b => b.textContent.includes('موافق')).click())
// 2 streaming
await page.waitForSelector('[data-streaming="true"]', { timeout: 8000 })
await sleep(500)
const partial1 = await lastAssistant(); const stopVisible = !!(await page.$('.ai-stop'))
say('stream-partial', partial1); say('stop-button-while-streaming', stopVisible)
await shot('2-streaming-midway')
await page.waitForFunction(() => !document.querySelector('.ai-stop') && document.querySelectorAll('.ai-msg.assistant').length >= 2, { timeout: 15000 })
const final1 = await lastAssistant(); say('stream-final', final1); await shot('3-streamed-final')
// request content
let st = await stubState()
const req1 = st.requests[0]
say('request-url', req1.url); say('request-keys', Object.keys(req1.body).sort()); say('page_text-sent', 'page_text' in req1.body); say('device_id-shape-ok', /^[a-f0-9]{36}$/.test(req1.body.device_id))
// 3 stop
await type('#stop اكتب كتير')
await page.waitForSelector('[data-streaming="true"]', { timeout: 8000 })
await sleep(1500)
const before = await lastAssistant()
await page.click('.ai-stop')
await sleep(1200)
st = await stubState()
const after = await lastAssistant()
say('stop-partial-kept', after.slice(0, 80)); say('stub-saw-connection-closed-early', st.closedEarly); say('stop-button-gone', !(await page.$('.ai-stop'))); say('no-error-shown', await errorText() === '')
await shot('4-stopped')
const wordsAtStop = (after.match(/كلمة/g) || []).length; await sleep(2500); st = await stubState()
say('stub-kept-writing-after-stop', (await lastAssistant()).match(/كلمة/g).length !== wordsAtStop)
// 4 errors
const failures = {}
for (const [tag, label] of [['#busy', 'busy'], ['#limit', 'limit'], ['#server', 'server']]) {
  await type(tag + ' سؤال'); await page.waitForSelector('.ai-error', { timeout: 8000 })
  failures[label] = await errorText(); await shot('5-error-' + label)
  await sleep(300)
}
await page.setOfflineMode(true)
await page.reload({ waitUntil: 'domcontentloaded' }).catch(() => {})
await page.setOfflineMode(false)
await open()
await page.setOfflineMode(true)
await type('سؤال من غير نت'); await page.waitForSelector('.ai-error', { timeout: 8000 })
failures.offline = await errorText(); await shot('5-error-offline')
await page.setOfflineMode(false)
say('error-messages', failures)
// 5 reload survives
await open()
const reloaded = await page.evaluate(() => [...document.querySelectorAll('.ai-msg .ai-msg-bubble')].map(b => b.innerText.slice(0, 60)))
say('after-reload-messages', reloaded)
const where = await page.evaluate(async () => {
  const ls = Object.keys(localStorage).filter(k => k.includes('assistant-thread'))
  const db = await new Promise(res => { const r = indexedDB.open('codeverse-assistant'); r.onsuccess = () => res(r.result) })
  const rec = await new Promise(res => { const r = db.transaction('threads').objectStore('threads').getAll(); r.onsuccess = () => res(r.result) })
  db.close()
  return { localStorageAssistantKeys: ls, idbThreads: rec.map(x => ({ key: x.key, messages: x.messages.length })) }
})
say('storage-location', where); await shot('6-after-reload')
// 6 export + settings
await page.click('.ai-privacy-button'); await sleep(500); await shot('7-privacy-panel')
await page.evaluate(() => [...document.querySelectorAll('.ai-privacy-actions button')].find(b => b.textContent.includes('تصدير')).click())
await sleep(1500)
const files = fs.readdirSync('/tmp/p2/dl'); say('export-files', files)
if (files[0]) { const j = JSON.parse(fs.readFileSync('/tmp/p2/dl/' + files[0], 'utf8')); say('export-content', { kind: j.kind, threads: j.threads.length, messages: j.threads[0]?.messages.length, first: j.threads[0]?.messages[0] }) }
// 7 delete
await page.evaluate(() => [...document.querySelectorAll('.ai-privacy-actions button')].find(b => b.textContent.includes('مسح')).click())
await sleep(300); say('delete-asks-confirmation', await page.evaluate(() => [...document.querySelectorAll('.ai-privacy-actions button')].map(b => b.textContent)))
await page.evaluate(() => [...document.querySelectorAll('.ai-privacy-actions button')].find(b => b.textContent.includes('أكّد')).click())
await sleep(800); await shot('8-deleted')
await open()
const afterDelete = await page.evaluate(async () => {
  const db = await new Promise(res => { const r = indexedDB.open('codeverse-assistant'); r.onsuccess = () => res(r.result) })
  const rec = await new Promise(res => { const r = db.transaction('threads').objectStore('threads').getAll(); r.onsuccess = () => res(r.result) }); db.close()
  return { idbThreads: rec.length, bubbles: document.querySelectorAll('.ai-msg').length }
})
say('after-delete-and-reload', afterDelete)
say('page-errors', errors)
fs.writeFileSync('/tmp/p2/proof.json', JSON.stringify(log, null, 1))
await browser.close()

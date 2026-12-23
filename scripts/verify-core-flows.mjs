import { readFileSync } from 'node:fs'
import puppeteer from 'puppeteer-core'

const url = process.argv[2] || 'http://localhost:4175/'
const chromePath = process.env.CHROME_PATH || '/usr/bin/google-chrome'
const failures = []
const passed = []
const assert = (condition, message) => { if (!condition) throw new Error(message) }
const normalize = value => String(value).replace(/\s+/g, ' ').trim()
const bank = JSON.parse(readFileSync(new URL('../content/questions/bank.json', import.meta.url), 'utf8'))
const answers = new Map(bank.map(item => [normalize(item.question), Number(item.answer)]))
const browser = await puppeteer.launch({ executablePath: chromePath, headless: 'new', userDataDir: '/tmp/codeverse-core-e2e-' + Date.now(), args: ['--no-sandbox', '--disable-dev-shm-usage'] })
const page = await browser.newPage()
page.setDefaultTimeout(20000)
await page.setViewport({ width: 1440, height: 960 })
page.on('pageerror', error => failures.push('Browser error: ' + error.message))
const clickNav = async label => {
  const found = await page.evaluate(target => {
    const item = [...document.querySelectorAll('nav.side-nav button')].find(node => (node.innerText || '').includes(target))
    if (!item) return false
    item.click()
    return true
  }, label)
  assert(found, 'Navigation item not found: ' + label)
}
const text = selector => page.$eval(selector, node => (node.innerText || node.textContent || '').trim())

try {
  await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 })
  await page.waitForSelector('.hero h1', { visible: true })
  passed.push('home cold start')

  await clickNav('أكاديمية البرمجة')
  await page.waitForSelector('.path-grid .path-card', { visible: true })
  await page.click('.path-grid .path-card')
  await page.waitForSelector('.detail-panel h2', { visible: true })
  await page.click('.course-module summary')
  await page.waitForSelector('.module-linked-lessons button', { visible: true })
  await page.click('.module-linked-lessons button')
  await page.waitForSelector('.lesson-check .lesson-answers button', { visible: true })
  const initialOptions = await page.$$('.lesson-check .lesson-answers button')
  let completed = false
  for (let i = 0; i < initialOptions.length; i += 1) {
    const current = await page.$$('.lesson-check .lesson-answers button')
    await current[i].click()
    if (await page.$('.lesson-feedback.correct')) {
      await page.click('.lesson-feedback.correct button.primary-button')
      completed = true
      break
    }
    const retry = await page.$('.lesson-feedback button.secondary-button')
    if (retry) await retry.click()
  }
  assert(completed, 'Academy knowledge check could not be completed')
  await page.waitForFunction(() => !document.querySelector('.lesson-content'))
  passed.push('academy lesson completion')

  await clickNav('منهج البكالوريا')
  await page.waitForSelector('.bac-tabs [role="tab"]', { visible: true })
  await page.evaluate(() => [...document.querySelectorAll('.bac-tabs [role="tab"]')].find(item => (item.innerText || '').includes('امتحان تراكمي بالذكاء الاصطناعي'))?.click())
  await page.waitForSelector('.bac-exam-builder', { visible: true })
  await page.select('.bac-exam-controls select', '20')
  await page.evaluate(() => [...document.querySelectorAll('.bac-select-all button')].find(item => (item.innerText || '').includes('اختيار الكل'))?.click())
  const selected = await page.$$eval('.bac-exam-lessons input:checked', items => items.length)
  assert(selected > 0, 'Cumulative exam lessons were not selected')
  assert(await page.$eval('.bac-generate-row button', button => !button.disabled), 'Cumulative exam action is disabled')
  passed.push('baccalaureate cumulative exam builder')

  await clickNav('التحديات والمسابقات')
  await page.waitForSelector('.quiz-panel .answer-list button', { visible: true })
  const firstTop = await text('.quiz-top')
  const match = firstTop.match(/من\s+(\d+)/)
  assert(match, 'Assessment length was not readable')
  const total = Number(match[1])
  assert(total > 0 && total <= 100, 'Assessment length is invalid')
  for (let i = 0; i < total; i += 1) {
    await page.waitForSelector('.quiz-panel .answer-list button', { visible: true })
    const question = normalize(await text('.quiz-panel h2'))
    const correct = answers.get(question)
    assert(Number.isInteger(correct), 'Question missing from answer bank: ' + question.slice(0, 100))
    const count = await page.$$eval('.quiz-panel .answer-list button', items => items.length)
    assert(count >= 2 && correct >= 0 && correct < count, 'Question answer index does not match its options')
    const chosen = i === 0 ? (correct + 1) % count : correct
    const options = await page.$$('.quiz-panel .answer-list button')
    await options[chosen].click()
    await page.waitForSelector('.answer-feedback button', { visible: true })
    await page.click('.answer-feedback button')
  }
  await page.waitForSelector('.quiz-result[aria-live="polite"]', { visible: true })
  const incorrect = await page.$$eval('.quiz-review-item.incorrect', items => items.length)
  assert(incorrect >= 1, 'Intentional wrong answer was not present in assessment review')
  await page.waitForFunction(() => document.querySelectorAll('.mistakes-panel .mistake-card').length >= 1)
  passed.push('assessment result and mistakes capture')

  await clickNav('الرئيسية')
  const search = await page.$('input[aria-label="ابحث في أقسام CODEVERSE"]')
  assert(search, 'Curriculum search input not found')
  await search.type('HTML')
  await page.waitForSelector('.study-search .search-head', { visible: true })
  await page.waitForFunction(() => document.querySelectorAll('.study-search .search-hit').length > 0)
  passed.push('curriculum search')

  await clickNav('المحرر الرئيسي')
  await page.waitForSelector('.studio-layout', { visible: true })
  await page.click('.studio-create-button')
  await page.waitForSelector('form.studio-modal', { visible: true })
  await page.type('.studio-modal input', 'Phase 7 E2E project')
  await page.click('.studio-modal-actions .studio-run-button')
  await page.waitForSelector('.studio-workbench .studio-toolbar', { visible: true })
  await page.waitForFunction(() => document.querySelector('.studio-project-item')?.innerText.includes('Phase 7 E2E project'))
  await new Promise(resolve => setTimeout(resolve, 800))
  await page.reload({ waitUntil: 'networkidle2' })
  await page.waitForSelector('nav.side-nav button', { visible: true })
  await clickNav('المحرر الرئيسي')
  await page.waitForSelector('.studio-layout', { visible: true })
  await page.waitForFunction(() => document.querySelector('.studio-project-list')?.innerText.includes('Phase 7 E2E project'))
  const persisted = await page.$eval('.studio-project-list', node => node.innerText.includes('Phase 7 E2E project'))
  assert(persisted, 'CodeStudio project did not persist across reload')
  passed.push('CodeStudio project persistence')
} catch (error) {
  failures.push(error instanceof Error ? error.stack || error.message : String(error))
} finally {
  await browser.close()
}
console.log(JSON.stringify({ passed, failures }, null, 2))
if (failures.length) process.exitCode = 1

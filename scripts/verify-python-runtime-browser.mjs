// Exercise the bundled Pyodide runtime in a real browser with external requests blocked.
import puppeteer from 'puppeteer-core'

const url = process.argv[2] ?? 'http://localhost:4173/'
const chromePath = process.env.CHROME_PATH || '/usr/bin/google-chrome'
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
const project = {
  id: 'python-runtime-check',
  name: 'فحص Python المحلي',
  language: 'Python',
  files: [{
    id: 'python-file-1',
    name: 'main.py',
    language: 'Python',
    content: 'import sys\nprint("PYTHON-RUNTIME-OK")\nprint("PYTHON-STDERR-OK", file=sys.stderr)\n',
  }],
  folders: [],
  activeFileId: 'python-file-1',
  updatedAt: Date.now(),
}

const browser = await puppeteer.launch({
  executablePath: chromePath,
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
})
let failed = false
const fail = message => { console.error('FAIL: ' + message); failed = true }

try {
  const page = await browser.newPage()
  await page.setViewport({ width: 390, height: 900 })
  const externalRequests = []
  const origin = new URL(url).origin
  await page.setRequestInterception(true)
  page.on('request', request => {
    const requestUrl = request.url()
    let requestOrigin = ''
    try { requestOrigin = new URL(requestUrl).origin } catch { /* data/blob/about */ }
    if (requestOrigin && requestOrigin !== origin) {
      externalRequests.push(requestUrl)
      void request.abort()
      return
    }
    void request.continue()
  })

  await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 })
  await page.evaluate(async () => {
    for (const registration of await navigator.serviceWorker.getRegistrations()) await registration.unregister()
    for (const key of await caches.keys()) await caches.delete(key)
    localStorage.removeItem('codeverse-studio-projects-v1')
    localStorage.removeItem('codeverse-studio-active-project-v1')
  })
  await page.evaluate(seed => {
    localStorage.setItem('codeverse-studio-projects-v1', JSON.stringify([seed]))
    localStorage.setItem('codeverse-studio-active-project-v1', seed.id)
  }, project)
  await page.reload({ waitUntil: 'networkidle2', timeout: 60000 })
  await sleep(1200)

  const editorTab = await page.evaluate(() =>
    [...document.querySelectorAll('button, a')].find(item => item.textContent?.trim() === 'المحرر') !== undefined,
  )
  if (!editorTab) fail('the editor tab is not available on the home screen')
  await page.evaluate(() => {
    const button = [...document.querySelectorAll('button, a')].find(item => item.textContent?.trim() === 'المحرر')
    button?.click()
  })
  await page.waitForSelector('.studio-run-button', { timeout: 15000 })
  await page.click('.studio-run-button')

  await page.waitForFunction(
    () => {
      const text = document.querySelector('.studio-console')?.textContent ?? ''
      return text.includes('PYTHON-RUNTIME-OK') && text.includes('PYTHON-STDERR-OK')
    },
    { timeout: 90000, polling: 250 },
  )
  const output = await page.$eval('.studio-console', element => element.textContent ?? '')
  if (!output.includes('STDOUT') || !output.includes('STDERR')) fail('stdout/stderr labels were not rendered')
  if (externalRequests.length) fail('Python attempted external network requests: ' + externalRequests.slice(0, 5).join(', '))
  console.log(JSON.stringify({
    pythonRuntime: 'passed',
    outputVerified: output.includes('PYTHON-RUNTIME-OK') && output.includes('PYTHON-STDERR-OK'),
    externalRequests: externalRequests.length,
    sample: output.slice(0, 1200),
  }, null, 2))
} catch (error) {
  fail('the real-browser Python runtime check threw: ' + String(error).slice(0, 500))
} finally {
  await browser.close()
}
if (failed) process.exitCode = 1

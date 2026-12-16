import puppeteer from 'puppeteer-core'
import { spawn } from 'node:child_process'

const server = spawn('setsid', ['python3', '-m', 'http.server', '4173', '--directory', 'dist'], { stdio: 'ignore' })
await new Promise(r => setTimeout(r, 1500))

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
})
const page = await browser.newPage()
await page.setViewport({ width: 412, height: 915, deviceScaleFactor: 2 })
const problems = []
page.on('console', msg => {
  const text = msg.text()
  if (/Content Security Policy|Refused to/i.test(text)) problems.push(text.slice(0, 200))
})
page.on('pageerror', err => problems.push('PAGEERROR ' + String(err).slice(0, 200)))
await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle2', timeout: 60000 })
await new Promise(r => setTimeout(r, 4000))
const title = await page.title()
const bodyText = await page.evaluate(() => document.body.innerText.slice(0, 120))
await page.screenshot({ path: '/downloads/csp-home.png' })
console.log('title:', title)
console.log('body starts:', bodyText.replace(/\n/g, ' | '))
console.log('csp problems:', problems.length)
problems.slice(0, 8).forEach(p => console.log('  -', p))
await browser.close()
server.kill('SIGTERM')

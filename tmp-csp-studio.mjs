import puppeteer from 'puppeteer-core'
import { spawn } from 'node:child_process'

const server = spawn('setsid', ['python3', '-m', 'http.server', '4173', '--directory', 'dist'], { stdio: 'ignore' })
await new Promise(r => setTimeout(r, 1500))
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] })
const page = await browser.newPage()
await page.setViewport({ width: 412, height: 915, deviceScaleFactor: 2 })
const problems = []
page.on('console', m => { const t = m.text(); if (/Content Security Policy|Refused to/i.test(t)) problems.push(t.slice(0, 200)) })
page.on('pageerror', e => problems.push('PAGEERROR ' + String(e).slice(0, 200)))
await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle2', timeout: 60000 })
await new Promise(r => setTimeout(r, 3000))
// open the main menu, then the code studio entry
const clicked = await page.evaluate(() => {
  const buttons = Array.from(document.querySelectorAll('button'))
  const menu = buttons.find(b => /القائمة/.test(b.getAttribute('aria-label') || b.textContent || ''))
  if (menu) { menu.click(); return 'menu' }
  return 'none'
})
await new Promise(r => setTimeout(r, 1200))
const opened = await page.evaluate(() => {
  const nodes = Array.from(document.querySelectorAll('button, a, [role="button"]'))
  const target = nodes.find(n => /ستوديو|محرر|CodeStudio|استوديو/.test((n.getAttribute('aria-label') || '') + n.textContent))
  if (target) { target.click(); return (target.getAttribute('aria-label') || target.textContent || '').slice(0, 40) }
  return 'not-found'
})
await new Promise(r => setTimeout(r, 6000))
await page.screenshot({ path: '/downloads/csp-studio.png' })
console.log('menu:', clicked, '| studio:', opened)
console.log('csp problems:', problems.length)
problems.slice(0, 6).forEach(p => console.log('  -', p))
const visible = await page.evaluate(() => document.body.innerText.slice(0, 200).replace(/\n/g, ' | '))
console.log('screen:', visible)
await browser.close()
server.kill('SIGTERM')

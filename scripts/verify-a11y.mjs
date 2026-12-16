// axe on the built app, in both themes, failing on serious or critical violations.
//
// The plan's acceptance line asks for an axe or Lighthouse pass; this is the part of it a machine
// can do, and it runs in CI on every commit so a new screen cannot land with an unnamed button or a
// label that is not attached to its field.

import puppeteer from 'puppeteer-core'
import { readFileSync } from 'node:fs'

const url = process.argv[2] ?? 'http://localhost:4173/'
const chromePath = process.env.CHROME_PATH || '/usr/bin/google-chrome'
const axeSource = readFileSync('node_modules/axe-core/axe.min.js', 'utf8')
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

const PAGES = [
  { id: 'home', nav: null },
  { id: 'academy', nav: 'البكالوريا' },
  { id: 'studio', nav: 'المحرر' },
  { id: 'assistant', nav: 'المساعد' },
]

const runAxe = async page => page.evaluate(async () => {
  const result = await window.axe.run(document, {
    resultTypes: ['violations'],
    runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
  })
  return result.violations.map(violation => ({
    id: violation.id,
    impact: violation.impact,
    help: violation.help,
    nodes: violation.nodes.slice(0, 3).map(node => node.target.join(' ')),
  }))
})

const browser = await puppeteer.launch({ executablePath: chromePath, headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] })
let failed = false
const findings = []
const seen = []
try {
  for (const theme of ['dark', 'light']) {
    const page = await browser.newPage()
    await page.setViewport({ width: 390, height: 900 })
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 })
    await page.evaluate(async () => {
      for (const registration of await navigator.serviceWorker.getRegistrations()) await registration.unregister()
      for (const key of await caches.keys()) await caches.delete(key)
    })
    await page.evaluate(value => localStorage.setItem('codeverse-theme-v1', value), theme)
    await page.reload({ waitUntil: 'networkidle2' })
    await sleep(1800)
    // Injected through the debugger rather than as a <script>: the app CSP allows 'self' and blob:
    // only, and this is the test's own tooling, not something the app loads.
    await page.evaluate(axeSource)

    for (const entry of PAGES) {
      if (entry.nav) {
        await page.evaluate(label => {
          const button = [...document.querySelectorAll('button, a')].find(item => item.textContent?.trim() === label)
          button?.click()
        }, entry.nav)
        await sleep(1200)
      }
      const heading = await page.evaluate(() => (document.querySelector('h1, h2')?.textContent ?? document.body.innerText.slice(0, 40)).trim().slice(0, 40))
      seen.push({ theme, page: entry.id, heading })
      if (entry.id === 'home') {
        const tabs = await page.evaluate(() => [...document.querySelectorAll('.tab-bar button')]
          .map(button => ({ label: (button.getAttribute('aria-label') || button.textContent || '').trim(), x: button.getBoundingClientRect().left }))
          .filter(tab => tab.label))
        const named = tabs.filter(tab => ['الرئيسية', 'البكالوريا', 'المحرر', 'المساعد'].some(name => tab.label.startsWith(name)))
        if (named.length < 2) { failed = true; findings.push({ theme, page: 'tab-bar', problem: 'tab bar not exposed with names', tabs }) }
        else if (JSON.stringify(named.map(t => t.x)) !== JSON.stringify([...named.map(t => t.x)].sort((a, b) => b - a))) {
          failed = true
          findings.push({ theme, page: 'tab-bar', problem: 'tab order is not right-to-left', tabs: named })
        } else {
          seen.push({ theme, page: 'tab-bar', order: named.map(t => t.label) })
        }
      }
      const violations = await runAxe(page)
      const blocking = violations.filter(violation => violation.impact === 'serious' || violation.impact === 'critical')
      if (blocking.length) {
        failed = true
        findings.push({ theme, page: entry.id, blocking })
      }
    }
    await page.close()
  }
} finally {
  await browser.close()
}

if (findings.length) {
  console.error('FAIL: serious or critical accessibility violations')
  console.error(JSON.stringify(findings, null, 1))
  process.exitCode = 1
} else {
  console.log('axe: no serious or critical violations in dark or light theme across ' + PAGES.length + ' screens')
  console.log(JSON.stringify(seen, null, 1))
}

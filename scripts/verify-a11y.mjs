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
  { id: 'privacy', nav: 'الخصوصية' },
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
        if (entry.id === 'privacy') {
          await page.evaluate(() => {
            const more = document.querySelector('.tab-bar button[aria-label="بقية الأقسام"]')
            more?.click()
          })
          await sleep(250)
        }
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
      if (entry.id === 'assistant') {
        // Layout, not content: the four things the assistant rebuild is supposed to guarantee. A
        // long unbroken string is injected into a bubble so the overflow case is exercised on the
        // real stylesheet, then removed. The offline proof script photographs a real long message.
        const layout = await page.evaluate(() => {
          const q = selector => document.querySelector(selector)
          const box = element => element.getBoundingClientRect()
          const shell = q('.ai-chat-shell'), head = q('.ai-chat-head'), msgs = q('.ai-messages')
          const title = q('.ai-head-title'), controls = q('.ai-head-controls'), composer = q('.ai-composer')
          if (!shell || !head || !msgs || !title || !controls || !composer) return { missing: true }
          const bubble = q('.ai-msg-bubble')
          const probe = document.createElement('p')
          probe.textContent = 'X'.repeat(160) + ' ' + 'كلمة '.repeat(80)
          if (bubble) bubble.appendChild(probe)
          const shellBox = box(shell)
          const bubbles = [...document.querySelectorAll('.ai-msg-bubble')].map(box)
          const result = {
            missing: false,
            overlapHeadMsgs: box(head).bottom > box(msgs).top + 1,
            overlapTitleControls: box(controls).top < box(title).bottom - 1,
            composerVisible: box(composer).bottom <= window.innerHeight + 1,
            newestAboveComposer: box(msgs).bottom <= box(composer).top + 1,
            wideBubbles: bubbles.filter(b => b.left < shellBox.left - 1 || b.right > shellBox.right + 1).length,
            pageWide: document.documentElement.scrollWidth > window.innerWidth + 1,
          }
          probe.remove()
          return result
        })
        const bad = layout.missing
          ? ['assistant shell is not on the page']
          : Object.entries(layout).filter(([key, value]) => key !== 'missing' && key !== 'wideBubbles' && value === true && key !== 'composerVisible' && key !== 'newestAboveComposer')
            .map(([key]) => key)
            .concat(layout.composerVisible ? [] : ['composer not visible in the viewport'])
            .concat(layout.newestAboveComposer ? [] : ['newest message is not above the composer'])
            .concat(layout.wideBubbles > 0 ? [layout.wideBubbles + ' bubbles outside the shell'] : [])
            .concat(layout.pageWide ? ['page scrolls sideways'] : [])
        if (bad.length) {
          failed = true
          findings.push({ theme, page: 'assistant-layout', problems: bad, layout })
        } else {
          seen.push({ theme, page: 'assistant-layout', layout })
        }
      }
      if (entry.id === 'privacy') {
        const openedDialog = await page.evaluate(() => {
          const trigger = document.querySelector('.privacy-delete-trigger')
          if (!trigger) return false
          trigger.click()
          return true
        })
        if (!openedDialog) {
          failed = true
          findings.push({ theme, page: 'privacy-delete-dialog', problem: 'delete confirmation trigger is missing' })
        }
        await sleep(100)
        const dialog = await page.evaluate(() => {
          const element = document.querySelector('.privacy-delete-dialog[role="alertdialog"][aria-modal="true"]')
          if (!element) return { exists: false, buttons: [] }
          return {
            exists: true,
            title: (element.querySelector('h2')?.textContent ?? '').trim(),
            description: (element.getAttribute('aria-describedby') ?? ''),
            buttons: [...element.querySelectorAll('button')].map(button => (button.textContent ?? '').trim()),
          }
        })
        if (!dialog.exists || !dialog.title || !dialog.description || dialog.buttons.length !== 2) {
          failed = true
          findings.push({ theme, page: 'privacy-delete-dialog', problem: 'confirmation dialog is missing its accessible title, description or actions', dialog })
        } else {
          seen.push({ theme, page: 'privacy-delete-dialog', dialog })
          const dialogViolations = await runAxe(page)
          const dialogBlocking = dialogViolations.filter(violation => violation.impact === 'serious' || violation.impact === 'critical')
          if (dialogBlocking.length) {
            failed = true
            findings.push({ theme, page: 'privacy-delete-dialog', blocking: dialogBlocking })
          }
        }
        await page.evaluate(() => {
          const cancel = [...document.querySelectorAll('.privacy-delete-dialog button')].find(button => (button.textContent ?? '').includes('إلغاء') || (button.textContent ?? '').includes('Cancel'))
          cancel?.click()
        })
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
  console.log('axe: no serious or critical violations in dark or light theme across ' + PAGES.length + ' screens and the privacy deletion dialog')
  console.log(JSON.stringify(seen, null, 1))
}

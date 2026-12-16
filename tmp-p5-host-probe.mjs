import puppeteer from 'puppeteer-core'
const sleep = ms => new Promise(r => setTimeout(r, ms))
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', userDataDir: '/tmp/p5/profileB', args: ['--no-sandbox', '--disable-dev-shm-usage'] })
const page = await browser.newPage()
await page.setViewport({ width: 390, height: 1400 })
await page.goto('http://localhost:4173/', { waitUntil: 'networkidle2', timeout: 60000 })
await page.evaluate(async () => { for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); for (const k of await caches.keys()) await caches.delete(k) })
await page.reload({ waitUntil: 'networkidle2' })
await sleep(1500)
// build a sandboxed frame the same way the app does, and drive the host by hand
const result = await page.evaluate(async () => {
  const frame = document.createElement('iframe')
  frame.setAttribute('sandbox', 'allow-scripts')
  frame.src = '/preview-host.html'
  document.body.appendChild(frame)
  await new Promise(resolve => { frame.onload = resolve })
  const seen = []
  window.addEventListener('message', event => { if (event.data && event.data.type === 'codeverse-assert') seen.push(event.data.result) })
  frame.contentWindow.postMessage({
    type: 'codeverse-preview',
    html: '<!doctype html><html><body><div id="app"><h1>hi</h1></div></body></html>',
    assertion: '<script>parent.postMessage({type:"codeverse-assert",result:{ok:true,kind:"ok",detail:"manual probe"}},"*")<\/script>',
  }, '*')
  await new Promise(resolve => setTimeout(resolve, 1200))
  return { seen, body: frame.contentDocument ? 'accessible' : 'opaque' }
})
console.log(JSON.stringify(result, null, 1))
await browser.close()

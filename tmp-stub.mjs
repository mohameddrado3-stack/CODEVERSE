import https from 'node:https'
import fs from 'node:fs'
const state = { requests: [], closedEarly: 0, completed: 0 }
const server = https.createServer({ key: fs.readFileSync('/tmp/p2/key.pem'), cert: fs.readFileSync('/tmp/p2/cert.pem') }, (req, res) => {
  const origin = req.headers.origin || '*'
  const cors = { 'access-control-allow-origin': origin, 'access-control-allow-headers': 'Content-Type', 'access-control-allow-methods': 'GET, POST, OPTIONS', vary: 'Origin' }
  if (req.method === 'OPTIONS') { res.writeHead(204, cors); res.end(); return }
  if (req.url === '/__state') { res.writeHead(200, { ...cors, 'content-type': 'application/json' }); res.end(JSON.stringify(state)); return }
  if (req.method === 'GET') { res.writeHead(200, { ...cors, 'content-type': 'application/json' }); res.end('{"ok":true}'); return }
  let raw = ''
  req.on('data', c => { raw += c })
  req.on('end', async () => {
    const body = JSON.parse(raw || '{}')
    state.requests.push({ url: req.url, body })
    const text = String(body.message ?? '')
    const json = (status, payload) => { res.writeHead(status, { ...cors, 'content-type': 'application/json' }); res.end(JSON.stringify(payload)) }
    if (text.includes('#busy')) return json(503, { code: 'ai_busy', error: 'x' })
    if (text.includes('#limit')) return json(429, { code: 'daily_limit', error: 'x' })
    if (text.includes('#server')) return json(502, { error: 'boom' })
    res.writeHead(200, { ...cors, 'content-type': 'text/event-stream; charset=utf-8', 'cache-control': 'no-store' })
    const slow = text.includes('#stop')
    const pieces = slow
      ? Array.from({ length: 40 }, (_, i) => 'كلمة' + i + ' ')
      : ['المتغير ', 'في ', 'جافاسكريبت ', 'هو ', 'اسم ', 'بيشاور ', 'على ', 'قيمة. ', '\n\n', 'استخدم ', '**const** ', 'لو ', 'القيمة ', 'مش ', 'هتتغير.']
    let closed = false
    res.on('close', () => { if (!res.writableEnded) { closed = true; state.closedEarly += 1 } })
    let all = ''
    for (const piece of pieces) {
      if (closed) return
      all += piece
      res.write('data: ' + JSON.stringify({ delta: piece }) + '\n\n')
      await new Promise(r => setTimeout(r, slow ? 400 : 220))
    }
    if (closed) return
    res.write('data: ' + JSON.stringify({ done: true, text: all.trim() }) + '\n\n')
    state.completed += 1
    res.end()
  })
})
server.listen(8443, () => console.log('stub up'))

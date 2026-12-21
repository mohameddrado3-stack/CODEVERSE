const CACHE_PREFIX = 'codeverse-'
const CACHE_NAME = 'codeverse-app-v3'
const ASSESSMENT_BANK_URL = '/assessment-bank.json.gz'
const SHELL_URLS = ['/', '/codeverse-icon.svg', '/manifest.webmanifest', ASSESSMENT_BANK_URL]
const MAX_CACHED_ASSETS = 80

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME)
    await Promise.allSettled(SHELL_URLS.map(url => cache.add(url)))
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys()
    await Promise.all(names.filter(name => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME).map(name => caches.delete(name)))
    await self.clients.claim()
  })())
})

const trimCache = async cache => {
  const keys = await cache.keys()
  if (keys.length > MAX_CACHED_ASSETS) {
    const removable = keys.filter(key => new URL(key.url).pathname !== ASSESSMENT_BANK_URL)
    const excess = keys.length - MAX_CACHED_ASSETS
    await Promise.all(removable.slice(0, excess).map(key => cache.delete(key)))
  }
}

self.addEventListener('fetch', event => {
  const request = event.request
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return

  if (url.pathname === ASSESSMENT_BANK_URL) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME)
      const cached = await cache.match(request)
      if (cached) return cached
      try {
        const response = await fetch(request)
        if (response.ok && response.type === 'basic') {
          await cache.put(request, response.clone())
          await trimCache(cache)
        }
        return response
      } catch {
        return Response.error()
      }
    })())
    return
  }

  if (url.pathname.startsWith('/assets/pyodide/')) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME)
      const cached = await cache.match(request)
      if (cached) return cached
      const response = await fetch(request)
      if (response.ok && response.type === 'basic') {
        await cache.put(request, response.clone())
        await trimCache(cache)
      }
      return response
    })())
    return
  }

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME)
      try {
        const response = await fetch(request)
        if (response.ok) await cache.put(request, response.clone())
        return response
      } catch {
        return (await cache.match(request)) || (await cache.match('/')) || new Response(
          '<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>CODEVERSE</title><body style="font:15px system-ui;padding:28px;background:#0b0a11;color:#f6f2ee;line-height:1.9"><h1 style="font-size:18px;margin:0 0 8px">CODEVERSE</h1><p style="margin:0 0 6px;color:#f6f2ee">حصلت مشكلة عندنا وإحنا بنجهّز التطبيق.</p><p style="margin:0;color:#a9a2ae">مش مشكلة في اتصالك بالإنترنت. اقفل التطبيق وافتحه تاني بعد شوية.</p>',
          { status: 503, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } },
        )
      }
    })())
    return
  }

  const cacheableDestination = ['script', 'style', 'worker', 'font', 'image'].includes(request.destination)
  if (!cacheableDestination) return

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME)
    const cached = await cache.match(request)
    if (cached) return cached
    try {
      const response = await fetch(request)
      if (response.ok && response.type === 'basic') {
        await cache.put(request, response.clone())
        await trimCache(cache)
      }
      return response
    } catch {
      return Response.error()
    }
  })())
})

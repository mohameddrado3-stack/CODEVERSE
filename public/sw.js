const CACHE_PREFIX = 'codeverse-'
const CACHE_NAME = 'codeverse-app-v2'
const SHELL_URLS = ['/', '/codeverse-icon.svg', '/manifest.webmanifest']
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
    await Promise.all(keys.slice(0, keys.length - MAX_CACHED_ASSETS).map(key => cache.delete(key)))
  }
}

self.addEventListener('fetch', event => {
  const request = event.request
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return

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
          '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Offline</title><body style="font:16px system-ui;padding:24px;background:#10151f;color:#edf3f8"><h1>You are offline</h1><p>Open CODEVERSE once while connected to the internet to save the app shell for offline use.</p></body></html>',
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
    const cachedPromise = cache.match(request)
    const refreshPromise = fetch(request).then(async response => {
      if (response.ok && response.type === 'basic') {
        await cache.put(request, response.clone())
        await trimCache(cache)
      }
      return response
    })
    event.waitUntil(refreshPromise.then(() => undefined).catch(() => undefined))
    const cached = await cachedPromise
    if (cached) return cached
    try {
      return await refreshPromise
    } catch {
      return Response.error()
    }
  })())
})

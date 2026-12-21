/* No almacenar actas, perfiles, sesiones, API ni respuestas de Firebase. */
const CACHE = 'altamira-public-assets-v1';
const permitido = url => url.origin === self.location.origin && /^\/assets\/[A-Za-z0-9_.-]+\.(?:js|css|woff2|png|svg|webp|jpg)$/i.test(url.pathname) && !url.search;
self.addEventListener('install', event => { event.waitUntil(self.skipWaiting()); });
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith('altamira-public-assets-') && key !== CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || !permitido(new URL(req.url)) || !['script','style','font','image'].includes(req.destination)) return;
  event.respondWith((async () => {
    try {
      const response = await fetch(req);
      if (response.ok && response.type === 'basic' && !response.redirected && !/private|no-store/i.test(response.headers.get('Cache-Control') || '') && !response.headers.has('Vary')) {
        try { const cache = await caches.open(CACHE); await cache.put(req, response.clone()); } catch {}
      }
      return response;
    } catch (error) {
      const cache = await caches.open(CACHE);
      const cached = await cache.match(req);
      if (cached) return cached;
      throw error;
    }
  })());
});

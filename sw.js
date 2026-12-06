/* يقدّم ملفات الموقع بعد فك تشفيرها محليًا على الجهاز (Cache Storage). */
const VERSION = 'mxc87pj2';
const CACHE = 'ga-m-' + VERSION;
const SCOPE = new URL(self.registration.scope).pathname;
const PREFIX = SCOPE + 'm/';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.startsWith('ga-m-') && k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin || !url.pathname.startsWith(PREFIX)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    let path = url.pathname;
    if (path.endsWith('/')) path += 'index.html';
    const hit = await cache.match(new URL(path, location.origin).href, { ignoreSearch: true });
    if (hit) return hit;
    if (e.request.mode === 'navigate') return Response.redirect(SCOPE, 302);
    return new Response('not found', { status: 404 });
  })());
});

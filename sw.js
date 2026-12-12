/* White Castle service worker.
   - Pages, scripts and styles: network-first, so a new deploy shows up the next time the app opens. Falls back to cache offline.
   - Everything else (textures, 3D models, fonts): stale-while-revalidate, so it opens fast and refreshes in the background.
   One long-lived cache, so a deploy never re-downloads the 30 MB of textures and models. Only rename CACHE to wipe it. */
const CACHE = 'wc-v1';
self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE && k.startsWith('wc-')) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const isDoc = req.mode === 'navigate' || /\.(html|js|css|webmanifest)$/.test(url.pathname) && url.origin === location.origin && !url.pathname.includes('/tex/');
  if (isDoc) {
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      try { const r = await fetch(req, { cache: 'no-cache' }); if (r.ok) c.put(req, r.clone()); return r; }
      catch (err) { return (await c.match(req, { ignoreSearch: true })) || (await c.match('./')) || Response.error(); }
    })());
    return;
  }
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(req);
    const net = fetch(req).then(r => { if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; }).catch(() => null);
    return hit || (await net) || Response.error();
  })());
});

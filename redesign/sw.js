// Tries the internet first so church info stays fresh. Uses the saved copy only when offline.
const CACHE = 'sw-new-v4';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'firebase-config.js', 'manifest.webmanifest', 'content/approved.json', 'partner-qr.png', 'fonts/roboto-slab.woff2', 'fonts/roboto.woff2', 'icons/logo.webp', 'icons/logo-white.webp', 'icons/icon-192.png', 'flame.js', 'icons/emblem.webp', 'photos/flame.webp', 'photos/worship-m.webp', 'photos/worship-1600.webp', 'photos/pastors.webp', 'photos/kids.webp', 'photos/singer.webp', 'photos/gather.webp', 'photos/friends.webp', 'photos/laying-hands.webp', 'photos/hands.webp'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('sw-new-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(res => {
    if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); }
    return res;
  }).catch(async () => (await caches.match(e.request)) || (e.request.mode === 'navigate' ? caches.match('./') : Response.error())));
});

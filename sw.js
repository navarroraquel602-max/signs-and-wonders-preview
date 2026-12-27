// Tries the internet first so church info stays fresh. Uses the saved copy only when offline.
const CACHE = 'sw-church-v18';
const FILES = ['./', 'index.html', 'worship.webp', 'fonts/archivo.woff2', 'fonts/sansita-swashed.woff2', 'fire.js', 'photos/pastors-cut.webp', 'photos/pastors-portrait.webp', 'photos/laying-hands.webp', 'photos/celebration.webp', 'photos/kids.webp', 'photos/listening.webp', 'photos/prayer-circle.webp', 'photos/prayer-altar.webp', 'photos/hands.webp', 'photos/preaching.webp', 'photos/friends.webp', 'photos/praise.webp', 'photos/hug.webp', 'photos/dance.webp', 'pastors.webp', 'partner-qr.png', 'manifest.webmanifest', 'content/approved.json', 'firebase-config.js', 'icons/logo-white.svg', 'icons/mark-white.svg', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('sw-church-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || /\/admin(\.|$)/.test(url.pathname)) return;
  e.respondWith(fetch(e.request).then(res => {
    if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); }
    return res;
  }).catch(async () => (await caches.match(e.request)) || (e.request.mode === 'navigate' ? caches.match('./') : Response.error())));
});

// Tries the internet first so church info stays fresh. Uses the saved copy only when offline.
const CACHE = 'sw-ministry-v38';
const FILES = ['./', 'index.html', 'style.css?v=fae7afa0dc', 'app.js?v=fae7afa0dc', 'firebase-config.js', 'manifest.webmanifest', 'content/approved.json', 'partner-qr.png', 'fonts/roboto-slab.woff2', 'fonts/roboto.woff2', 'icons/logo.webp', 'icons/logo-white.webp', 'icons/icon-192.png', 'flame.js?v=fae7afa0dc', 'ember.js?v=fae7afa0dc', 'verses.js?v=fae7afa0dc', 'ministry-data.js?v=fae7afa0dc', 'ministry.js?v=fae7afa0dc', 'photos/embrace.webp', 'photos/prayer-altar.webp', 'photos/partner.webp', 'photos/prayer-together.webp', 'photos/prayer-leader.webp', 'icons/emblem.webp', 'photos/flame.webp', 'photos/pastors-portrait.webp', 'photos/podium.webp', 'icons/hand.webp', 'icons/grain.webp', 'icons/smoke-r.webp', 'icons/smoke-l.webp', 'icons/instagram.svg', 'icons/youtube.svg', 'icons/tiktok.svg', 'icons/facebook.svg', 'fonts/fredoka.woff2', 'photos/singer.webp', 'photos/gather.webp', 'photos/friends.webp', 'photos/hands.webp'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil((async () => {
  const old = (await caches.keys()).filter(k => k.startsWith('sw-ministry-') && k !== CACHE);
  await Promise.all(old.map(k => caches.delete(k))); await self.clients.claim();
  // Phones that had the first design (up to v19) may still be showing it, so refresh those screens once.
  // Do not await navigate() here: the page load waits for this step to end, so the two would lock up.
  if (old.some(k => Number(k.slice(11)) < 20)) for (const c of await self.clients.matchAll({ type: 'window' })) if (!/\/redesign\//.test(c.url)) c.navigate(c.url).catch(() => {});
})()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || /\/(admin(\.|$)|redesign\/|version\.json)/.test(url.pathname)) return;
  // Opening the app always asks for the newest page instead of the phone's own saved one.
  e.respondWith(fetch(e.request.mode === 'navigate' ? new Request(url, { cache: 'no-cache' }) : e.request).then(res => {
    if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); }
    return res;
  }).catch(async () => (await caches.match(e.request)) || (e.request.mode === 'navigate' ? caches.match('./') : Response.error())));
});

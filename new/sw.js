// The preview is now the main app. This clears the preview's saved copy from phones that opened it, then removes itself.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('sw-ministry-')).map(k => caches.delete(k)))).then(() => self.clients.claim()).then(() => self.clients.matchAll({ type: 'window' })).then(cs => { for (const c of cs) c.navigate(c.url).catch(() => {}); }).then(() => self.registration.unregister())));

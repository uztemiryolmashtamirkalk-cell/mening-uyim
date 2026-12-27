/* Faqat ilova qobig'i keshlanadi. /api javoblari (ism, pul) telefonda saqlanmaydi. */
const CACHE = 'uyim-1', SHELL = ['/', '/app.css', '/app.js', '/core.js', '/config.js', '/pwa.js', '/fonts/onest-latin-wght-normal.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/') || u.pathname === '/healthz') return;
  /* Avval tarmoq: yangi versiya darhol keladi, internet yo'q bo'lsa keshdagisi ochiladi */
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); } return r; })
    .catch(async () => (await caches.match(e.request)) || Response.error()));
});

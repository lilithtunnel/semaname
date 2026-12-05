/* Semaname — çevrimdışı önbellek. Önce ağ (güncel kalsın), ağ yoksa önbellek. Sürümü değiştirince eski önbellek silinir. */
const VER = 'semaname-v90';
const FILES = ['./', 'index.html', 'app.js', 'engine.js', 'yorum.js', 'sabian.js', 'rapor.js', 'lab.js', 'cities.js', 'satranc.js', 'veri-metin.js', 'harita-veri.js', 'ux.js', 'lib/astronomy.browser.min.js', 'manifest.webmanifest', 'fonts/inter-latin-400.woff2', 'fonts/inter-latin-500.woff2', 'fonts/inter-latin-600.woff2', 'fonts/inter-latin-ext-400.woff2', 'fonts/outfit-latin-200.woff2', 'fonts/outfit-latin-300.woff2', 'fonts/outfit-latin-400.woff2', 'fonts/outfit-latin-500.woff2', 'fonts/noto-symbols-2-subset.woff2', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VER).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VER).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(VER).then(c => c.put(r, cp)); } return res; }).catch(() => caches.match(r).then(m => m || caches.match('index.html'))));
});

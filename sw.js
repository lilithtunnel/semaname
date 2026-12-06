/* Semaname — çevrimdışı önbellek.
 * Sayfa (index.html, manifest) önce ağdan gelir, böylece yayın hemen görünür.
 * Betikler, yazı tipleri ve simgeler sürüm numaralı adreslerle (?v=N) önbellekten sunulur:
 * dönen ziyaretçi için ağa gitmez. Sürümü `node tools/surum.js` artırır (sw.js ve index.html birlikte). */
const N = 144;
const VER = 'semaname-v' + N;
const JS = ['lib/astronomy.browser.min.js', 'engine.js', 'yorum.js', 'sabian.js', 'rapor.js', 'lab.js', 'cities.js', 'satranc.js', 'satranc-motor.js', 'satranc-oyun.js', 'veri-metin.js', 'harita-veri.js', 'app.js', 'ux.js'].map(f => f + '?v=' + N);
const STATIC = ['fonts/inter-latin-400.woff2', 'fonts/inter-latin-500.woff2', 'fonts/inter-latin-600.woff2', 'fonts/inter-latin-ext-400.woff2', 'fonts/outfit-latin-200.woff2', 'fonts/outfit-latin-300.woff2', 'fonts/outfit-latin-400.woff2', 'fonts/outfit-latin-500.woff2', 'fonts/newsreader-latin-400.woff2','fonts/newsreader-latin-500.woff2','fonts/newsreader-latin-ext-400.woff2','fonts/newsreader-latin-ext-500.woff2','fonts/noto-symbols-2-subset.woff2', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png'];
const PAGES = ['./', 'index.html', 'manifest.webmanifest'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VER).then(c => c.addAll([...PAGES, ...JS, ...STATIC])).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VER).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const store = (r, res) => { if (res.ok) { const cp = res.clone(); caches.open(VER).then(c => c.put(r, cp)); } return res; };
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  const page = r.mode === 'navigate' || u.pathname.endsWith('/') || u.pathname.endsWith('index.html') || u.pathname.endsWith('manifest.webmanifest');
  if (page) { e.respondWith(fetch(r).then(res => store(r, res)).catch(() => caches.match(r).then(m => m || caches.match('index.html')))); return; }
  e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => store(r, res))));
});

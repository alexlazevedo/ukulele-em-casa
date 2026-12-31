// Busca primeiro na rede e guarda uma cópia, para abrir também sem internet.
const C = 'ukulele-13', A = ['./', 'tuner.js', 'data.js', 'songs.js', 'app.js', 'kids.js', 'kids.css', 'manifest.webmanifest', 'icon-180.png', ...'a0 a1 a2 a3 achou acordou bem bichos d0 d1 d2 d3 danca denovo dormiu escolhe escuta estrela grande isso junto lindo lua n0 n1 n2 n3 notas p0 p1 p2 p3 q0 q1 q2 q3 quem repete sol todos vez'.split(' ').map(k => `voz/${k}.mp3`)];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(A)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || /youtube/.test(e.request.url)) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(e.request, k))); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});

// Busca primeiro na rede e guarda uma cópia, para abrir também sem internet.
const C = 'ukulele-8', A = ['./', 'tuner.js', 'data.js', 'songs.js', 'app.js', 'kids.js', 'kids.css', 'manifest.webmanifest', 'icon-180.png', ...'achou acordou bem bichos danca dormiu escolhe escuta estrela grande isso junto lindo lua q0 q1 q2 q3 sol todos'.split(' ').map(k => `voz/${k}.mp3`)];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(A)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || /youtube/.test(e.request.url)) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(e.request, k))); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});

// Bộ nhớ đệm để app chạy được khi không có mạng.
// Có mạng: lấy bản mới nhất (rồi lưu lại); mất mạng: dùng bản đã lưu.
const V = 'chamtn-v2';
const FILES = ['./', './index.html', './jsqr.js', './manifest.json', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if(e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(V).then(async c => {
    try { const r = await fetch(e.request, { cache:'no-cache' }); if(r.ok) c.put(e.request, r.clone()); return r; }
    catch(err){ return (await c.match(e.request, { ignoreSearch:true })) || (await c.match('./index.html')); }
  }));
});

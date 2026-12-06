/* Yasafi EduTrack — Service Worker */
const VERSION = '60100a4f';
const CORE = 'yasafi-core-' + VERSION;
const RUNTIME = 'yasafi-runtime-v1';
const PRECACHE = ["/","/index.html","/offline.html","/manifest.webmanifest","/icons/icon-192.png","/icons/icon-512.png","/assets/app.4dd8f981.css","/assets/app.7998e964.js","/assets/tw.eb8e2b97.css"];
const CDN = ['cdn.jsdelivr.net', 'cdnjs.cloudflare.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CORE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith('yasafi-core-') && k !== CORE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const ok = (r) => r && (r.ok || r.type === 'opaque');
function swr(req, cacheName) {
  return caches.open(cacheName).then((c) =>
    c.match(req).then((hit) => {
      const net = fetch(req).then((r) => { if (ok(r)) c.put(req, r.clone()); return r; }).catch(() => hit);
      return hit || net;
    })
  );
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname.endsWith('.supabase.co')) return;           // data & auth selalu langsung ke server

  if (req.mode === 'navigate') {                               // halaman: jaringan dulu, cadangan cache bila lambat/offline
    e.respondWith(
      new Promise((resolve) => {
        const fallback = () => caches.match('/index.html').then((r) => r || caches.match('/')).then((r) => r || caches.match('/offline.html'));
        const t = setTimeout(() => fallback().then((r) => r && resolve(r)), 3500);
        fetch(req).then((r) => {
          clearTimeout(t);
          if (r.ok) { const cp = r.clone(); caches.open(CORE).then((c) => c.put('/index.html', cp)); }
          resolve(r);
        }).catch(() => { clearTimeout(t); fallback().then(resolve); });
      })
    );
    return;
  }
  if (url.origin === location.origin && url.pathname.startsWith('/assets/')) {   // berkas ber-hash: cache-first
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((r) => { if (r.ok) { const cp = r.clone(); caches.open(CORE).then((c) => c.put(req, cp)); } return r; })));
    return;
  }
  if (url.origin === location.origin || CDN.includes(url.hostname)) {
    e.respondWith(swr(req, RUNTIME));
  }
});

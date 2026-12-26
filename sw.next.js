/* כיסופים — Service Worker (v6): HTML/JS/CSS/JSON תמיד מהרשת עם נפילה למטמון לא-מקוון. */
const VER = 'kisufim-v6';
const CORE = [
  './', './index.html',
  './assets/app.v3.1.css?v=8', './assets/app.v3.2.css?v=8', './assets/app.v3.3.css?v=8', './assets/app.v3.4.css?v=8',
  './assets/app.v3.js?v=8', './assets/config.js?v=8',
  './assets/app.v3.p1.js?v=8', './assets/app.v3.p2.js?v=8', './assets/app.v3.p3.js?v=8',
  './assets/app.v3.p4.js?v=8', './assets/app.v3.p5.js?v=8', './assets/app.v3.p6.js?v=8', './assets/app.v3.p7.js?v=8',
  './data/latest.json', './data/podcast-1.json?v=8', './data/podcast-2.json?v=8', './data/podcast-3.json?v=8', './data/podcast-4.json?v=8',
  './manifest.webmanifest', './data/lessons.json?v=4', './data/schedule.json?v=4',
  './icons/icon-192.png', './icons/icon-512.png', './icons/favicon-64.png',
  './assets/logo-word-green.webp', './assets/logo-word-mint.webp', './assets/logo-full-mint.webp'
];
self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(VER).then((c) => Promise.allSettled(CORE.map((u) => c.add(new Request(u, { cache: 'reload' }))))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => {
    const old = keys.filter((k) => k !== VER);
    return Promise.all(old.map((k) => caches.delete(k))).then(() => self.clients.claim()).then(() => {
      if (!old.length) return;
      return self.clients.matchAll({ type: 'window' }).then((cs) => Promise.all(cs.map((c) => { try { return c.navigate(c.url); } catch (err) { return null; } })));
    });
  }));
});
self.addEventListener('message', (e) => { if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting(); });
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req, { cache: 'no-store' }).then((res) => { const cp = res.clone(); caches.open(VER).then((c) => c.put('./index.html', cp)); return res; }).catch(() => caches.match('./index.html')));
    return;
  }
  const path = url.pathname;
  const fresh = /\.(?:js|css|json|webmanifest)$/.test(path) || path.endsWith('/');
  if (fresh) {
    e.respondWith(fetch(req, { cache: 'no-store' }).then((res) => { if (res.ok) { const cp = res.clone(); caches.open(VER).then((c) => c.put(req, cp)); } return res; }).catch(() => caches.match(req)));
    return;
  }
  e.respondWith(caches.match(req).then((hit) => {
    const net = fetch(req).then((res) => { if (res.ok) { const cp = res.clone(); caches.open(VER).then((c) => c.put(req, cp)); } return res; }).catch(() => hit);
    return hit || net;
  }));
});

/* כיסופים — Service Worker: אפליקציה מותקנת (PWA) + טעינה מהירה גם ברשת חלשה */
const VER = 'kisufim-v2';
const CORE = [
  './', './index.html', './assets/app.css', './assets/app.js', './assets/config.js',
  './manifest.webmanifest', './data/lessons.json', './data/schedule.json',
  './icons/icon-192.png', './icons/icon-512.png', './icons/favicon-64.png',
  './assets/logo-word-green.webp', './assets/logo-word-mint.webp', './assets/logo-full-mint.webp'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(VER).then((c) => Promise.allSettled(CORE.map((u) => c.add(new Request(u, { cache: 'reload' }))))).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VER).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // יוטיוב, ספוטיפיי, קול הלשון, פונטים — ישירות לרשת

  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then((res) => { const cp = res.clone(); caches.open(VER).then((c) => c.put('./index.html', cp)); return res; })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  if (url.pathname.includes('/data/')) {
    // network-first לנתונים, נפילה למטמון
    e.respondWith(
      fetch(req).then((res) => { if (res.ok) { const cp = res.clone(); caches.open(VER).then((c) => c.put(req, cp)); } return res; })
        .catch(() => caches.match(req))
    );
    return;
  }

  // נכסים סטטיים: cache-first + רענון ברקע
  e.respondWith(
    caches.match(req).then((hit) => {
      const net = fetch(req).then((res) => { if (res.ok) { const cp = res.clone(); caches.open(VER).then((c) => c.put(req, cp)); } return res; }).catch(() => hit);
      return hit || net;
    })
  );
});

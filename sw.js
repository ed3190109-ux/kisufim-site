/* כיסופים — Service Worker (v5): HTML/JS/CSS/JSON תמיד מהרשת עם נפילה למטמון לא-מקוון. */
const VER = 'kisufim-v5';
const CORE = [
  './', './index.html',
  './assets/app.v3.1.css?v=7', './assets/app.v3.2.css?v=7', './assets/app.v3.3.css?v=7', './assets/app.v3.4.css?v=7',
  './assets/app.v3.js?v=7', './assets/config.js?v=7',
  './assets/app.v3.p1.js?v=7', './assets/app.v3.p2.js?v=7', './assets/app.v3.p3.js?v=7',
  './assets/app.v3.p4.js?v=7', './assets/app.v3.p5.js?v=7', './assets/app.v3.p6.js?v=7',
  './data/podcast-1.json?v=4', './data/podcast-2.json?v=4', './data/podcast-3.json?v=4', './data/podcast-4.json?v=4',
  './manifest.webmanifest', './data/lessons.json?v=4', './data/schedule.json?v=4',
  './icons/icon-192.png', './icons/icon-512.png', './icons/favicon-64.png',
  './assets/logo-word-green.webp', './assets/logo-word-mint.webp', './assets/logo-full-mint.webp'
];
self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(VER).then((c) => Promise.allSettled(CORE.map((u) => c.add(new Request(u, { cache: 'reload' }))))).then(() => c.waitUntil ? null : null));
});

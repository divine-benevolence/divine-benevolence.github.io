/* Written by scripts/build-nihao.js. Do not edit: run the script after any change in nihao/. */
const CACHE = 'nihao-4e0eaae042c1';
const FILES = [
  "./",
  "app.css",
  "app.js",
  "data/ARPHICPL.TXT",
  "data/strokes-ja.js",
  "data/strokes-ko.js",
  "data/strokes-yue.js",
  "data/strokes-zh.js",
  "fonts/OFL.txt",
  "fonts/ja.woff2",
  "fonts/ko.woff2",
  "fonts/pa.woff2",
  "fonts/space-grotesk.woff2",
  "fonts/yue.woff2",
  "fonts/zh.woff2",
  "icons/icon-180.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "lang/common.js",
  "lang/de.js",
  "lang/es.js",
  "lang/ja.js",
  "lang/ko.js",
  "lang/nl.js",
  "lang/pa.js",
  "lang/vi.js",
  "lang/yue.js",
  "lang/zh.js",
  "manifest.webmanifest",
  "../assets/footbar.js"
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('nihao-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  /* a browser switched off on /notme.html is not counted here either */
  if (/^https:\/\/[a-z0-9-]+\.goatcounter\.com\/count/.test(e.request.url)) return e.respondWith(caches.has('not-me').then(no => no ? new Response(null, { status: 204 }) : fetch(e.request)));
  const page = e.request.mode === 'navigate';
  e.respondWith(caches.open(CACHE).then(c => c.match(page && /\/nihao\/(index\.html)?$/.test(new URL(e.request.url).pathname) ? './' : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});

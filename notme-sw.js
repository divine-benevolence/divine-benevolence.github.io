/* Only for browsers that were switched off on /notme.html: drops their visits before they reach GoatCounter, on the
   home page and in every guide. Everything else passes through untouched. No other visitor gets this file. */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  if (/^https:\/\/[a-z0-9-]+\.goatcounter\.com\/count/.test(e.request.url)) e.respondWith(new Response(null, { status: 204 }));
});

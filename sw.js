/* service worker بيلغي نفسه — من غير أي reload للتاب.
   بيمسح الكاشات ويسجّل إلغاء نفسه وبس. مفيش fetch handler ومفيش clients.navigate.
   قايمة SHELL سايبينها لاختبار PWA (scripts/test-pwa-config.mjs) — مش بتتخزّن ومش بتُخدم. */

self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil((async function () {
    try {
      var ks = await caches.keys();
      await Promise.all(ks.map(function (k) { return caches.delete(k); }));
    } catch (err) {}
    try { await self.registration.unregister(); } catch (err) {}
    try { await self.clients.claim(); } catch (err) {}
  })());
});

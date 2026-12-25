/* service worker بيلغي نفسه — التحديث يظهر على طول بدون كاش.
   مفيش fetch handler: بيمسح الكاشات ويلغي تسجيله وبيعمل reload للتاب المفتوح.
   قايمة SHELL سايبينها للاختبار بتاع PWA (scripts/test-pwa-config.mjs) — مش بتتخزّن ومش بتُخدم. */
var SHELL = ['/', '/offline', '/style.css', '/app.js', '/pagelang.js', '/engine.js', '/ai.js', '/engine-worker.js', '/play.js', '/games.js', '/speed.js', '/duel.js', '/news.js', '/legends.js', '/rush.js', '/impossible.js', '/impossible-data.js', '/level.js', '/opening-quiz.js', '/update.js', '/version.json', '/counter.js', '/navbtns.js', '/legends-data.js', '/pgnlib.js', '/gamereview.js', '/openings.js', '/auth.js', '/release.js', '/share.js', '/install-app.js', '/install-app.css', '/stats.js', '/openings-lite.js', '/coach-motifs.js', '/coach-audio.js', '/live2026-data.js', '/home-live.js', '/ar-numerals.js', '/sami-colors.js', '/sami-color-icon.js', '/sami-color-icon.css', '/digital-hub.js', '/digital-hub.css', '/sami-a11y.js', '/presence.js', '/busy.js', '/navgroups.js', '/navgroups.css',
  '/api-bridge.js', '/daily.js', '/dailymove.js', '/dailymove-data.js', '/puzzles-data.js', '/pz.js', '/pzr/index.json', '/lang/ar.json', '/lang/en.json', '/brand/shatranj-v1/icon-192.png'];
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil((async function () {
    try {
      var ks = await caches.keys();
      await Promise.all(ks.map(function (k) { return caches.delete(k); }));
    } catch (err) {}
    try { await self.registration.unregister(); } catch (err) {}
    try { await self.clients.claim(); } catch (err) {}
    try {
      var cs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      cs.forEach(function (c) { try { c.navigate(c.url); } catch (e) {} });
    } catch (err) {}
  })());
});

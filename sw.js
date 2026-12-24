/* sw.js — شطرنج برو: تثبيت + قشرة تعمل من غير إنترنت.
   النت أولًا (عشان التحديثات توصل فورًا)، ولو النت وقع أو بطئ جدًا بنرجع للنسخة المحفوظة.
   مفيش حاجة من /api بتتخزن أبدًا. */
var VERSION = 'sc-v378';
var BASE = '/shatranj';
var SHELL = ['/', '/offline', '/style.css', '/api-bridge.js', '/app.js', '/pagelang.js', '/engine.js', '/ai.js', '/engine-worker.js', '/play.js', '/games.js', '/speed.js', '/duel.js', '/news.js', '/legends.js', '/rush.js', '/impossible.js', '/impossible-data.js', '/level.js', '/opening-quiz.js', '/update.js', '/version.json', '/counter.js', '/navbtns.js', '/legends-data.js', '/pgnlib.js', '/gamereview.js', '/openings.js', '/auth.js', '/release.js', '/share.js', '/install-app.js', '/install-app.css', '/stats.js', '/openings-lite.js', '/coach-motifs.js', '/coach-audio.js', '/live2026-data.js', '/home-live.js', '/navgroups.js', '/navgroups.css', '/ar-numerals.js', '/sami-colors.js', '/sami-color-icon.js', '/sami-color-icon.css', '/digital-hub.js', '/digital-hub.css', '/sami-a11y.js', '/presence.js', '/busy.js', '/navgroups.js', '/navgroups.css',
  '/daily.js', '/dailymove.js', '/dailymove-data.js', '/puzzles-data.js', '/pz.js', '/pzr/index.json', '/lang/ar.json', '/brand/shatranj-v1/icon-192.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) {
    return Promise.all(SHELL.map(function (u) { var path = BASE + (u === '/' ? '/' : u); return c.add(new Request(path, { cache: 'reload' })).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function timeout(ms) { return new Promise(function (_, rej) { setTimeout(function () { rej(new Error('timeout')); }, ms); }); }

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (url.pathname.indexOf(BASE + '/api/') === 0 || url.pathname.indexOf('/api/') === 0) return;
  if (url.pathname.indexOf(BASE + '/enter/') === 0 || url.pathname.indexOf('/enter/') === 0) return; // لينك الدخول الشخصي ما يعديش على الكاش
  if (url.pathname === BASE + '/sw.js' || url.pathname === '/sw.js') return;
  if (url.pathname === BASE + '/version.json' || url.pathname === '/version.json') return; // نسخة الموقع لازم تيجي من الشبكة دايمًا
  if (url.pathname.indexOf(BASE + '/sf/') === 0 || url.pathname.indexOf('/sf/') === 0) return; // المحرّك (7 ميجا) بيتخزّن بكاش المتصفح العادي
  if (url.pathname.indexOf(BASE + '/download/') === 0 || url.pathname.indexOf('/download/') === 0) return; // ملفات التطبيق الكبيرة (APK) مش بتتخزن

  var isNav = req.mode === 'navigate';
  /* طلب التنقّل بيتساب زي ما هو: إعادة إنشائه بـ new Request بتفقد وضع التنقّل،
     وأي لينك بيرجّع تحويل (‎/vip-lab.html‎، ‎/pro/‎، ‎/login‎) كان بيطلع ERR_FAILED
     في المتصفح. بنمرّر خيار الكاش في fetch بدل ما نعيد إنشاء الطلب. */
  var netOpts = isNav ? { cache: 'no-store' } : undefined;
  e.respondWith(
    Promise.race([fetch(req, netOpts), timeout(isNav ? 15000 : 8000)]).then(function (res) {
      if (res && res.ok && res.type === 'basic') {
        var copy = res.clone();
        caches.open(VERSION).then(function (c) { c.put(req, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(req, { ignoreSearch: false }).then(function (hit) {
        if (hit) return hit;
        if (isNav) {
          return caches.match(url.pathname.replace(/\/$/, '') || BASE + '/').then(function (h2) {
            return h2 || caches.match(BASE + '/offline');
          });
        }
        return Response.error();
      });
    })
  );
});

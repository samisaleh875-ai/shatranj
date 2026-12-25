/* تعطيل تسجيل service worker — عطل حي ٢٥ ديسمبر: التسجيل كان بيعمل حلقة reload مع sw.js اللي بيلغي نفسه */
try { if (navigator.serviceWorker) { navigator.serviceWorker.register = function () { return Promise.reject(new Error("sw disabled")); }; } } catch (e) {}
/*! Sami install-as-app — v1
 * Adds "install on Android / install on computer" to any of Sami's sites.
 * Usage:
 *   <link rel="stylesheet" href="/install-app.css">
 *   <script>window.SAMI_INSTALL={name:'ندى',apk:'/download/latest.apk',manifest:'/web/manifest.webmanifest',sw:'/web/sw.js'}</script>
 *   <script src="/install-app.js"></script>
 *   <div id="install"></div><script>SamiInstall.mount('#install')</script>
 *   or SamiInstall.auto()  /  SamiInstall.open()
 */
(function (w, d) {
  'use strict';
  var cfg = w.SAMI_INSTALL || {};
  var NAME = EN() ? 'Shatranj Pro' : (cfg.name || 'التطبيق');
  var APK = cfg.apk || '';
  var MANIFEST = cfg.manifest || '';
  var SW = cfg.sw || '';
  var IOS = cfg.ios !== false;
  var WEB = cfg.web || '';

  var ua = navigator.userAgent || '';
  var isAndroid = /Android/i.test(ua);
  var isIOS = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && (navigator.maxTouchPoints || 0) > 1);
  var installed = (w.matchMedia && w.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  var deferred = null;
  var mounts = [];

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
  function k(s) { return '<span class="si-k">' + esc(s) + '</span>'; }
  function T(a, b) { return EN() ? b : a; }

  /* ---------- markup ---------- */
  function chromeSteps() {
    return '<div class="si-br"><h4>' + T('كروم على ويندوز 7','Chrome on Windows 7') + ' <span class="si-k">Chrome 109</span></h4>' +
      '<div class="si-mock"><div class="si-bar"><i></i><i></i><i class="on"></i></div>' +
      '<div class="si-menu"><span>New tab</span><span>History</span><span>Downloads</span><span class="on">More tools ›</span><span>Print</span></div></div>' +
      '<div class="si-mock"><div class="si-menu"><span>Save page as…</span><span class="on">Create shortcut…</span><span>Developer tools</span></div></div>' +
      '<ol class="si-steps">' +
      '<li>' + T('افتح الموقع في كروم','Open the site in Chrome') + '</li>' +
      '<li>' + T('دوس على النقط التلاتة','Click the three dots') + ' ' + k('⋮') + T(' اللي فوق على اليمين',' at the top right') + '</li>' +
      '<li>' + T('اختار','Choose') + ' ' + k('More tools') + T(' وبعدين ',' then ') + k('Create shortcut') + '</li>' +
      '<li>' + T('علّم على','Tick') + ' ' + k('Open as window') + T(' واضغط ',' and press ') + k('Create') + '</li>' +
      '</ol>' +
      '<p class="si-foot">' + T('النتيجة: أيقونة على سطح المكتب، بتفتح في نافذة لوحدها زي أي برنامج — من غير أي ملف تنزيل.','The result: a desktop icon that opens in its own window like any app, with no download file.') + '</p></div>';
  }
  function newChromeSteps() {
    return '<details class="si-br"><summary>' + T('كروم جديد؟','Newer Chrome?') + ' <span class="si-k">Chrome 119+</span></summary>' +
      '<div class="si-mock"><div class="si-bar"><i></i><i></i><i class="on"></i></div>' +
      '<div class="si-menu"><span>New tab</span><span>History</span><span class="on">Cast, save, and share ›</span><span>Print</span></div></div>' +
      '<ol class="si-steps">' +
      '<li>' + T('دوس على','Click') + ' ' + k('⋮') + T(' وبعدين ',' then ') + k('Cast, save, and share') + '</li>' +
      '<li>' + T('اختار','Choose') + ' ' + k('Install page as app') + T(' واضغط ',' and press ') + k('Install') + '</li>' +
      '</ol>' +
      '<p class="si-foot">' + T('بالعربي: «بث وحفظ ومشاركة» ← «تثبيت الصفحة كتطبيق».','In the Arabic interface: "Cast, save, and share" then "Install page as app".') + '</p></details>';
  }
  function edgeSteps() {
    return '<details class="si-br"><summary>' + T('بتستخدم إيدج؟','Using Edge?') + ' <span class="si-k">Edge</span></summary>' +
      '<div class="si-mock"><div class="si-bar"><i></i><i></i><i class="on"></i></div>' +
      '<div class="si-menu"><span>Favorites</span><span class="on">Apps ›</span><span>Print</span><span>Settings</span></div></div>' +
      '<ol class="si-steps">' +
      '<li>' + T('افتح الموقع في إيدج','Open the site in Edge') + '</li>' +
      '<li>' + T('دوس على النقط التلاتة','Click the three dots') + ' ' + k('⋯') + T(' فوق على اليمين',' at the top right') + '</li>' +
      '<li>' + T('اختار','Choose') + ' ' + k('Apps') + T(' وبعدين ',' then ') + k('Install this site as an app') + '</li>' +
      '<li>' + T('اضغط','Press') + ' ' + k('Install') + '</li>' +
      '</ol>' +
      '<p class="si-foot">' + T('بالعربي: «التطبيقات» ← «تثبيت هذا الموقع كتطبيق».','In the Arabic interface: "Apps" then "Install this site as an app".') + '</p></details>';
  }
  function androidBody() {
    var h = '';
    if (APK) {
      h += '<a class="si-btn" href="' + esc(APK) + '" download>' + T('حمّل تطبيق أندرويد','Download the Android app') + '</a>';
      h += '<p class="si-hint">' + T('لما تفتح الملف، لو ظهر تحذير اختار «السماح من هذا المصدر» وبعدين «تثبيت». التطبيق بعد كده بيفتح من أيقونته على طول.','When you open the file, if a warning appears choose "Allow from this source" and then "Install". After that the app opens straight from its icon.') + '</p>';
    }
    h += '<p class="si-hint">' + T('على أندرويد تقدر كمان تثبّت الموقع نفسه من كروم: ','On Android you can also install the site itself from Chrome: ') + k('⋮') + ' ← ' + k('Install app') + T(' أو ',' or ') + k('Add to Home screen') + '.</p>';
    return h;
  }
  function desktopBody() {
    var h = '';
    if (installed) {
      h += '<p class="si-ok">✓ ' + esc(NAME) + T(' متثبّت عندك على الجهاز — افتحه من أيقونته على سطح المكتب.',' is installed on your device — open it from its desktop icon.') + '</p>';
    } else if (deferred) {
      h += '<button class="si-btn" type="button" data-si-prompt>' + T('ثبّت ','Install ') + esc(NAME) + T(' على ',' on your ') + (isAndroid || isIOS ? T('جهازك','device') : T('الكمبيوتر','computer')) + '</button>';
      h += '<p class="si-hint">' + T('هيتعمل أيقونة على سطح المكتب وفي قائمة ابدأ، وتفتح في نافذة لوحدها زي أي برنامج.','It creates an icon on the desktop and in the Start menu, opening in its own window like any app.') + '</p>';
    }
    if (WEB) h += '<a class="si-btn ghost" href="' + esc(WEB) + '">' + T('افتح ','Open ') + esc(NAME) + T(' في المتصفح الأول',' in the browser first') + '</a>';
    h += '<p class="si-hint warn">' + T('الكمبيوتر مفيش ليه ملف تنزيل خالص — مش أبك ومش أي حاجة تتحمّل. بتثبّت الموقع نفسه كتطبيق من المتصفح، مرة واحدة بس: أيقونة على سطح المكتب وتفتح في نافذة لوحدها. بيشتغل على ويندوز 7 و10 و11 وماك.','There is no download file for the computer at all, no APK and nothing to download. You install the site itself as an app from the browser, once: an icon on the desktop that opens in its own window. It works on Windows 7, 10 and 11 and on macOS.') + '</p>';
    h += chromeSteps() + newChromeSteps() + edgeSteps();
    h += '<p class="si-foot">' + T('بعد التثبيت: الأيقونة على سطح المكتب، والنافذة من غير شريط عنوان، والتحديثات بتيجي لوحدها أول ما تفتح — مفيش تحديث تنزّله بإيدك.','After installing: an icon on the desktop, a window with no address bar, and updates arrive on their own when you open it — there is no update to download by hand.') + '</p>';
    return h;
  }
  function iosBody() {
    return '<ol class="si-steps">' +
      '<li>' + T('افتح الموقع في ','Open the site in ') + k('Safari') + '.</li>' +
      '<li>' + T('دوس على زر المشاركة (المربع اللي فيه سهم طالع).','Tap the share button (the square with an arrow coming out).') + '</li>' +
      '<li>' + T('اختار','Choose') + ' ' + k('Add to Home Screen') + ' ← ' + k('Add') + '.</li>' +
      '</ol><p class="si-foot">' + T('الأيقونة هتظهر على الشاشة الرئيسية وتفتح بشكل تطبيق.','The icon appears on the home screen and opens like an app.') + '</p>';
  }

  function cardHTML() {
    var tabs = [['android', T('أندرويد','Android')], ['desktop', T('كمبيوتر','Computer')]];
    if (IOS) tabs.push(['ios', T('آيفون','iPhone')]);
    var t = tabs.map(function (x) { return '<button class="si-tab" type="button" role="tab" data-si-tab="' + x[0] + '" aria-selected="false">' + x[1] + '</button>'; }).join('');
    return '<div class="si-h"><span class="si-ic">⤓</span><div><b>' + T('ثبّت ','Install ') + esc(NAME) + T(' على جهازك',' on your device') + '</b>' +
      '<small>' + T('نسخة للموبايل ونسخة للكمبيوتر','A version for mobile and one for desktop') + '</small></div></div>' +
      '<div class="si-tabs" role="tablist">' + t + '</div><div class="si-body" role="tabpanel"></div>';
  }

  function defaultTab() {
    if (installed) return 'desktop';
    if (isAndroid) return 'android';
    if (isIOS) return 'ios';
    return 'desktop';
  }

  function paint(card) {
    var tab = card.__siTab || defaultTab();
    var body = card.querySelector('.si-body');
    card.querySelectorAll('[data-si-tab]').forEach(function (b) {
      b.setAttribute('aria-selected', b.getAttribute('data-si-tab') === tab ? 'true' : 'false');
    });
    body.innerHTML = tab === 'android' ? androidBody() : tab === 'ios' ? iosBody() : desktopBody();
    var p = body.querySelector('[data-si-prompt]');
    if (p) p.addEventListener('click', promptInstall);
  }

  function wire(card) {
    card.querySelectorAll('[data-si-tab]').forEach(function (b) {
      b.addEventListener('click', function () { card.__siTab = b.getAttribute('data-si-tab'); paint(card); });
    });
    paint(card);
  }

  function promptInstall() {
    if (!deferred) return;
    var e = deferred;
    deferred = null;
    e.prompt();
    var done = function () { paintAll(); };
    if (e.userChoice && e.userChoice.then) e.userChoice.then(done, done); else done();
  }
  function paintAll() { mounts.forEach(function (c) { if (c.isConnected) paint(c); }); }

  /* ---------- public ---------- */
  function mount(target) {
    var host = typeof target === 'string' ? d.querySelector(target) : target;
    if (!host) return null;
    var card = d.createElement('div');
    card.className = 'si-card';
    card.innerHTML = cardHTML();
    host.appendChild(card);
    mounts.push(card);
    wire(card);
    return card;
  }

  function open() {
    if (d.querySelector('.si-sheet')) return;
    var sheet = d.createElement('div');
    sheet.className = 'si-sheet';
    sheet.innerHTML = '<div class="si-in"><button class="si-x" type="button" aria-label="إغلاق">✕</button><div class="si-card"></div></div>';
    d.body.appendChild(sheet);
    var card = sheet.querySelector('.si-card');
    card.innerHTML = cardHTML();
    mounts.push(card);
    wire(card);
    function close() { sheet.remove(); mounts = mounts.filter(function (c) { return c !== card; }); d.removeEventListener('keydown', onKey); }
    function onKey(e) { if (e.key === 'Escape') close(); }
    sheet.addEventListener('click', function (e) { if (e.target === sheet || e.target.closest('.si-x')) close(); });
    d.addEventListener('keydown', onKey);
  }

  function EN() {
    var de = d.documentElement;
    return de.getAttribute('data-force-lang') === 'en' || de.getAttribute('lang') === 'en';
  }

  function auto() {
    if (d.querySelector('.si-fab')) return;
    /* لو الصفحة فيها زرار تثبيت ظاهر خلاص، مش بنكرر نفس الزرار */
    var ex = d.getElementById('installBtn');
    if (ex && !ex.hidden && ex.offsetParent !== null) return;
    var b = d.createElement('button');
    b.className = 'si-fab';
    b.type = 'button';
    b.innerHTML = EN() ? '⤓ Install app' : '⤓ تثبيت التطبيق';
    var sm = (window.innerWidth || 400) <= 480;
    /* الزر بقى بلوك عادي جوه الصفحة، مش عايم فوق الكلام */
    b.style.cssText = 'display:inline-flex;align-items:center;gap:8px;margin:18px auto 26px;border:0;border-radius:999px;padding:' + (sm ? '11px 18px' : '12px 22px') + ';font:inherit;font-size:' + (sm ? '15px' : '16px') + ';font-weight:700;color:#fff;background:linear-gradient(135deg,#4c2c92,#7a55d6);box-shadow:0 4px 14px rgba(58,38,110,.22);cursor:pointer';
    if (sm) {
      b.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v10"/><path d="M8 11l4 4 4-4"/><path d="M5 19h14"/></svg>' + (EN() ? 'Install app' : 'تثبيت التطبيق');
    }
    b.addEventListener('click', open);
    var host = d.querySelector('main') || d.body;
    var holder = d.createElement('div');
    holder.className = 'si-fab-wrap';
    holder.style.cssText = 'display:flex;justify-content:center;padding:0 16px';
    holder.appendChild(b);
    host.appendChild(holder);

    /* ما يظهرش زرارين تثبيت مع بعض: لو زرار الصفحة ظهر، نخفي بتاعنا */
    function syncDedupe() {
      var f = d.querySelector('.si-fab');
      if (!f) return;
      var ex = d.getElementById('installBtn');
      var dup = ex && !ex.hidden && ex.offsetParent !== null;
      var box = f.closest ? f.closest('.si-fab-wrap') : null;
      (box || f).style.display = dup ? 'none' : '';
    }
    setTimeout(syncDedupe, 400);
    setTimeout(syncDedupe, 1500);
    w.addEventListener('beforeinstallprompt', function () { setTimeout(syncDedupe, 300); });
    w.addEventListener('appinstalled', function () { var f = d.querySelector('.si-fab'); if (f) { var b2 = f.closest ? f.closest('.si-fab-wrap') : f; (b2 || f).style.display = 'none'; } });
  }

  /* ---------- manifest + service worker ---------- */
  function ensureManifest() {
    if (!MANIFEST) return;
    var l = d.querySelector('link[rel="manifest"]');
    if (l) return;
    l = d.createElement('link'); l.rel = 'manifest'; l.href = MANIFEST; d.head.appendChild(l);
  }
  function ensureSW() {
    if (!SW || !('serviceWorker' in navigator)) return;
    w.addEventListener('load', function () {
      navigator.serviceWorker.register(SW).catch(function () {});
    });
  }

  w.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; paintAll(); });
  w.addEventListener('appinstalled', function () { deferred = null; installed = true; paintAll(); });

  ensureManifest(); ensureSW();
  function bindOpeners() {
    d.querySelectorAll('[data-si-open]').forEach(function (b) {
      if (b.__siBound) return;
      b.__siBound = true;
      b.addEventListener('click', function (e) { e.preventDefault(); open(); });
    });
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', bindOpeners); else bindOpeners();

  w.SamiInstall = { version: '2', mount: mount, open: open, auto: auto, isInstalled: function () { return installed; }, canPrompt: function () { return !!deferred; } };
})(window, document);

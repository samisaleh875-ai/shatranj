/* update.js — بيقول للزائر (وأي تطبيق مثبّت) إن فيه نسخة جديدة، ويحدّث بضغطة.
   النسخة اللي الصفحة اتبنت بيها بتيجي من ?v= على نفس السكربت، وبنقارنها بـ /version.json.

   الشريط: شريط رفيع ملزوق في آخر الشاشة (مش فوق المحتوى) — وبنحجز مساحته في الصفحة
   بـ padding-bottom عشان ما يغطّي أي زرار أو رقعة أو نص، وبندرّي أزرار التنقل اللي تحت. */
(function () {
  'use strict';
  var ME = '';
  try { var s = document.currentScript; if (s && s.src) ME = (s.src.match(/[?&]v=([^&]+)/) || [])[1] || ''; } catch (e) {}
  var ar = (document.documentElement.lang || 'ar').slice(0, 2) === 'ar';
  var TXT = ar ? {
    bar: 'فيه نسخة جديدة من الموقع',
    btn: 'حدّث دلوقتي',
    busy: 'بنجدّد…',
    close: 'إخفاء'
  } : {
    bar: 'A new version is available',
    btn: 'Update now',
    busy: 'Updating…',
    close: 'Dismiss'
  };
  var shown = false, box = null, savedPad = null, latest = '';
  var KEY = 'sc_upto_v'; /* آخر نسخة المستخدم داس عليها تحديث */
  var KEYT = 'sc_upd_t';   /* آخر مرة ظهر الشريط — أقصى حاجة مرة كل ٢٤ ساعة */
  var GAP = 24 * 60 * 60 * 1000;

  function dig(x) { return String(x == null ? '' : x).replace(/\D/g, ''); }
  var BASE = 'sc_base_v'; /* النسخة اللي المتصفح ده اتبنى عليها أول مرة */
  function store() { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } }
  function save(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function storeBase() { try { return localStorage.getItem(BASE) || ''; } catch (e) { return ''; } }
  function lastShown() { try { return Number(localStorage.getItem(KEYT) || 0) || 0; } catch (e) { return 0; } }
  function markShown() { try { localStorage.setItem(KEYT, String(Date.now())); } catch (e) {} }
  function saveBase(v) { try { localStorage.setItem(BASE, v); } catch (e) {} }

  function addCss() {
    if (document.getElementById('scUpdCss')) return;
    var st = document.createElement('style');
    st.id = 'scUpdCss';
    st.textContent =
      '#scUpdBar{position:fixed!important;left:0!important;right:0!important;bottom:0!important;top:auto!important;' +
      'z-index:2147483000!important;display:flex;align-items:center;gap:8px;justify-content:space-between;flex-wrap:nowrap;' +
      'box-sizing:border-box;width:auto!important;max-width:none!important;margin:0!important;' +
      'padding:9px 12px calc(9px + env(safe-area-inset-bottom,0px))!important;' +
      'background:#12232b!important;color:#f4efe2!important;border-top:2px solid #e0b552;' +
      'font-size:1rem;line-height:1.45;box-shadow:0 -6px 20px rgba(0,0,0,.5)}' +
      '#scUpdBar .scu-t{flex:1 1 auto;min-width:0;overflow-wrap:anywhere}' +
      '#scUpdBar button{font:inherit;font-weight:700;border:0;border-radius:9px;cursor:pointer;padding:9px 14px;white-space:nowrap}' +
      '#scUpdBar .scu-go{background:#e0b552;color:#12232b;flex:none}' +
      '#scUpdBar .scu-x{background:transparent;color:#cfe3ea;padding:6px 8px;font-size:1.15rem;flex:none}' +
      'html.scu-on .pgnav{bottom:calc(var(--scu-h,56px) + 12px)!important}' +
      'html.scu-on .navpad{bottom:calc(var(--scu-h,56px) + 12px)!important}' +
      'html.scu-on .ac-toast{bottom:calc(var(--scu-h,56px) + 14px)!important}';
    (document.head || document.documentElement).appendChild(st);
  }

  function reserve(h) {
    if (savedPad === null) savedPad = document.body.style.paddingBottom || '';
    document.documentElement.style.setProperty('--scu-h', h + 'px');
    document.documentElement.classList.add('scu-on');
    document.body.style.paddingBottom = 'calc(' + h + 'px + ' + (savedPad || '0px') + ')';
  }

  function unreserve() {
    document.documentElement.classList.remove('scu-on');
    document.documentElement.style.removeProperty('--scu-h');
    if (savedPad !== null) document.body.style.paddingBottom = savedPad;
    savedPad = null;
  }

  function hide() {
    if (box) { box.remove(); box = null; }
    unreserve();
    shown = false;
  }

  function make() {
    if (box) return box;
    addCss();
    box = document.createElement('div');
    box.id = 'scUpdBar';
    box.setAttribute('role', 'status');
    box.setAttribute('dir', ar ? 'rtl' : 'ltr');

    var t = document.createElement('span');
    t.className = 'scu-t';
    t.textContent = TXT.bar;

    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'scu-go';
    b.textContent = TXT.btn;
    b.addEventListener('click', function () {
      b.disabled = true;
      b.textContent = TXT.busy;
      if (latest) { save(latest); saveBase(latest); }
      /* reload بكويري جديد: بيكسر كاش الصفحة نفسها (مش بس الملفات) */
      var go = function () {
        try {
          var u = new URL(location.href);
          u.searchParams.set('u', Date.now());
          location.replace(u.toString());
        } catch (e) { location.reload(); }
      };
      try {
        if (window.caches && caches.keys) {
          caches.keys().then(function (ks) {
            return Promise.all(ks.map(function (k) { return caches.delete(k); }));
          }).then(function () {
            if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) {
              return navigator.serviceWorker.getRegistrations().then(function (rs) {
                return Promise.all(rs.map(function (r) { return r.unregister(); }));
              });
            }
          }).then(go, go);
          setTimeout(go, 2500);
          return;
        }
      } catch (e) {}
      go();
    });

    var x = document.createElement('button');
    x.type = 'button';
    x.className = 'scu-x';
    x.setAttribute('aria-label', TXT.close);
    x.title = TXT.close;
    x.textContent = '✕';
    x.addEventListener('click', function () { if (latest) { save(latest); saveBase(latest); } hide(); });

    box.appendChild(t);
    box.appendChild(b);
    box.appendChild(x);
    document.body.appendChild(box);

    /* بنحجز مساحة الشريط بعد ما نقيس طوله الحقيقي، وبنعيد القياس لو اتغيّر حجم الشاشة */
    var fit = function () { if (box) reserve(Math.ceil(box.getBoundingClientRect().height)); };
    fit();
    setTimeout(fit, 60);
    window.addEventListener('resize', fit);
    window.addEventListener('orientationchange', fit);
    return box;
  }

  function check(force) {
    fetch('/version.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
      var v = d && (d.version || '');
      if (!v) return;
      latest = v;
      /* الأساس: النسخة اللي المتصفح ده شافها أول مرة. أول زيارة = مفيش شريط، بنسجّل الأساس بس.
         بعد كده الشريط بيظهر بس لما السيرفر يبقى على نسخة مختلفة عن الأساس، والمستخدم لسه
         ما داسش تحديث على النسخة دي. مفيش مقارنة بين ?v= (رقم كاش للسكربت) ونسخة النشر. */
      var base = storeBase();
      if (!base) { saveBase(v); if (shown) hide(); return; }
      if (base === v) { if (shown) hide(); return; }
      if (store() === v) { saveBase(v); if (shown) hide(); return; }
      /* إزعاج محدود: الشريط يظهر مرة واحدة كل ٢٤ ساعة كحد أقصى لكل متصفح */
      if (Date.now() - lastShown() < GAP) return;
      markShown();
      shown = true;
      make();
    }).catch(function () {});
  }

  window.samiUpdateCheck = check; /* للاختبار */

  var last = 0;
  function tick() {
    var now = Date.now();
    if (now - last < 5 * 60 * 1000) return;
    last = now;
    check();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(check, 1200); });
  else setTimeout(check, 1200);

  document.addEventListener('visibilitychange', function () { if (!document.hidden) tick(); });
  window.addEventListener('online', tick);
  window.addEventListener('focus', tick);
})();

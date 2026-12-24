/* عدّاد الزوار والتحميلات — موسوعة الشطرنج
   الفكرة: الرقم بيترسم فورًا من نسخة ستاتيك مدمجة في الملف ده (مفيش أي طلب شبكة)،
   وبعدين نبضة واحدة بس في اليوم لكل زائر بتروح للعامل المشترك sami-counters (Durable Object)
   فترجّع الأرقام الحقيقية وتتخزن في المتصفح لبقية اليوم. يعني:
     - أول زيارة في اليوم: طلب واحد للزوار + طلب واحد لعدّاد التحميلات.
     - أي زيارة تانية في نفس اليوم: صفر طلبات.
     - كل ضغطة تحميل حقيقية (APK/كتاب): طلب واحد.
   ولو العامل وقع أو الحصة خلصت، الأرقام الستاتيك تفضل ظاهرة — العدّاد ما يختفيش أبدًا.
   مفيش أي سكربت أو خدمة طرف تالت. */
(function () {
  'use strict';

  var SITE = 'shatranj';
  /* العدّاد الرسمي اللي الداشبورد بيقراه: /api/count?type=download على نفس الموقع */
  var LURL = '/api/count?type=download';
  /* صفر نداء Worker: الأرقام بتتقرا من الملف الستاتيك counts.json،
     والزيارة بتتسجل نبضة واحدة في اليوم على عدّادنا إحنا (/api/count). */
  var CURL = '/counts.json';
  var HIT = '/api/count?type=view';
  var LS = 'sc_counts_v1';
  var KEY = 'sc_internal';

  function day() {
    try { return new Date(Date.now() + 7200000).toISOString().slice(0, 10); } catch (e) { return ''; }
  }
  function num(n) {
    var v = Number(n || 0) || 0;
    try { return v.toLocaleString('en-US'); } catch (e) { return String(v); }
  }
  function lang() {
    var l = '';
    try { l = (location.search.match(/[?&]lang=([a-zA-Z-]{2,5})/) || [])[1] || ''; } catch (e) {}
    if (!l) { try { l = localStorage.getItem('sc_lang') || ''; } catch (e) {} }
    if (!l) { try { l = document.documentElement.getAttribute('lang') || ''; } catch (e) {} }
    return String(l).slice(0, 2).toLowerCase() === 'en' ? 'en' : 'ar';
  }
  function hasFlag() {
    try { if (localStorage.getItem(KEY) === '1') return true; } catch (e) {}
    return document.cookie.indexOf('sc_internal=1') >= 0;
  }
  function setFlag(on) {
    try { if (on) localStorage.setItem(KEY, '1'); else localStorage.removeItem(KEY); } catch (e) {}
    try { document.cookie = KEY + '=' + (on ? '1' : '') + ';path=/;max-age=' + (on ? 31536000 : 0) + ';SameSite=Lax'; } catch (e) {}
  }
  (function () {
    var p = location.pathname.replace(/\/+$/, '') || '/';
    var q = location.search;
    if (/[?&](internal|owner|me)=1\b/.test(q) || p === '/admin' || p === '/vip-admin') setFlag(true);
    else if (/[?&](internal|owner|me)=0\b/.test(q)) setFlag(false);
  })();

  var BOT = /bot|crawl|spider|headless|puppeteer|playwright|selenium|phantom|lighthouse|pagespeed|pingdom|uptime|curl|wget|python|axios|node-fetch|go-http|okhttp|preview|facebookexternalhit|slackbot|telegrambot/i;

  var T = {
    ar: { v: 'زوار الموقع', t: 'اليوم', dl: 'تحميلات التطبيق' },
    en: { v: 'Site visitors', t: 'Today', dl: 'App downloads' }
  };

  var host = null;
  function box() {
    if (host && document.body.contains(host)) return host;
    var foot = document.querySelector('footer.site .wrap') || document.querySelector('footer .wrap') || document.querySelector('footer');
    if (!foot) return null;
    host = document.createElement('p');
    host.className = 'small muted sami-counts';
    host.setAttribute('dir', 'rtl');
    var st = document.createElement('style');
    st.textContent = '.sami-counts{font-size:14.5px;line-height:2;margin:10px 0 4px;opacity:1;letter-spacing:0}'
      + '.sami-counts b{font-weight:700;color:var(--gold,#e0b552);font-size:15px}'
      + '.sami-counts .sep{opacity:.4;margin:0 6px}'
      + '.sami-counts .lab{opacity:.92}';
    if (!document.getElementById('sami-counts-css')) {
      st.id = 'sami-counts-css';
      (document.head || document.documentElement).appendChild(st);
    }
    foot.appendChild(host);
    return host;
  }

  /* الأرقام بتترسم بس لما تيجي حقيقية من الشبكة أو من كاش اليوم.
     مفيش أي رقم مكتوب جوه الملف: لو الطلب فشل أو إحنا بوت، الشريط يختفي تمامًا.
     رقم غلط أسوأ من مفيش رقم. */
  function paint(d) {
    var el = box();
    if (!el) return;
    var v = (d && typeof d.v === 'number') ? d.v : null;
    var t = (d && typeof d.t === 'number') ? d.t : null;
    var dl = (d && typeof d.dl === 'number') ? d.dl : null;
    if (v === null && t === null && dl === null) {
      el.hidden = true;
      if (el.textContent) el.textContent = '';
      return;
    }
    var L = T[lang()];
    el.hidden = false;
    el.innerHTML = '';
    function part(label, val, first) {
      if (!first) {
        var s = document.createElement('span'); s.className = 'sep'; s.textContent = '·';
        el.appendChild(s);
      }
      var l = document.createElement('span'); l.className = 'lab'; l.textContent = label + ' ';
      var b = document.createElement('b'); b.textContent = num(val);
      el.appendChild(l); el.appendChild(b);
    }
    var first = true;
    if (v !== null) { part(L.v, v, first); first = false; }
    if (t !== null) { part(L.t, t, first); first = false; }
    if (dl !== null) { part(L.dl, dl, first); first = false; }
    el.setAttribute('dir', lang() === 'en' ? 'ltr' : 'rtl');
  }

  var state = { v: null, t: null, dl: null };

  /* الرقم المعروض بيتجدد كل ١٠ دقايق. الطلب نفسه مش أكتر من واحد كل ٥ دقايق
     لكل متصفح، ولو الأرقام المحفوظة قديمة بنعرضها زي ما هي بدل ما نرجع للستاتيك. */
  var FRESH = 10 * 60 * 1000;
  var TRY_WINDOW = 5 * 60 * 1000;

  function cacheRead() {
    try {
      var raw = localStorage.getItem(LS);
      if (!raw) return null;
      var o = JSON.parse(raw);
      if (!o || o.d !== day()) return null;
      if (typeof o.v !== 'number' || typeof o.t !== 'number') return null;
      o.stale = !o.at || (Date.now() - Number(o.at)) > FRESH;
      return o;
    } catch (e) { return null; }
  }
  function cacheSet() {
    try { localStorage.setItem(LS, JSON.stringify({ d: day(), at: Date.now(), v: state.v, t: state.t, dl: state.dl })); } catch (e) {}
  }

  function getJSON(url) {
    return fetch(url, { mode: 'cors', cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });
  }

  function applyVisits(d) {
    if (!d || d.error) return;
    var real = (typeof d.real === 'number') ? d.real : (typeof d.views === 'number') ? d.views : null;
    if (real !== null) state.v = real;
    if (typeof d.today === 'number') state.t = d.today;
  }

  var TRY = 'sc_try_v1';
  function recentTry() {
    try { var t = Number(localStorage.getItem(TRY) || 0); return (Date.now() - t) < TRY_WINDOW; } catch (e) { return false; }
  }
  function markTry() { try { localStorage.setItem(TRY, String(Date.now())); } catch (e) {} }

  function isBot() {
    var ua = navigator.userAgent || '';
    if (!ua || ua.length < 20) return true;
    if (navigator.webdriver) return true;
    return BOT.test(ua);
  }

  function readCounts() {
    return getJSON(CURL).then(function (d) {
      if (!d) return null;
      if (typeof d.views_total === 'number') state.v = d.views_total;
      else if (typeof d.views === 'number') state.v = d.views;
      if (typeof d.daily_total === 'number') state.t = d.daily_total;
      else if (typeof d.daily === 'number') state.t = d.daily;
      else if (typeof d.today === 'number') state.t = d.today;
      if (typeof d.downloads_total === 'number') state.dl = d.downloads_total;
      else if (typeof d.downloads === 'number') state.dl = d.downloads;
      if (typeof d.play_total === 'number' && state.dl === null) state.dl = d.play_total;
      paint(state); cacheSet();
      /* عدّاد التحميلات الحقيقي من الـAPI (counts.json مالوش مفتاح تحميلات) */
      return fetch('/api/count?type=view', { mode: 'cors', cache: 'no-store' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) {
          if (j && typeof j.total === 'number') { state.v = j.total; }
          if (j && typeof j.today === 'number') { state.t = j.today; }
          paint(state); cacheSet();
          return fetch('/api/count?type=download', { mode: 'cors', cache: 'no-store' });
        }, function () { return null; })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) {
          if (j && typeof j.total === 'number') { state.dl = j.total; paint(state); cacheSet(); }
          if (j && typeof j.today === 'number' && typeof j.total === 'number') { }
          return d;
        }, function () { return d; });
    }, function () { return null; });
  }

  function run() {
    paint(state);
    var c = cacheRead();
    if (c) {
      state = { v: c.v, t: c.t, dl: c.dl };
      paint(state);
      if (!c.stale) return;
    }
    if (isBot()) return;
    readCounts().then(function (d) {
      if (!d || recentTry()) return;
      markTry();
      /* نبضة الزيارة: مرة واحدة في اليوم لكل زائر، على عدّادنا إحنا مش على العامل المشترك */
      try {
        if (navigator.sendBeacon) navigator.sendBeacon(HIT);
        else fetch(HIT, { method: 'POST', keepalive: true, cache: 'no-store' });
      } catch (e) {}
    });
  }

  /* عدّاد التحميلات: بيتحسب على ضغطة التحميل الحقيقية (ملف)، مش على فتح صفحة التحميل */
  var FILE_RE = /\.(apk|pdf|epub|mobi|zip|rar|exe|dmg|msi)(\?|#|$)/i;
  function countDownload(a) {
    var h = a.getAttribute('href') || a.getAttribute('data-href') || '';
    if (!FILE_RE.test(h)) return;
    var f = h.split('?')[0].split('#')[0].split('/').pop() || 'file';
    f = f.toLowerCase().replace(/[^a-z0-9._-]/g, '').slice(0, 40);
    try { if (sessionStorage.getItem('sc_dl_' + f) === '1') return; sessionStorage.setItem('sc_dl_' + f, '1'); } catch (e) {}
    if (typeof state.dl === 'number') { state.dl = state.dl + 1; paint(state); }
    /* ١) العدّاد الرسمي على نفس الموقع — POST، مش بيرجّع التنزيل لو وقع */
    try {
      if (navigator.sendBeacon) navigator.sendBeacon(LURL);
      else fetch(LURL, { method: 'POST', keepalive: true, cache: 'no-store' });
    } catch (e) {}
    readCounts();
    cacheSet();
  }
  document.addEventListener('click', function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest('a[href],a[data-href]') : null;
    if (!a) return;
    if (a.hasAttribute('data-count-download') || a.hasAttribute('download') || FILE_RE.test(a.getAttribute('href') || '')) countDownload(a);
  }, true);

  /* لو الفوتر اتعاد بناؤه أو اتغيّر، العدّاد يرجع آخر عنصر تاني */
  function keepLast() {
    try {
      var f = document.querySelector('footer.site .wrap') || document.querySelector('footer .wrap');
      var el = document.querySelector('.sami-counts');
      if (!f) return;
      if (!el) { if (state.v !== null || state.t !== null || state.dl !== null) paint(state); return; }
      if (f.lastElementChild !== el) f.appendChild(el);
    } catch (e) {}
  }
  try { new MutationObserver(keepLast).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) {}

  function start() {
    try { run(); } catch (e) { try { paint(state); } catch (e2) {} }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
  window.addEventListener('load', function () { try { paint(state); } catch (e) {} });
  try {
    new MutationObserver(function () { try { paint(state); } catch (e) {} })
      .observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  } catch (e) {}
})();

/* vip-program.js — برنامج التدريب ٤ أسابيع: تقدم محفوظ محليًا + بوابات VIP.
   الحالة: vip / free / unknown. لو مش قادرين نتأكد من السيرفر، مفيش قفل. */
(function () {
  'use strict';
  var KEY = 'sc.vip.program.v1';
  var TOTAL = 16;
  var EN = (document.documentElement.lang === 'en') || /^\/(?:shatranj\/)?en(\/|$)/.test(location.pathname);
  function T(ar, en) { return EN ? en : ar; }

  function load() {
    try {
      var d = JSON.parse(localStorage.getItem(KEY) || '{}');
      return (d && typeof d === 'object') ? d : {};
    } catch (e) { return {}; }
  }
  function save(d) {
    try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {}
  }

  var done = load();
  var boxes = Array.prototype.slice.call(document.querySelectorAll('input[data-task]'));
  var fill = document.getElementById('progFill');
  var pct = document.getElementById('progPct');
  var bar = document.querySelector('.prog-bar');
  var who = document.getElementById('progWho');
  var weeks = Array.prototype.slice.call(document.querySelectorAll('.prog-week'));

  function arNum(n) {
    try { return Number(n).toLocaleString(EN ? 'en-GB' : 'ar-EG-u-nu-latn'); } catch (e) { return String(n); }
  }

  function paint() {
    var n = 0;
    boxes.forEach(function (b) {
      var on = !!done[b.getAttribute('data-task')];
      b.checked = on;
      if (on) n++;
    });
    var p = Math.round((n / TOTAL) * 100);
    if (fill) fill.style.width = p + '%';
    if (bar) bar.setAttribute('aria-valuenow', String(p));
    if (pct) pct.textContent = EN
      ? (arNum(p) + '% — ' + arNum(n) + ' of ' + arNum(TOTAL) + ' steps')
      : (arNum(p) + '٪ — ' + arNum(n) + ' من ' + arNum(TOTAL) + ' خطوة');
  }

  function gate(state) {
    var vip = state === 'vip';
    weeks.forEach(function (w) {
      if (!w.getAttribute('data-vip')) return;
      w.classList.toggle('locked', !vip && state !== 'unknown');
    });
    if (!who) return;
    if (vip) {
      who.innerHTML = T('حسابك VIP — الأسابيع الأربعة مفتوحة.', 'Your account is VIP — all four weeks are open.');
    } else if (state === 'free') {
      who.innerHTML = T('حسابك مجاني — الأسبوع الأول مفتوح، والأسابيع ٢ و٣ و٤ مع VIP. <a href="/vip">اشترك من هنا</a>.',
        'Your account is free — week 1 is open, and weeks 2, 3 and 4 are part of VIP. <a href="/en/vip">Subscribe here</a>.');
    } else {
      who.textContent = T('مش قادرين نتأكد من حسابك دلوقتي — كل الأسابيع ظاهرة، وهنقفلها أول ما الاتصال يرجع.',
        'We cannot confirm your account right now — every week is visible, and locks return when the connection does.');
    }
  }

  boxes.forEach(function (b) {
    b.addEventListener('change', function () {
      var id = b.getAttribute('data-task');
      if (b.checked) done[id] = 1; else delete done[id];
      save(done);
      paint();
    });
  });

  var reset = document.getElementById('progReset');
  if (reset) reset.addEventListener('click', function () {
    done = {};
    save(done);
    paint();
  });

  paint();

  /* حالة الحساب: من auth.js لو حمّل، وإلا من /api/me */
  function detect() {
    if (window.SCAuth && window.SCAuth.user) return Promise.resolve(window.SCAuth.user);
    return fetch('/api/me', { credentials: 'same-origin', cache: 'no-store', headers: { 'x-requested-with': 'sc' } })
      .then(function (r) { return r.json(); })
      .then(function (d) { return (d && d.user) || null; })
      .catch(function () { return 'unknown'; });
  }

  detect().then(function (u) {
    if (u === 'unknown') return gate('unknown');
    gate(u && u.vip ? 'vip' : 'free');
  }).catch(function () { gate('unknown'); });
})();

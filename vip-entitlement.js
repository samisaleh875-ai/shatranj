/* vip-entitlement.js — المصدر الوحيد لاستحقاقات العضوية في موسوعة الشطرنج.
   بيقرأ حالة الـVIP من نفس اللي صفحة /vip بتستخدمه (/api/me → user.vip)، وبيصدّر
   isVip() و limits() و can() و consume() عشان كل صفحة تفرض نفس القواعد.

   حالات الحساب:
     vip     → مفيش أي حد
     free    → الحدود المجانية مطبقة
     unknown → مش قادرين نتأكد (السيرفر مش راد) → مفيش حجب، وبيظهر تنبيه

   ملاحظة تحصين لازم تتنفذ على السيرفر:
     الفرض هنا في الواجهة. لازم نفس الحدود تتحصن على السيرفر (Cloudflare Functions)
     بعد ٢٥ ديسمبر ٢٠٢٦ ٠٠:٠٠ UTC — كلاود فلير مقفول لحد ساعتها.
     النداءات المطلوبة: /api/game-review/start · /api/puzzle/start · /api/hint · /api/studies */
(function (global) {
  'use strict';

  var FREE = { reviewsPerDay: 3, puzzlesPerDay: 10, hintsPerDay: 3, studiesTotal: 5, openingsPerDay: 3 };
  var USAGE_KEY = 'sc.vipusage.v1';
  var VIP_PAGE = '/vip';
  try {
    if ((document.documentElement.lang || 'ar').slice(0, 2) !== 'ar') VIP_PAGE = '/en/vip';
  } catch (e) {}

  var state = 'unknown';
  var user = null;
  var readyPromise = null;

  function todayKey() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function readUsage() {
    var raw = null;
    try { raw = JSON.parse(global.localStorage.getItem(USAGE_KEY) || 'null'); } catch (e) { raw = null; }
    if (!raw || raw.day !== todayKey()) raw = { day: todayKey(), reviews: 0, puzzles: 0, hints: 0 };
    if (typeof raw.reviews !== 'number') raw.reviews = 0;
    if (typeof raw.puzzles !== 'number') raw.puzzles = 0;
    if (typeof raw.hints !== 'number') raw.hints = 0;
    if (typeof raw.openings !== 'number') raw.openings = 0;
    return raw;
  }

  function writeUsage(u) {
    try { global.localStorage.setItem(USAGE_KEY, JSON.stringify(u)); } catch (e) {}
  }

  function applyUser(u) {
    user = u || null;
    if (!u) { state = 'free'; return; }
    if (typeof u.vip !== 'boolean') { state = 'unknown'; user = null; return; }
    state = u.vip === true ? 'vip' : 'free';
  }

  function detect() {
    if (readyPromise) return readyPromise;
    /* لو auth.js حمّل المستخدم قبلنا، نستخدمه من غير طلب تاني */
    if (global.SCAuth && global.SCAuth.user && typeof global.SCAuth.user.vip === 'boolean') {
      applyUser(global.SCAuth.user);
      readyPromise = Promise.resolve(status());
      return readyPromise;
    }
    readyPromise = fetch('/api/me', { credentials: 'same-origin', cache: 'no-store', headers: { 'x-requested-with': 'sc' } })
      .then(function (r) {
        if (!r || r.status !== 200) throw new Error('membership_api_http_error');
        return r.json();
      })
      .then(function (d) {
        if (!d || typeof d !== 'object' || Array.isArray(d) || !Object.prototype.hasOwnProperty.call(d, 'user')) {
          throw new Error('membership_api_invalid_response');
        }
        if (d.user === null) { applyUser(null); return status(); }
        if (!d.user || typeof d.user.vip !== 'boolean') {
          state = 'unknown';
          user = null;
          return status();
        }
        applyUser(d.user);
        return status();
      })
      .catch(function () { state = 'unknown'; user = null; return status(); });
    return readyPromise;
  }

  function status() {
    return { state: state, isVip: state === 'vip', user: user, limits: limits(), usage: usage() };
  }

  function isVip() { return state === 'vip'; }

  function limits() {
    if (state === 'vip') {
      return { reviewsPerDay: Infinity, puzzlesPerDay: Infinity, hintsPerDay: Infinity, studiesTotal: Infinity, openingsPerDay: Infinity };
    }
    return { reviewsPerDay: FREE.reviewsPerDay, puzzlesPerDay: FREE.puzzlesPerDay, hintsPerDay: FREE.hintsPerDay, studiesTotal: FREE.studiesTotal, openingsPerDay: FREE.openingsPerDay };
  }

  function usage() {
    var u = readUsage();
    return { day: u.day, reviews: u.reviews, puzzles: u.puzzles, hints: u.hints, openings: u.openings };
  }

  var FIELD = { review: 'reviews', puzzle: 'puzzles', hint: 'hints', opening: 'openings' };

  function can(feature) {
    var lim = limits();
    var u = readUsage();
    if (state === 'unknown') return { allowed: true, state: state, used: 0, limit: null, remaining: null, unlimited: false };
    if (state === 'vip') return { allowed: true, state: state, used: 0, limit: Infinity, remaining: Infinity, unlimited: true };
    if (feature === 'study') {
      var count = 0;
      try { count = global.__scStudiesCount || 0; } catch (e) { count = 0; }
      return { allowed: count < lim.studiesTotal, state: state, used: count, limit: lim.studiesTotal, remaining: Math.max(0, lim.studiesTotal - count), unlimited: false };
    }
    var field = FIELD[feature];
    if (!field) return { allowed: true, state: state, used: 0, limit: null, remaining: null, unlimited: false };
    var used = u[field] || 0;
    var limit = lim[feature + 'sPerDay'];
    return { allowed: used < limit, state: state, used: used, limit: limit, remaining: Math.max(0, limit - used), unlimited: false };
  }

  function consume(feature) {
    var field = FIELD[feature];
    if (!field || state === 'vip' || state === 'unknown') return usage();
    var u = readUsage();
    u[field] = (u[field] || 0) + 1;
    writeUsage(u);
    return usage();
  }

  function setStudiesCount(n) {
    global.__scStudiesCount = Number(n) || 0;
    return global.__scStudiesCount;
  }

  /* رسالة موحّدة للمستخدم مع لينك الاشتراك */
  function notify(text, opts) {
    opts = opts || {};
    if (global.SCAuth && typeof global.SCAuth.toast === 'function') {
      global.SCAuth.toast(text);
      return;
    }
    var id = 'scEntNote';
    var el = document.getElementById(id);
    if (!el) {
      el = document.createElement('div');
      el.id = id;
      el.setAttribute('role', 'status');
      var enNote = false;
      try { enNote = (document.documentElement.lang || 'ar').slice(0, 2) !== 'ar'; } catch (e2) {}
      el.style.cssText = 'position:fixed;inset-inline:12px;bottom:16px;z-index:9999;max-width:440px;margin:0 auto;' +
        'background:#16323d;border:1px solid #e0b552;border-radius:12px;padding:12px 14px;color:#eef6f8;' +
        'font:inherit;font-size:.92rem;line-height:1.7;box-shadow:0 10px 30px rgba(0,0,0,.35);direction:' + (enNote ? 'ltr' : 'rtl');
      document.body.appendChild(el);
    }
    el.innerHTML = '';
    var span = document.createElement('span');
    span.textContent = text + ' ';
    el.appendChild(span);
    if (opts.link !== false) {
      var a = document.createElement('a');
      a.href = VIP_PAGE;
      var enLink = false;
      try { enLink = (document.documentElement.lang || 'ar').slice(0, 2) !== 'ar'; } catch (e3) {}
      a.textContent = enLink ? 'Subscribe to VIP' : 'اشترك في VIP';
      a.style.color = '#e0b552';
      a.style.fontWeight = '700';
      el.appendChild(a);
    }
    clearTimeout(el._t);
    el._t = setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 7000);
  }

  function limitMessage(feature, info) {
    var ar = true;
    try { ar = (document.documentElement.lang || 'ar').slice(0, 2) === 'ar'; } catch (e) {}
    var n = info && info.limit ? info.limit : '';
    if (!ar) {
      if (feature === 'review') return 'Free plan: ' + n + ' game reviews a day. VIP removes the limit.';
      if (feature === 'puzzle') return 'Free plan: ' + n + ' puzzles a day. VIP removes the limit.';
      if (feature === 'hint') return 'Free plan: ' + n + ' hints a day. VIP removes the limit.';
      if (feature === 'study') return 'Free plan: ' + n + ' saved studies. VIP removes the limit.';
      if (feature === 'opening') return 'Free plan: ' + n + ' openings a day in the explorer. VIP removes the limit.';
      return 'This feature needs VIP.';
    }
    if (feature === 'review') return 'الخطة المجانية: ' + n + ' مراجعات مباريات في اليوم. VIP بيشيل الحد.';
    if (feature === 'puzzle') return 'الخطة المجانية: ' + n + ' ألغاز في اليوم. VIP بيشيل الحد.';
    if (feature === 'hint') return 'الخطة المجانية: ' + n + ' تلميحات في اليوم. VIP بيشيل الحد.';
    if (feature === 'study') return 'الخطة المجانية: ' + n + ' دراسات محفوظة. VIP بيشيل الحد.';
    if (feature === 'opening') return 'الخطة المجانية: ' + n + ' افتتاحيات في اليوم في العارض. VIP بيشيل الحد.';
    return 'الميزة دي لمشتركي VIP.';
  }

  global.SCEntitlement = {
    ready: detect,
    status: status,
    isVip: isVip,
    limits: limits,
    usage: usage,
    can: can,
    consume: consume,
    setStudiesCount: setStudiesCount,
    notify: notify,
    limitMessage: limitMessage,
    FREE: FREE,
    VIP_PAGE: VIP_PAGE,
    /* تحصين مطلوب على السيرفر بعد ٢٥ ديسمبر ٢٠٢٦ ٠٠:٠٠ UTC */
    SERVER_HARDENING_PENDING: true
  };

  detect();
})(typeof window !== 'undefined' ? window : globalThis);

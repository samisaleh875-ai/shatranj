/* buildtime.js — كل تاريخ «آخر تحديث» في الصفحة بيتولّد وقت النشر من /version.json
   (اللي بيتكتب أوتوماتيك مع كل deploy)، مش مكتوب بالإيد.
   الاستخدام في الـHTML:
     <span data-built="date"></span>      تاريخ النشر باليوم
     <span data-built="datetime"></span>  تاريخ + ساعة بتوقيت القاهرة
     data-built-ts على أي عنصر: بيتظبط عليه data-ts = وقت النشر (ISO) */
(function () {
  'use strict';
  var ar = (document.documentElement.lang || 'ar').slice(0, 2) === 'ar';
  var TZ = 'Africa/Cairo';
  function fmtDate(d) {
    try { return new Intl.DateTimeFormat(ar ? 'ar-EG-u-nu-latn' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: TZ }).format(d); }
    catch (e) { return d.toISOString().slice(0, 10); }
  }
  function fmtDT(d) {
    try {
      var s = new Intl.DateTimeFormat(ar ? 'ar-EG-u-nu-latn' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: TZ }).format(d);
      return s + (ar ? ' (بتوقيت القاهرة)' : ' (Cairo time)');
    } catch (e) { return d.toISOString(); }
  }
  fetch('/version.json', { cache: 'no-store' })
    .then(function (r) { return r.json(); })
    .then(function (v) {
      if (!v || !v.built) return;
      var d = new Date(v.built);
      if (isNaN(d.getTime())) return;
      window.SC_BUILD = d;
      var els = document.querySelectorAll('[data-built]');
      for (var i = 0; i < els.length; i++) {
        var k = els[i].getAttribute('data-built');
        els[i].textContent = k === 'datetime' ? fmtDT(d) : fmtDate(d);
        els[i].setAttribute('datetime', v.built);
        els[i].removeAttribute('data-built-pending');
      }
      var ts = document.querySelectorAll('[data-built-ts]');
      for (var j = 0; j < ts.length; j++) ts[j].setAttribute('data-ts', v.built);
      if (typeof window.onBuildTime === 'function') window.onBuildTime(d);
    })
    .catch(function () {});
})();

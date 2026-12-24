/* presence.js — نبضة بسيطة: كل متصفح بيقول للسيرفر «أنا هنا» كل ٣٠ ثانية وهو فاتح الصفحة.
   الغرض الوحيد إن عدّاد «متصل الآن» يقول الحقيقة. مفيش أي بيانات تانية بتتبعت. */
(function () {
  'use strict';
  var SENT = 0;
  function cid() {
    try {
      var v = localStorage.getItem('live_cid');
      if (!v) { v = 'c' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36); localStorage.setItem('live_cid', v); }
      return v;
    } catch (e) { return ''; }
  }
  function name() {
    try { if (window.SCAuth && SCAuth.user && SCAuth.user.username) return SCAuth.user.username; } catch (e) {}
    return 'لاعب';
  }
  function beat() {
    var c = cid();
    if (!c) return;
    if (document.hidden) return;
    fetch('/api/live/presence', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-requested-with': 'sc' },
      body: JSON.stringify({ cid: c, name: name() })
    }).then(function (r) { return r.json(); }).then(function (d) {
      if (!d || !d.ok) return;
      SENT = d.online;
      window.SCPresence = { online: d.online };
      try { window.dispatchEvent(new CustomEvent('sc:presence', { detail: { online: d.online } })); } catch (e) {}
    }).catch(function () {});
  }
  beat();
  setInterval(function () { if (!document.hidden) beat(); }, 240000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) beat(); });
})();

/* histnav.js — أزرار تنقل ثابتة: رجوع، تقدم، أول الصفحة، آخر الصفحة. */
(function () {
  'use strict';
  var KEY_I = 'sc_hist_i', KEY_MAX = 'sc_hist_max';
  function num(k) { try { var v = parseInt(sessionStorage.getItem(k), 10); return isNaN(v) ? null : v; } catch (e) { return null; } }
  function put(k, v) { try { sessionStorage.setItem(k, String(v)); } catch (e) {} }

  function index() {
    var st = history.state, i;
    if (st && typeof st.__i === 'number') i = st.__i;
    else {
      var last = num(KEY_I);
      i = last === null ? 0 : last + 1;
      var ns = {}; if (st && typeof st === 'object') for (var k in st) ns[k] = st[k];
      ns.__i = i;
      try { history.replaceState(ns, '', location.href); } catch (e) {}
    }
    put(KEY_I, i);
    var mx = num(KEY_MAX);
    if (mx === null || i > mx || (history.state && history.state.__i === i && mx < i)) mx = i;
    return { i: i, max: mx };
  }
  var cur = index();
  try {
    var nav = performance.getEntriesByType('navigation')[0];
    if (nav && nav.type === 'navigate') put(KEY_MAX, cur.i); else put(KEY_MAX, cur.max);
  } catch (e) { put(KEY_MAX, cur.max); }

  var IC = {
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
    fwd: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    up: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 14l6-6 6 6"/></svg>',
    down: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 10l6 6 6-6"/></svg>'
  };
  var EN = (document.documentElement.getAttribute('data-force-lang') === 'en') || ((document.documentElement.lang || '').slice(0, 2) === 'en') || /^\/(?:shatranj\/)?en(\/|$)/.test(location.pathname);
  var pad = document.createElement('div');
  pad.className = 'navpad';
  pad.setAttribute('role', 'group');
  pad.setAttribute('aria-label', EN ? 'Page navigation' : 'أزرار التنقل');
  pad.innerHTML =
    '<button type="button" class="npbtn" id="npBack" aria-label="' + (EN ? 'Back' : 'رجوع') + '" title="' + (EN ? 'Back' : 'رجوع') + '">' + IC.back + '</button>' +
    '<button type="button" class="npbtn" id="npFwd" aria-label="' + (EN ? 'Forward' : 'تقدم') + '" title="' + (EN ? 'Forward' : 'تقدم') + '">' + IC.fwd + '</button>' +
    '<button type="button" class="npbtn" id="npUp" aria-label="' + (EN ? 'Top of page' : 'أول الصفحة') + '" title="' + (EN ? 'Top of page' : 'أول الصفحة') + '">' + IC.up + '</button>' +
    '<button type="button" class="npbtn" id="npDown" aria-label="' + (EN ? 'Bottom of page' : 'آخر الصفحة') + '" title="' + (EN ? 'Bottom of page' : 'آخر الصفحة') + '">' + IC.down + '</button>';
  var foot = document.querySelector('footer.site-footer') || document.querySelector('footer');
  if (foot && foot.parentNode) foot.parentNode.insertBefore(pad, foot);
  else document.body.appendChild(pad);
  document.body.classList.add('has-navpad');

  var b = document.getElementById('npBack'), f = document.getElementById('npFwd');
  var up = document.getElementById('npUp'), dn = document.getElementById('npDown');

  function canBack() {
    if (window.navigation && typeof window.navigation.canGoBack === 'boolean') return window.navigation.canGoBack;
    var i = (history.state && typeof history.state.__i === 'number') ? history.state.__i : cur.i;
    if (i > 0) return true;
    return !!(document.referrer && document.referrer.indexOf(location.host) > -1);
  }
  function canForward() {
    if (window.navigation && typeof window.navigation.canGoForward === 'boolean') return window.navigation.canGoForward;
    var i = (history.state && typeof history.state.__i === 'number') ? history.state.__i : cur.i;
    var mx = num(KEY_MAX);
    return mx !== null && i < mx;
  }
  function refresh() {
    var fw = canForward(), bw = canBack();
    f.disabled = !fw; f.setAttribute('aria-disabled', String(!fw));
    b.disabled = !bw; b.setAttribute('aria-disabled', String(!bw));
  }
  function scrollToY(y) {
    try { window.scrollTo({ top: y, behavior: 'smooth' }); }
    catch (e) { window.scrollTo(0, y); }
  }
  b.addEventListener('click', function () { if (!b.disabled) history.back(); });
  f.addEventListener('click', function () { if (!f.disabled) history.forward(); });
  up.addEventListener('click', function () { scrollToY(0); });
  dn.addEventListener('click', function () {
    var h = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);
    scrollToY(h - window.innerHeight);
  });
  window.addEventListener('pageshow', refresh);
  window.addEventListener('load', refresh);
  window.addEventListener('popstate', refresh);
  refresh();
})();

/* الموبايل: الشريط العائم يختفي وقت ما تكون فيه رقعة شطرنج على الشاشة */
(function () {
  'use strict';
  if (!('IntersectionObserver' in window)) return;
  var boards = document.querySelectorAll('.enc-board, .pgn-board, .board-wrap, #board, .board');
  if (!boards.length) return;
  var seen = new Set();
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); });
    document.body.classList.toggle('board-in-view', seen.size > 0);
  }, { threshold: 0.08 });
  [].forEach.call(boards, function (b) { io.observe(b); });
})();

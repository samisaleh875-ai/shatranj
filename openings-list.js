/* قايمة الافتتاحيات — كل الأسماء اللي في القاعدة، برقم ECO، وكل صف بيفتح العارض على نفس النقلات.
   البيانات بتتحمّل بعد ما الصفحة تخلص تحميل، والصفوف بتترسم على دفعات عشان الموبايل ما يتقلش. */
(function () {
  'use strict';
  var DATA_SRC = '/opening-explorer-data.js';
  var STEP = 150;
  var rows = [], view = [], shown = 0, eco = 'all', q = '';

  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var EN = (document.documentElement.getAttribute('data-force-lang') === 'en') || /^\/(?:shatranj\/)?en(\/|$)/.test(location.pathname);
  function L(ar, en) { return EN ? en : ar; }
  function ar(en) { return EN ? en : (window.arOpeningName || function (x) { return x; })(en); }
  function link(uci) { return (EN ? '/en/opening-explorer?m=' : '/opening-explorer?m=') + encodeURIComponent(uci); }

  var listEl, countEl, moreEl;

  function build(raw) {
    var seen = {}, out = [], i;
    for (i = 0; i < raw.length; i++) {
      var ecoCode = raw[i][0], name = raw[i][1], uci = raw[i][2];
      var k = name + '|' + ecoCode;
      if (seen[k] === undefined) { seen[k] = out.length; out.push([ecoCode, name, uci]); }
      else if (uci.length < out[seen[k]][2].length) out[seen[k]][2] = uci;
    }
    out.sort(function (a, b) {
      if (a[0] !== b[0]) return a[0] < b[0] ? -1 : 1;
      return a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0;
    });
    return out;
  }

  function filterRows() {
    var needle = q.toLowerCase();
    view = rows.filter(function (r) {
      if (eco !== 'all' && r[0].charAt(0) !== eco) return false;
      if (!needle) return true;
      return r[1].toLowerCase().indexOf(needle) >= 0 || ar(r[1]).toLowerCase().indexOf(needle) >= 0;
    });
  }

  function rowHTML(r) {
    var name = ar(r[1]);
    return '<a class="o-row" href="' + esc(link(r[2])) + '">'
      + '<span><b>' + esc(name) + '</b>'
      + (name !== r[1] ? '<span class="small muted" dir="ltr" style="display:block">' + esc(r[1]) + '</span>' : '')
      + '</span>'
      + '<span class="small muted latin-num" dir="ltr">' + esc(r[0]) + '</span></a>';
  }

  function render(reset) {
    if (reset) { listEl.innerHTML = ''; shown = 0; }
    var end = Math.min(shown + STEP, view.length);
    var html = '';
    for (var i = shown; i < end; i++) html += rowHTML(view[i]);
    listEl.insertAdjacentHTML('beforeend', html);
    shown = end;
    countEl.textContent = view.length
      ? L('يظهر ', 'Showing ') + shown + L(' من ', ' of ') + view.length + L(' افتتاحية', ' openings')
      : L('لا توجد افتتاحية بهذا الاسم.', 'No opening matches that name.');
    moreEl.hidden = shown >= view.length;
  }

  function refresh() { filterRows(); render(true); }

  function start(raw) {
    rows = build(raw);
    refresh();
    var s = document.getElementById('olSearch');
    if (s) s.addEventListener('input', function () { q = s.value.trim(); refresh(); });
    var chips = document.getElementById('olChips');
    if (chips) chips.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-eco]') : null;
      if (!b) return;
      eco = b.getAttribute('data-eco');
      var all = chips.querySelectorAll('[data-eco]');
      for (var i = 0; i < all.length; i++) all[i].classList.toggle('is-on', all[i] === b);
      refresh();
    });
    if (moreEl) moreEl.addEventListener('click', function () { render(false); });
  }

  function boot() {
    listEl = document.getElementById('olList');
    countEl = document.getElementById('olCount');
    moreEl = document.getElementById('olMore');
    if (!listEl) return;
    countEl.textContent = L('جارٍ تحميل القائمة…', 'Loading the list…');
    var s = document.createElement('script');
    s.src = DATA_SRC;
    s.async = true;
    s.onload = function () {
      if (window.OPENINGS && window.OPENINGS.length) start(window.OPENINGS);
      else countEl.textContent = L('تعذّر تحميل القائمة. حدّث الصفحة ثم أعد المحاولة.', 'The list could not be loaded. Refresh the page and try again.');
    };
    s.onerror = function () { countEl.textContent = L('تعذّر تحميل القائمة. حدّث الصفحة ثم أعد المحاولة.', 'The list could not be loaded. Refresh the page and try again.'); };
    document.body.appendChild(s);
  }

  if (document.readyState === 'complete') setTimeout(boot, 60);
  else window.addEventListener('load', function () { setTimeout(boot, 60); });
})();

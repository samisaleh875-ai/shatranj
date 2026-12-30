/* news.js — أخبار الشطرنج: عناوين رسمية من الاتحاد الدولي (FIDE) عن طريق /api/news. */
(function () {
  'use strict';
  var box = document.getElementById('nwList');
  if (!box) return;
  var msg = document.getElementById('nwMsg');
  var upd = document.getElementById('nwUpd');

  function locale() {
    var l = document.documentElement.lang || 'ar';
    if (l === 'ar') return 'ar-EG-u-nu-latn';
    return l;
  }
  function when(iso) {
    if (!iso) return '';
    try {
      var d = new Date(iso);
      if (isNaN(d.getTime())) return '';
      return new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
    } catch (e) { return ''; }
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function render(data) {
    box.textContent = '';
    var items = (data && data.items) || [];
    if (!items.length) {
      msg.textContent = tx('مفيش أخبار جديدة دلوقتي. جرّب تحديث الصفحة بعد شوية.', 'No new stories right now. Refresh the page in a little while.');
      return;
    }
    msg.textContent = '';
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      var a = el('a', 'nw-item');
      a.href = it.u;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      var h = el('span', 'nw-t', it.t);
      a.appendChild(h);
      var meta = el('span', 'nw-m');
      var d = when(it.d);
      if (d) meta.appendChild(el('span', 'nw-d', d));
      if (it.s) meta.appendChild(el('span', 'nw-s', it.s));
      a.appendChild(meta);
      box.appendChild(a);
    }
    if (upd && data.fetchedAt) {
      try {
        var t = new Date(data.fetchedAt);
        upd.textContent = tx('آخر تحديث: ', 'Last updated: ') + new Intl.DateTimeFormat(locale(), { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'long' }).format(t);
      } catch (e) {}
    }
  }

  function fail() {
    msg.textContent = tx('مش قادرين نجيب الأخبار دلوقتي. جرّب تاني بعد شوية، أو افتح صفحة أخبار الاتحاد الدولي من اللينك تحت.', 'The news could not be loaded right now. Try again shortly, or open the FIDE news page from the link below.');
  }

  var EN = (document.documentElement.getAttribute('data-force-lang') === 'en') || ((document.documentElement.lang || '').slice(0, 2) === 'en') || /^\/(?:shatranj\/)?en(\/|$)/.test(location.pathname);
  function tx(ar, en) { return EN ? en : ar; }
  msg.textContent = tx('بحمّل الأخبار…', 'Loading news…');
  fetch('/api/news', { headers: { accept: 'application/json' } })
    .then(function (r) { if (!r.ok) throw new Error('bad'); return r.json(); })
    .then(render)
    .catch(fail);
})();

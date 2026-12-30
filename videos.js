/* videos.js — فيديوهات من قنوات رسمية: تحميل الصورة بس، والإطار بيتحمّل عند الضغط. */
(function () {
  'use strict';
  var box = document.getElementById('vdList');
  if (!box || !window.VIDEOS) return;
  var q = document.getElementById('vdQ'), chips = document.getElementById('vdChips'),
      cnt = document.getElementById('vdCount'), more = document.getElementById('vdMore');
  var STEP = 12, shown = 0, cur = [], cat = '';
  var EN = (document.documentElement.getAttribute('data-force-lang') === 'en') || ((document.documentElement.lang || '').slice(0, 2) === 'en') || /^\/(?:shatranj\/)?en(\/|$)/.test(location.pathname);
  var CATS = EN
    ? { '': 'All', learn: 'Beginners', openings: 'Openings', endgames: 'Endgames', analysis: 'Game analysis', history: 'History' }
    : { '': 'الكل', learn: 'تعليم وأساسيات', openings: 'افتتاحيات', endgames: 'نهايات', analysis: 'تحليل مباريات', history: 'تاريخ' };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var h = '';
  Object.keys(CATS).forEach(function (k) {
    h += '<button class="chip" type="button" data-c="' + k + '" aria-pressed="' + (k === '' ? 'true' : 'false') + '">' + CATS[k] + '</button>';
  });
  chips.innerHTML = h;
  chips.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('button[data-c]') : null;
    if (!b) return;
    cat = b.dataset.c;
    Array.prototype.forEach.call(chips.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', String(x === b)); });
    run();
  });

  function card(v) {
    return '<li class="vd" data-id="' + esc(v.i) + '">' +
      '<button class="vd-thumb" type="button" aria-label="' + (EN ? 'Play: ' : 'تشغيل: ') + esc(v.t) + '">' +
      '<img src="https://i.ytimg.com/vi/' + esc(v.i) + '/mqdefault.jpg" alt="" loading="lazy" decoding="async" width="320" height="180">' +
      '<span class="vd-play" aria-hidden="true">▶</span></button>' +
      '<p class="vd-t">' + esc(v.t) + '</p>' +
      '<p class="vd-m"><span class="vd-c">' + esc(v.c) + '</span><span>' + (CATS[v.g] || '') + '</span></p></li>';
  }
  function draw(reset) {
    if (reset) { box.innerHTML = ''; shown = 0; }
    var n = Math.min(cur.length, shown + STEP), h = '';
    for (var i = shown; i < n; i++) h += card(cur[i]);
    box.insertAdjacentHTML('beforeend', h);
    shown = n;
    more.hidden = shown >= cur.length;
  }
  function run() {
    var s = (q.value || '').trim().toLowerCase();
    cur = window.VIDEOS.filter(function (v) {
      return (!cat || v.g === cat) && (!s || (v.t + ' ' + v.c).toLowerCase().indexOf(s) >= 0);
    });
    cnt.textContent = EN ? (cur.length + ' of ' + window.VIDEOS.length + ' videos') : (cur.length + ' فيديو من ' + window.VIDEOS.length);
    draw(true);
  }
  box.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.vd-thumb') : null;
    if (!b) return;
    var li = b.closest('.vd'), id = li.getAttribute('data-id');
    var f = document.createElement('iframe');
    f.className = 'vd-frame';
    f.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0';
    f.title = EN ? 'Video' : 'فيديو';
    f.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture';
    f.setAttribute('allowfullscreen', '');
    f.loading = 'lazy';
    b.parentNode.replaceChild(f, b);
  });
  q.addEventListener('input', run);
  more.addEventListener('click', function () { draw(false); });
  run();
})();

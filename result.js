/* result.js — صفحة نتيجة مباراة تتشارك: بتقرا الغرفة من السيرفر وبتعرض النتيجة والنقلات. */
(function () {
  'use strict';
  var box = document.getElementById('resBox');
  if (!box) return;
  var code = (new URLSearchParams(location.search).get('code') || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  var REASON = {
    mate: 'كش مات', resign: 'استسلام', timeout: 'الوقت خلص', stalemate: 'جمود',
    material: 'قطع غير كافية', repetition: 'تكرار', fifty: 'قاعدة الـ٥٠'
  };
  function esc(t) {
    return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c];
    });
  }
  function fail(msg) {
    box.innerHTML = '<p class="status bad" style="margin:0">' + esc(msg) + '</p>' +
      '<p style="margin-top:14px"><a class="btn btn-primary" href="/lobby?quick=1">العب مع حد دلوقتي</a></p>';
  }
  if (!code) { fail('اللينك ناقص كود المباراة.'); return; }
  fetch('/api/live/state?code=' + encodeURIComponent(code), { cache: 'no-store' })
    .then(function (r) { return r.json(); })
    .then(function (st) {
      if (!st || st.ok === false) { fail((st && st.message) || 'المباراة دي مش موجودة أو قفلت.'); return; }
      var draw = st.result === 'draw';
      var head = draw ? 'تعادل' : (st.result === 'w' ? 'أبيض كسب' : 'أسود كسب');
      if (!st.result) head = st.status === 'playing' ? 'المباراة لسه شغالة' : 'من غير نتيجة';
      var why = REASON[st.reason] || '';
      var tc = st.minutes ? st.minutes + '+' + (st.inc || 0) : '';
      var moves = (st.moves || []).join(' ');
      box.innerHTML =
        '<p class="small muted" style="margin:0">' + (tc ? 'مباراة ' + esc(tc) : 'مباراة') +
        ' · كود <b dir="ltr">' + esc(code) + '</b></p>' +
        '<h2 style="margin:8px 0 4px">' + esc(head) + '</h2>' +
        (why ? '<p class="small muted" style="margin:0">' + esc(why) + '</p>' : '') +
        '<p style="margin:12px 0 0"><b>' + esc(st.white || 'أبيض') + '</b> <span class="small muted">أبيض</span> · <b>' +
        esc(st.black || 'أسود') + '</b> <span class="small muted">أسود</span></p>' +
        (st.plies ? '<p class="small muted" style="margin:6px 0 0">' + st.plies + ' نقلة</p>' : '') +
        (moves ? '<p class="small" dir="ltr" style="margin:10px 0 0;overflow-wrap:anywhere;line-height:1.9">' + esc(moves) + '</p>' : '') +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:16px">' +
        '<a class="btn btn-primary" href="/lobby?quick=1">العب انت كمان</a>' +
        '<a class="btn btn-ghost" href="/lobby">اللوبي</a></div>' +
        '<p class="small muted" style="margin-top:14px">اللينك ده بيفضل شغال لحد ٦ ساعات بعد المباراة.</p>';
      document.title = head + ' · موسوعة الشطرنج';
    })
    .catch(function () { fail('مش قادرين نجيب نتيجة المباراة دلوقتي.'); });
})();

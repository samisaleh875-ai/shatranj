/* resume.js — شريط «كمّل من حيث وقفت» في الرئيسية، بيقرا تقدّم أبواب المدرّب (ch_lv_prog). */
(function () {
  'use strict';
  var box = document.getElementById('resumeStrip');
  if (!box) return;
  var p = {};
  try { p = JSON.parse(localStorage.getItem('ch_lv_prog') || '{}') || {}; } catch (e) { p = {}; }
  var AR = ['١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  function ar(n) { return AR[n - 1] || String(n); }
  var best = 0, bestDone = 0, total = 0;
  Object.keys(p).forEach(function (k) {
    var n = parseInt(k, 10), d = (p[k] && p[k].d) || [];
    if (n >= 1 && n <= 6 && d.length > 0 && (n > best || (n === best && d.length > bestDone))) {
      best = n; bestDone = d.length;
    }
  });
  if (!best) return;
  box.innerHTML = '<a class="rs-a" href="/coach/' + best + '">' +
    '<span class="rs-k">كمّل من حيث وقفت</span>' +
    '<span class="rs-v">الباب ' + ar(best) + ' — خلصت ' + ar(bestDone) + ' تمرين</span>' +
    '<span class="rs-go">افتح الباب ←</span></a>';
  box.hidden = false;
})();

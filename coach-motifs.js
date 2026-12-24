/* coach-motifs.js — كشف الأنماط التكتيكية للمدرّب العربي (شوكة، تثبيت) بشكل مستقل وقابل للاختبار.
   الدوال بتاخد كائن المحرّك C (engine.js) والموقف قبل النقلة والنقلة اللي اتلعبت. */
(function (global) {
  'use strict';
  var VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

  function opp(c) { return c === 'w' ? 'b' : 'w'; }

  // كل قطع الخصم اللي القطعة على sq بتهددها فعلاً (هجوم حقيقي، مش مثبتة)
  function attackedBy(C, pos, sq, byColor) {
    var out = [], i, p;
    // نشيل كل قطعنا ما عدا القطعة اللي على sq، ونشوف هي بتهدد مين لوحدها
    var tmp = pos.b.map(function (x, idx) { return (x && x.c === byColor && idx !== sq) ? null : x; });
    for (i = 0; i < 64; i++) {
      p = pos.b[i];
      if (!p || p.c === byColor) continue;
      if (C.attacked(tmp, i, byColor)) out.push({ sq: i, t: p.t, v: VAL[p.t] || 0 });
    }
    return out;
  }

  // شوكة: النقلة اللي لعبتها خلت قطعة واحدة تهدد اتنين أو أكتر (منهم واحد على الأقل قيمته ≥ 3 أو الملك)
  function forkAfter(C, before, mv, after, byColor) {
    var to = mv.to, p = after.b[to];
    if (!p) return null;
    var hits = attackedBy(C, after, to, byColor);
    if (hits.length < 2) return null;
    var big = hits.filter(function (h) { return h.v >= 3; });
    var kingHit = C.inCheck(after);
    if (!kingHit && big.length < 2) return null;
    // لازم الشوكة تكون جديدة: قبل النقلة مكنتش القطعة في مكانها ده
    var names = { n: 'الحصان', b: 'الفيل', r: 'الرخ', q: 'الوزير', p: 'البيدق', k: 'الملك' };
    var targets = hits.slice(0, 3).map(function (h) { return names[h.t]; });
    return { kind: 'fork', piece: names[p.t] || 'قطعتك', targets: targets, count: hits.length };
  }

  // تثبيت: بعد النقلة، فيه قطعة للخصم على خط قطعتك (رخ/فيل/وزير) ووراها قطعة أغلى
  function pinAfter(C, before, mv, after, byColor) {
    var from = mv.to, p = after.b[from];
    if (!p || (p.t !== 'r' && p.t !== 'b' && p.t !== 'q')) return null;
    var dirs = [];
    if (p.t === 'r' || p.t === 'q') dirs = dirs.concat([[1, 0], [-1, 0], [0, 1], [0, -1]]);
    if (p.t === 'b' || p.t === 'q') dirs = dirs.concat([[1, 1], [1, -1], [-1, 1], [-1, -1]]);
    var f0 = from % 8, r0 = Math.floor(from / 8), d, k, f, r, first = null, second = null, i;
    for (i = 0; i < dirs.length; i++) {
      d = dirs[i]; first = null; second = null;
      for (k = 1; k < 8; k++) {
        f = f0 + d[0] * k; r = r0 + d[1] * k;
        if (f < 0 || f > 7 || r < 0 || r > 7) break;
        var sq = r * 8 + f, q = after.b[sq];
        if (!q) continue;
        if (q.c === byColor) break;
        if (!first) { first = { sq: sq, t: q.t, v: VAL[q.t] || 0 }; continue; }
        second = { sq: sq, t: q.t, v: VAL[q.t] || 0 };
        break;
      }
      if (first && second && (second.v > first.v || second.t === 'k')) {
        var names = { n: 'الحصان', b: 'الفيل', r: 'الرخ', q: 'الوزير', p: 'البيدق', k: 'الملك' };
        return { kind: 'pin', front: names[first.t], back: names[second.t] };
      }
    }
    return null;
  }

  global.CoachMotifs = { forkAfter: forkAfter, pinAfter: pinAfter, VAL: VAL };
})(typeof window !== 'undefined' ? window : globalThis);

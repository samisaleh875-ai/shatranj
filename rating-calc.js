/* rating-calc.js — FIDE rating change, tournament performance, and Elo expectation. */
(function () {
  'use strict';
  var EN = (document.documentElement.getAttribute('data-force-lang') === 'en') ||
    /^\/(?:shatranj\/)?en(\/|$)/.test(location.pathname) ||
    (document.documentElement.lang || '').slice(0, 2) === 'en';
  function L(ar, en) { return EN ? en : ar; }

  var FIDE_DP = [
    [1.00, 800], [0.99, 677], [0.98, 589], [0.97, 538], [0.96, 501], [0.95, 470],
    [0.94, 444], [0.93, 422], [0.92, 401], [0.91, 383], [0.90, 366], [0.89, 351],
    [0.88, 336], [0.87, 322], [0.86, 309], [0.85, 296], [0.84, 284], [0.83, 273],
    [0.82, 262], [0.81, 251], [0.80, 240], [0.79, 230], [0.78, 220], [0.77, 211],
    [0.76, 202], [0.75, 193], [0.74, 184], [0.73, 175], [0.72, 166], [0.71, 158],
    [0.70, 149], [0.69, 141], [0.68, 133], [0.67, 125], [0.66, 117], [0.65, 110],
    [0.64, 102], [0.63, 95], [0.62, 87], [0.61, 80], [0.60, 72], [0.59, 65],
    [0.58, 57], [0.57, 50], [0.56, 43], [0.55, 36], [0.54, 29], [0.53, 21],
    [0.52, 14], [0.51, 7], [0.50, 0], [0.49, -7], [0.48, -14], [0.47, -21],
    [0.46, -29], [0.45, -36], [0.44, -43], [0.43, -50], [0.42, -57], [0.41, -65],
    [0.40, -72], [0.39, -80], [0.38, -87], [0.37, -95], [0.36, -102], [0.35, -110],
    [0.34, -117], [0.33, -125], [0.32, -133], [0.31, -141], [0.30, -149], [0.29, -158],
    [0.28, -166], [0.27, -175], [0.26, -184], [0.25, -193], [0.24, -202], [0.23, -211],
    [0.22, -220], [0.21, -230], [0.20, -240], [0.19, -251], [0.18, -262], [0.17, -273],
    [0.16, -284], [0.15, -296], [0.14, -309], [0.13, -322], [0.12, -336], [0.11, -351],
    [0.10, -366], [0.09, -383], [0.08, -401], [0.07, -422], [0.06, -444], [0.05, -470],
    [0.04, -501], [0.03, -538], [0.02, -589], [0.01, -677], [0.00, -800]
  ];

  function fideDp(p) {
    if (p >= 1) return 800;
    if (p <= 0) return -800;
    var rounded = Math.round(p * 100) / 100;
    var i;
    for (i = 0; i < FIDE_DP.length; i++) {
      if (Math.abs(FIDE_DP[i][0] - rounded) < 0.001) return FIDE_DP[i][1];
    }
    var best = FIDE_DP[0];
    for (i = 0; i < FIDE_DP.length; i++) {
      if (Math.abs(FIDE_DP[i][0] - p) < Math.abs(best[0] - p)) best = FIDE_DP[i];
    }
    return best[1];
  }
  function expected(a, b) {
    return 1 / (1 + Math.pow(10, (b - a) / 400));
  }
  function fmt(n, d) {
    var x = Number(n);
    if (!isFinite(x)) return '—';
    return x.toFixed(d == null ? 1 : d);
  }
  function signed(n) {
    var x = Number(n);
    return (x >= 0 ? '+' : '−') + Math.abs(x).toFixed(1);
  }

  var tabs = document.querySelectorAll('[data-rctab]');
  var panels = {
    change: document.getElementById('rcChange'),
    tpr: document.getElementById('rcTpr'),
    odds: document.getElementById('rcOdds')
  };
  Array.prototype.forEach.call(tabs, function (btn) {
    btn.addEventListener('click', function () {
      var id = btn.getAttribute('data-rctab');
      Array.prototype.forEach.call(tabs, function (b) {
        b.setAttribute('aria-selected', b === btn ? 'true' : 'false');
      });
      Object.keys(panels).forEach(function (k) {
        if (panels[k]) panels[k].classList.toggle('is-on', k === id);
      });
    });
  });

  /* Tab 1 — rating change */
  var oppBox = document.getElementById('rcOpps');
  var addBtn = document.getElementById('rcAdd');
  function oppCount() { return oppBox ? oppBox.querySelectorAll('.w4-opp').length : 0; }
  function addOpp(rating, result) {
    if (!oppBox || oppCount() >= 15) return;
    var row = document.createElement('div');
    row.className = 'w4-opp';
    row.innerHTML =
      '<label>' + L('تقييم الخصم', 'Opponent rating') +
      '<input class="rc-or" type="number" inputmode="numeric" min="100" max="3000" step="1" value="' + (rating || 1500) + '"></label>' +
      '<label>' + L('النتيجة', 'Result') +
      '<select class="rc-res"><option value="1">1</option><option value="0.5">½</option><option value="0">0</option></select></label>' +
      '<button type="button" class="w4-btn w4-del">' + L('حذف', 'Remove') + '</button>';
    if (result != null) row.querySelector('.rc-res').value = String(result);
    row.querySelector('.w4-del').addEventListener('click', function () {
      if (oppCount() <= 1) return;
      row.remove();
      calcChange();
    });
    row.addEventListener('input', calcChange);
    oppBox.appendChild(row);
    if (addBtn) addBtn.disabled = oppCount() >= 15;
  }
  function calcChange() {
    var out = document.getElementById('rcChangeOut');
    var myEl = document.getElementById('rcMe');
    var kEl = document.getElementById('rcK');
    if (!out || !myEl || !kEl || !oppBox) return;
    var me = parseFloat(myEl.value);
    var k = parseFloat(kEl.value);
    if (!isFinite(me) || me <= 0 || !isFinite(k)) {
      out.innerHTML = '<span class="w4-msg bad">' + L('أدخل تقييماً ومعامل K صالحين.', 'Enter a valid rating and K-factor.') + '</span>';
      return;
    }
    var rows = oppBox.querySelectorAll('.w4-opp');
    var score = 0, exp = 0, n = 0, html = '<ul class="eg-steps">';
    for (var i = 0; i < rows.length; i++) {
      var opp = parseFloat(rows[i].querySelector('.rc-or').value);
      var res = parseFloat(rows[i].querySelector('.rc-res').value);
      if (!isFinite(opp) || opp <= 0 || !isFinite(res)) continue;
      var e = expected(me, opp);
      score += res; exp += e; n++;
      html += '<li>' + L('ضد ', 'Vs ') + '<span dir="ltr">' + opp + '</span>: ' +
        L('المتوقع ', 'expected ') + '<b dir="ltr">' + fmt(e, 3) + '</b> · ' +
        L('النتيجة ', 'score ') + '<b dir="ltr">' + (res === 0.5 ? '½' : String(res)) + '</b></li>';
    }
    html += '</ul>';
    if (!n) {
      out.innerHTML = '<span class="w4-msg bad">' + L('أضف خصماً واحداً على الأقل.', 'Add at least one opponent.') + '</span>';
      return;
    }
    var dR = k * (score - exp);
    var neu = me + dR;
    out.innerHTML =
      '<p>' + L('عدد المباريات: ', 'Games: ') + '<b dir="ltr">' + n + '</b></p>' +
      '<p>' + L('مجموع النتائج: ', 'Total score: ') + '<b dir="ltr">' + fmt(score, 1) + '</b></p>' +
      '<p>' + L('النتيجة المتوقعة: ', 'Expected score: ') + '<b dir="ltr">' + fmt(exp, 3) + '</b></p>' +
      '<p>' + L('تغيّر التقييم وفق الاتحاد الدولي: ', 'FIDE rating change: ') + '<b dir="ltr">' + signed(dR) + '</b></p>' +
      '<p>' + L('التقييم الجديد: ', 'New rating: ') + '<b dir="ltr">' + fmt(neu, 1) + '</b></p>' +
      html +
      '<p class="w4-note" dir="ltr">ΔR = K × (S − E) &nbsp;·&nbsp; E = 1 / (1 + 10^((Ropp − Ryou) / 400))</p>';
  }
  if (addBtn) addBtn.addEventListener('click', function () { addOpp(1500, 1); calcChange(); });
  ['rcMe', 'rcK'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener('input', calcChange);
  });
  if (oppBox) {
    addOpp(1620, 1);
    addOpp(1480, 0.5);
    addOpp(1710, 0);
    calcChange();
  }

  /* Tab 2 — TPR */
  function calcTpr() {
    var out = document.getElementById('rcTprOut');
    var listEl = document.getElementById('rcTprList');
    var scoreEl = document.getElementById('rcTprScore');
    if (!out || !listEl || !scoreEl) return;
    var ratings = String(listEl.value || '').split(/[^\d]+/).map(function (x) { return parseInt(x, 10); })
      .filter(function (n) { return isFinite(n) && n > 0; });
    var score = parseFloat(scoreEl.value);
    if (!ratings.length || !isFinite(score) || score < 0) {
      out.innerHTML = '<span class="w4-msg bad">' + L('أدخل تقييمات الخصوم ومجموع النقاط.', 'Enter opponent ratings and the total score.') + '</span>';
      return;
    }
    if (score > ratings.length) score = ratings.length;
    var avg = ratings.reduce(function (s, n) { return s + n; }, 0) / ratings.length;
    var p = score / ratings.length;
    var dp = fideDp(p);
    var rp = Math.round(avg + dp);
    function mark(th, label) {
      return '<span class="w4-norm' + (rp >= th ? ' hit' : '') + '">' + label + ' ' + th + '</span>';
    }
    out.innerHTML =
      '<p>' + L('متوسط تقييم الخصوم: ', 'Average opponent rating: ') + '<b dir="ltr">' + Math.round(avg) + '</b></p>' +
      '<p>' + L('نسبة النتيجة: ', 'Score percentage: ') + '<b dir="ltr">' + (p * 100).toFixed(1) + '%</b></p>' +
      '<p>' + L('فرق الأداء من جدول الاتحاد الدولي: ', 'FIDE table difference: ') + '<b dir="ltr">' + (dp >= 0 ? '+' : '') + dp + '</b></p>' +
      '<p>' + L('تقييم الأداء: ', 'Performance rating: ') + '<b dir="ltr">' + rp + '</b></p>' +
      '<p class="w4-note" dir="ltr">Rp = Ra + dp</p>' +
      '<p>' + L('مؤشر عتبات الألقاب والمعايير:', 'Title and norm thresholds:') + '</p><p>' +
      mark(2200, 'CM') + mark(2300, 'FM') + mark(2400, 'IM') + mark(2450, L('معيار IM', 'IM norm')) +
      mark(2500, 'GM') + mark(2600, L('معيار GM', 'GM norm')) + '</p>' +
      '<p class="w4-note">' + L('المؤشر يعتمد على تقييم الأداء فقط، ولا يغني عن شروط المعيار الكاملة مثل عدد المباريات وتصنيف الخصوم.', 'The indicator uses the performance rating only and does not replace full norm rules such as game count and opponent titles.') + '</p>';
  }
  ['rcTprList', 'rcTprScore'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener('input', calcTpr);
  });
  calcTpr();

  /* Tab 3 — expectation */
  function calcOdds() {
    var out = document.getElementById('rcOddsOut');
    var aEl = document.getElementById('rcA');
    var bEl = document.getElementById('rcB');
    var bar = document.getElementById('rcBar');
    if (!out || !aEl || !bEl) return;
    var a = parseFloat(aEl.value), b = parseFloat(bEl.value);
    if (!isFinite(a) || !isFinite(b) || a <= 0 || b <= 0) {
      out.innerHTML = '<span class="w4-msg bad">' + L('أدخل تقييمين صالحين.', 'Enter two valid ratings.') + '</span>';
      return;
    }
    var ea = expected(a, b);
    var eb = 1 - ea;
    if (bar) bar.style.width = Math.round(ea * 100) + '%';
    out.innerHTML =
      '<p>' + L('النتيجة المتوقعة للاعب أ: ', 'Expected score for player A: ') + '<b dir="ltr">' + fmt(ea, 3) + '</b> (' + Math.round(ea * 100) + '%)</p>' +
      '<p>' + L('النتيجة المتوقعة للاعب ب: ', 'Expected score for player B: ') + '<b dir="ltr">' + fmt(eb, 3) + '</b> (' + Math.round(eb * 100) + '%)</p>' +
      '<p class="w4-note">' + L('الشريط يعرض النتيجة المتوقعة وفق معادلة إيلو، وهي مجموع احتمالات الفوز ونصف التعادل.', 'The bar shows the Elo expected score, which combines win probability with half the draw probability.') + '</p>';
  }
  ['rcA', 'rcB'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener('input', calcOdds);
  });
  calcOdds();

  window.__ratingCalc = { fideDp: fideDp, expected: expected };
})();

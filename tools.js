/* tools.js — أدوات الشطرنج: حاسبة إيلو، الأداء، النتيجة المتوقعة، قاعدة المربع، عارض FEN. */
/* الإصدار محدّث مع حاسبة الأداء وجدول النتيجة المتوقعة. */
(function () {
  'use strict';
  var C = window.Chess;
  var FILES = 'abcdefgh';
  document.body.classList.add('no-fab');
  var EN = (document.documentElement.getAttribute('data-force-lang') === 'en') ||
    /^\/(?:shatranj\/)?en(\/|$)/.test(location.pathname);
  function L(ar, en) { return EN ? en : ar; }

  /* جدول فرق التقييم المعتمد في لوائح الاتحاد الدولي (النسبة → فرق الأداء). */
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
    var best = FIDE_DP[0], i;
    for (i = 0; i < FIDE_DP.length; i++) {
      if (Math.abs(FIDE_DP[i][0] - p) < Math.abs(best[0] - p)) best = FIDE_DP[i];
    }
    return best[1];
  }

  function expectedScore(diff) {
    return 1 / (1 + Math.pow(10, diff / 400));
  }

  /* ---------- 1) حاسبة الإيلو ---------- */
  (function () {
    var myR = document.getElementById('eloMe'), opR = document.getElementById('eloOp');
    var kEl = document.getElementById('eloK'), out = document.getElementById('eloOut');
    if (!myR || !out) return;
    function calc() {
      var a = parseFloat(myR.value), b = parseFloat(opR.value), k = parseFloat(kEl.value);
      if (!isFinite(a) || !isFinite(b) || !isFinite(k) || a <= 0 || b <= 0) {
        out.innerHTML = '<span class="eg-warn">' + L('اكتب تقييمك وتقييم الخصم بالأرقام.', 'Enter your rating and the opponent rating as numbers.') + '</span>';
        return;
      }
      var e = expectedScore(b - a);
      var win = a + k * (1 - e), draw = a + k * (0.5 - e), lose = a + k * (0 - e);
      function f(x) { return '<span dir="ltr">' + (x >= 0 ? '+' : '−') + Math.abs(x).toFixed(1) + '</span>'; }
      out.innerHTML =
        '<p>' + L('فرصتك المتوقعة في المباراة: ', 'Your expected score in the game: ') + '<b>' + Math.round(e * 100) + '%</b></p>' +
        '<ul class="eg-steps">' +
        '<li>' + L('إذا فزت: ', 'If you win: ') + '<b>' + Math.round(win) + '</b> (' + f(win - a) + ')</li>' +
        '<li>' + L('إذا تعادلت: ', 'If you draw: ') + '<b>' + Math.round(draw) + '</b> (' + f(draw - a) + ')</li>' +
        '<li>' + L('إذا خسرت: ', 'If you lose: ') + '<b>' + Math.round(lose) + '</b> (' + f(lose - a) + ')</li>' +
        '</ul>' +
        '<p class="small muted">' + L('الحساب بمعادلة الاتحاد الدولي: النتيجة المتوقعة = 1 / (1 + 10^((تقييم الخصم − تقييمك) / 400)).', 'The calculation uses the FIDE formula: expected score = 1 / (1 + 10^((opponent − you) / 400)).') + '</p>' +
        '<p class="small muted" dir="ltr">E = 1 / (1 + 10^((Ropp - Ryou) / 400)) &nbsp;·&nbsp; Rnew = Rold + K * (S - E)</p>';
    }
    [myR, opR, kEl].forEach(function (el) { if (el) el.addEventListener('input', calc); });
    calc();
  })();

  /* ---------- 2) تقييم الأداء ---------- */
  (function () {
    var listEl = document.getElementById('perfList');
    var avgEl = document.getElementById('perfAvg');
    var scoreEl = document.getElementById('perfScore');
    var gamesEl = document.getElementById('perfGames');
    var pctEl = document.getElementById('perfPct');
    var out = document.getElementById('perfOut');
    if (!out) return;
    function parseRatings(text) {
      return String(text || '').split(/[^\d]+/).map(function (x) { return parseInt(x, 10); }).filter(function (n) { return isFinite(n) && n > 0; });
    }
    function calc() {
      var ratings = parseRatings(listEl && listEl.value);
      var avg = ratings.length ? ratings.reduce(function (s, n) { return s + n; }, 0) / ratings.length : parseFloat(avgEl && avgEl.value);
      var games = ratings.length || parseFloat(gamesEl && gamesEl.value);
      var score = parseFloat(scoreEl && scoreEl.value);
      var pct = parseFloat(pctEl && pctEl.value);
      var p;
      if (isFinite(pct) && pct >= 0) p = pct > 1 ? pct / 100 : pct;
      else if (isFinite(score) && isFinite(games) && games > 0) p = score / games;
      else {
        out.innerHTML = '<span class="eg-warn">' + L('أدخل تقييمات الخصوم أو متوسطها، ثم النقاط أو النسبة.', 'Enter opponent ratings or their average, then the score or the percentage.') + '</span>';
        return;
      }
      if (!isFinite(avg) || avg <= 0) {
        out.innerHTML = '<span class="eg-warn">' + L('متوسط تقييم الخصوم غير صالح.', 'The average opponent rating is not valid.') + '</span>';
        return;
      }
      p = Math.max(0, Math.min(1, p));
      var dp = fideDp(p);
      var perf = Math.round(avg + dp);
      out.innerHTML =
        '<p>' + L('متوسط تقييم الخصوم: ', 'Average opponent rating: ') + '<b dir="ltr">' + Math.round(avg) + '</b></p>' +
        '<p>' + L('نسبة النتيجة: ', 'Score percentage: ') + '<b dir="ltr">' + (p * 100).toFixed(1) + '%</b></p>' +
        '<p>' + L('فرق الأداء حسب جدول الاتحاد الدولي: ', 'FIDE performance difference: ') + '<b dir="ltr">' + (dp >= 0 ? '+' : '') + dp + '</b></p>' +
        '<p>' + L('تقييم الأداء: ', 'Performance rating: ') + '<b dir="ltr">' + perf + '</b></p>' +
        '<p class="small muted">' + L('تقييم الأداء = متوسط تقييم الخصوم + فرق الجدول المقابل لنسبة النتيجة.', 'Performance rating = average opponent rating + the table difference for the score percentage.') + '</p>';
    }
    ['perfList', 'perfAvg', 'perfScore', 'perfGames', 'perfPct'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('input', calc);
    });
    calc();
  })();

  /* ---------- 3) جدول النتيجة المتوقعة ---------- */
  (function () {
    var out = document.getElementById('expOut');
    var meEl = document.getElementById('expMe');
    if (!out) return;
    function paint() {
      var me = parseFloat(meEl && meEl.value);
      if (!isFinite(me) || me <= 0) me = 0;
      var rows = [];
      for (var d = -400; d <= 400; d += 50) {
        var e = expectedScore(-d);
        var opp = me ? Math.round(me - d) : '—';
        rows.push('<tr><td dir="ltr">' + (d > 0 ? '+' : '') + d + '</td><td dir="ltr">' + opp + '</td><td dir="ltr">' + (e * 100).toFixed(1) + '%</td></tr>');
      }
      out.innerHTML = '<table class="tool-table"><thead><tr><th>' + L('فرق التقييم (أنت − الخصم)', 'Rating difference (you − opponent)') +
        '</th><th>' + L('تقييم الخصم', 'Opponent rating') + '</th><th>' + L('النتيجة المتوقعة', 'Expected score') +
        '</th></tr></thead><tbody>' + rows.join('') + '</tbody></table>';
    }
    if (meEl) meEl.addEventListener('input', paint);
    paint();
  })();

  /* ---------- 4) قاعدة المربع ---------- */
  (function () {
    var pFile = document.getElementById('sqPawnFile'), pRank = document.getElementById('sqPawnRank');
    var kFile = document.getElementById('sqKingFile'), kRank = document.getElementById('sqKingRank');
    var turn = document.getElementById('sqTurn'), out = document.getElementById('sqOut');
    var boardEl = document.getElementById('sqBoard');
    if (!pFile || !boardEl || !C) return;
    var board = new C.Board(boardEl, { silent: true });
    function sqName(f, r) { return FILES.charAt(f) + r; }
    function fillSel(el, items, val) {
      if (!el) return;
      el.innerHTML = items.map(function (x) { return '<option value="' + x.v + '">' + x.t + '</option>'; }).join('');
      el.value = String(val);
    }
    var files = [], ranks = [], fi, ri;
    for (fi = 0; fi < 8; fi++) files.push({ v: fi, t: FILES.charAt(fi) });
    for (ri = 1; ri <= 8; ri++) ranks.push({ v: ri, t: String(ri) });
    fillSel(pFile, files, 0); fillSel(kFile, files, 7);
    fillSel(pRank, ranks, 5); fillSel(kRank, ranks, 8);
    function update() {
      var pf = +pFile.value, pr = +pRank.value, kf = +kFile.value, kr = +kRank.value;
      var whiteToMove = turn.value === 'w';
      var steps = whiteToMove ? (8 - pr) : (pr - 1);
      var side = steps;
      var rankLo = Math.min(pr, pr + (whiteToMove ? side : -side));
      var rankHi = Math.max(pr, pr + (whiteToMove ? side : -side));
      var fileLo = Math.min(pf, pf + (whiteToMove ? side : -side));
      var fileHi = Math.max(pf, pf + (whiteToMove ? side : -side));
      var inside = (kf >= fileLo && kf <= fileHi && kr >= rankLo && kr <= rankHi);
      var sameSide = (whiteToMove && kr > pr) || (!whiteToMove && kr < pr);
      var pos = C.parseFEN('7k/8/8/8/8/8/8/7K w - - 0 1');
      pos.b = new Array(64).fill(null);
      var pawnIdx = C.sqIndex(sqName(pf, pr));
      var kingIdx = C.sqIndex(sqName(kf, kr));
      pos.b[pawnIdx] = { c: whiteToMove ? 'w' : 'b', t: 'p' };
      if (kingIdx !== pawnIdx) pos.b[kingIdx] = { c: whiteToMove ? 'b' : 'w', t: 'k' };
      board.render(pos, {});
      for (var f = fileLo; f <= fileHi; f++) {
        for (var r = rankLo; r <= rankHi; r++) {
          var el = boardEl.querySelector('.sq[data-sq="' + C.sqIndex(sqName(f, r)) + '"]');
          if (el) el.classList.add('hint');
        }
      }
      var msg;
      if (!sameSide) {
        msg = L('<b>الملك خلف البيدق.</b> القاعدة هنا ليست الحكم — المهم من يصل أولًا. جرّب وضع الملك أمام البيدق.',
          '<b>The king is behind the pawn.</b> The rule is not the judge here — what matters is who arrives first. Try placing the king in front of the pawn.');
      } else if (inside) {
        msg = L('<b>الملك داخل المربع.</b> يلحق البيدق ويوقف الترقية (تعادل) بشرط ألا يحمي البيدقَ ملكُه.',
          '<b>The king is inside the square.</b> It catches the pawn and stops promotion (a draw), provided the pawn is not protected by its own king.');
      } else {
        msg = L('<b>الملك خارج المربع.</b> البيدق يصل ويترقى قبل أن يلحقه الملك.',
          '<b>The king is outside the square.</b> The pawn promotes before the king can catch it.');
      }
      out.innerHTML = '<p>' + L('خطوات البيدق للترقية: ', 'Pawn steps to promotion: ') + '<b>' + steps + '</b> · ' +
        L('ضلع المربع: ', 'Side of the square: ') + '<b>' + (side + 1) + '</b> ' + L('مربعات.', 'squares.') + '</p><p>' + msg + '</p>';
    }
    ['sqPawnFile', 'sqPawnRank', 'sqKingFile', 'sqKingRank', 'sqTurn'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('change', update);
    });
    update();
  })();

  /* ---------- 5) عارض FEN ---------- */
  (function () {
    var inp = document.getElementById('fenIn'), out = document.getElementById('fenOut');
    var boardEl = document.getElementById('fenBoard');
    var btn = document.getElementById('fenGo');
    if (!inp || !boardEl || !C) return;
    var board = new C.Board(boardEl, { silent: true });
    function show() {
      var fen = (inp.value || '').trim();
      if (!fen) { out.textContent = L('الصق نص FEN أولًا.', 'Paste a FEN first.'); return; }
      var pos;
      try { pos = C.parseFEN(fen); } catch (e) { pos = null; }
      if (!pos || !pos.b) { out.innerHTML = '<span class="eg-warn">' + L('تعذّرت قراءة FEN. تأكد من الصفوف الثمانية والدور w أو b.', 'The FEN could not be read. Check the eight ranks and the side to move, w or b.') + '</span>'; return; }
      var wk = 0, bk = 0;
      pos.b.forEach(function (x) { if (x && x.t === 'k') { if (x.c === 'w') wk++; else bk++; } });
      if (wk !== 1 || bk !== 1) { out.innerHTML = '<span class="eg-warn">' + L('يجب أن يحتوي الموقف على ملك واحد لكل لون.', 'The position must contain one king of each colour.') + '</span>'; return; }
      board.render(pos, {});
      var moves = C.legalMoves(pos);
      var analyze = EN ? '/en/analyze?fen=' : '/analyze?fen=';
      out.innerHTML = '<p>' + L('الدور على: ', 'To move: ') + '<b>' + (pos.turn === 'w' ? L('الأبيض', 'White') : L('الأسود', 'Black')) +
        '</b> · ' + L('عدد النقلات القانونية: ', 'Legal moves: ') + '<b>' + moves.length + '</b></p>' +
        '<p class="small muted"><a href="' + analyze + encodeURIComponent(fen) + '">' + L('افتح الموقف في صفحة التحليل', 'Open this position on the analysis page') + '</a></p>';
    }
    if (btn) btn.addEventListener('click', show);
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') show(); });
    show();
  })();
})();

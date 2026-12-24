/* tools.js — أدوات الشطرنج: حاسبة إيلو، قاعدة المربع، عارض FEN. */
(function () {
  'use strict';
  var C = window.Chess;
  var FILES = 'abcdefgh';
  document.body.classList.add('no-fab');

  /* ---------- 1) حاسبة الإيلو ---------- */
  (function () {
    var myR = document.getElementById('eloMe'), opR = document.getElementById('eloOp');
    var kEl = document.getElementById('eloK'), out = document.getElementById('eloOut');
    if (!myR || !out) return;
    function calc() {
      var a = parseFloat(myR.value), b = parseFloat(opR.value), k = parseFloat(kEl.value);
      if (!isFinite(a) || !isFinite(b) || !isFinite(k) || a <= 0 || b <= 0) {
        out.innerHTML = '<span class="eg-warn">اكتب تقييمك وتقييم الخصم بالأرقام.</span>';
        return;
      }
      var e = 1 / (1 + Math.pow(10, (b - a) / 400));
      var win = a + k * (1 - e), draw = a + k * (0.5 - e), lose = a + k * (0 - e);
      function f(x) { return '<span dir="ltr">' + (x >= 0 ? '+' : '−') + Math.abs(x).toFixed(1) + '</span>'; }
      out.innerHTML =
        '<p>فرصتك المتوقعة في الماتش: <b>' + Math.round(e * 100) + '%</b></p>' +
        '<ul class="eg-steps">' +
        '<li>لو كسبت: <b>' + Math.round(win) + '</b> (' + f(win - a) + ')</li>' +
        '<li>لو تعادلت: <b>' + Math.round(draw) + '</b> (' + f(draw - a) + ')</li>' +
        '<li>لو خسرت: <b>' + Math.round(lose) + '</b> (' + f(lose - a) + ')</li>' +
        '</ul>' +
        '<p class="small muted">الحساب بمعادلة الاتحاد الدولي: النتيجة المتوقعة = 1 مقسومة على (1 + 10 أُس فرق التقييم على 400)، والتقييم الجديد = القديم + K × (النتيجة ناقص المتوقعة).</p>' +
        '<p class="small muted" dir="ltr">E = 1 / (1 + 10^((Ropp - Ryou) / 400)) &nbsp;·&nbsp; Rnew = Rold + K * (S - E)</p>';
    }
    [myR, opR, kEl].forEach(function (el) { if (el) el.addEventListener('input', calc); });
    calc();
  })();

  /* ---------- 2) قاعدة المربع ---------- */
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
      // مربع البيدق: من مربع البيدق ناحية الترقية
      var rankLo = Math.min(pr, pr + (whiteToMove ? side : -side));
      var rankHi = Math.max(pr, pr + (whiteToMove ? side : -side));
      var fileLo = Math.min(pf, pf + (whiteToMove ? side : -side));
      var fileHi = Math.max(pf, pf + (whiteToMove ? side : -side));
      var inside = (kf >= fileLo && kf <= fileHi && kr >= rankLo && kr <= rankHi);
      var sameSide = (whiteToMove && kr > pr) || (!whiteToMove && kr < pr);
      // ارسم الرقعة: بيدق أبيض أو أسود حسب الدور
      var pos = C.parseFEN('7k/8/8/8/8/8/8/7K w - - 0 1');
      pos.b = new Array(64).fill(null);
      var pawnIdx = C.sqIndex(sqName(pf, pr));
      var kingIdx = C.sqIndex(sqName(kf, kr));
      pos.b[pawnIdx] = { c: whiteToMove ? 'w' : 'b', t: 'p' };
      if (kingIdx !== pawnIdx) pos.b[kingIdx] = { c: whiteToMove ? 'b' : 'w', t: 'k' };
      board.render(pos, {});
      // ظلّل المربع
      for (var f = fileLo; f <= fileHi; f++) {
        for (var r = rankLo; r <= rankHi; r++) {
          var el = boardEl.querySelector('.sq[data-sq="' + C.sqIndex(sqName(f, r)) + '"]');
          if (el) el.classList.add('hint');
        }
      }
      var msg;
      if (!sameSide) {
        msg = '<b>الملك ورا البيدق.</b> القاعدة هنا مش هي الحكم — المهم مين بيوصل الأول. جرّب الملك قدام البيدق.';
      } else if (inside) {
        msg = '<b>الملك جوه المربع.</b> بيلحق البيدق وبيوقف الترقية (تعادل) — بشرط ما يكونش البيدق بيحميه ملكه.';
      } else {
        msg = '<b>الملك بره المربع.</b> البيدق بيوصل ويترقى قبل ما الملك يلحقه.';
      }
      out.innerHTML = '<p>خطوات البيدق للترقية: <b>' + steps + '</b> · ضلع المربع: <b>' + (side + 1) + '</b> مربعات.</p><p>' + msg + '</p>';
    }
    ['sqPawnFile', 'sqPawnRank', 'sqKingFile', 'sqKingRank', 'sqTurn'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('change', update);
    });
    update();
  })();

  /* ---------- 3) عارض FEN ---------- */
  (function () {
    var inp = document.getElementById('fenIn'), out = document.getElementById('fenOut');
    var boardEl = document.getElementById('fenBoard');
    var btn = document.getElementById('fenGo');
    if (!inp || !boardEl || !C) return;
    var board = new C.Board(boardEl, { silent: true });
    function show() {
      var fen = (inp.value || '').trim();
      if (!fen) { out.textContent = 'الصق الـFEN الأول.'; return; }
      var pos;
      try { pos = C.parseFEN(fen); } catch (e) { pos = null; }
      if (!pos || !pos.b) { out.innerHTML = '<span class="eg-warn">الـFEN مش مقروء. تأكد إنه 8 صفوف مفصولة بـ/ وبعدهم دور اللعب w أو b.</span>'; return; }
      var wk = 0, bk = 0;
      pos.b.forEach(function (x) { if (x && x.t === 'k') { if (x.c === 'w') wk++; else bk++; } });
      if (wk !== 1 || bk !== 1) { out.innerHTML = '<span class="eg-warn">الموقف لازم يكون فيه ملك واحد لكل لون.</span>'; return; }
      board.render(pos, {});
      var moves = C.legalMoves(pos);
      out.innerHTML = '<p>الدور على: <b>' + (pos.turn === 'w' ? 'الأبيض' : 'الأسود') + '</b> · عدد النقلات القانونية: <b>' + moves.length + '</b></p>' +
        '<p class="small muted">الرابط: <a href="/tools#fen">افتح الأداة</a> — الصق نفس الـFEN عندك في أي وقت.</p>';
    }
    if (btn) btn.addEventListener('click', show);
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') show(); });
    show();
  })();
})();

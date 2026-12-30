/* guess-the-move.js — replay verified classic games and guess the master's next move. */
(function () {
  'use strict';
  var C = window.Chess, W = window.Wave5, PL = window.PGNLib;
  if (!C || !W || !PL || !document.getElementById('gmRoot')) return;
  var L = W.L;
  var games = [];
  var cur = null, ply = 0, side = 'w';
  var score = 0, asked = 0;
  var pos = null, sel = -1, targets = [], pending = null, lock = false;
  var boardEl = document.getElementById('gmBoard');
  var board = new C.Board(boardEl, { silent: true });
  var elMsg = document.getElementById('gmMsg');
  var elScore = document.getElementById('gmScore');
  var elEval = document.getElementById('gmEval');
  var elGame = document.getElementById('gmGame');
  var elSide = document.getElementById('gmSide');

  function setMsg(t, kind) {
    if (!elMsg) return;
    elMsg.textContent = t || '';
    elMsg.className = 'w5-msg' + (kind ? ' ' + kind : '');
  }
  function paint() {
    if (elScore) elScore.textContent = String(score) + ' / ' + asked;
    board.setFlip(side === 'b');
    board.render(pos, {
      sel: sel, targets: targets,
      check: C.inCheck(pos) ? C.kingSquare(pos.b, pos.turn) : null
    });
  }
  function loadGames() {
    var src = window.LEGENDS || [];
    src.forEach(function (g) {
      if (!g || !g.pgn) return;
      var split = PL.splitGames(g.pgn);
      if (!split.length) return;
      var loaded = PL.load(split[0]);
      if (!loaded || loaded.error || !loaded.moves || loaded.moves.length < 4) return;
      games.push({
        id: g.id,
        titleAr: g.ar,
        titleEn: g.en,
        whiteAr: g.white,
        blackAr: g.black,
        whiteEn: (loaded.tags && loaded.tags.White) || g.white,
        blackEn: (loaded.tags && loaded.tags.Black) || g.black,
        loaded: loaded
      });
    });
    if (elGame) {
      games.forEach(function (g, i) {
        var o = document.createElement('option');
        o.value = String(i);
        o.textContent = L(g.titleAr, g.titleEn) + ' — ' + L(g.whiteAr, g.whiteEn) + ' / ' + L(g.blackAr, g.blackEn);
        elGame.appendChild(o);
      });
    }
  }
  function showEval() {
    if (!elEval || !pos) return;
    elEval.textContent = L('جارٍ تقييم المحرك…', 'Engine evaluation…');
    var fen = W.fenOf(pos);
    W.ensureSf().then(function (sf) {
      if (!sf) { elEval.textContent = L('تقييم المحرك غير متاح.', 'Engine evaluation is unavailable.'); return null; }
      return sf.analyze(fen, 8);
    }).then(function (r) {
      if (!r || !elEval) return;
      var cp = r.cp || 0;
      if (pos.turn === 'b') cp = -cp;
      var txt = (cp / 100).toFixed(2);
      elEval.textContent = L('تقييم الأبيض: ', 'White evaluation: ') + txt;
    }).catch(function () {
      if (elEval) elEval.textContent = L('تقييم المحرك غير متاح.', 'Engine evaluation is unavailable.');
    });
  }
  function advanceAuto() {
    if (!cur) return;
    while (ply < cur.loaded.moves.length && cur.loaded.positions[ply].turn !== side) {
      ply++;
    }
    pos = cur.loaded.positions[ply];
    sel = -1; targets = []; pending = null; lock = false;
    paint();
    if (ply >= cur.loaded.moves.length) {
      setMsg(L('انتهت المباراة.', 'The game is over.'), 'good');
      return;
    }
    setMsg(L('خمّن نقلة الأستاذ.', 'Guess the master move.'));
    showEval();
  }
  function start() {
    var i = parseInt(elGame.value, 10) || 0;
    cur = games[i];
    if (!cur) { setMsg(L('لا توجد مباراة صالحة.', 'No valid game is available.'), 'bad'); return; }
    side = elSide.value === 'b' ? 'b' : 'w';
    ply = 0; score = 0; asked = 0;
    advanceAuto();
  }
  function judge(mv) {
    var master = cur.loaded.moves[ply];
    var masterMv = W.parseSan(pos, master.san);
    asked++;
    var same = masterMv && masterMv.from === mv.from && masterMv.to === mv.to && (masterMv.promo || null) === (mv.promo || null);
    if (same) {
      score += 2;
      setMsg(L('مطابقة لنقلة الأستاذ: ', 'Matches the master move: ') + master.san, 'good');
    } else {
      setMsg(L('نقلة الأستاذ كانت ', 'The master played ') + master.san, 'bad');
    }
    ply++;
    pos = cur.loaded.positions[ply];
    paint();
    setTimeout(advanceAuto, 700);
  }
  function applyMove(mv) {
    lock = true;
    judge(mv);
  }
  function onSquare(k) {
    if (lock || !cur || !pos || pos.turn !== side || ply >= cur.loaded.moves.length) return;
    if (pending) return;
    if (sel < 0) {
      var pce = pos.b[k];
      if (!pce || pce.c !== side) return;
      sel = k;
      targets = C.legalMoves(pos).filter(function (m) { return m.from === k; }).map(function (m) { return m.to; });
      paint(); return;
    }
    if (k === sel) { sel = -1; targets = []; paint(); return; }
    var picked = W.pickMove(pos, sel, k);
    if (!picked) { sel = -1; targets = []; paint(); return; }
    if (picked.length) {
      pending = picked;
      document.getElementById('gmPromo').hidden = false;
      return;
    }
    applyMove(picked);
  }

  loadGames();
  document.getElementById('gmStart').addEventListener('click', start);
  W.bindBoard(boardEl, function () { return pos; }, onSquare);
  Array.prototype.forEach.call(document.querySelectorAll('[data-gmpromo]'), function (btn) {
    btn.addEventListener('click', function () {
      if (!pending) return;
      var promo = btn.getAttribute('data-gmpromo'), mv = null, i;
      for (i = 0; i < pending.length; i++) if (pending[i].promo === promo) mv = pending[i];
      pending = null;
      document.getElementById('gmPromo').hidden = true;
      if (mv) applyMove(mv);
    });
  });
  setMsg(L('اختر مباراة كلاسيكية موثّقة ثم ابدأ. النقلات تُتحقق بمحرك القواعد.', 'Choose a verified classic game, then start. Moves are checked with the rules engine.'));
  window.__guessMove = {
    games: function () { return games.length; },
    start: start,
    state: function () { return { ply: ply, score: score, asked: asked, fen: pos ? W.fenOf(pos) : '' }; },
    playMaster: function () {
      if (!cur || ply >= cur.loaded.moves.length) return;
      var mv = W.parseSan(pos, cur.loaded.moves[ply].san);
      if (mv) applyMove(mv);
    }
  };
})();

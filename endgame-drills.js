/* endgame-drills.js — random legal endgames vs Stockfish, checked with the Lichess tablebase. */
(function () {
  'use strict';
  var C = window.Chess, W = window.Wave5;
  var root = document.getElementById('edRoot');
  if (!C || !W || !root) return;
  var L = W.L;

  var CATS = [
    { id: 'kqk', ar: 'ملك ووزير ضد ملك', en: 'K+Q vs K', pieces: [['q', 'w']], goal: 'win', max: 12 },
    { id: 'krk', ar: 'ملك ورخ ضد ملك', en: 'K+R vs K', pieces: [['r', 'w']], goal: 'win', max: 18 },
    { id: 'kbbk', ar: 'ملك وفيلان ضد ملك', en: 'K+2B vs K', pieces: [['b', 'w'], ['b', 'w']], goal: 'win', max: 22 },
    { id: 'kbnk', ar: 'ملك وفيل وحصان ضد ملك', en: 'K+B+N vs K', pieces: [['b', 'w'], ['n', 'w']], goal: 'win', max: 36 },
    { id: 'kpk-win', ar: 'ملك وبيدق ضد ملك · فوز', en: 'K+P vs K · win', pieces: [['p', 'w']], goal: 'win', max: 30 },
    { id: 'kpk-draw', ar: 'ملك وبيدق ضد ملك · تعادل', en: 'K+P vs K · draw', pieces: [['p', 'w']], goal: 'draw', max: 40 },
    { id: 'rpr-lucena', ar: 'رخ وبيدق ضد رخ · لوسينا', en: 'R+P vs R · Lucena', pieces: [['r', 'w'], ['p', 'w'], ['r', 'b']], goal: 'win', max: 40 },
    { id: 'rpr-philidor', ar: 'رخ وبيدق ضد رخ · فيليدور', en: 'R+P vs R · Philidor', pieces: [['r', 'w'], ['p', 'w'], ['r', 'b']], goal: 'draw', max: 40 },
    { id: 'qvp', ar: 'وزير ضد بيدق', en: 'Q vs P', pieces: [['q', 'w'], ['p', 'b']], goal: 'auto', max: 30 }
  ];

  var cat = CATS[0];
  var pos = null, user = 'w', busy = false, over = false;
  var sel = -1, targets = [], moves = 0, pending = null;
  var boardEl = document.getElementById('edBoard');
  var board = new C.Board(boardEl, { silent: true });
  var elMsg = document.getElementById('edMsg');
  var elTb = document.getElementById('edTb');
  var elGoal = document.getElementById('edGoal');
  var elMoves = document.getElementById('edMoves');
  var elStats = document.getElementById('edStats');
  var startFen = '';
  var goal = 'win';
  var maxMoves = 12;
  var tbInfo = null;

  function statsKey() { return 'sc_endgame_drills'; }
  function loadStats() { return W.storeJson(statsKey(), {}); }
  function saveStat(ok) {
    var s = loadStats();
    if (!s[cat.id]) s[cat.id] = { played: 0, success: 0 };
    s[cat.id].played++;
    if (ok) s[cat.id].success++;
    W.storeJsonSet(statsKey(), s);
    paintStats();
  }
  function paintStats() {
    var s = loadStats();
    var row = s[cat.id] || { played: 0, success: 0 };
    if (elStats) elStats.textContent = L('نجاح ', 'Success ') + row.success + ' / ' + row.played;
  }
  function setMsg(t, kind) {
    if (!elMsg) return;
    elMsg.textContent = t || '';
    elMsg.className = 'w5-msg' + (kind ? ' ' + kind : '');
  }
  function render() {
    board.setFlip(user === 'b');
    board.render(pos, {
      sel: sel, targets: targets,
      check: C.inCheck(pos) ? C.kingSquare(pos.b, pos.turn) : null
    });
    if (elMoves) elMoves.textContent = String(moves);
  }

  function randSq(used) {
    var i, guard = 0;
    do { i = Math.floor(Math.random() * 64); guard++; } while (used[i] && guard < 200);
    used[i] = 1;
    return i;
  }

  function place(pieces) {
    var b = new Array(64), used = {}, i;
    for (i = 0; i < 64; i++) b[i] = null;
    var wk = randSq(used), bk;
    do { bk = randSq(used); } while (Math.abs((wk % 8) - (bk % 8)) <= 1 && Math.abs(Math.floor(wk / 8) - Math.floor(bk / 8)) <= 1);
    used[wk] = 1; used[bk] = 1;
    b[wk] = { t: 'k', c: 'w' };
    b[bk] = { t: 'k', c: 'b' };
    for (i = 0; i < pieces.length; i++) {
      var sq = randSq(used);
      var t = pieces[i][0], c = pieces[i][1];
      if (t === 'p') {
        var r = 8 - Math.floor(sq / 8);
        if (r === 1 || r === 8) {
          sq = (c === 'w' ? 48 : 8) + (sq % 8);
          if (used[sq] || b[sq]) sq = randSq(used);
        }
      }
      if (t === 'b' && pieces.length === 2 && pieces[0][0] === 'b' && pieces[1][0] === 'b' && i === 1) {
        var first = -1, j;
        for (j = 0; j < 64; j++) if (b[j] && b[j].t === 'b') first = j;
        if (first >= 0) {
          var guard = 0;
          while ((((Math.floor(sq / 8) + sq % 8) % 2) === ((Math.floor(first / 8) + first % 8) % 2) || used[sq]) && guard++ < 80) {
            used[sq] = 0;
            sq = randSq(used);
          }
        }
      }
      b[sq] = { t: t, c: c };
    }
    var turn = Math.random() < 0.7 ? 'w' : 'b';
    return { b: b, turn: turn, castling: '-', ep: null, half: 0, full: 1 };
  }

  function generateOnce() {
    var p = place(cat.pieces);
    var fen = W.fenOf(p);
    if (!W.isLegalFen(fen)) return null;
    return fen;
  }

  function wantCategory(d, fen) {
    if (!d || d.error) return cat.goal === 'auto' ? 'unknown' : null;
    var stm = fen.split(' ')[1];
    var whiteWin = (d.category === 'win' && stm === 'w') || (d.category === 'loss' && stm === 'b') || d.checkmate && stm === 'b';
    var blackWin = (d.category === 'win' && stm === 'b') || (d.category === 'loss' && stm === 'w');
    var draw = d.category === 'draw' || d.stalemate || d.insufficient_material;
    if (cat.goal === 'auto') {
      if (whiteWin) return 'win';
      if (draw) return 'draw';
      return null;
    }
    if (cat.goal === 'win') return whiteWin ? 'win' : null;
    if (cat.goal === 'draw') return draw ? 'draw' : null;
    return null;
  }

  function generate(cb) {
    setMsg(L('جارٍ توليد موقف قانوني…', 'Generating a legal position…'));
    var tries = 0;
    function attempt() {
      tries++;
      var fen = generateOnce();
      if (!fen) {
        if (tries < 80) return attempt();
        setMsg(L('تعذّر توليد موقف قانوني.', 'Could not generate a legal position.'), 'bad');
        return;
      }
      W.tbLookup(fen).then(function (d) {
        tbInfo = d;
        var g = wantCategory(d, fen);
        if (d && d.error && tries < 12) {
          startFen = fen;
          goal = cat.goal === 'draw' ? 'draw' : 'win';
          maxMoves = cat.max;
          cb(fen, d);
          return;
        }
        if (!g && tries < 90) return attempt();
        if (!g) {
          startFen = fen;
          goal = cat.goal === 'auto' ? 'win' : cat.goal;
          maxMoves = cat.max;
          cb(fen, d);
          return;
        }
        startFen = fen;
        goal = g === 'unknown' ? 'win' : g;
        maxMoves = cat.max;
        if (d && d.dtm && Math.abs(d.dtm) > 0) maxMoves = Math.max(cat.max, Math.abs(d.dtm) + 4);
        cb(fen, d);
      });
    }
    attempt();
  }

  function refreshTb() {
    var fen = W.fenOf(pos);
    if (elTb) elTb.textContent = L('جارٍ جلب الحكم…', 'Fetching the verdict…');
    W.tbLookup(fen).then(function (d) {
      tbInfo = d;
      var txt = W.tbText(d, fen);
      if (d && d.moves && d.moves[0]) txt += L(' · أفضل نقلة: ', ' · Best move: ') + d.moves[0].san;
      if (elTb) elTb.textContent = txt;
    });
  }

  function gameOverText() {
    var legal = C.legalMoves(pos);
    if (legal.length) return null;
    if (C.inCheck(pos)) return pos.turn === user ? L('كش مات عليك.', 'You are checkmated.') : L('كش مات. أحسنت.', 'Checkmate. Well done.');
    return L('تعادل بالجمود.', 'Stalemate.');
  }

  function finishIfNeeded() {
    var txt = gameOverText();
    var fen = W.fenOf(pos);
    if (!txt && moves >= maxMoves && goal === 'win') txt = L('انتهى حد النقلات قبل المات.', 'The move limit ended before mate.');
    if (!txt && moves >= maxMoves && goal === 'draw') txt = L('صمدت حتى حد النقلات. تعادل.', 'You held to the move limit. Draw.');
    if (!txt) return false;
    over = true; busy = false;
    var mated = C.legalMoves(pos).length === 0 && C.inCheck(pos) && pos.turn !== user;
    var held = goal === 'draw' && (!C.inCheck(pos) || C.legalMoves(pos).length > 0) && !(C.legalMoves(pos).length === 0 && C.inCheck(pos) && pos.turn === user);
    var ok = goal === 'win' ? mated && moves <= maxMoves : held || (C.legalMoves(pos).length === 0 && !C.inCheck(pos));
    if (goal === 'draw' && C.legalMoves(pos).length === 0 && C.inCheck(pos) && pos.turn === user) ok = false;
    saveStat(ok);
    setMsg((ok ? L('تحقق الهدف. ', 'Goal reached. ') : L('لم يتحقق الهدف. ', 'Goal missed. ')) + txt, ok ? 'good' : 'bad');
    return true;
  }

  function afterMove() {
    render();
    refreshTb();
    if (finishIfNeeded()) return;
    if (pos.turn !== user) engineMove();
    else { busy = false; setMsg(L('دورك.', 'Your move.')); }
  }

  function engineMove() {
    busy = true;
    setMsg(L('المدافع يفكر…', 'The defender is thinking…'));
    var fen = W.fenOf(pos);
    W.ensureSf().then(function (sf) {
      if (sf && !sf.broken) return sf.best(fen, 280);
      var legal = C.legalMoves(pos);
      return legal.length ? W.uciOf(legal[0]) : null;
    }).then(function (u) {
      var mv = W.parseUci(pos, u);
      if (mv) pos = C.makeMove(pos, mv);
      afterMove();
    }).catch(function () {
      busy = false;
      setMsg(L('تعذّر تشغيل المحرك.', 'The engine could not move.'), 'bad');
    });
  }

  function startDrill() {
    over = false; busy = true; moves = 0; sel = -1; targets = [];
    generate(function (fen) {
      pos = C.parseFEN(fen);
      user = pos.turn;
      if (elGoal) {
        elGoal.textContent = (goal === 'win'
          ? L('الهدف: كش مات خلال ', 'Goal: mate within ') + maxMoves + L(' نقلة.', ' moves.')
          : L('الهدف: الصمود والتعادل.', 'Goal: hold the draw.'));
      }
      render();
      refreshTb();
      busy = false;
      setMsg(L('العب ضد ستوكفيش. المدافع يلعب أفضل النقلات.', 'Play against Stockfish. The defender plays best moves.'));
      if (pos.turn !== user) engineMove();
      paintStats();
    });
  }

  function onSquare(k) {
    if (busy || over || !pos || pos.turn !== user) return;
    if (pending) return;
    if (sel < 0) {
      var pce = pos.b[k];
      if (!pce || pce.c !== user) return;
      sel = k;
      targets = C.legalMoves(pos).filter(function (m) { return m.from === k; }).map(function (m) { return m.to; });
      render(); return;
    }
    if (k === sel) { sel = -1; targets = []; render(); return; }
    var picked = W.pickMove(pos, sel, k);
    if (!picked) { sel = -1; targets = []; render(); return; }
    if (picked.length) {
      pending = picked;
      var box = document.getElementById('edPromo');
      if (box) box.hidden = false;
      return;
    }
    pos = C.makeMove(pos, picked);
    moves++;
    sel = -1; targets = [];
    afterMove();
  }

  var selCat = document.getElementById('edCat');
  if (selCat) {
    CATS.forEach(function (c) {
      var o = document.createElement('option');
      o.value = c.id; o.textContent = L(c.ar, c.en);
      selCat.appendChild(o);
    });
    selCat.addEventListener('change', function () {
      CATS.forEach(function (c) { if (c.id === selCat.value) cat = c; });
      paintStats();
    });
  }
  document.getElementById('edStart').addEventListener('click', startDrill);
  document.getElementById('edHint').addEventListener('click', function () {
    if (!pos) return;
    var fen = W.fenOf(pos);
    W.tbLookup(fen).then(function (d) {
      if (d && d.moves && d.moves[0] && d.moves[0].uci) {
        var mv = W.parseUci(pos, d.moves[0].uci);
        if (mv) { sel = mv.from; targets = [mv.to]; render(); setMsg(L('تلميح القاعدة: ', 'Tablebase hint: ') + d.moves[0].san); return; }
      }
      W.ensureSf().then(function (sf) { return sf ? sf.best(fen, 240) : null; }).then(function (u) {
        var mv = W.parseUci(pos, u);
        if (mv) { sel = mv.from; targets = [mv.to]; render(); setMsg(L('تلميح المحرك.', 'Engine hint.')); }
      });
    });
  });
  W.bindBoard(boardEl, function () { return pos; }, onSquare);
  Array.prototype.forEach.call(document.querySelectorAll('[data-edpromo]'), function (btn) {
    btn.addEventListener('click', function () {
      if (!pending) return;
      var promo = btn.getAttribute('data-edpromo'), mv = null, i;
      for (i = 0; i < pending.length; i++) if (pending[i].promo === promo) mv = pending[i];
      pending = null;
      document.getElementById('edPromo').hidden = true;
      if (!mv) return;
      pos = C.makeMove(pos, mv);
      moves++;
      sel = -1; targets = [];
      afterMove();
    });
  });

  paintStats();
  setMsg(L('اختر فئة ثم ابدأ تمريناً عشوائياً. المواقف تُتحقق بمحرك القواعد ثم بقاعدة النهايات.', 'Choose a category, then start a random drill. Positions are checked with the rules engine and the tablebase.'));

  window.__endgameDrills = {
    cats: CATS.map(function (c) { return c.id; }),
    start: startDrill,
    generateOnce: generateOnce,
    isLegalFen: W.isLegalFen,
    state: function () { return { cat: cat.id, fen: pos ? W.fenOf(pos) : '', moves: moves, over: over, goal: goal }; }
  };
})();

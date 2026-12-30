/* notation.js — read, write, and square-name notation trainer. */
(function () {
  'use strict';
  var C = window.Chess, W = window.Wave5;
  if (!C || !W || !document.getElementById('ntRoot')) return;
  var L = W.L;

  var FILES = 'abcdefgh';
  var mode = 'read';
  var running = false;
  var left = 60;
  var timer = null;
  var score = 0, attempts = 0, streak = 0;
  var lock = false;
  var pool = [];
  var cur = null;
  var writePos = null, writeBoard = null, writeSel = -1, writeTargets = [], writePending = null;
  var animTimer = null;

  var elTime = document.getElementById('ntTime');
  var elScore = document.getElementById('ntScore');
  var elStreak = document.getElementById('ntStreak');
  var elBest = document.getElementById('ntBest');
  var elMsg = document.getElementById('ntMsg');
  var elTarget = document.getElementById('ntTarget');
  var elStart = document.getElementById('ntStart');
  var elOver = document.getElementById('ntOver');
  var elInput = document.getElementById('ntSan');
  var elSubmit = document.getElementById('ntSubmit');
  var elPicks = document.getElementById('ntPicks');
  var elSqIn = document.getElementById('ntSq');
  var readBoardEl = document.getElementById('ntBoard');
  var writeRoot = document.getElementById('ntWrite');
  var readBoard = new C.Board(readBoardEl, { silent: true });
  var writeBoardEl = document.getElementById('ntWriteBoard');
  if (writeBoardEl) writeBoard = new C.Board(writeBoardEl, { silent: true });

  function bestKey() { return 'sc_notation_' + mode; }
  function best() { return parseInt(W.storeGet(bestKey(), '0'), 10) || 0; }
  function setBest(n) { if (n > best()) W.storeSet(bestKey(), String(n)); }

  function uciMove(pos, s) {
    return W.parseUci(pos, s);
  }

  function addItem(pos, mv, source) {
    var san = W.toSan(pos, mv);
    if (!san) return;
    pool.push({
      fen: W.fenOf(pos),
      from: mv.from,
      to: mv.to,
      promo: mv.promo || null,
      castle: mv.castle || null,
      san: san,
      source: source
    });
  }

  function loadPuzzles() {
    var list = window.Puzzles || [];
    var i, p, pos, mv, line, k;
    for (i = 0; i < list.length; i++) {
      p = list[i];
      try {
        pos = C.parseFEN(p.fen);
        line = String(p.moves || '').trim().split(/\s+/);
        for (k = 0; k < line.length; k++) {
          mv = uciMove(pos, line[k]);
          if (!mv) break;
          if (k > 0) addItem(pos, mv, 'puzzle');
          pos = C.makeMove(pos, mv);
        }
      } catch (e) {}
    }
  }

  function loadGames() {
    var games = window.LEGENDS || [];
    if (!window.PGNLib) return;
    var i, g, loaded, k;
    for (i = 0; i < games.length; i++) {
      g = games[i];
      if (!g || !g.pgn) continue;
      var split = window.PGNLib.splitGames(g.pgn);
      if (!split.length) continue;
      loaded = window.PGNLib.load(split[0]);
      if (!loaded || loaded.error || !loaded.moves) continue;
      for (k = 0; k < loaded.moves.length; k++) {
        var pos = loaded.positions[k];
        var mv = W.parseSan(pos, loaded.moves[k].san);
        if (mv) addItem(pos, mv, 'game');
      }
    }
  }

  function paintStats() {
    if (elTime) elTime.textContent = String(left);
    if (elScore) elScore.textContent = String(score);
    if (elStreak) elStreak.textContent = String(streak);
    if (elBest) elBest.textContent = String(best());
  }
  function setMsg(t, kind) {
    if (!elMsg) return;
    elMsg.textContent = t || '';
    elMsg.className = 'w5-msg' + (kind ? ' ' + kind : '');
  }

  function pick() {
    if (!pool.length) return null;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function showRead() {
    var pos = C.parseFEN(cur.fen);
    readBoard.render(pos, { lastFrom: cur.from, lastTo: cur.to });
    var next = C.makeMove(pos, { from: cur.from, to: cur.to, promo: cur.promo, castle: cur.castle });
    clearTimeout(animTimer);
    animTimer = setTimeout(function () {
      readBoard.render(next, { lastFrom: cur.from, lastTo: cur.to });
    }, 280);
    if (elTarget) elTarget.textContent = L('ما التدوين الصحيح لهذه النقلة؟', 'What is the correct notation for this move?');
    fillPicks();
  }

  function fillPicks() {
    if (!elPicks) return;
    elPicks.innerHTML = '';
    if (mode !== 'read' || !cur) return;
    var pos = C.parseFEN(cur.fen);
    var legal = C.legalMoves(pos);
    var opts = [cur.san];
    var guard = 0;
    while (opts.length < 4 && guard++ < 40 && legal.length) {
      var mv = legal[Math.floor(Math.random() * legal.length)];
      var san = W.toSan(pos, mv);
      if (opts.indexOf(san) < 0) opts.push(san);
    }
    opts.sort(function () { return Math.random() - 0.5; });
    opts.forEach(function (san) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = san;
      b.addEventListener('click', function () { checkSan(san); });
      elPicks.appendChild(b);
    });
  }

  function showWrite() {
    writePos = C.parseFEN(cur.fen);
    writeSel = -1; writeTargets = []; writePending = null;
    writeBoard.setFlip(writePos.turn === 'b');
    writeBoard.render(writePos, {});
    if (elTarget) elTarget.textContent = cur.san;
  }

  function showSquare() {
    var sq = Math.floor(Math.random() * 64);
    cur = { sq: sq, name: C.sqName(sq) };
    var pos = C.parseFEN(C.START);
    var i;
    for (i = 0; i < 64; i++) pos.b[i] = null;
    pos.b[sq] = { t: 'p', c: 'w' };
    pos.b[4] = { t: 'k', c: 'w' };
    pos.b[60] = { t: 'k', c: 'b' };
    readBoard.render(pos, { hint: sq, sel: sq });
    if (elTarget) elTarget.textContent = L('سمِّ المربع المظلَّل', 'Name the highlighted square');
  }

  function nextRound() {
    if (!running) return;
    lock = false;
    if (mode === 'square') { showSquare(); return; }
    cur = pick();
    if (!cur) { setMsg(L('لا توجد نقلات صالحة في البيانات.', 'No valid moves were found in the data.'), 'bad'); return; }
    if (mode === 'read') showRead();
    else showWrite();
    if (elInput) elInput.value = '';
    if (elSqIn) elSqIn.value = '';
  }

  function good() {
    score++; streak++; attempts++;
    setBest(score);
    paintStats();
    setMsg(L('إجابة صحيحة.', 'Correct.'), 'good');
    setTimeout(nextRound, 420);
  }
  function bad(expect) {
    streak = 0; attempts++;
    paintStats();
    setMsg(L('غير صحيح. الجواب: ', 'Incorrect. Answer: ') + expect, 'bad');
    setTimeout(nextRound, 900);
  }

  function checkSan(raw) {
    if (!running || lock || mode !== 'read' || !cur) return;
    lock = true;
    var pos = C.parseFEN(cur.fen);
    var mv = W.parseSan(pos, raw);
    if (mv && mv.from === cur.from && mv.to === cur.to && (mv.promo || null) === (cur.promo || null)) good();
    else if (W.sanEqual(raw, cur.san)) good();
    else bad(cur.san);
  }

  function checkSquare(raw) {
    if (!running || lock || mode !== 'square' || !cur) return;
    lock = true;
    var s = String(raw || '').trim().toLowerCase();
    if (s === cur.name) good();
    else bad(cur.name);
  }

  function finish() {
    running = false;
    clearInterval(timer); timer = null;
    setBest(score);
    paintStats();
    if (elStart) elStart.textContent = L('ابدأ من جديد', 'Start again');
    if (elOver) {
      elOver.hidden = false;
      elOver.innerHTML = '<b>' + L('انتهت الجولة.', 'Round over.') + '</b><br>' +
        L('النقاط: ', 'Score: ') + '<b>' + score + '</b> · ' +
        L('أفضل نتيجة: ', 'Personal best: ') + '<b>' + best() + '</b>';
    }
  }

  function start() {
    score = 0; attempts = 0; streak = 0; left = 60; running = true;
    if (elOver) elOver.hidden = true;
    if (elStart) elStart.textContent = L('إيقاف', 'Stop');
    paintStats();
    setMsg(L('الجولة بدأت. لديك ستون ثانية.', 'Round started. You have sixty seconds.'));
    nextRound();
    clearInterval(timer);
    timer = setInterval(function () {
      left--;
      paintStats();
      if (left <= 0) finish();
    }, 1000);
  }

  function applyWrite(mv) {
    var expect = W.parseSan(writePos, cur.san);
    writePos = C.makeMove(writePos, mv);
    writeBoard.render(writePos, { lastFrom: mv.from, lastTo: mv.to });
    lock = true;
    if (expect && expect.from === mv.from && expect.to === mv.to && (expect.promo || null) === (mv.promo || null)) good();
    else bad(cur.san);
  }

  function onWriteSquare(k) {
    if (!running || lock || mode !== 'write' || !writePos) return;
    if (writePending) return;
    if (writeSel < 0) {
      var pce = writePos.b[k];
      if (!pce || pce.c !== writePos.turn) return;
      writeSel = k;
      writeTargets = C.legalMoves(writePos).filter(function (m) { return m.from === k; }).map(function (m) { return m.to; });
      writeBoard.render(writePos, { sel: writeSel, targets: writeTargets });
      return;
    }
    if (k === writeSel) { writeSel = -1; writeTargets = []; writeBoard.render(writePos, {}); return; }
    var picked = W.pickMove(writePos, writeSel, k);
    if (!picked) { writeSel = -1; writeTargets = []; writeBoard.render(writePos, {}); return; }
    if (picked.length) {
      writePending = picked;
      var box = document.getElementById('ntPromo');
      if (box) box.hidden = false;
      return;
    }
    applyWrite(picked);
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-ntmode]'), function (btn) {
    btn.addEventListener('click', function () {
      if (running) finish();
      mode = btn.getAttribute('data-ntmode');
      Array.prototype.forEach.call(document.querySelectorAll('[data-ntmode]'), function (b) {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      document.getElementById('ntReadUi').hidden = mode !== 'read';
      document.getElementById('ntWriteUi').hidden = mode !== 'write';
      document.getElementById('ntSqUi').hidden = mode !== 'square';
      paintStats();
    });
  });

  if (elStart) elStart.addEventListener('click', function () { if (running) finish(); else start(); });
  if (elSubmit) elSubmit.addEventListener('click', function () { checkSan(elInput && elInput.value); });
  if (elInput) elInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') checkSan(elInput.value); });
  var sqBtn = document.getElementById('ntSqGo');
  if (sqBtn) sqBtn.addEventListener('click', function () { checkSquare(elSqIn && elSqIn.value); });
  if (elSqIn) elSqIn.addEventListener('keydown', function (e) { if (e.key === 'Enter') checkSquare(elSqIn.value); });
  if (writeBoardEl) W.bindBoard(writeBoardEl, function () { return writePos; }, onWriteSquare);
  Array.prototype.forEach.call(document.querySelectorAll('[data-ntpromo]'), function (btn) {
    btn.addEventListener('click', function () {
      if (!writePending) return;
      var promo = btn.getAttribute('data-ntpromo');
      var mv = null, i;
      for (i = 0; i < writePending.length; i++) if (writePending[i].promo === promo) mv = writePending[i];
      writePending = null;
      var box = document.getElementById('ntPromo');
      if (box) box.hidden = true;
      if (mv) applyWrite(mv);
    });
  });

  loadPuzzles();
  loadGames();
  paintStats();
  setMsg(L('اختر الوضع ثم اضغط ابدأ. النقلات مأخوذة من ألغاز ومباريات الموقع بعد التحقق بمحرك القواعد.', 'Choose a mode, then press Start. Moves come from site puzzles and games after rules-engine checks.'));

  window.__notation = {
    poolSize: pool.length,
    start: start,
    state: function () { return { mode: mode, score: score, running: running, cur: cur, left: left }; },
    answerSan: function (s) { checkSan(s); },
    answerSq: function (s) { checkSquare(s); },
    playWrite: function (from, to, promo) {
      var mv = W.parseUci(writePos, C.sqName(from) + C.sqName(to) + (promo || ''));
      if (mv) applyWrite(mv);
    }
  };
})();

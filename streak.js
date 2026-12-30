/* streak.js — 3-minute rush, survival, and one-life streak using validated site puzzles. */
(function () {
  'use strict';
  var C = window.Chess;
  var root = document.getElementById('streakRoot');
  if (!C || !root || !window.Puzzles || !window.Puzzles.length) return;

  var EN = (document.documentElement.getAttribute('data-force-lang') === 'en') ||
    /^\/(?:shatranj\/)?en(\/|$)/.test(location.pathname) ||
    (document.documentElement.lang || '').slice(0, 2) === 'en';
  function L(ar, en) { return EN ? en : ar; }

  function uciMove(pos, s) {
    if (!s || s.length < 4) return null;
    var from = C.sqIndex(s.slice(0, 2));
    var to = C.sqIndex(s.slice(2, 4));
    var promo = s.length > 4 ? s[4] : null;
    var legal = C.legalMoves(pos);
    for (var i = 0; i < legal.length; i++) {
      if (legal[i].from === from && legal[i].to === to) {
        if (promo && legal[i].promo && legal[i].promo !== promo) continue;
        if (promo && !legal[i].promo) continue;
        return legal[i];
      }
    }
    return null;
  }

  function validatePuzzle(p) {
    try {
      if (!p || !p.fen || !p.moves) return false;
      var pos = C.parseFEN(p.fen);
      if (!pos || !pos.b) return false;
      var mv = String(p.moves).trim().split(/\s+/);
      if (mv.length < 2) return false;
      for (var i = 0; i < mv.length; i++) {
        var m = uciMove(pos, mv[i]);
        if (!m) return false;
        pos = C.makeMove(pos, m);
      }
      return true;
    } catch (e) {
      return false;
    }
  }

  var POOL = window.Puzzles.filter(validatePuzzle).slice().sort(function (a, b) {
    return (a.rating || 0) - (b.rating || 0);
  });
  if (!POOL.length) return;

  var pp = new C.PuzzlePlayer(root, POOL);
  pp.recordSolved = function () {};
  pp.celebrate = function () {};

  var mode = 'rush';
  var running = false;
  var score = 0;
  var combo = 0;
  var lives = 3;
  var left = 180;
  var timer = null;
  var lockUntil = 0;
  var used = {};
  var cursor = 0;

  var elTime = document.getElementById('stTime');
  var elScore = document.getElementById('stScore');
  var elLives = document.getElementById('stLives');
  var elCombo = document.getElementById('stCombo');
  var elBest = document.getElementById('stBest');
  var elMsg = document.getElementById('stMsg');
  var elStart = document.getElementById('stStart');
  var elOver = document.getElementById('stOver');
  var elSol = document.getElementById('stSol');

  function maxLives() { return mode === 'streak' ? 1 : 3; }
  function bestKey() { return 'sc_streak_' + mode; }
  function best() {
    try { return parseInt(localStorage.getItem(bestKey()) || '0', 10) || 0; } catch (e) { return 0; }
  }
  function setBest(n) {
    try { if (n > best()) localStorage.setItem(bestKey(), String(n)); } catch (e) {}
  }
  function hearts() {
    var n = maxLives();
    var s = '';
    for (var i = 0; i < n; i++) s += i < lives ? '♥' : '♡';
    return s;
  }
  function paint() {
    if (elTime) {
      elTime.textContent = mode === 'rush' ? String(left) : '—';
      elTime.parentNode.classList.toggle('low', mode === 'rush' && running && left <= 15);
    }
    if (elScore) elScore.textContent = String(score);
    if (elLives) elLives.textContent = hearts();
    if (elCombo) elCombo.textContent = String(combo);
    if (elBest) elBest.textContent = String(best());
  }
  function setMsg(t) { if (elMsg) elMsg.textContent = t || ''; }

  function pickPuzzle() {
    var ratingCap = 900 + score * 35;
    var windowed = POOL.filter(function (p) {
      return !used[p.id] && (p.rating || 1200) <= ratingCap + 180;
    });
    if (!windowed.length) {
      used = {};
      windowed = POOL.slice();
    }
    var idx = Math.min(windowed.length - 1, Math.floor(windowed.length * Math.min(0.92, 0.18 + score * 0.03)));
    var span = Math.max(1, Math.floor(windowed.length * 0.12));
    var from = Math.max(0, idx - span);
    var choice = windowed[from + Math.floor(Math.random() * Math.min(span * 2, windowed.length - from))];
    used[choice.id] = 1;
    cursor++;
    return choice;
  }

  function loadNext() {
    if (!running) return;
    pp.locked = false;
    pp.load(pickPuzzle());
    if (elSol) { elSol.hidden = true; elSol.textContent = ''; }
  }

  function replaySolution(done) {
    var puzzle = pp.puzzle;
    if (!puzzle) { done(); return; }
    pp.locked = true;
    var pos = C.parseFEN(puzzle.fen);
    var line = puzzle.moves;
    var i = 0;
    function step() {
      if (i >= line.length) {
        setTimeout(done, 420);
        return;
      }
      var mv = uciMove(pos, line[i]);
      if (!mv) { done(); return; }
      pos = C.makeMove(pos, mv);
      pp.pos = pos;
      pp.lastMove = { from: mv.from, to: mv.to };
      pp.paint();
      i++;
      setTimeout(step, 380);
    }
    if (elSol) {
      elSol.hidden = false;
      elSol.textContent = L('إعادة الحل: ', 'Solution replay: ') + line.join(' ');
    }
    step();
  }

  function finish(why) {
    running = false;
    clearInterval(timer);
    timer = null;
    pp.locked = true;
    setBest(score);
    paint();
    if (elStart) elStart.textContent = L('ابدأ من جديد', 'Start again');
    if (elOver) {
      elOver.hidden = false;
      elOver.innerHTML = '<b>' + why + '</b><br>' +
        L('الألغاز المحلولة: ', 'Puzzles solved: ') + '<b>' + score + '</b> · ' +
        L('أفضل نتيجة: ', 'Personal best: ') + '<b>' + best() + '</b>';
    }
    setMsg('');
  }

  function start() {
    score = 0; combo = 0; lives = maxLives(); left = 180; used = {}; cursor = 0;
    running = true; lockUntil = 0;
    if (elOver) elOver.hidden = true;
    if (elStart) elStart.textContent = L('إيقاف', 'Stop');
    paint();
    setMsg(mode === 'rush'
      ? L('ثلاث دقائق وثلاث محاولات. الصعوبة ترتفع مع كل حل.', 'Three minutes and three lives. Difficulty rises with every solve.')
      : mode === 'survival'
        ? L('بلا ساعة. ثلاث محاولات وصعوبة متدرجة.', 'No clock. Three lives and rising difficulty.')
        : L('حياة واحدة. أي خطأ ينهي الجولة.', 'One life. Any mistake ends the run.'));
    loadNext();
    clearInterval(timer);
    if (mode === 'rush') {
      timer = setInterval(function () {
        left--;
        paint();
        if (left <= 0) finish(L('انتهى الوقت.', 'Time is up.'));
      }, 1000);
    }
  }

  var origStatus = pp.setStatus;
  pp.setStatus = function (key, kind, suffix) {
    origStatus.call(pp, key, kind, suffix);
    if (!running) return;
    if (key === 'puzzleSolved' && Date.now() > lockUntil) {
      lockUntil = Date.now() + 350;
      score++; combo++;
      paint();
      setMsg(L('حل صحيح. اللغز التالي.', 'Correct. Next puzzle.'));
      setTimeout(function () { if (running) loadNext(); }, 280);
    } else if (key === 'puzzleWrong') {
      lives--; combo = 0; paint();
      replaySolution(function () {
        if (!running) return;
        if (lives <= 0) {
          finish(mode === 'streak' ? L('انتهت السلسلة.', 'The streak is over.') : L('نفدت المحاولات.', 'No lives left.'));
        } else {
          setMsg(L('نقلة غير صحيحة. تبقّى ', 'Incorrect move. Lives left: ') + lives);
          loadNext();
        }
      });
    }
  };

  Array.prototype.forEach.call(document.querySelectorAll('[data-stmode]'), function (btn) {
    btn.addEventListener('click', function () {
      if (running) finish(L('أُوقفت الجولة.', 'Round stopped.'));
      mode = btn.getAttribute('data-stmode');
      Array.prototype.forEach.call(document.querySelectorAll('[data-stmode]'), function (b) {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      lives = maxLives();
      paint();
    });
  });
  if (elStart) {
    elStart.addEventListener('click', function () {
      if (running) { finish(L('أُوقفت الجولة.', 'Round stopped.')); return; }
      start();
    });
  }

  lives = 3;
  paint();
  if (elOver) elOver.hidden = true;
  setMsg(L('اختر الوضع ثم اضغط ابدأ. الألغاز مأخوذة من مجموعة الموقع بعد التحقق من قانونية النقلات.', 'Choose a mode, then press Start. Puzzles come from the site set after legal-move checks.'));
  window.__streak = {
    poolSize: POOL.length,
    validatePuzzle: validatePuzzle,
    state: function () { return { mode: mode, score: score, lives: lives, left: left, running: running, combo: combo }; }
  };
})();

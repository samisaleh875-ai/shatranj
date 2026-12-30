/* vision.js — Board vision, square colour, and knight-path trainer. */
(function () {
  'use strict';
  var EN = (document.documentElement.getAttribute('data-force-lang') === 'en') ||
    /^\/(?:shatranj\/)?en(\/|$)/.test(location.pathname) ||
    (document.documentElement.lang || '').slice(0, 2) === 'en';
  function L(ar, en) { return EN ? en : ar; }

  var FILES = 'abcdefgh';
  var boardEl = document.getElementById('vBoard');
  if (!boardEl) return;

  var mode = 'coords';
  var duration = 30;
  var perspective = 'white';
  var showLabs = true;
  var running = false;
  var left = 0;
  var timer = null;
  var score = 0;
  var attempts = 0;
  var streak = 0;
  var target = '';
  var colorSq = '';
  var knight = { from: '', to: '', at: '', moves: 0, min: 0, path: [] };
  var lock = false;

  var elTime = document.getElementById('vTime');
  var elScore = document.getElementById('vScore');
  var elAcc = document.getElementById('vAcc');
  var elStreak = document.getElementById('vStreak');
  var elBest = document.getElementById('vBest');
  var elTarget = document.getElementById('vTarget');
  var elMsg = document.getElementById('vMsg');
  var elStart = document.getElementById('vStart');
  var elOver = document.getElementById('vOver');
  var colorBox = document.getElementById('vColorBox');
  var knightBox = document.getElementById('vKnightBox');

  function sqName(f, r) { return FILES[f] + String(r); }
  function parseSq(name) {
    return { f: FILES.indexOf(name[0]), r: parseInt(name[1], 10) };
  }
  function isDark(name) {
    var s = parseSq(name);
    return ((s.f + s.r) % 2) === 1;
  }
  function allSquares() {
    var out = [];
    for (var r = 1; r <= 8; r++) for (var f = 0; f < 8; f++) out.push(sqName(f, r));
    return out;
  }
  function randSq(except) {
    var pool = allSquares().filter(function (s) { return s !== except; });
    return pool[Math.floor(Math.random() * pool.length)];
  }
  function knightMoves(name) {
    var s = parseSq(name);
    var d = [[1, 2], [1, -2], [-1, 2], [-1, -2], [2, 1], [2, -1], [-2, 1], [-2, -1]];
    var out = [];
    for (var i = 0; i < d.length; i++) {
      var f = s.f + d[i][0], r = s.r + d[i][1];
      if (f >= 0 && f < 8 && r >= 1 && r <= 8) out.push(sqName(f, r));
    }
    return out;
  }
  function knightDist(a, b) {
    if (a === b) return 0;
    var q = [[a, 0]], seen = {};
    seen[a] = 1;
    while (q.length) {
      var cur = q.shift();
      var nxt = knightMoves(cur[0]);
      for (var i = 0; i < nxt.length; i++) {
        if (seen[nxt[i]]) continue;
        if (nxt[i] === b) return cur[1] + 1;
        seen[nxt[i]] = 1;
        q.push([nxt[i], cur[1] + 1]);
      }
    }
    return 6;
  }
  function bestKey() {
    return 'sc_vision_' + mode + (mode === 'coords' ? '_' + duration : '');
  }
  function best() {
    try { return parseInt(localStorage.getItem(bestKey()) || '0', 10) || 0; } catch (e) { return 0; }
  }
  function setBest(n) {
    try { if (n > best()) localStorage.setItem(bestKey(), String(n)); } catch (e) {}
  }
  function acc() {
    if (!attempts) return 100;
    return Math.round((score / attempts) * 100);
  }
  function paintStats() {
    if (elTime) {
      if (mode === 'coords' && running) elTime.textContent = String(left);
      else if (mode === 'coords') elTime.textContent = String(duration);
      else elTime.textContent = '—';
      elTime.parentNode.classList.toggle('low', mode === 'coords' && running && left <= 5);
    }
    if (elScore) elScore.textContent = String(score);
    if (elAcc) elAcc.textContent = acc() + '%';
    if (elStreak) elStreak.textContent = String(streak);
    if (elBest) elBest.textContent = String(best());
  }
  function setMsg(text, kind) {
    if (!elMsg) return;
    elMsg.textContent = text || '';
    elMsg.className = 'w4-msg' + (kind ? ' ' + kind : '');
  }
  function flipped() {
    if (perspective === 'black') return true;
    if (perspective === 'random') return Math.random() < 0.5;
    return false;
  }
  var boardFlip = false;

  function buildBoard() {
    boardEl.innerHTML = '';
    boardEl.classList.toggle('hide-labs', !showLabs);
    boardEl.classList.remove('dimmed', 'hidden-board');
    var squares = [];
    for (var j = 0; j < 64; j++) {
      var i = boardFlip ? (63 - j) : j;
      var f = i % 8, r = 8 - Math.floor(i / 8);
      var name = sqName(f, r);
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.sq = name;
      btn.className = ((f + r) % 2 === 1) ? 'dark' : 'light';
      btn.setAttribute('aria-label', name);
      var vrow = Math.floor(j / 8), vcol = j % 8;
      if (vrow === 7) {
        var cf = document.createElement('span');
        cf.className = 'lab f'; cf.textContent = FILES[f];
        btn.appendChild(cf);
      }
      if (vcol === 0) {
        var cr = document.createElement('span');
        cr.className = 'lab r'; cr.textContent = String(r);
        btn.appendChild(cr);
      }
      boardEl.appendChild(btn);
      squares.push(btn);
    }
    paintPieces();
  }

  function btnOf(name) {
    return boardEl.querySelector('[data-sq="' + name + '"]');
  }
  function clearMarks() {
    Array.prototype.forEach.call(boardEl.querySelectorAll('button'), function (b) {
      b.classList.remove('flash', 'ok', 'no', 'start', 'goal', 'path');
    });
  }
  function paintPieces() {
    Array.prototype.forEach.call(boardEl.querySelectorAll('.pc'), function (n) { n.remove(); });
    if (mode !== 'knight') return;
    var at = btnOf(knight.at);
    var goal = btnOf(knight.to);
    if (at) {
      var pc = document.createElement('span');
      pc.className = 'pc';
      pc.textContent = '\u265E';
      at.appendChild(pc);
      at.classList.add('start');
    }
    if (goal) goal.classList.add('goal');
    knight.path.forEach(function (sq) {
      var b = btnOf(sq);
      if (b) b.classList.add('path');
    });
  }

  function nextCoords() {
    target = randSq(target);
    if (elTarget) elTarget.textContent = target;
    clearMarks();
    var b = btnOf(target);
    if (b) b.classList.add('flash');
    setMsg(L('اضغط المربع المطلوب بأسرع ما يمكن.', 'Tap the named square as fast as you can.'));
  }

  function nextColor() {
    colorSq = randSq(colorSq);
    if (elTarget) elTarget.textContent = colorSq;
    boardEl.classList.add('dimmed');
    setMsg(L('حدّد لون المربع من دون الاعتماد على الرسم.', 'Name the square colour without relying on the drawing.'));
  }

  function nextKnight() {
    var from = randSq();
    var to = randSq(from);
    var guard = 0;
    while ((knightDist(from, to) < 2 || knightDist(from, to) > 4) && guard++ < 40) {
      from = randSq();
      to = randSq(from);
    }
    knight = { from: from, to: to, at: from, moves: 0, min: knightDist(from, to), path: [from] };
    if (elTarget) elTarget.textContent = from + ' → ' + to;
    if (knightBox) {
      knightBox.hidden = false;
      knightBox.textContent = L(
        'الحد الأدنى: ' + knight.min + ' نقلة. انقل الحصان إلى الهدف.',
        'Minimum: ' + knight.min + ' moves. Guide the knight to the target.'
      );
    }
    clearMarks();
    paintPieces();
    setMsg(L('اضغط مربعات قفزات الحصان القانونية.', 'Tap legal knight jumps.'));
  }

  function nextPrompt() {
    lock = false;
    if (mode === 'coords') nextCoords();
    else if (mode === 'color') nextColor();
    else nextKnight();
  }

  function finish(why) {
    running = false;
    clearInterval(timer);
    timer = null;
    lock = true;
    setBest(score);
    paintStats();
    if (elStart) elStart.textContent = L('ابدأ من جديد', 'Start again');
    if (elOver) {
      elOver.hidden = false;
      elOver.innerHTML = '<b>' + why + '</b><br>' +
        L('النتيجة: ', 'Score: ') + '<b>' + score + '</b> · ' +
        L('الدقة: ', 'Accuracy: ') + '<b>' + acc() + '%</b> · ' +
        L('أفضل نتيجة: ', 'Personal best: ') + '<b>' + best() + '</b>';
    }
    setMsg('');
    boardEl.classList.remove('dimmed');
  }

  function start() {
    boardFlip = flipped();
    buildBoard();
    score = 0; attempts = 0; streak = 0; running = true; lock = false;
    if (elOver) elOver.hidden = true;
    if (elStart) elStart.textContent = L('إيقاف', 'Stop');
    if (mode === 'coords') {
      left = duration;
      clearInterval(timer);
      timer = setInterval(function () {
        left--;
        paintStats();
        if (left <= 0) finish(L('انتهى الوقت.', 'Time is up.'));
      }, 1000);
    }
    paintStats();
    nextPrompt();
  }

  function mark(name, ok) {
    var b = btnOf(name);
    if (!b) return;
    b.classList.add(ok ? 'ok' : 'no');
    setTimeout(function () { if (b) b.classList.remove('ok', 'no'); }, 180);
  }

  function onSquare(name) {
    if (!running || lock) return;
    if (mode === 'coords') {
      attempts++;
      if (name === target) {
        score++; streak++;
        mark(name, true);
        setMsg(L('صحيح.', 'Correct.'), 'good');
        paintStats();
        nextPrompt();
      } else {
        streak = 0;
        mark(name, false);
        setMsg(L('المربع الصحيح هو ', 'The correct square is ') + target + '.', 'bad');
        paintStats();
      }
      return;
    }
    if (mode === 'knight') {
      var legal = knightMoves(knight.at);
      if (legal.indexOf(name) < 0) {
        attempts++; streak = 0;
        mark(name, false);
        setMsg(L('هذه ليست قفزة حصان قانونية.', 'That is not a legal knight jump.'), 'bad');
        paintStats();
        return;
      }
      knight.at = name;
      knight.moves++;
      knight.path.push(name);
      clearMarks();
      paintPieces();
      if (name === knight.to) {
        attempts++;
        if (knight.moves <= knight.min) {
          score++; streak++;
          setMsg(L('وصلت بالحد الأدنى من النقلات.', 'Reached in the minimum number of moves.'), 'good');
        } else {
          streak = 0;
          setMsg(L('وصلت، لكن المسار أطول من الحد الأدنى.', 'Reached, but the path was longer than the minimum.'), 'bad');
        }
        paintStats();
        lock = true;
        setTimeout(nextPrompt, 520);
      } else if (knight.moves >= knight.min + 2) {
        attempts++; streak = 0;
        setMsg(L('تجاوزت الحد الأدنى. جولة جديدة.', 'You went past the minimum. Next round.'), 'bad');
        paintStats();
        lock = true;
        setTimeout(nextPrompt, 520);
      }
    }
  }

  function onColor(choice) {
    if (!running || lock || mode !== 'color') return;
    attempts++;
    var dark = isDark(colorSq);
    var ok = (choice === 'dark' && dark) || (choice === 'light' && !dark);
    if (ok) {
      score++; streak++;
      setMsg(L('صحيح.', 'Correct.'), 'good');
    } else {
      streak = 0;
      setMsg(L('اللون الصحيح: ', 'Correct colour: ') + (dark ? L('غامق', 'dark') : L('فاتح', 'light')), 'bad');
    }
    paintStats();
    nextPrompt();
  }

  boardEl.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('button') : null;
    if (!btn || !btn.dataset.sq) return;
    onSquare(btn.dataset.sq);
  });

  Array.prototype.forEach.call(document.querySelectorAll('[data-vmode]'), function (btn) {
    btn.addEventListener('click', function () {
      if (running) finish(L('أُوقفت الجولة.', 'Round stopped.'));
      mode = btn.getAttribute('data-vmode');
      Array.prototype.forEach.call(document.querySelectorAll('[data-vmode]'), function (b) {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      document.getElementById('vDurWrap').hidden = mode !== 'coords';
      if (colorBox) colorBox.hidden = mode !== 'color';
      if (knightBox) knightBox.hidden = mode !== 'knight';
      paintStats();
      if (elTarget) elTarget.textContent = '—';
      setMsg(L('اختر الوضع ثم اضغط ابدأ.', 'Choose a mode, then press Start.'));
    });
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-vdur]'), function (btn) {
    btn.addEventListener('click', function () {
      duration = parseInt(btn.getAttribute('data-vdur'), 10) || 30;
      Array.prototype.forEach.call(document.querySelectorAll('[data-vdur]'), function (b) {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      paintStats();
    });
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-vpersp]'), function (btn) {
    btn.addEventListener('click', function () {
      perspective = btn.getAttribute('data-vpersp');
      Array.prototype.forEach.call(document.querySelectorAll('[data-vpersp]'), function (b) {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
    });
  });
  var labBtn = document.getElementById('vLabs');
  if (labBtn) {
    labBtn.addEventListener('click', function () {
      showLabs = !showLabs;
      labBtn.setAttribute('aria-pressed', showLabs ? 'true' : 'false');
      boardEl.classList.toggle('hide-labs', !showLabs);
    });
  }
  var lightBtn = document.getElementById('vLight');
  var darkBtn = document.getElementById('vDark');
  if (lightBtn) lightBtn.addEventListener('click', function () { onColor('light'); });
  if (darkBtn) darkBtn.addEventListener('click', function () { onColor('dark'); });
  if (elStart) {
    elStart.addEventListener('click', function () {
      if (running) { finish(L('أُوقفت الجولة.', 'Round stopped.')); return; }
      start();
    });
  }

  if (colorBox) colorBox.hidden = true;
  if (knightBox) knightBox.hidden = true;
  if (elOver) elOver.hidden = true;
  boardFlip = false;
  buildBoard();
  paintStats();
  setMsg(L('اختر الوضع ثم اضغط ابدأ.', 'Choose a mode, then press Start.'));
  window.__vision = {
    isDark: isDark,
    knightDist: knightDist,
    state: function () { return { mode: mode, score: score, running: running, target: target, knight: knight }; }
  };
})();

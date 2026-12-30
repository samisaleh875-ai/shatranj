/* blindfold.js — square colour, piece reach, and mental-move visualisation drills */
(function () {
  'use strict';
  var C = window.Chess;
  var EN = (document.documentElement.lang === 'en') || /^\/(?:shatranj\/)?en(\/|$)/.test(location.pathname);
  function T(ar, en) { return EN ? en : ar; }
  var KEY = 'sc.blindfold.v1';
  var FILES = 'abcdefgh';
  var $ = function (id) { return document.getElementById(id); };

  var mode = 'color';
  var peek = false;
  var score = 0, streak = 0, asked = 0, started = 0, timer = null, left = 60;
  var current = null;
  var stats = load();

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function save() {
    stats.best = Math.max(stats.best || 0, score);
    stats.streak = Math.max(stats.streak || 0, streak);
    try { localStorage.setItem(KEY, JSON.stringify(stats)); } catch (e) {}
  }

  function sqName(i) { return FILES[i % 8] + (8 - Math.floor(i / 8)); }
  function sqIndex(n) { return (8 - parseInt(n[1], 10)) * 8 + FILES.indexOf(n[0]); }
  function isLight(i) { return ((i % 8) + Math.floor(i / 8)) % 2 === 0; }
  function randSq() { return Math.floor(Math.random() * 64); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  function knightAttacks(i) {
    var f = i % 8, r = Math.floor(i / 8), d = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]], out = [];
    d.forEach(function (x) {
      var ff = f + x[0], rr = r + x[1];
      if (ff >= 0 && ff < 8 && rr >= 0 && rr < 8) out.push(rr * 8 + ff);
    });
    return out;
  }
  function slide(i, dirs) {
    var f = i % 8, r = Math.floor(i / 8), out = [];
    dirs.forEach(function (x) {
      var ff = f + x[0], rr = r + x[1];
      while (ff >= 0 && ff < 8 && rr >= 0 && rr < 8) {
        out.push(rr * 8 + ff);
        ff += x[0]; rr += x[1];
      }
    });
    return out;
  }
  function attacks(piece, i) {
    if (piece === 'n') return knightAttacks(i);
    if (piece === 'b') return slide(i, [[1, 1], [1, -1], [-1, 1], [-1, -1]]);
    if (piece === 'r') return slide(i, [[1, 0], [-1, 0], [0, 1], [0, -1]]);
    if (piece === 'q') return slide(i, [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]);
    if (piece === 'k') return slide(i, [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]).filter(function (t) {
      return Math.max(Math.abs((t % 8) - (i % 8)), Math.abs(Math.floor(t / 8) - Math.floor(i / 8))) === 1;
    });
    return [];
  }
  var PIECE_AR = { n: 'الحصان', b: 'الفيل', r: 'الرخ', q: 'الوزير', k: 'الملك' };
  var PIECE_EN = { n: 'Knight', b: 'Bishop', r: 'Rook', q: 'Queen', k: 'King' };
  function pieceName(p) { return EN ? PIECE_EN[p] : PIECE_AR[p]; }

  var LINES = [
    { moves: ['e4', 'e5', 'Nf3', 'Nc6'], ask: 'Nf3', piece: 'n', land: 'f3', check: false },
    { moves: ['e4', 'c5', 'Nf3', 'd6', 'd4'], ask: 'd4', piece: 'p', land: 'd4', check: false },
    { moves: ['d4', 'd5', 'c4', 'e6', 'Nc3'], ask: 'Nc3', piece: 'n', land: 'c3', check: false },
    { moves: ['e4', 'e5', 'Bc4', 'Nc6', 'Qh5'], ask: 'Qh5', piece: 'q', land: 'h5', check: false },
    { moves: ['e4', 'e5', 'Qh5', 'Nc6', 'Bc4', 'Nf6', 'Qxf7#'], ask: 'Qxf7#', piece: 'q', land: 'f7', check: true },
    { moves: ['f3', 'e5', 'g4', 'Qh4#'], ask: 'Qh4#', piece: 'q', land: 'h4', check: true },
    { moves: ['e4', 'e6', 'd4', 'd5', 'Nc3'], ask: 'Nc3', piece: 'n', land: 'c3', check: false },
    { moves: ['c4', 'e5', 'Nc3', 'Nf6', 'Nf3'], ask: 'Nf3', piece: 'n', land: 'f3', check: false }
  ];

  function paintHud() {
    if ($('bfScore')) $('bfScore').textContent = String(score);
    if ($('bfStreak')) $('bfStreak').textContent = String(streak);
    if ($('bfAsked')) $('bfAsked').textContent = String(asked);
    if ($('bfTime')) $('bfTime').textContent = String(left);
    if ($('bfBest')) $('bfBest').textContent = String(stats.best || 0);
  }

  function setMode(m) {
    mode = m;
    Array.prototype.forEach.call(document.querySelectorAll('[data-bf-mode]'), function (b) {
      var on = b.getAttribute('data-bf-mode') === m;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    next();
  }

  function showBoard(fen, marks) {
    var wrap = $('bfBoardWrap'), blank = $('bfBlank'), boardEl = $('bfBoard');
    if (!wrap) return;
    if (!peek) {
      wrap.classList.add('tr-hide');
      if (blank) blank.classList.remove('tr-hide');
      return;
    }
    wrap.classList.remove('tr-hide');
    if (blank) blank.classList.add('tr-hide');
    if (C && boardEl) {
      if (!boardEl._board) boardEl._board = new C.Board(boardEl, { silent: true });
      boardEl._board.render(C.parseFEN(fen || C.START), marks || {});
    }
  }

  function next() {
    asked++;
    current = {};
    var q = $('bfQ'), ans = $('bfAns');
    if (!q || !ans) return;
    ans.innerHTML = '';
    if (mode === 'color') {
      var i = randSq();
      current = { type: 'color', sq: i, light: isLight(i) };
      q.textContent = T('هل المربع ', 'Is ') + sqName(i) + T(' فاتح أم داكن؟', ' light or dark?');
      addBtn(ans, T('فاتح', 'Light'), true);
      addBtn(ans, T('داكن', 'Dark'), false);
      showBoard(C.START, { sel: i });
    } else if (mode === 'attack') {
      var piece = pick(['n', 'b', 'r', 'q', 'k']);
      var from = randSq(), to = randSq();
      if (to === from) to = (to + 1) % 64;
      var reach = attacks(piece, from);
      var kind = Math.random() < 0.5 ? 'yesno' : 'list';
      if (kind === 'yesno') {
        current = { type: 'yesno', ok: reach.indexOf(to) >= 0 };
        q.textContent = T('هل يستطيع ', 'Can a ') + pieceName(piece) + T(' على ', ' on ') + sqName(from) +
          T(' أن يصل إلى ', ' reach ') + sqName(to) + T(' في نقلة واحدة؟', ' in one move?');
        addBtn(ans, T('نعم', 'Yes'), true);
        addBtn(ans, T('لا', 'No'), false);
      } else {
        current = { type: 'list', squares: reach.map(sqName).sort() };
        q.textContent = T('اكتب المربعات التي يهاجمها ', 'Type the squares attacked by a ') + pieceName(piece) +
          T(' على ', ' on ') + sqName(from) + T('، مفصولة بمسافة.', ', separated by spaces.');
        var inp = document.createElement('input');
        inp.type = 'text'; inp.className = 'tr-in'; inp.dir = 'ltr'; inp.autocomplete = 'off';
        inp.setAttribute('aria-label', T('المربعات', 'Squares'));
        var go = document.createElement('button');
        go.type = 'button'; go.className = 'btn'; go.textContent = T('تحقق', 'Check');
        go.addEventListener('click', function () { gradeList(inp.value); });
        ans.appendChild(inp); ans.appendChild(go);
      }
      var fen = emptyFen(piece, from);
      showBoard(fen, { sel: from });
    } else {
      var line = pick(LINES);
      current = { type: 'replay', line: line, want: Math.random() < 0.5 ? 'land' : 'check' };
      q.textContent = T('بعد النقلات: ', 'After the moves: ') + line.moves.join(' ') +
        (current.want === 'land'
          ? T(' — أين تستقر القطعة التي تحركت في النقلة الأخيرة؟', ' — where does the piece from the last move land?')
          : T(' — هل النقلة الأخيرة كش؟', ' — is the last move check?'));
      if (current.want === 'land') {
        var inp2 = document.createElement('input');
        inp2.type = 'text'; inp2.className = 'tr-in'; inp2.dir = 'ltr'; inp2.maxLength = 2;
        inp2.placeholder = 'e4';
        var go2 = document.createElement('button');
        go2.type = 'button'; go2.className = 'btn'; go2.textContent = T('تحقق', 'Check');
        go2.addEventListener('click', function () { gradeLand(inp2.value); });
        ans.appendChild(inp2); ans.appendChild(go2);
      } else {
        addBtn(ans, T('نعم، كش', 'Yes, check'), true);
        addBtn(ans, T('لا', 'No'), false);
      }
      showBoard(replayFen(line.moves), {});
    }
    paintHud();
  }

  function emptyFen(piece, sq) {
    var b = new Array(64).fill(null);
    b[sq] = piece;
    var rows = [], r, f, e, s;
    for (r = 0; r < 8; r++) {
      s = ''; e = 0;
      for (f = 0; f < 8; f++) {
        var p = b[r * 8 + f];
        if (!p) { e++; continue; }
        if (e) { s += e; e = 0; }
        s += p.toUpperCase();
      }
      if (e) s += e;
      rows.push(s);
    }
    return rows.join('/') + ' w - - 0 1';
  }

  function replayFen(sans) {
    if (!C) return C.START;
    var pos = C.parseFEN(C.START), i;
    for (i = 0; i < sans.length; i++) {
      var mv = matchSan(pos, sans[i]);
      if (mv) pos = C.makeMove(pos, mv);
    }
    return fenOf(pos);
  }
  function fenOf(p) {
    var rows = [], r, f, e, s, x;
    for (r = 0; r < 8; r++) {
      s = ''; e = 0;
      for (f = 0; f < 8; f++) {
        x = p.b[r * 8 + f];
        if (!x) { e++; continue; }
        if (e) { s += e; e = 0; }
        s += x.c === 'w' ? x.t.toUpperCase() : x.t;
      }
      if (e) s += e;
      rows.push(s);
    }
    return rows.join('/') + ' ' + p.turn + ' ' + (p.castling || '-') + ' ' + (p.ep != null ? C.sqName(p.ep) : '-') + ' ' + (p.half || 0) + ' ' + (p.full || 1);
  }
  function matchSan(pos, san) {
    san = String(san).replace(/[+#]$/, '');
    var legal = C.legalMoves(pos), i;
    if (san === 'O-O' || san === 'O-O-O') {
      for (i = 0; i < legal.length; i++) if (legal[i].castle === (san === 'O-O' ? 'k' : 'q')) return legal[i];
    }
    var promo = null, mPromo = /=([QRBN])/.exec(san);
    if (mPromo) { promo = mPromo[1].toLowerCase(); san = san.replace(/=[QRBN]/, ''); }
    var dest = san.slice(-2);
    var to = C.sqIndex(dest);
    var cap = san.indexOf('x') >= 0;
    var body = san.replace('x', '');
    var piece = 'p', fileHint = null;
    if (/^[KQRBN]/.test(body)) { piece = body.charAt(0).toLowerCase(); body = body.slice(1); }
    else if (cap) fileHint = body.charAt(0);
    for (i = 0; i < legal.length; i++) {
      var mv = legal[i];
      if (mv.to !== to) continue;
      var pc = pos.b[mv.from];
      if (!pc || pc.t !== piece) continue;
      if (fileHint && C.sqName(mv.from).charAt(0) !== fileHint) continue;
      if (promo && mv.promo !== promo) continue;
      if (!promo && mv.promo) continue;
      return mv;
    }
    return null;
  }

  function addBtn(box, label, value) {
    var b = document.createElement('button');
    b.type = 'button'; b.textContent = label;
    b.addEventListener('click', function () { gradeBool(value); });
    box.appendChild(b);
  }

  function feedback(ok, extra) {
    var fb = $('bfFb');
    if (ok) { score++; streak++; if (fb) { fb.textContent = T('صحيح.', 'Correct.') + (extra ? ' ' + extra : ''); fb.className = 'tr-fb good'; } }
    else { streak = 0; if (fb) { fb.textContent = T('غير صحيح.', 'Not quite.') + (extra ? ' ' + extra : ''); fb.className = 'tr-fb bad'; } }
    save(); paintHud();
    setTimeout(next, 700);
  }

  function gradeBool(v) {
    if (!current) return;
    if (current.type === 'color') feedback(v === current.light, current.light ? T('المربع فاتح.', 'The square is light.') : T('المربع داكن.', 'The square is dark.'));
    else if (current.type === 'yesno') feedback(v === current.ok);
    else if (current.type === 'replay') feedback(v === current.line.check, current.line.check ? T('النقلة كش.', 'It is check.') : T('ليست كشاً.', 'It is not check.'));
  }
  function gradeList(raw) {
    var got = String(raw || '').toLowerCase().trim().split(/[\s,;]+/).filter(Boolean).sort();
    var want = current.squares.slice().sort();
    feedback(got.join(' ') === want.join(' '), T('المربعات: ', 'Squares: ') + want.join(' '));
  }
  function gradeLand(raw) {
    var got = String(raw || '').toLowerCase().trim();
    feedback(got === current.line.land, T('المربع: ', 'Square: ') + current.line.land);
  }

  function startTimer() {
    left = 60; score = 0; streak = 0; asked = 0;
    if (timer) clearInterval(timer);
    timer = setInterval(function () {
      left--;
      paintHud();
      if (left <= 0) {
        clearInterval(timer); timer = null;
        var fb = $('bfFb');
        if (fb) { fb.textContent = T('انتهى الوقت. النتيجة: ', 'Time is up. Score: ') + score; fb.className = 'tr-fb'; }
        save();
      }
    }, 1000);
    next();
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-bf-mode]'), function (b) {
    b.addEventListener('click', function () { setMode(b.getAttribute('data-bf-mode')); });
  });
  var peekBtn = $('bfPeek');
  if (peekBtn) peekBtn.addEventListener('click', function () {
    peek = !peek;
    peekBtn.setAttribute('aria-pressed', peek ? 'true' : 'false');
    peekBtn.textContent = peek ? T('أخفِ الرقعة', 'Hide board') : T('أظهر الرقعة', 'Reveal board');
    next();
    asked--;
  });
  var startBtn = $('bfStart');
  if (startBtn) startBtn.addEventListener('click', startTimer);
  setMode('color');
  paintHud();
})();

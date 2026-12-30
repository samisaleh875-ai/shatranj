/* board-memory.js — flash a position, hide it, then ask visualisation questions with levels. */
(function () {
  'use strict';
  var C = window.Chess, W = window.Wave5;
  if (!C || !W || !document.getElementById('bmRoot')) return;
  var L = W.L;
  var level = 1;
  var pos = null, answer = null, timer = null, score = 0, asked = 0;
  var boardEl = document.getElementById('bmBoard');
  var board = new C.Board(boardEl, { silent: true });
  var wrap = document.getElementById('bmBoardWrap');
  var elMsg = document.getElementById('bmMsg');
  var elQ = document.getElementById('bmQ');
  var elAns = document.getElementById('bmAns');
  var elScore = document.getElementById('bmScore');
  var PIECE_AR = { k: 'الملك', q: 'الوزير', r: 'الرخ', b: 'الفيل', n: 'الحصان', p: 'البيدق' };
  var PIECE_EN = { k: 'king', q: 'queen', r: 'rook', b: 'bishop', n: 'knight', p: 'pawn' };

  function setMsg(t, kind) {
    if (!elMsg) return;
    elMsg.textContent = t || '';
    elMsg.className = 'w5-msg' + (kind ? ' ' + kind : '');
  }
  function randSq() { return Math.floor(Math.random() * 64); }
  function isLight(i) { return ((i % 8) + Math.floor(i / 8)) % 2 === 0; }
  function pieceCount() { return level === 1 ? 4 : level === 2 ? 8 : 12; }
  function showMs() { return level === 1 ? 4000 : level === 2 ? 3000 : 2000; }
  function makePos() {
    var p = C.parseFEN('4k3/8/8/8/8/8/8/4K3 w - - 0 1');
    var i;
    for (i = 0; i < 64; i++) p.b[i] = null;
    p.b[4] = { t: 'k', c: 'b' };
    p.b[60] = { t: 'k', c: 'w' };
    var types = ['q', 'r', 'b', 'n', 'p'];
    var n = pieceCount(), placed = 2, guard = 0;
    while (placed < n + 2 && guard++ < 200) {
      var sq = randSq();
      if (p.b[sq]) continue;
      var t = types[Math.floor(Math.random() * types.length)];
      var r = 8 - Math.floor(sq / 8);
      if (t === 'p' && (r === 1 || r === 8)) continue;
      p.b[sq] = { t: t, c: Math.random() < 0.5 ? 'w' : 'b' };
      placed++;
    }
    return p;
  }
  function occupied() {
    var out = [], i;
    for (i = 0; i < 64; i++) if (pos.b[i]) out.push(i);
    return out;
  }
  function ask() {
    var kinds = level === 1 ? ['piece', 'color'] : ['piece', 'color', 'attack'];
    var kind = kinds[Math.floor(Math.random() * kinds.length)];
    elAns.innerHTML = '';
    if (kind === 'color') {
      var sq = randSq();
      answer = isLight(sq) ? 'light' : 'dark';
      elQ.textContent = L('بعد إخفاء الرقعة: هل المربع ', 'After the board is hidden: is ') + C.sqName(sq) + L(' فاتح أم داكن؟', ' light or dark?');
      addBtn(L('فاتح', 'Light'), 'light');
      addBtn(L('داكن', 'Dark'), 'dark');
    } else if (kind === 'piece') {
      var occ = occupied();
      var at = occ[Math.floor(Math.random() * occ.length)];
      var pc = pos.b[at];
      answer = pc.t;
      elQ.textContent = L('ما القطعة التي كانت على ', 'Which piece stood on ') + C.sqName(at) + L('؟', '?');
      ['k', 'q', 'r', 'b', 'n', 'p'].forEach(function (t) {
        addBtn(L(PIECE_AR[t], PIECE_EN[t]), t);
      });
    } else {
      var from = occupied()[Math.floor(Math.random() * occupied().length)];
      var target = randSq();
      answer = C.attacked(pos.b, target, pos.b[from].c) ? 'yes' : 'no';
      elQ.textContent = L('هل كان المربع ', 'Was ') + C.sqName(target) + L(' مهدداً بلون القطعة على ', ' attacked by the side of the piece on ') + C.sqName(from) + L('؟', '?');
      addBtn(L('نعم', 'Yes'), 'yes');
      addBtn(L('لا', 'No'), 'no');
    }
  }
  function addBtn(label, val) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.addEventListener('click', function () { grade(val); });
    elAns.appendChild(b);
  }
  function grade(val) {
    asked++;
    if (val === answer) { score++; setMsg(L('إجابة صحيحة.', 'Correct.'), 'good'); }
    else setMsg(L('إجابة غير صحيحة.', 'Incorrect.'), 'bad');
    if (elScore) elScore.textContent = String(score) + ' / ' + asked;
    Array.prototype.forEach.call(elAns.querySelectorAll('button'), function (b) { b.disabled = true; });
  }
  function start() {
    clearTimeout(timer);
    pos = makePos();
    wrap.classList.remove('w6-hidden-board');
    board.render(pos, {});
    elQ.textContent = L('احفظ الموقف قبل أن تختفي الرقعة.', 'Memorise the position before the board disappears.');
    elAns.innerHTML = '';
    setMsg('');
    timer = setTimeout(function () {
      wrap.classList.add('w6-hidden-board');
      ask();
    }, showMs());
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-bmlevel]'), function (btn) {
    btn.addEventListener('click', function () {
      level = parseInt(btn.getAttribute('data-bmlevel'), 10) || 1;
      Array.prototype.forEach.call(document.querySelectorAll('[data-bmlevel]'), function (b) {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
    });
  });
  document.getElementById('bmStart').addEventListener('click', start);
  setMsg(L('تدريب التصوّر الحالي يُبقي الرقعة مخفية من البداية. هنا تظهر الرقعة لحظات ثم تُسأل بعد إخفائها.', 'The existing visualisation trainer keeps the board hidden from the start. Here the board appears briefly, then questions follow after it is hidden.'));
  window.__boardMemory = {
    start: start,
    state: function () { return { level: level, score: score, asked: asked, answer: answer }; },
    answer: function (v) { grade(v); }
  };
})();

/* play.js — «العب» على الصفحة الرئيسية: لعب ضد الكمبيوتر في المتصفح.
   يعتمد على engine.js (window.Chess) و ai.js (window.AI). */
(function () {
  'use strict';

  var C = window.Chess;
  var boardEl = document.getElementById('playBoard');
  if (!C || !boardEl) return;

  var GL = { k: '\u265A', q: '\u265B', r: '\u265C', b: '\u265D', n: '\u265E', p: '\u265F' };

  var LEVELS = [
    { id: 'beginner', k: 'lvl_beginner', depth: 1, budget: 30, blunder: 0.60 },
    { id: 'easy', k: 'lvl_easy', depth: 1, budget: 90, blunder: 0.28 },
    { id: 'medium', k: 'lvl_medium', depth: 2, budget: 220, blunder: 0.10 },
    { id: 'hard', k: 'lvl_hard', depth: 3, budget: 550, blunder: 0.02 },
    { id: 'max', k: 'lvl_max', depth: 4, budget: 1100, blunder: 0 }
  ];

  var TABS = [
    { id: 'quick', k: 'play_t', items: [[1, 0], [2, 1], [3, 0], [3, 2], [5, 0], [5, 3], [10, 0], [10, 5], [15, 0], [15, 10], [30, 0], [30, 20]] }
  ];

  var elTabs = document.getElementById('playTabs');
  var elTimes = document.getElementById('playTimes');
  var elLevels = document.getElementById('playLevels');
  var elLevelBox = document.getElementById('levelBox');
  var elCpu = document.getElementById('playCpu');
  var elStatus = document.getElementById('playStatus');
  var elNew = document.getElementById('playNew');
  var elResign = document.getElementById('playResign');
  var elClkTop = document.getElementById('clkTop');
  var elClkBot = document.getElementById('clkBot');
  var elTopT = elClkTop ? elClkTop.querySelector('.clk-t') : null;
  var elBotT = elClkBot ? elClkBot.querySelector('.clk-t') : null;
  var elPromo = document.getElementById('promoBox');

  /* 5 مستويات: 0 مبتدئ … 4 أقوى مستوى. المفتاح الجديد فيه ترحيل لاختيار الزوار القدام. */
  function loadLevel() {
    var v = 2;
    try {
      var nv = localStorage.getItem('sc_play_level_v2');
      if (nv === null) {
        var old = parseInt(localStorage.getItem('sc_play_level'), 10);
        if (old >= 0 && old <= 3) { v = old + 1; localStorage.setItem('sc_play_level_v2', String(v)); }
      } else {
        var x = parseInt(nv, 10); if (x >= 0 && x <= 4) v = x;
      }
    } catch (e) {}
    return v;
  }
  function saveLevel(v) { try { localStorage.setItem('sc_play_level_v2', String(v)); } catch (e) {} }

  var S = {
    pos: null,
    board: new C.Board(boardEl, {}),
    sel: -1,
    targets: [],
    last: null,
    tab: 0,
    tc: [3, 0],
    level: loadLevel(),
    times: { w: 180, b: 180 },
    started: false,
    over: true,
    thinking: false,
    human: 'w',
    lastTick: 0,
    statusKey: 'play_start',
    statusKind: 'info',
    promo: null,
    log: [],
    reps: {}
  };

  function T(k) { return window.T ? window.T(k) : k; }

  /* ---------- engine worker (falls back to the main thread) ---------- */
  var worker = null, workerBroken = false, seq = 0, pending = {};

  function initWorker() {
    if (workerBroken) return;
    try {
      /* ملف worker حقيقي: importScripts داخل Blob بيفشل في بعض المتصفحات */
      worker = new Worker('/engine-worker.js');
      worker.onmessage = function (e) {
        var cb = pending[e.data.id];
        if (cb) { delete pending[e.data.id]; cb(e.data.res); }
      };
      worker.onerror = function () { workerBroken = true; worker = null; };
    } catch (err) {
      worker = null;
      workerBroken = true;
    }
  }

  function askEngine(pos, opts, cb) {
    if (worker) {
      var id = ++seq;
      pending[id] = cb;
      try {
        worker.postMessage({ id: id, pos: pos, opts: opts });
        return;
      } catch (err) {
        workerBroken = true;
        worker = null;
        delete pending[id];
      }
    }
    setTimeout(function () {
      var res;
      try { res = window.AI.choose(pos, opts); } catch (err) { res = { error: String(err) }; }
      cb(res);
    }, 30);
  }

  /* ---------- ui: tabs, time controls, levels ---------- */
  function renderTabs() {
    if (!elTabs) return;
    Array.prototype.forEach.call(elTabs.querySelectorAll('[data-tc]'), function (b) {
      b.setAttribute('aria-pressed', String(+b.dataset.tc === S.tab));
    });
    renderTimes();
  }

  function renderTimes() {
    if (!elTimes) return;
    elTimes.innerHTML = '';
    TABS[S.tab].items.forEach(function (it) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'tcard';
      var est = it[0] * 60 + it[1] * 40;
      var cat = est < 180 ? 'bullet' : est < 480 ? 'blitz' : est < 1500 ? 'rapid' : 'classical';
      b.innerHTML = '<b dir="ltr"></b><span></span>';
      b.firstChild.textContent = it[0] + '+' + it[1];
      b.lastChild.textContent = T('tc_' + cat);
      b.setAttribute('aria-pressed', String(S.tc[0] === it[0] && S.tc[1] === it[1]));
      b.addEventListener('click', function () {
        S.tc = [it[0], it[1]];
        renderTimes();
        try { if (typeof tcText === 'function') tcText(); } catch (e) {}
        newGame();
        scrollBoard(); // على الموبايل الرقعة بتكون تحت: ننزل عليها عشان يشوف إن اللعبة بدأت
      });
      elTimes.appendChild(b);
    });
  }

  function renderLevels() {
    var ln = document.getElementById('lvlNow');
    if (ln) {
      var t1 = T('play_level'), t2 = T(LEVELS[S.level].k);
      /* قبل ما قاموس اللغة يتحمّل، T بترجّع المفتاح نفسه — سيب النص اللي في الصفحة */
      if (t1 && t1 !== 'play_level' && t2 && t2 !== LEVELS[S.level].k) ln.textContent = t1 + ': ' + t2;
    }
    if (!elLevels) return;
    elLevels.innerHTML = '';
    LEVELS.forEach(function (lv, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'tab';
      b.textContent = T(lv.k);
      b.setAttribute('aria-pressed', String(i === S.level));
      b.addEventListener('click', function () {
        S.level = i;
        renderLevels();
        saveLevel(i);
        if (elLevelBox) elLevelBox.hidden = true;
        if (elCpu) elCpu.setAttribute('aria-expanded', 'false');
        newGame(); scrollBoard();
        return;
        if (S.over) setStatus('play_start', 'info'); else setStatus(S.pos.turn === S.human ? 'play_turn' : 'play_thinking', 'info');
      });
      elLevels.appendChild(b);
    });
  }

  function fmt(t) {
    if (t < 0) t = 0;
    var m = Math.floor(t / 60), s = Math.floor(t % 60);
    return m + ':' + (s < 10 ? '0' + s : s);
  }

  function renderClocks() {
    if (elTopT) elTopT.textContent = fmt(S.times.b);
    if (elBotT) elBotT.textContent = fmt(S.times.w);
    if (elClkTop) {
      elClkTop.classList.toggle('active', !S.over && S.started && S.pos.turn === 'b');
      elClkTop.classList.toggle('low', S.times.b < 30);
    }
    if (elClkBot) {
      elClkBot.classList.toggle('active', !S.over && S.started && S.pos.turn === 'w');
      elClkBot.classList.toggle('low', S.times.w < 30);
    }
  }

  function setStatus(key, kind) {
    S.statusKey = key;
    S.statusKind = kind || 'info';
    if (elStatus) {
      elStatus.textContent = T(key);
      elStatus.className = 'status ' + S.statusKind;
    }
  }

  /* ---------- board drawing ---------- */
  function posKey(pos) {
    var s = '', i, p;
    for (i = 0; i < 64; i++) {
      p = pos.b[i];
      s += p ? (p.c === 'w' ? p.t.toUpperCase() : p.t) : '.';
    }
    return s + pos.turn + pos.castling + pos.ep;
  }

  function draw() {
    var marks = {
      sel: S.sel,
      targets: S.targets,
      lastFrom: S.last ? S.last.from : -1,
      lastTo: S.last ? S.last.to : -1
    };
    if (S.pos && C.inCheck(S.pos)) marks.check = C.kingSquare(S.pos.b, S.pos.turn);
    S.board.render(S.pos, marks);
  }

  /* ---------- readable move history ---------- */
  var elMoveList = document.getElementById('playMoveList');
  function renderMoveList() {
    if (!elMoveList) return;
    elMoveList.textContent = '';
    if (!S.log.length) {
      var empty = document.createElement('li');
      empty.className = 'muted';
      var emptyText = T('play_no_moves');
      if (!emptyText || emptyText === 'play_no_moves') emptyText = ((document.documentElement.lang || 'ar').slice(0, 2) === 'en') ? 'No moves yet' : 'لم تُسجّل أي نقلة بعد.';
      empty.textContent = emptyText;
      elMoveList.appendChild(empty);
      return;
    }
    for (var i = 0; i < S.log.length; i += 2) {
      var row = document.createElement('li');
      var number = document.createElement('span');
      number.className = 'move-number';
      number.textContent = String(Math.floor(i / 2) + 1) + '.';
      row.appendChild(number);
      var white = document.createElement('span');
      white.textContent = S.log[i].slice(0,2) + '–' + S.log[i].slice(2,4) + (S.log[i].length > 4 ? '=' + S.log[i].slice(4).toUpperCase() : '');
      row.appendChild(white);
      if (S.log[i + 1]) {
        var black = document.createElement('span');
        black.textContent = S.log[i + 1].slice(0,2) + '–' + S.log[i + 1].slice(2,4) + (S.log[i + 1].length > 4 ? '=' + S.log[i + 1].slice(4).toUpperCase() : '');
        row.appendChild(black);
      }
      elMoveList.appendChild(row);
    }
    elMoveList.scrollTop = elMoveList.scrollHeight;
  }

  /* ---------- game flow ---------- */
  function variant() { try { return localStorage.getItem('sc_variant') === '960' ? '960' : 'classic'; } catch (e) { return 'classic'; } }
  function pieces() { try { return localStorage.getItem('sc_pieces') === 'vip' ? 'vip' : 'classic'; } catch (e) { return 'classic'; } }

  function newGame() {
    S.pos = (variant() === '960' && C.start960) ? C.start960((Date.now() ^ (Math.random() * 1e9)) | 0) : C.parseFEN(C.START);
    S.sel = -1;
    S.targets = [];
    S.last = null;
    S.over = false;
    S.thinking = false;
    S.started = false;
    var oldResult = document.getElementById('playResult'); if (oldResult) oldResult.hidden = true;
    S.promo = null;
    S.reps = {};
    S.log = [];
    renderMoveList();
    S.hist = [];
    S.undone = false;
    S.reps[posKey(S.pos)] = 1;
    S.times = { w: S.tc[0] * 60, b: S.tc[0] * 60 };
    S.lastTick = 0;
    if (elPromo) elPromo.hidden = true;
    draw();
    renderClocks();
    setStatus('play_start', 'info');
  }

  function adapt(key) {
    var win = key === 'play_mate_win' || key === 'play_timeout_win';
    var lose = key === 'play_mate_lose' || key === 'play_timeout_lose' || key === 'play_resigned';
    if (win && S.level < 4) S.level++;
    else if (lose && S.level > 0) S.level--;
    else return;
    saveLevel(S.level);
  }

  function reportToAccount(key) {
    try {
      if (!window.SCAuth || !S.pos) return;
      var win = key === 'play_mate_win' || key === 'play_timeout_win';
      var lose = key === 'play_mate_lose' || key === 'play_timeout_lose' || key === 'play_resigned';
      var plies = S.log.length;
      window.SCAuth.gameResult({ level: S.level, outcome: win ? 'win' : lose ? 'loss' : 'draw', plies: plies, moves: S.log.join(' '), tc: S.tc[0] + '+' + S.tc[1] });
    } catch (e) {}
  }

  function renderGameResult(key) {
    var box = document.getElementById('playResult');
    var outcome = document.getElementById('playResultOutcome');
    var count = document.getElementById('playResultMoves');
    if (!box || !outcome || !count) return;
    var win = key === 'play_mate_win' || key === 'play_timeout_win';
    var lose = key === 'play_mate_lose' || key === 'play_timeout_lose' || key === 'play_resigned';
    outcome.textContent = T(key);
    outcome.dataset.outcome = win ? 'win' : lose ? 'loss' : 'draw';
    count.textContent = String(Math.ceil(S.log.length / 2));
    box.hidden = false;
  }

  function setOver(key, kind) {
    if (window.Sound) Sound.play('end');
    if (!S.undone) { reportToAccount(key); adapt(key); }
    S.over = true;
    renderGameResult(key);
    S.thinking = false;
    S.sel = -1;
    S.targets = [];
    draw();
    renderClocks();
    setStatus(key, kind);
  }

  function legalNow() { return C.legalMoves(S.pos); }

  function undoMove() {
    if (S.over || S.thinking || S.promo || !S.hist || S.hist.length < 2 || S.pos.turn !== S.human) return;
    var snap = S.hist[S.hist.length - 2];
    S.hist.length -= 2;
    S.pos = snap.pos; S.last = snap.last; S.reps = snap.reps; S.log = S.log.slice(0, snap.logLen);
    renderMoveList();
    S.sel = -1; S.targets = []; S.undone = true;
    draw();
    setStatus('play_undone', 'info');
  }

  function applyMove(mv) {
    var mover = S.pos.turn;
    if (!S.hist) S.hist = [];
    var rc = {}, rk; for (rk in S.reps) rc[rk] = S.reps[rk];
    S.hist.push({ pos: S.pos, last: S.last, reps: rc, logLen: S.log.length });
    S.log.push(C.sqName(mv.from) + C.sqName(mv.to) + (mv.promo || ''));
    renderMoveList();
    S.pos = C.makeMove(S.pos, mv);
    S.last = mv;
    S.sel = -1;
    S.targets = [];
    if (S.tc[1]) S.times[mover] += S.tc[1];
    S.started = true;
    S.lastTick = Date.now();

    var k = posKey(S.pos);
    S.reps[k] = (S.reps[k] || 0) + 1;

    draw();
    renderClocks();
    if (checkEnd()) return;

    if (S.pos.turn !== S.human) {
      aiMove();
    } else {
      var chk = C.inCheck(S.pos);
      setStatus(chk ? 'play_check' : 'play_turn', chk ? 'bad' : 'info');
    }
  }

  function checkEnd() {
    var legal = legalNow();
    if (!legal.length) {
      if (C.inCheck(S.pos)) {
        var humanMated = S.pos.turn === S.human;
        setOver(humanMated ? 'play_mate_lose' : 'play_mate_win', humanMated ? 'bad' : 'ok');
      } else {
        setOver('play_stale', 'info');
      }
      return true;
    }
    if (S.pos.half >= 100) { setOver('play_draw50', 'info'); return true; }
    if (S.reps[posKey(S.pos)] >= 3) { setOver('play_repeat', 'info'); return true; }
    return false;
  }

  function aiMove() {
    if (S.over) return;
    S.thinking = true;
    setStatus('play_thinking', 'info');
    var lv = LEVELS[S.level];
    askEngine(S.pos, { depth: lv.depth, budget: lv.budget, blunder: lv.blunder }, function (res) {
      S.thinking = false;
      if (S.over) return;
      var legal = legalNow();
      if (!legal.length) { checkEnd(); return; }
      var mv = res && res.move, ok = null, i, L;
      if (mv) {
        for (i = 0; i < legal.length; i++) {
          L = legal[i];
          if (L.from === mv.from && L.to === mv.to && (L.promo || null) === (mv.promo || null)) { ok = L; break; }
        }
      }
      if (!ok) ok = legal[Math.floor(Math.random() * legal.length)];
      applyMove(ok);
    });
  }

  function timeUp(side) {
    if (S.over) return;
    setOver(side === S.human ? 'play_timeout_lose' : 'play_timeout_win', side === S.human ? 'bad' : 'ok');
  }

  /* ---------- promotion picker ---------- */
  function askPromo(cands) {
    if (!elPromo) { applyMove(cands[0]); return; }
    S.promo = cands;
    elPromo.innerHTML = '';
    var lab = document.createElement('span');
    lab.className = 'promo-lab';
    lab.textContent = T('play_promo');
    elPromo.appendChild(lab);
    ['q', 'r', 'b', 'n'].forEach(function (t) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'promo-btn';
      b.textContent = GL[t];
      b.setAttribute('aria-label', T('play_promo') + ' ' + t);
      b.addEventListener('click', function () {
        var mv = null, i;
        for (i = 0; i < cands.length; i++) if (cands[i].promo === t) mv = cands[i];
        elPromo.hidden = true;
        S.promo = null;
        if (mv) applyMove(mv);
      });
      elPromo.appendChild(b);
    });
    elPromo.hidden = false;
  }

  /* ---------- clicks ---------- */
  boardEl.addEventListener('click', function (e) {
    var d = e.target && e.target.closest ? e.target.closest('.sq') : null;
    if (!d || S.over || S.thinking || S.promo) return;
    if (S.pos.turn !== S.human) return;
    var i = +d.dataset.sq;
    var legal = legalNow();
    var cands = [], j;

    if (S.sel >= 0 && S.targets.indexOf(i) >= 0) {
      for (j = 0; j < legal.length; j++) if (legal[j].from === S.sel && legal[j].to === i) cands.push(legal[j]);
      if (cands.length > 1) { askPromo(cands); return; }
      if (cands.length === 1) { applyMove(cands[0]); return; }
    }

    var p = S.pos.b[i];
    if (p && p.c === S.human) {
      S.sel = i;
      S.targets = [];
      for (j = 0; j < legal.length; j++) {
        if (legal[j].from === i && S.targets.indexOf(legal[j].to) < 0) S.targets.push(legal[j].to);
      }
      draw();
    } else if (S.sel >= 0) {
      S.sel = -1;
      S.targets = [];
      draw();
    }
  });

  /* Keyboard operation for the live game board: arrows move by visible squares; Enter/Space selects. */
  boardEl.setAttribute('tabindex', '0');
  boardEl.setAttribute('aria-label', ((document.documentElement.lang || 'ar').slice(0, 2) === 'en') ? 'Chess board. Use the arrow keys to move between squares, then Enter or Space to select.' : 'لوحة الشطرنج. استخدم الأسهم للتنقل بين المربعات، ثم Enter أو المسافة للاختيار.');
  boardEl.addEventListener('keydown', function (e) {
    var keys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter', ' '];
    if (keys.indexOf(e.key) < 0) return;
    var cells = Array.prototype.slice.call(boardEl.querySelectorAll('.sq'));
    if (!cells.length) return;
    var active = e.target && e.target.closest ? e.target.closest('.sq') : null;
    var at = active ? cells.indexOf(active) : -1;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (active) active.click();
      else cells[S.human === 'w' ? 60 : 3].focus();
      return;
    }
    if (at < 0) at = S.human === 'w' ? 60 : 3;
    var row = Math.floor(at / 8), col = at % 8;
    if (e.key === 'ArrowUp') row--;
    if (e.key === 'ArrowDown') row++;
    if (e.key === 'ArrowLeft') col--;
    if (e.key === 'ArrowRight') col++;
    if (row < 0 || row > 7 || col < 0 || col > 7) return;
    e.preventDefault();
    cells[row * 8 + col].focus();
  });

  /* ---------- clock ---------- */
  setInterval(function () {
    if (S.over || !S.started) { renderClocks(); return; }
    var now = Date.now();
    if (!S.lastTick) S.lastTick = now;
    var dt = (now - S.lastTick) / 1000;
    S.lastTick = now;
    var side = S.pos.turn;
    S.times[side] -= dt;
    if (S.times[side] <= 0) {
      S.times[side] = 0;
      renderClocks();
      timeUp(side);
      return;
    }
    renderClocks();
  }, 200);

  /* ---------- wiring ---------- */
  if (elTabs) {
    Array.prototype.forEach.call(elTabs.querySelectorAll('[data-tc]'), function (b) {
      b.addEventListener('click', function () {
        if (b.disabled) return;
        S.tab = +b.dataset.tc;
        var items = TABS[S.tab].items;
        var match = items.filter(function (it) { return it[0] === S.tc[0] && it[1] === S.tc[1]; })[0];
        if (!match) { S.tc = items[0]; newGame(); }
        renderTabs();
      });
    });
  }
  if (elNew) elNew.addEventListener('click', newGame);
  var elNow = document.getElementById('playNow');
  function scrollBoard() {
    if (boardEl && boardEl.scrollIntoView) { try { boardEl.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) {} }
  }
  if (elNow) elNow.addEventListener('click', function () { newGame(); scrollBoard(); });
  // زر «العب» اللي فوق الصفحة: يبدأ ماتش ضد الكمبيوتر على طول وينزل للرقعة
  var elHero = document.getElementById('heroPlay');
  if (elHero) elHero.addEventListener('click', function (e) {
    e.preventDefault();
    if (elNow) { elNow.click(); } else { newGame(); scrollBoard(); }
  });
  if (elCpu) elCpu.addEventListener('click', function () {
    var open = elLevelBox.hidden;
    elLevelBox.hidden = !open;
    elCpu.setAttribute('aria-expanded', String(open));
  });
  var elUndo = document.getElementById('playUndo');
  if (elUndo) elUndo.addEventListener('click', undoMove);
  if (elResign) elResign.addEventListener('click', function () {
    if (S.over) return;
    setOver('play_resigned', 'bad');
  });

  /* ---------- وضع 960 وطقم القطع ---------- */
  (function () {
    var elV = document.getElementById('playVariant');
    var elP = document.getElementById('playPieces');
    function paint(box, val, attr) {
      if (!box) return;
      Array.prototype.forEach.call(box.querySelectorAll('button'), function (b) {
        b.setAttribute('aria-pressed', String(b.getAttribute(attr) === val));
      });
    }
    function apply() {
      document.body.setAttribute('data-pieces', pieces());
      paint(elV, variant(), 'data-v');
      paint(elP, pieces(), 'data-p');
    }
    if (elV) elV.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('button[data-v]');
      if (!b) return;
      try { localStorage.setItem('sc_variant', b.getAttribute('data-v')); } catch (err) {}
      apply(); newGame(); scrollBoard();
    });
    if (elP) elP.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('button[data-p]');
      if (!b) return;
      try { localStorage.setItem('sc_pieces', b.getAttribute('data-p')); } catch (err) {}
      apply();
    });
    apply();
  })();

  window.__play = {
    state: S,
    reLang: function () {
      renderLevels();
      renderTimes();
      if (S.statusKey) setStatus(S.statusKey, S.statusKind);
      if (S.promo && elPromo && !elPromo.hidden) askPromo(S.promo);
    }
  };

  initWorker();
  renderTabs();
  renderLevels();
  newGame();

  /* ---------- اللعب مع لاعب حقيقي أونلاين: مطابقة زي ليتشس ---------- */
  var elHuman = document.getElementById('playHuman');
  var elOnlineBox = document.getElementById('onlineBox');
  var elOnlineTc = document.getElementById('onlineTc');
  var elOnlineMsg = document.getElementById('onlineMsg');
  var elOnlineJoinCode = document.getElementById('onlineJoinCode');
  var SEARCH_MS = 30000, pollT = null, tickT = null, searchStart = 0, qCode = '';

  function show(id, on) { var el = document.getElementById(id); if (el) el.hidden = !on; }
  function onMsg(t, kind) { if (elOnlineMsg) { elOnlineMsg.textContent = t || ''; elOnlineMsg.className = 'status ' + (kind || 'info'); } }
  function tcText() {
    if (elOnlineTc) elOnlineTc.textContent = 'الوقت المختار: ' + S.tc[0] + '+' + S.tc[1] + ' — المطابقة والغرفة بيتعملوا بنفس الدقايق والزيادة.';
  }
  function cid() {
    try {
      var v = localStorage.getItem('live_cid');
      if (!v) { v = 'c' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36); localStorage.setItem('live_cid', v); }
      return v;
    } catch (e) { return 'c' + Math.random().toString(36).slice(2, 10); }
  }
  function playerName() {
    try { if (window.SCAuth && SCAuth.user && SCAuth.user.username) return SCAuth.user.username; } catch (e) {}
    return 'لاعب';
  }
  function goRoom(code, color) {
    location.href = '/encyclopedia/live?code=' + code + '&t=' + encodeURIComponent(cid()) + '&c=' + (color || 'w');
  }
  function stopSearch() { if (pollT) clearInterval(pollT); if (tickT) clearInterval(tickT); pollT = null; tickT = null; }
  function resetBox() { show('onlineNew', true); show('onlineWait', false); show('onlineNone', false); show('onlineRoom', false); }

  function tick() {
    var el = document.getElementById('onlineWaitTxt');
    var secs = Math.round((Date.now() - searchStart) / 1000);
    if (el) el.textContent = 'بنستنى خصم… ' + secs + ' ثانية من ' + Math.round(SEARCH_MS / 1000);
    if (secs * 1000 >= SEARCH_MS) {
      stopSearch();
      show('onlineWait', false);
      show('onlineNone', true);
      fetch('/api/live/quick/cancel', { method: 'POST', headers: { 'content-type': 'application/json', 'x-requested-with': 'sc' }, body: JSON.stringify({ cid: cid(), code: qCode }) }).catch(function () {});
    }
  }
  function pollQueue() {
    fetch('/api/live/quick?cid=' + encodeURIComponent(cid()) + '&code=' + encodeURIComponent(qCode), { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (d) { if (d && d.matched) { stopSearch(); goRoom(d.code, d.color); } })
      .catch(function () {});
  }
  function startSearch() {
    resetBox(); show('onlineNew', false); show('onlineWait', true);
    onMsg('', 'info');
    searchStart = Date.now();
    tick();
    fetch('/api/live/quick', {
      method: 'POST', headers: { 'content-type': 'application/json', 'x-requested-with': 'sc' },
      body: JSON.stringify({ cid: cid(), minutes: S.tc[0], inc: S.tc[1], name: playerName() })
    }).then(function (r) { return r.json(); }).then(function (d) {
      if (!d || !d.ok) {
        stopSearch(); show('onlineWait', false); show('onlineNew', true);
        onMsg((d && d.message) || 'مش قادرين نبدأ البحث دلوقتي.', 'bad');
        return;
      }
      if (d.matched) { stopSearch(); goRoom(d.code, d.color); return; }
      qCode = d.code;
      pollT = setInterval(function () { if (!document.hidden) pollQueue(); }, 1500);
      tickT = setInterval(tick, 1000);
    }).catch(function () {
      stopSearch(); show('onlineWait', false); show('onlineNew', true);
      onMsg('مش قادرين نوصل للسيرفر.', 'bad');
    });
  }

  if (elHuman) elHuman.addEventListener('click', function () {
    var open = elOnlineBox.hidden;
    elOnlineBox.hidden = !open;
    elHuman.setAttribute('aria-expanded', String(open));
    if (open) {
      if (elLevelBox) elLevelBox.hidden = true;
      if (elCpu) elCpu.setAttribute('aria-expanded', 'false');
      resetBox(); tcText(); onMsg('', 'info');
    } else { stopSearch(); }
  });

  var elSearch = document.getElementById('onlineSearch');
  if (elSearch) elSearch.addEventListener('click', startSearch);

  var elWaitCancel = document.getElementById('onlineWaitCancel');
  if (elWaitCancel) elWaitCancel.addEventListener('click', function () {
    stopSearch();
    fetch('/api/live/quick/cancel', { method: 'POST', headers: { 'content-type': 'application/json', 'x-requested-with': 'sc' }, body: JSON.stringify({ cid: cid(), code: qCode }) }).catch(function () {});
    resetBox();
    onMsg('اتلغى البحث. تقدر تجرب تاني أو تلعب ضد الحاسب.', 'info');
  });

  var elNoneCpu = document.getElementById('onlineNoneCpu');
  if (elNoneCpu) elNoneCpu.addEventListener('click', function () {
    elOnlineBox.hidden = true;
    if (elHuman) elHuman.setAttribute('aria-expanded', 'false');
    newGame(); scrollBoard();
  });
  var elNoneLink = document.getElementById('onlineNoneLink');
  if (elNoneLink) elNoneLink.addEventListener('click', function () { createRoom(); });

  function createRoom() {
    show('onlineNone', false); show('onlineNew', false);
    onMsg('بنعمل الغرفة…', 'info');
    fetch('/api/live/create', {
      method: 'POST', headers: { 'content-type': 'application/json', 'x-requested-with': 'sc' },
      body: JSON.stringify({ minutes: S.tc[0], inc: S.tc[1], name: playerName() })
    }).then(function (r) { return r.json(); }).then(function (d) {
      if (!d || !d.ok) { show('onlineNew', true); onMsg((d && d.message) || 'مش قادرين نعمل غرفة.', 'bad'); return; }
      var link = location.origin + '/encyclopedia/live?code=' + d.code;
      var cEl = document.getElementById('onlineCode'); if (cEl) cEl.textContent = d.code;
      var lEl = document.getElementById('onlineLink'); if (lEl) lEl.textContent = link;
      var gEl = document.getElementById('onlineGo'); if (gEl) gEl.href = '/encyclopedia/live?code=' + d.code + '&t=' + encodeURIComponent(d.token) + '&c=w';
      show('onlineRoom', true);
      onMsg('الغرفة جاهزة بوقت ' + d.minutes + '+' + d.inc + '. ابعت اللينك لصاحبك، وبعدها افتح الغرفة.', 'good');
      var cp = document.getElementById('onlineCopy');
      if (cp) cp.onclick = function () { try { navigator.clipboard.writeText(link); cp.textContent = 'اتنسخ ✓'; } catch (e) {} };
    }).catch(function () { show('onlineNew', true); onMsg('مش قادرين نوصل للسيرفر.', 'bad'); });
  }
  var elCreate = document.getElementById('onlineCreate');
  if (elCreate) elCreate.addEventListener('click', createRoom);

  var elJoin = document.getElementById('onlineJoin');
  if (elJoin) elJoin.addEventListener('click', function () {
    var c = (elOnlineJoinCode && elOnlineJoinCode.value || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (c.length < 4) { onMsg('اكتب كود الغرفة.', 'bad'); return; }
    onMsg('بندخل الغرفة…', 'info');
    fetch('/api/live/join', {
      method: 'POST', headers: { 'content-type': 'application/json', 'x-requested-with': 'sc' },
      body: JSON.stringify({ code: c, name: playerName() })
    }).then(function (r) { return r.json(); }).then(function (d) {
      if (d && d.ok) { location.href = '/encyclopedia/live?code=' + d.code + '&t=' + encodeURIComponent(d.token) + '&c=b'; return; }
      onMsg((d && d.message) || 'مش قادرين ندخل الغرفة.', 'bad');
    }).catch(function () { onMsg('مش قادرين نوصل للسيرفر.', 'bad'); });
  });


  /* لينك مباشر: /?tc=1+0&play=1 — يختار الوقت ويبدأ لعبة فعلية على طول */
  try {
    var _q = new URLSearchParams(location.search);
    var _tc = _q.get('tc');
    if (_tc) {
      var _p = _tc.split('+'), _m = parseInt(_p[0], 10), _i = parseInt(_p[1], 10) || 0;
      if (_m > 0) {
        S.tc = [_m, _i]; S.times = { w: _m * 60, b: _m * 60 };
        try { renderTimes(); } catch (e) {}
        if (_q.get('play') === '1') {
          try { newGame(); } catch (e) {}
          try { scrollBoard(); } catch (e) {}
        }
      }
    }
  } catch (e) {}

})();

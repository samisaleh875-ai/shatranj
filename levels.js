/* levels.js — مسار مستويات الألغاز في موسوعة الشطرنج.
   كل مستوى ١٠ ألغاز حقيقية متحقَّقة، والمستوى بيفتح بعد إتمام اللي قبله.
   التقدّم محفوظ على الجهاز، ومربوط بالحساب لو اللاعب مسجّل دخول. */
(function () {
  'use strict';
  var DATA = window.LEVELS_DATA || [];
  var PASS = 8;              // عدد الألغاز المطلوب حلّها لفتح المستوى التالي
  var BASE = 'sc_levels_v1';
  var KEY = BASE;

  function $(id) { return document.getElementById(id); }
  function el(tag, cls, txt) { var d = document.createElement(tag); if (cls) d.className = cls; if (txt != null) d.textContent = txt; return d; }
  var EN = (document.documentElement.getAttribute('data-force-lang') === 'en') || /^\/(?:shatranj\/)?en(\/|$)/.test(location.pathname);
  function L(a, e) { return EN ? e : a; }
  var LEVEL_EN = { 1: 'Beginner', 2: 'Learner', 3: 'Intermediate', 4: 'Advanced', 5: 'Skilled', 6: 'Strong', 7: 'Expert', 8: 'Professional', 9: 'Master', 10: 'Grandmaster', 11: 'Elite', 12: 'Legendary' };
  function levelName(lv) { return EN ? (LEVEL_EN[lv.n] || lv.name) : lv.name; }
  function ar(n) { return EN ? String(n) : String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }

  /* ---------- الحساب: لو مسجّل دخول، التقدّم بيتخزن في مساحة خاصة بالحساب ---------- */
  var user = null;
  try { user = window.SCAuth && window.SCAuth.user ? window.SCAuth.user.username : null; } catch (e) {}
  function applyUser(u) {
    if (!u || user === u) return;
    var anon = load(BASE);
    user = u;
    KEY = BASE + ':u:' + u;
    var mine = load(KEY);
    if (!mine.levels || !Object.keys(mine.levels).length) { mine = anon; save(); }
    state = mine;
  }

  function load(key) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return { v: 1, levels: {} };
      var j = JSON.parse(raw);
      if (!j || typeof j !== 'object') return { v: 1, levels: {} };
      if (!j.levels) j.levels = {};
      return j;
    } catch (e) { return { v: 1, levels: {} }; }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }

  var state = load(KEY);

  /* ---------- حالة المستويات ---------- */
  function solvedOf(n) {
    var lv = state.levels[String(n)];
    return lv && Array.isArray(lv.solved) ? lv.solved : [];
  }
  function solvedCount(n) {
    var ids = solvedOf(n);
    var lv = DATA[n - 1];
    if (!lv) return 0;
    var set = {};
    ids.forEach(function (i) { set[i] = 1; });
    var c = 0;
    lv.puzzles.forEach(function (p) { if (set[p.id]) c++; });
    return c;
  }
  function isDone(n) { return solvedCount(n) >= PASS; }
  function isUnlocked(n) { return n === 1 || isDone(n - 1); }
  function currentLevel() {
    for (var i = 1; i <= DATA.length; i++) if (!isDone(i)) return i;
    return DATA.length;
  }
  function totalSolved() {
    var c = 0;
    for (var i = 1; i <= DATA.length; i++) c += solvedCount(i);
    return c;
  }

  /* ---------- شاشة الخريطة ---------- */
  function paintHero() {
    var cur = currentLevel();
    var doneLevels = 0;
    for (var i = 1; i <= DATA.length; i++) if (isDone(i)) doneLevels++;
    $('lvCurNum').textContent = ar(cur);
    $('lvCurName').textContent = DATA[cur - 1] ? levelName(DATA[cur - 1]) : '';
    $('lvDoneLevels').textContent = ar(doneLevels);
    $('lvTotalLevels').textContent = ar(DATA.length);
    $('lvSolvedTotal').textContent = ar(totalSolved());
    $('lvPuzzleTotal').textContent = ar(DATA.reduce(function (s, l) { return s + l.puzzles.length; }, 0));
    var pct = DATA.length ? Math.round(100 * doneLevels / DATA.length) : 0;
    var bar = $('lvBar');
    bar.style.width = pct + '%';
    bar.parentNode.setAttribute('aria-valuenow', String(pct));
    $('lvBarPct').textContent = ar(pct) + (EN ? '%' : '٪');
  }

  function paintMap() {
    var box = $('lvMap');
    box.innerHTML = '';
    DATA.forEach(function (lv) {
      var done = isDone(lv.n), open = isUnlocked(lv.n);
      var card = el('div', 'lv-card' + (done ? ' done' : '') + (open ? ' open' : ' locked'));
      var head = el('div', 'lv-card-head');
      head.appendChild(el('span', 'lv-num', ar(lv.n)));
      var tt = el('div', 'lv-tt');
      tt.appendChild(el('h3', null, levelName(lv)));
      tt.appendChild(el('p', 'lv-range', L('من ', 'From ') + ar(lv.lo) + L(' إلى ', ' to ') + ar(lv.hi - 1)));
      head.appendChild(tt);
      card.appendChild(head);

      var sc = solvedCount(lv.n);
      var prog = el('div', 'lv-card-prog');
      var track = el('div', 'lv-track');
      var fill = el('i', 'lv-fill');
      fill.style.width = Math.round(100 * sc / lv.puzzles.length) + '%';
      track.appendChild(fill);
      prog.appendChild(track);
      prog.appendChild(el('span', 'lv-count', ar(sc) + L(' من ', ' of ') + ar(lv.puzzles.length)));
      card.appendChild(prog);

      var state_ = el('p', 'lv-state');
      if (done) state_.textContent = L('مكتمل ✓', 'Completed ✓');
      else if (open) state_.textContent = sc > 0 ? L('مفتوح — تابع من موضعك', 'Open — continue where you left off') : L('مفتوح — ابدأ', 'Open — start');
      else state_.textContent = L('مغلق — يُفتح بعد إتمام المستوى ', 'Locked — opens after completing level ') + ar(lv.n - 1);
      card.appendChild(state_);

      var btn = el('button', 'btn ' + (open ? (done ? 'btn-ghost' : 'btn-primary') : 'btn-ghost lv-btn-locked'), done ? L('العب مرة أخرى', 'Play again') : (open ? L('ابدأ المستوى', 'Start level') : L('مغلق', 'Locked')));
      btn.type = 'button';
      btn.setAttribute('data-level', String(lv.n));
      if (!open) { btn.disabled = true; btn.setAttribute('aria-disabled', 'true'); }
      btn.addEventListener('click', function () { if (open) openLevel(lv.n); });
      card.appendChild(btn);
      box.appendChild(card);
    });
  }

  /* ---------- شاشة اللعب ---------- */
  var pp = null, curLevel = null, idx = 0, wrong = 0, solvedThis = 0;

  function openLevel(n) {
    curLevel = DATA[n - 1];
    if (!curLevel) return;
    $('lvMapScreen').hidden = true;
    $('lvPlayScreen').hidden = false;
    $('lvHero').hidden = true;
    $('lvDoneBox').hidden = true;
    $('lvPlayTitle').textContent = L('المستوى ', 'Level ') + ar(n) + ' — ' + levelName(curLevel);
    idx = firstUnsolved(n);
    if (!pp) {
      pp = new window.Chess.PuzzlePlayer($('lvPlayRoot'), []);
      window.PZ = {
        onSolved: function (p) { onSolved(p); },
        onWrong: function () { wrong++; }
      };
    }
    loadPuzzle();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function firstUnsolved(n) {
    var s = solvedOf(n), set = {};
    s.forEach(function (i) { set[i] = 1; });
    for (var i = 0; i < curLevel.puzzles.length; i++) if (!set[curLevel.puzzles[i].id]) return i;
    return 0;
  }

  function loadPuzzle() {
    var p = curLevel.puzzles[idx];
    if (!p) return;
    wrong = 0;
    pp.load({ id: p.id, fen: p.fen, moves: p.moves, tier: 'level', rating: p.rating });
    $('status').textContent = L('دورك: ابحث عن أفضل نقلة.', 'Your turn: find the best move.');
    $('status').className = 'status info lv-status';
    paintPlayProgress();
    $('lvNext').hidden = true;
    $('lvShowSol').hidden = false;
    $('lvHint').hidden = false;
    if ($('lvSolvedNote')) $('lvSolvedNote').hidden = true;
  }

  function paintPlayProgress() {
    var sc = solvedCount(curLevel.n);
    solvedThis = sc;
    $('lvPlayCount').textContent = ar(sc) + L(' من ', ' of ') + ar(curLevel.puzzles.length);
    var fill = $('lvPlayFill');
    fill.style.width = Math.round(100 * sc / curLevel.puzzles.length) + '%';
    var dots = $('lvDots');
    dots.innerHTML = '';
    var solvedIds = {};
    solvedOf(curLevel.n).forEach(function (i) { solvedIds[i] = 1; });
    curLevel.puzzles.forEach(function (p, i) {
      var d = el('button', 'lv-dot' + (solvedIds[p.id] ? ' ok' : '') + (i === idx ? ' cur' : ''), ar(i + 1));
      d.type = 'button';
      d.setAttribute('aria-label', L('لغز ', 'Puzzle ') + ar(i + 1) + (solvedIds[p.id] ? L(' — محلول', ' — solved') : ''));
      d.addEventListener('click', function () { idx = i; loadPuzzle(); });
      dots.appendChild(d);
    });
  }

  function onSolved() {
    var p = curLevel.puzzles[idx];
    var lv = state.levels[String(curLevel.n)] || (state.levels[String(curLevel.n)] = { solved: [] });
    if (!lv.solved) lv.solved = [];
    if (lv.solved.indexOf(p.id) < 0) lv.solved.push(p.id);
    save();
    paintPlayProgress();
    paintHero();
    paintMap();
    $('status').textContent = L('صحيح! حُلّ اللغز.', 'Correct! Puzzle solved.');
    $('status').className = 'status ok lv-status';
    $('lvNext').hidden = false;
    $('lvNext').focus();
    if (isDone(curLevel.n)) showDone();
  }

  function nextPuzzle() {
    if (idx < curLevel.puzzles.length - 1) { idx++; loadPuzzle(); }
    else showDone();
  }

  function showDone() {
    var sc = solvedCount(curLevel.n), total = curLevel.puzzles.length;
    var box = $('lvDoneBox');
    box.hidden = false;
    var passed = sc >= PASS;
    $('lvDoneTitle').textContent = passed ? L('أكملت المستوى ', 'You completed level ') + ar(curLevel.n) + ' ✓' : L('ما زلت تحتاج ', 'You still need ') + ar(PASS - sc) + L(' ألغاز', ' puzzles');
    $('lvDoneText').textContent = passed
      ? L('حللت ', 'You solved ') + ar(sc) + L(' من ', ' of ') + ar(total) + L('. فُتح المستوى ', '. Level ') + ar(curLevel.n + 1) + L('.', ' is now open.')
      : L('حللت ', 'You solved ') + ar(sc) + L(' من ', ' of ') + ar(total) + L('. تحتاج ', '. You need at least ') + ar(PASS) + L(' على الأقل حتى يُفتح المستوى التالي.', ' to unlock the next level.');
    var b = $('lvDoneBtn');
    if (passed && curLevel.n < DATA.length) {
      b.textContent = L('المستوى ', 'Level ') + ar(curLevel.n + 1);
      b.onclick = function () { openLevel(curLevel.n + 1); };
      b.hidden = false;
    } else if (passed) {
      b.textContent = L('العودة إلى المستويات', 'Back to levels');
      b.onclick = backToMap;
      b.hidden = false;
    } else {
      b.textContent = L('أعد المحاولة', 'Try again');
      b.onclick = function () { idx = firstUnsolved(curLevel.n); $('lvDoneBox').hidden = true; loadPuzzle(); };
      b.hidden = false;
    }
    paintHero(); paintMap();
  }

  function backToMap() {
    $('lvPlayScreen').hidden = true;
    $('lvMapScreen').hidden = false;
    $('lvHero').hidden = false;
    paintHero(); paintMap();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  /* ---------- التشغيل ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    paintHero(); paintMap();
    $('lvBack').addEventListener('click', backToMap);
    $('lvNext').addEventListener('click', nextPuzzle);
    $('lvHint').addEventListener('click', function () { pp.hint(); $('status').textContent = L('هذه القطعة التي تحتاج إلى الحركة.', 'This is the piece that needs to move.'); });
    $('lvShowSol').addEventListener('click', function () {
      pp.solution();
      var mv = curLevel.puzzles[idx].moves.trim().split(/\s+/).slice(1);
      $('status').textContent = L('الحل: ', 'Solution: ') + mv.join(EN ? ' → ' : ' ← ') + L(' (هذا اللغز لا يُحسب محلولًا)', ' (this puzzle is not counted as solved)');
      $('status').className = 'status bad lv-status';
      $('lvNext').hidden = false;
      $('lvShowSol').hidden = true;
      $('lvHint').hidden = true;
    });
    var m = (location.hash || '').match(/^#l(\d+)$/);
    if (m) { var n = parseInt(m[1], 10); if (n >= 1 && n <= DATA.length && isUnlocked(n)) openLevel(n); }
    if (window.SCAuth && window.SCAuth.me) {
      try {
        Promise.resolve(window.SCAuth.me()).then(function (u) { if (u && u.username) { applyUser(u.username); paintHero(); paintMap(); } });
      } catch (e) {}
    }
  });
})();

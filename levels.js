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
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }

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
    $('lvCurName').textContent = DATA[cur - 1] ? DATA[cur - 1].name : '';
    $('lvDoneLevels').textContent = ar(doneLevels);
    $('lvTotalLevels').textContent = ar(DATA.length);
    $('lvSolvedTotal').textContent = ar(totalSolved());
    $('lvPuzzleTotal').textContent = ar(DATA.reduce(function (s, l) { return s + l.puzzles.length; }, 0));
    var pct = DATA.length ? Math.round(100 * doneLevels / DATA.length) : 0;
    var bar = $('lvBar');
    bar.style.width = pct + '%';
    bar.parentNode.setAttribute('aria-valuenow', String(pct));
    $('lvBarPct').textContent = ar(pct) + '٪';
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
      tt.appendChild(el('h3', null, lv.name));
      tt.appendChild(el('p', 'lv-range', 'من ' + ar(lv.lo) + ' إلى ' + ar(lv.hi - 1)));
      head.appendChild(tt);
      card.appendChild(head);

      var sc = solvedCount(lv.n);
      var prog = el('div', 'lv-card-prog');
      var track = el('div', 'lv-track');
      var fill = el('i', 'lv-fill');
      fill.style.width = Math.round(100 * sc / lv.puzzles.length) + '%';
      track.appendChild(fill);
      prog.appendChild(track);
      prog.appendChild(el('span', 'lv-count', ar(sc) + ' من ' + ar(lv.puzzles.length)));
      card.appendChild(prog);

      var state_ = el('p', 'lv-state');
      if (done) state_.textContent = 'مكتمل ✓';
      else if (open) state_.textContent = sc > 0 ? 'مفتوح — كمّل من مكانك' : 'مفتوح — ابدأ';
      else state_.textContent = 'مقفول — يتفتح بعد إتمام المستوى ' + ar(lv.n - 1);
      card.appendChild(state_);

      var btn = el('button', 'btn ' + (open ? (done ? 'btn-ghost' : 'btn-primary') : 'btn-ghost lv-btn-locked'), done ? 'العب تاني' : (open ? 'ابدأ المستوى' : 'مقفول'));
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
    $('lvPlayTitle').textContent = 'المستوى ' + ar(n) + ' — ' + curLevel.name;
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
    $('status').textContent = 'دورك: لاقي أفضل نقلة.';
    $('status').className = 'status info lv-status';
    paintPlayProgress();
    $('lvNext').hidden = true;
    $('lvShowSol').hidden = false;
    $('lvHint').hidden = false;
    $('lvSolvedNote').hidden = true;
  }

  function paintPlayProgress() {
    var sc = solvedCount(curLevel.n);
    solvedThis = sc;
    $('lvPlayCount').textContent = ar(sc) + ' من ' + ar(curLevel.puzzles.length);
    var fill = $('lvPlayFill');
    fill.style.width = Math.round(100 * sc / curLevel.puzzles.length) + '%';
    var dots = $('lvDots');
    dots.innerHTML = '';
    var solvedIds = {};
    solvedOf(curLevel.n).forEach(function (i) { solvedIds[i] = 1; });
    curLevel.puzzles.forEach(function (p, i) {
      var d = el('button', 'lv-dot' + (solvedIds[p.id] ? ' ok' : '') + (i === idx ? ' cur' : ''), ar(i + 1));
      d.type = 'button';
      d.setAttribute('aria-label', 'لغز ' + ar(i + 1) + (solvedIds[p.id] ? ' — محلول' : ''));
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
    $('status').textContent = 'صح! اللغز اتحل.';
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
    $('lvDoneTitle').textContent = passed ? 'خلصت المستوى ' + ar(curLevel.n) + ' ✓' : 'لسه محتاج ' + ar(PASS - sc) + ' ألغاز';
    $('lvDoneText').textContent = passed
      ? 'حليت ' + ar(sc) + ' من ' + ar(total) + '. المستوى ' + ar(curLevel.n + 1) + ' اتفتح.'
      : 'حليت ' + ar(sc) + ' من ' + ar(total) + '. محتاج ' + ar(PASS) + ' على الأقل عشان المستوى اللي بعده يتفتح.';
    var b = $('lvDoneBtn');
    if (passed && curLevel.n < DATA.length) {
      b.textContent = 'المستوى ' + ar(curLevel.n + 1) + ' ←';
      b.onclick = function () { openLevel(curLevel.n + 1); };
      b.hidden = false;
    } else if (passed) {
      b.textContent = 'رجوع للمستويات';
      b.onclick = backToMap;
      b.hidden = false;
    } else {
      b.textContent = 'أعد المحاولة';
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
    $('lvHint').addEventListener('click', function () { pp.hint(); $('status').textContent = 'دي القطعة اللي محتاجة تتحرك.'; });
    $('lvShowSol').addEventListener('click', function () {
      pp.solution();
      var mv = curLevel.puzzles[idx].moves.trim().split(/\s+/).slice(1);
      $('status').textContent = 'الحل: ' + mv.join(' ← ') + ' (اللغز ده مش بيتحسب محلول)';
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

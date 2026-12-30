/* mate-patterns.js — مدرّب أنماط الكش مات مع حفظ التقدّم في localStorage. */
(function () {
  'use strict';
  var C = window.Chess;
  var DATA = window.MATE_PATTERNS || [];
  var listEl = document.getElementById('mateList');
  if (!C || !listEl || !DATA.length) return;

  var EN = (document.documentElement.getAttribute('data-force-lang') === 'en') ||
    /^\/(?:shatranj\/)?en(\/|$)/.test(location.pathname);
  function L(ar, en) { return EN ? en : ar; }
  function copyOf(item) { return EN ? item.en : item.ar; }

  var LS = 'sc_mate_patterns_v1';
  var drillRoot = document.getElementById('mateDrill');
  var drillTitle = document.getElementById('mateDrillTitle');
  var drillCount = document.getElementById('mateDrillCount');
  var progressEl = document.getElementById('mateProgress');
  var btnNext = document.getElementById('mateNext');
  var btnHint = document.getElementById('mateHint');
  var btnSol = document.getElementById('mateSol');
  var player = null;
  var pool = [];
  var current = null;

  function loadProg() {
    try {
      var j = JSON.parse(localStorage.getItem(LS) || 'null');
      if (j && typeof j === 'object') return j;
    } catch (e) {}
    return { solved: {}, n: 0 };
  }
  function saveProg(p) { try { localStorage.setItem(LS, JSON.stringify(p)); } catch (e) {} }
  var prog = loadProg();

  function hasTag(p, tag) {
    return (' ' + (p.th || '') + ' ').indexOf(' ' + tag + ' ') >= 0;
  }
  function puzzlesFor(tag) {
    return (window.RATED_PUZZLES || []).filter(function (p) { return hasTag(p, tag); });
  }
  function applyFirst(fen, moves) {
    var pos = C.parseFEN(fen);
    var mv = (moves || '').trim().split(/\s+/)[0];
    if (!mv) return pos;
    var from = C.sqIndex(mv.slice(0, 2)), to = C.sqIndex(mv.slice(2, 4));
    var legal = C.legalMoves(pos), i;
    for (i = 0; i < legal.length; i++) {
      if (legal[i].from === from && legal[i].to === to) return C.makeMove(pos, legal[i]);
    }
    return pos;
  }

  function paintProgress() {
    var done = 0;
    DATA.forEach(function (item) { if (prog.solved[item.id]) done++; });
    if (progressEl) {
      progressEl.textContent = L('الأنماط المكتملة: ', 'Patterns completed: ') + done + ' / ' + DATA.length +
        L(' — ألغاز محلولة: ', ' — puzzles solved: ') + (prog.n || 0);
    }
    DATA.forEach(function (item) {
      var card = document.getElementById('mate-' + item.id);
      if (!card) return;
      card.classList.toggle('is-done', !!prog.solved[item.id]);
      var st = card.querySelector('.mate-state');
      if (st) st.textContent = prog.solved[item.id] ? L('مكتمل', 'Completed') : L('لم يكتمل بعد', 'Not completed yet');
    });
  }

  function renderCards(list) {
    DATA.forEach(function (item) {
      var card = document.getElementById('mate-' + item.id);
      if (!card) return;
      var boardEl = card.querySelector('.motif-board');
      var matches = list.filter(function (p) { return hasTag(p, item.tag); });
      var nEl = card.querySelector('.motif-n');
      if (nEl) nEl.textContent = String(matches.length);
      if (boardEl && matches[0]) {
        var board = new C.Board(boardEl, { silent: true });
        board.render(applyFirst(matches[0].fen, matches[0].moves), {});
      }
      var btn = card.querySelector('[data-drill]');
      if (btn) {
        btn.disabled = matches.length < 1;
        btn.addEventListener('click', function () { startDrill(item); });
      }
    });
    paintProgress();
  }

  function startDrill(item) {
    pool = puzzlesFor(item.tag);
    current = item;
    if (!pool.length) return;
    if (drillTitle) drillTitle.textContent = copyOf(item).title;
    if (drillRoot) drillRoot.hidden = false;
    if (!player) {
      player = new C.PuzzlePlayer(drillRoot, pool);
      window.PZ = {
        onSolved: function (p) {
          prog.n = (prog.n || 0) + 1;
          if (current) prog.solved[current.id] = true;
          saveProg(prog);
          paintProgress();
          if (drillCount) drillCount.textContent = L('أُنجز النمط. يمكنك متابعة التدريب.', 'Pattern completed. You can keep training.');
        }
      };
    }
    nextPuzzle();
    if (drillRoot.scrollIntoView) drillRoot.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }

  function nextPuzzle() {
    if (!player || !pool.length) return;
    var p = pool[Math.floor(Math.random() * pool.length)];
    player.load({ id: p.id, fen: p.fen, moves: p.moves, rating: p.r });
    if (drillCount) drillCount.textContent = L('تقييم اللغز: ', 'Puzzle rating: ') + p.r;
  }

  if (btnNext) btnNext.addEventListener('click', nextPuzzle);
  if (btnHint) btnHint.addEventListener('click', function () { if (player) player.hint(); });
  if (btnSol) btnSol.addEventListener('click', function () { if (player) player.solution(); });

  function boot(list) {
    renderCards(list || []);
    var missing = DATA.filter(function (item) { return puzzlesFor(item.tag).length < 1; });
    var warn = document.getElementById('mateWarn');
    if (warn && missing.length) {
      warn.hidden = false;
      warn.textContent = L('تعذّر العثور على ألغاز لبعض الأنماط.', 'No puzzles were found for some patterns.');
    }
  }

  function load() {
    if (window.RATED_PUZZLES && window.RATED_PUZZLES.length) { boot(window.RATED_PUZZLES); return; }
    var s = document.createElement('script');
    s.src = '/rated-puzzles.js';
    s.async = true;
    s.onload = function () { boot(window.RATED_PUZZLES || []); };
    s.onerror = function () {
      var warn = document.getElementById('mateWarn');
      if (warn) { warn.hidden = false; warn.textContent = L('تعذّر تحميل الألغاز.', 'The puzzles could not be loaded.'); }
    };
    document.body.appendChild(s);
  }

  paintProgress();
  if (document.readyState === 'complete') setTimeout(load, 40);
  else window.addEventListener('load', function () { setTimeout(load, 40); });
})();

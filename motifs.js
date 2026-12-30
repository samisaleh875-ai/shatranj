/* motifs.js — موسوعة الأنماط التكتيكية مع تدريب تفاعلي من ألغاز CC0. */
(function () {
  'use strict';
  var C = window.Chess;
  var DATA = window.MOTIFS_DATA || [];
  var root = document.getElementById('motifList');
  if (!C || !root || !DATA.length) return;

  var EN = (document.documentElement.getAttribute('data-force-lang') === 'en') ||
    /^\/(?:shatranj\/)?en(\/|$)/.test(location.pathname);
  function L(ar, en) { return EN ? en : ar; }
  function copyOf(item) { return EN ? item.en : item.ar; }

  var drillRoot = document.getElementById('motifDrill');
  var drillTitle = document.getElementById('motifDrillTitle');
  var drillCount = document.getElementById('motifDrillCount');
  var btnNext = document.getElementById('motifNext');
  var btnHint = document.getElementById('motifHint');
  var btnSol = document.getElementById('motifSol');
  var player = null;
  var pool = [];
  var currentTag = '';

  function hasTag(p, tag) {
    return (' ' + (p.th || '') + ' ').indexOf(' ' + tag + ' ') >= 0;
  }

  function puzzlesFor(tag) {
    var all = window.RATED_PUZZLES || [];
    return all.filter(function (p) { return hasTag(p, tag); });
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

  function renderExamples(list) {
    DATA.forEach(function (item) {
      var card = document.getElementById('motif-' + item.id);
      if (!card) return;
      var boardEl = card.querySelector('.motif-board');
      var sample = list.filter(function (p) { return hasTag(p, item.tag); })[0];
      var n = list.filter(function (p) { return hasTag(p, item.tag); }).length;
      var countEl = card.querySelector('.motif-n');
      if (countEl) countEl.textContent = String(n);
      if (boardEl && sample) {
        var board = new C.Board(boardEl, { silent: true });
        board.render(applyFirst(sample.fen, sample.moves), {});
      }
      var btn = card.querySelector('[data-drill]');
      if (btn) {
        btn.disabled = n < 1;
        btn.addEventListener('click', function () { startDrill(item); });
      }
    });
  }

  function startDrill(item) {
    pool = puzzlesFor(item.tag);
    currentTag = item.tag;
    if (!pool.length) return;
    if (drillTitle) drillTitle.textContent = copyOf(item).title;
    if (drillRoot) drillRoot.hidden = false;
    if (!player) {
      player = new C.PuzzlePlayer(drillRoot, pool);
      window.PZ = {
        onSolved: function () {
          if (drillCount) drillCount.textContent = L('أُنجز التدريب. جرّب لغزًا آخر من النمط نفسه.', 'Drill complete. Try another puzzle of the same motif.');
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
    renderExamples(list || []);
    var missing = DATA.filter(function (item) { return puzzlesFor(item.tag).length < 1; });
    var warn = document.getElementById('motifWarn');
    if (warn && missing.length) {
      warn.hidden = false;
      warn.textContent = L('تعذّر العثور على ألغاز لبعض الأنماط.', 'No puzzles were found for some motifs.');
    }
  }

  function load() {
    if (window.RATED_PUZZLES && window.RATED_PUZZLES.length) { boot(window.RATED_PUZZLES); return; }
    var s = document.createElement('script');
    s.src = '/rated-puzzles.js';
    s.async = true;
    s.onload = function () { boot(window.RATED_PUZZLES || []); };
    s.onerror = function () {
      var warn = document.getElementById('motifWarn');
      if (warn) { warn.hidden = false; warn.textContent = L('تعذّر تحميل الألغاز.', 'The puzzles could not be loaded.'); }
    };
    document.body.appendChild(s);
  }

  if (document.readyState === 'complete') setTimeout(load, 40);
  else window.addEventListener('load', function () { setTimeout(load, 40); });
})();

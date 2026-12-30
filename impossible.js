/* impossible.js — المواقف المستحيلة: موقف حقيقي، الملك في كش، ونقلة واحدة بس بتنجّيك. */
(function () {
  'use strict';
  var C = window.Chess;
  var EN = (document.documentElement.getAttribute('data-force-lang') === 'en') || ((document.documentElement.lang || '').slice(0, 2) === 'en') || /^\/(?:shatranj\/)?en(\/|$)/.test(location.pathname);
  function tx(ar, en) { return EN ? en : ar; }
  var root = document.getElementById('impRoot');
  var all = window.IMPOSSIBLE || [];
  if (!C || !root || !all.length) return;

  var pp = new C.PuzzlePlayer(root, all);
  var elSrc = document.getElementById('impSrc');
  var elDiff = document.getElementById('impDiff');
  var elDone = document.getElementById('impDone');
  var elNext = document.getElementById('impNext');
  var elReveal = document.getElementById('impReveal');
  var elMsg = document.getElementById('impMsg');
  var idx = 0, solved = [];

  function fmt(n) { try { return Number(n).toLocaleString(EN ? 'en' : 'ar-EG-u-nu-latn'); } catch (e) { return String(n); } }
  function diffText(d) {
    if (d === 0) return tx('المادة متساوية', 'Material is equal');
    return d > 0 ? tx('أنت زيادة ', 'You are ahead by ') + fmt(d) : tx('أنت ناقصك ', 'You are behind by ') + fmt(-d);
  }

  pp.recordSolved = function () {
    var id = pp.puzzle && pp.puzzle.id;
    if (id && solved.indexOf(id) < 0) solved.push(id);
    if (elDone) elDone.textContent = fmt(solved.length);
  };

  function load(i) {
    idx = ((i % all.length) + all.length) % all.length;
    var p = all[idx];
    pp.load(p);
    if (elSrc) elSrc.textContent = p.src + tx(' · النقلة ', ' · Move ') + fmt(p.ply);
    if (elDiff) elDiff.textContent = diffText(p.diff) + ' · ' + fmt(p.legal) + tx(' نقلة قانونية', ' legal moves');
    if (elReveal) elReveal.hidden = true;
    if (elMsg) elMsg.textContent = '';
  }

  var origAdvance = pp.advance;
  pp.advance = function () {
    origAdvance.call(pp);
    if (elMsg) elMsg.textContent = tx('صح. دي كانت النقلة الوحيدة اللي بتنجّيك من المات.', 'Correct. That was the only move that saves you from mate.');
  };

  if (elNext) elNext.addEventListener('click', function () { load(idx + 1); });
  if (elReveal) elReveal.addEventListener('click', function () {
    var parts = all[idx].moves.split(' ');
    var pos = C.parseFEN(all[idx].fen);
    var setup = pp.findMove(pos, { from: C.sqIndex(parts[0].slice(0, 2)), to: C.sqIndex(parts[0].slice(2, 4)) });
    if (setup) pos = C.makeMove(pos, setup);
    var mv = parts[1];
    pp.board.render(pos, { lastFrom: C.sqIndex(mv.slice(0, 2)), lastTo: C.sqIndex(mv.slice(2, 4)) });
    pp.locked = true;
    if (elMsg) elMsg.textContent = 'الحل: ' + mv.slice(0, 2) + ' ← ' + mv.slice(2, 4) + '.';
  });

  var origStatus = pp.setStatus;
  pp.setStatus = function (k, kind, suffix) {
    if (k === 'puzzleYourTurn') {
      this.lastKey = k; this.lastKind = kind || 'info'; this.lastSuffix = '';
      if (this.statusEl) { this.statusEl.textContent = 'الملك في كش. في نقلة واحدة بس بتنجّيك من المات.'; this.statusEl.className = 'status info'; }
      return;
    }
    return origStatus.call(this, k, kind, suffix);
  };

  load(0);

  /* الترجمة بتوصل بعد التحميل، فنعيد تسمية حالة اللوحة لما تبقى جاهزة */
  var tries = 0;
  var iv = setInterval(function () {
    if (window.T && window.T('puzzleYourTurn') !== 'puzzleYourTurn') { pp.reLang(); clearInterval(iv); }
    else if (++tries > 16) clearInterval(iv);
  }, 250);
})();

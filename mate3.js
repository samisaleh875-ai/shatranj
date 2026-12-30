/* mate3.js — لغز كش مات في 3: لغز لكل يوم، والمحرك (mate.js) بيثبت كل نقلة قبل ما تتقبل. */
(function () {
  'use strict';
  var C = window.Chess, M = window.Mate, DATA = window.Mate3;
  var $ = function (id) { return document.getElementById(id); };
  if (!C || !M || !DATA || !DATA.length || !$('m3Board')) return;
  var board = new C.Board($('m3Board'), {});
  var KEY = 'm3solved';
  var pos, puz, n, selected = null, targets = [], last = null, locked = false, wrong = 0, dayKey = null, pendingPromo = null;

  var EN = (document.documentElement.lang === 'en') || /^\/(?:shatranj\/)?en(\/|$)/.test(location.pathname);
  function t(ar, en) { return EN ? en : ar; }
  function ymd(d) { return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
  function dayNum(d) { return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000); }
  function puzzleFor(d) { return DATA[dayNum(d) % DATA.length]; }
  function fmt(d) {
    try { return new Intl.DateTimeFormat(EN ? 'en-GB' : 'ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' }).format(d); }
    catch (e) { return d.toLocaleDateString(); }
  }
  function solvedSet() { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } }
  function markSolved(k) { var s = solvedSet(); if (s.indexOf(k) < 0) { s.push(k); try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} } }
  function side(c) { return c === 'w' ? t('الأبيض', 'White') : t('الأسود', 'Black'); }
  function status(t, cls) { var el = $('m3Status'); el.textContent = t; el.className = cls || ''; }

  function paint() {
    board.render(pos, {
      sel: selected, targets: targets,
      lastFrom: last ? last.from : null, lastTo: last ? last.to : null,
      check: C.inCheck(pos) ? C.kingSquare(pos.b, pos.turn) : null
    });
  }

  function load(p, key) {
    puz = p; dayKey = key; wrong = 0; locked = false; selected = null; targets = []; pendingPromo = null;
    $('m3Promo').hidden = true;
    pos = C.parseFEN(p.f);
    last = null;
    n = 3;
    $('m3Hint').disabled = false; $('m3Sol').disabled = false;
    $('m3Note').textContent = '';
    paint();
    status(t('كش مات في 3 نقلات. الدور على ', 'Mate in 3. ') + side(pos.turn) + t('. العب النقلة الأولى.', ' to move. Play the first move.'));
    renderDays();
  }

  function proveAndPlay(mv) {
    locked = true;
    status(t('المحرك بيتأكد من نقلتك...', 'Checking your move…'));
    setTimeout(function () {
      var ok = M.winsWith(pos, mv, n);
      if (!ok) {
        wrong++;
        locked = false; selected = null; targets = []; paint();
        if (window.Sound) Sound.play('bad');
        status(t('النقلة دي مش بتوصل لكش مات إجباري في ', 'That move does not force mate in ') + n + t(n === 1 ? ' نقلة' : ' نقلات', n === 1 ? ' move' : ' moves') + t('. جرّب غيرها.', '. Try another one.'), 'm3-bad');
        $('m3Note').textContent = t('محاولات غلط: ', 'Wrong tries: ') + wrong;
        return;
      }
      var q = C.makeMove(pos, mv);
      last = { from: mv.from, to: mv.to };
      pos = q; selected = null; targets = [];
      if (C.legalMoves(pos).length === 0) { paint(); finish(); return; }
      var left = n - 1;
      var rep = M.bestDefence(pos, left);
      pos = C.makeMove(pos, rep);
      last = { from: rep.from, to: rep.to };
      n = left;
      paint(); locked = false;
      status(t('صح! الخصم رد. فاضل كش مات في ', 'Right! The opponent replied. Mate in ') + n + t(n === 1 ? ' نقلة' : ' نقلات', n === 1 ? ' move' : ' moves') + t('. الدور على ', ' to go. ') + side(pos.turn) + '.', 'm3-ok');
    }, 30);
  }

  function finish() {
    locked = true;
    markSolved(dayKey);
    if (window.Sound) Sound.play('good');
    status(t('كش مات! حليتها', 'Checkmate! Solved') + (wrong ? t(' بعد ', ' after ') + wrong + t(' محاولة غلط.', ' wrong tries.') : t(' من أول مرة.', ' first time.')), 'm3-ok');
    $('m3Hint').disabled = true; $('m3Sol').disabled = true;
    renderDays();
  }

  function onSquare(i) {
    if (locked || pendingPromo) return;
    var p = pos.b[i];
    if (selected !== null) {
      var cand = C.movesFrom(pos, selected).filter(function (m) { return m.to === i; });
      if (cand.length) {
        if (cand.length > 1) { choosePromo(cand); return; }
        proveAndPlay(cand[0]); return;
      }
    }
    if (p && p.c === pos.turn) { selected = i; targets = C.movesFrom(pos, i).map(function (m) { return m.to; }); }
    else { selected = null; targets = []; }
    paint();
  }

  function choosePromo(cand) {
    var el = $('m3Promo'), names = { q: t('وزير', 'Queen'), r: t('طابية', 'Rook'), b: t('فيل', 'Bishop'), n: t('حصان', 'Knight') };
    el.textContent = ''; el.hidden = false; pendingPromo = true;
    status(t('اختار القطعة اللي البيدق هيتحول لها:', 'Choose the piece the pawn promotes to:'));
    cand.forEach(function (m) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = names[m.promo] || m.promo;
      b.addEventListener('click', function () { el.hidden = true; pendingPromo = null; proveAndPlay(m); });
      el.appendChild(b);
    });
  }

  $('m3Board').addEventListener('click', function (e) {
    var d = e.target.closest ? e.target.closest('.sq') : null;
    if (d) onSquare(parseInt(d.dataset.sq, 10));
  });

  $('m3Hint').addEventListener('click', function () {
    if (locked) return;
    var w = M.winningMoves(pos, n);
    if (!w.length) return;
    board.render(pos, { hint: w[0].from, lastFrom: last ? last.from : null, lastTo: last ? last.to : null, check: C.inCheck(pos) ? C.kingSquare(pos.b, pos.turn) : null });
    status(t('القطعة المظلّلة هي اللي تتحرك. الدور على ', 'The highlighted piece is the one that moves. ') + side(pos.turn) + t('.', ' to move.'));
  });

  $('m3Sol').addEventListener('click', function () {
    if (locked && !pendingPromo) { /* مستني المحرك */ }
    var line = [], p = pos, k = n, guard = 0;
    while (k > 0 && guard++ < 4) {
      var w = M.winningMoves(p, k); if (!w.length) break;
      var mv = w[0];
      line.push(sanLite(p, mv));
      p = C.makeMove(p, mv);
      if (C.legalMoves(p).length === 0) { line[line.length - 1] += '#'; break; }
      var r = M.bestDefence(p, k - 1);
      line.push(sanLite(p, r));
      p = C.makeMove(p, r); k--;
    }
    status(t('الحل: ', 'Solution: ') + line.join('  ') + t('  (النقلة الأولى هي المفتاح)', '  (the first move is the key)'), 'm3-ok');
    $('m3Note').textContent = t('الحل اتحسب بالمحرك. اللعب من الأول يعد محاولة جديدة.', 'The solution was worked out by the engine. Starting again counts as a new try.');
    $('m3Hint').disabled = true;
  });

  function sanLite(p, mv) {
    var pc = p.b[mv.from], s = C.sqName(mv.from) + '-' + C.sqName(mv.to);
    var L = { k: 'K', q: 'Q', r: 'R', b: 'B', n: 'N', p: '' };
    if (mv.castle) return mv.castle === 'k' ? 'O-O' : 'O-O-O';
    return (L[pc.t] || '') + s + (mv.promo ? '=' + mv.promo.toUpperCase() : '');
  }

  $('m3Retry').addEventListener('click', function () { load(puz, dayKey); });

  function renderDays() {
    var box = $('m3Days'); box.textContent = '';
    var s = solvedSet(), now = new Date();
    for (var i = 0; i < 7; i++) {
      var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      var k = ymd(d);
      var b = document.createElement('button'); b.type = 'button';
      b.textContent = (i === 0 ? t('النهاردة', 'Today') : fmt(d)) + (s.indexOf(k) >= 0 ? ' ✓' : '');
      if (k === dayKey) b.className = 'cur';
      (function (dd, kk) { b.addEventListener('click', function () { load(puzzleFor(dd), kk); }); })(d, k);
      box.appendChild(b);
    }
    var last7 = 0; for (var j = 0; j < 7; j++) { var dj = new Date(now.getFullYear(), now.getMonth(), now.getDate() - j); if (s.indexOf(ymd(dj)) >= 0) last7++; }
    $('m3Streak').textContent = t('حليت ', 'Solved ') + last7 + t(' من آخر 7 أيام', ' of the last 7 days');
  }

  var today = new Date();
  $('m3Date').textContent = fmt(today);
  $('m3Count').textContent = t('عدد الألغاز الجاهزة: ', 'Puzzles ready: ') + DATA.length + t(' لغز، يعني ألغاز كفاية لـ', ' puzzles, enough for ') + DATA.length + t(' يوم من غير تكرار. كل لغز له نقلة أولى وحيدة ومفيش مات أسرع منه، واتثبت بمحرك الموقع. المراكز من مجموعة ألغاز مفتوحة (CC0).', ' days without repeats. Every puzzle has a single first move with no faster mate, checked by the site engine. Positions come from an open (CC0) puzzle set.');
  load(puzzleFor(today), ymd(today));
})();

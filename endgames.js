/* endgames.js — عرض موسوعة النهايات + تمرين «دورك إنت» على الرقعة. */
(function () {
  'use strict';
  var C = window.Chess, DATA = window.Endgames || [];
  var root = document.getElementById('egRoot');
  if (!root || !C) return;

  var EN = (document.documentElement.lang === 'en') || /^\/en(\/|$)/.test(location.pathname);
  function T(ar, en) { return EN ? en : ar; }
  var CATS = [
    { k: 'all', t: T('الكل', 'All') },
    { k: 'mate', t: T('كش مات أساسي', 'Basic mates') },
    { k: 'pawn', t: T('البيدق والملك', 'King and pawn') },
    { k: 'rook', t: T('الرخ', 'Rook endings') },
    { k: 'piece', t: T('قطع خفيفة', 'Minor pieces') },
    { k: 'queen', t: T('الوزير', 'Queen endings') }
  ];
  var curCat = 'all', q = '';

  var bar = document.getElementById('egFilters');
  CATS.forEach(function (c) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'chip eg-chip'; b.textContent = c.t;
    b.setAttribute('data-cat', c.k);
    b.addEventListener('click', function () { curCat = c.k; paint(); });
    bar.appendChild(b);
  });
  var search = document.getElementById('egSearch');
  if (search) search.addEventListener('input', function () { q = this.value.trim(); paint(); });

  function match(e) {
    if (curCat !== 'all' && e.cat !== curCat) return false;
    if (!q) return true;
    return (e.title + ' ' + e.goal + ' ' + e.idea).indexOf(q) > -1;
  }

  function card(e) {
    var box = document.createElement('article');
    box.className = 'card eg-card';
    var h = '';
    h += '<h2>' + e.title + '</h2>';
    h += '<p class="eg-goal"><b>' + T('الهدف:', 'Goal:') + '</b> ' + e.goal + '</p>';
    h += '<div class="eg-boardwrap"><div class="cl-board eg-board"></div></div>';
    h += '<p class="eg-idea">' + e.idea + '</p>';
    h += '<p class="eg-rule"><b>' + T('القاعدة:', 'Rule:') + '</b> ' + e.rule + '</p>';
    h += '<p class="eg-tb" data-tb-fen="' + e.fen + '">' + T('بنحسب الحكم من قاعدة النهايات…', 'Checking the tablebase…') + '</p>';
    if (e.steps && e.steps.length) {
      h += '<ol class="eg-steps">' + e.steps.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>';
    }
    if (e.practice && e.practice.length) {
      h += '<div class="cl-prac eg-prac">' +
        '<p class="cl-ask cl-turn"><b>' + T('دورك إنت:', 'Your turn:') + '</b> <span class="cl-task"></span></p>' +
        '<div class="cl-bwrap"><div class="cl-board"></div></div>' +
        '<p class="cl-fb" aria-live="polite"></p>' +
        '<div class="cl-row"><button type="button" class="btn cl-undo">' + T('↺ رجّع', '↺ Undo') + '</button><button type="button" class="btn cl-again">' + T('من الأول', 'From the start') + '</button></div>' +
        '</div>';
    }
    box.innerHTML = h;

    var board = new C.Board(box.querySelector('.eg-board'), { silent: true });
    board.render(C.parseFEN(e.fen), {});

    if (e.practice && e.practice.length) {
      var pr = box.querySelector('.eg-prac');
      var pEl = pr.querySelector('.cl-board'), pfb = pr.querySelector('.cl-fb'), ptask = pr.querySelector('.cl-task');
      var ppos = null, psel = -1, ptargets = [], pi = 0;
      var pboard = new C.Board(pEl, { silent: true });
      function prender() { pboard.render(ppos, { sel: psel, targets: ptargets }); }
      function pload(k) {
        pi = k; ppos = C.parseFEN(e.practice[k].fen); psel = -1; ptargets = [];
        ptask.textContent = e.practice[k].ask;
        pfb.textContent = T('دوس على القطعة وبعدها على المربع اللي عايزه.', 'Tap the piece, then tap the square you want.');
        pfb.className = 'cl-fb';
        prender();
      }
      pEl.addEventListener('click', function (ev) {
        var d = ev.target && ev.target.closest ? ev.target.closest('.sq') : null;
        if (!d) return;
        var k = parseInt(d.getAttribute('data-sq'), 10), t = e.practice[pi];
        if (psel < 0) {
          var pce = ppos.b[k];
          if (!pce || pce.c !== ppos.turn) { pfb.textContent = T('دوس على قطعة من قطعك الأول.', 'Tap one of your own pieces first.'); pfb.className = 'cl-fb'; return; }
          psel = k;
          ptargets = C.legalMoves(ppos).filter(function (m) { return m.from === k; }).map(function (m) { return m.to; });
          prender(); return;
        }
        if (k === psel) { psel = -1; ptargets = []; prender(); return; }
        if (ptargets.indexOf(k) < 0) {
          pfb.textContent = T('الحركة دي مش قانونية للقطعة دي.', 'That move is not legal for this piece.');
          pfb.className = 'cl-fb'; psel = -1; ptargets = []; prender(); return;
        }
        var lm = C.legalMoves(ppos), mv = null, i;
        for (i = 0; i < lm.length; i++) { if (lm[i].from === psel && lm[i].to === k) { mv = lm[i]; break; } }
        if (C.sqName(k) === t.to) {
          if (mv) ppos = C.makeMove(ppos, mv);
          psel = -1; ptargets = []; prender();
          if (window.Sound) { try { window.Sound.play('move'); } catch (err) {} }
          var last = pi + 1 >= e.practice.length;
          pfb.textContent = T('صح ✓ ', 'Correct ✓ ') + (t.ok || '') + (last ? '' : T(' كمّل اللي بعده.', ' Carry on with the next one.'));
          pfb.className = 'cl-fb cl-good';
          if (!last) setTimeout(function () { pload(pi + 1); }, 1300);
        } else {
          pfb.textContent = T('الحركة دي مسموحة، بس المطلوب نوصل لـ ', 'That move is legal, but the target square is ') + t.to + '. ' + (t.hint || '');
          pfb.className = 'cl-fb'; psel = -1; ptargets = []; prender();
        }
      });
      pr.querySelector('.cl-undo').addEventListener('click', function () { pload(pi); });
      pr.querySelector('.cl-again').addEventListener('click', function () { pload(0); });
      pload(0);
    }
    return box;
  }

  function paint() {
    Array.prototype.forEach.call(bar.querySelectorAll('.eg-chip'), function (b) {
      var on = b.getAttribute('data-cat') === curCat;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    root.innerHTML = '';
    var shown = 0;
    DATA.forEach(function (e) { if (match(e)) { root.appendChild(card(e)); shown++; } });
    var cnt = document.getElementById('egCount');
    if (cnt) cnt.textContent = shown ? (shown + T(' موقف', shown === 1 ? ' position' : ' positions')) : T('مفيش نتايج بالكلمة دي', 'No results for that word');
    if (window.Tablebase) window.Tablebase.loadAll(root);
    if (window.IntersectionObserver) watchPrac();
  }
  // إخفاء زر تثبيت التطبيق لما يكون تمرين على الرقعة في الشاشة (نفس سلوك المدرّب)
  function watchPrac() {
    var els = root.querySelectorAll('.eg-prac');
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) return;
    var seen = [];
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var i = seen.indexOf(en.target);
        if (en.isIntersecting && i < 0) seen.push(en.target);
        if (!en.isIntersecting && i > -1) seen.splice(i, 1);
      });
      document.body.classList.toggle('cl-prac-visible', seen.length > 0);
    }, { rootMargin: '-10% 0px -10% 0px' });
    Array.prototype.forEach.call(els, function (el) { io.observe(el); });
  }

  paint();
  watchPrac();
})();

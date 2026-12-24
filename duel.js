/* duel.js — لاعب ضد لاعب على نفس الجهاز: أسماء، تنبيه دور، كش ومات، تراجع. */
(function () {
  'use strict';
  var C = window.Chess;
  var root = document.getElementById('duRoot');
  if (!C || !root) return;
  var board = new C.Board(document.getElementById('board'));
  var S = {
    pos: null, sel: null, targets: [], last: null, hist: [], over: false,
    names: { w: 'الأبيض', b: 'الأسود' }, moves: 0
  };
  var GLYPH_NAME = { p: 'بيدق', n: 'حصان', b: 'فيل', r: 'رخ', q: 'وزير', k: 'ملك' };

  function el(id) { return document.getElementById(id); }
  function beep(k) { try { if (window.Sound && window.Sound.play) window.Sound.play(k); } catch (e) {} }

  function banner() {
    var t = S.pos.turn;
    var nm = S.names[t] || (t === 'w' ? 'الأبيض' : 'الأسود');
    var b = el('duTurn');
    b.textContent = 'الدور: ' + nm + (t === 'w' ? ' (أبيض)' : ' (أسود)');
    b.className = 'du-turn ' + (t === 'w' ? 'w' : 'b');
  }

  function status(txt, kind) {
    var s = el('duStatus');
    s.textContent = txt || '';
    s.className = 'status ' + (kind || 'info');
  }

  function paint() {
    board.fit();
    board.render(S.pos, {
      sel: S.sel,
      targets: S.targets,
      lastFrom: S.last ? S.last.from : null,
      lastTo: S.last ? S.last.to : null,
      check: C.inCheck(S.pos) ? C.kingSquare(S.pos.b, S.pos.turn) : null
    });
  }

  function checkEnd() {
    var moves = C.legalMoves(S.pos);
    if (moves.length) {
      if (C.inCheck(S.pos)) status('كش على ' + (S.pos.turn === 'w' ? 'الأبيض' : 'الأسود') + '!', 'bad');
      else status('', 'info');
      return false;
    }
    S.over = true;
    if (C.inCheck(S.pos)) {
      var winner = S.pos.turn === 'w' ? S.names.b : S.names.w;
      status('كش مات — ' + winner + ' كسب!', 'ok');
    } else {
      status('تعادل — مفيش نقلات (ستيلمات).', 'info');
    }
    el('duTurn').textContent = 'خلصت المباراة';
    el('duTurn').className = 'du-turn over';
    return true;
  }

  function moveName(from, to) {
    return C.sqName(from) + ' ← ' + C.sqName(to);
  }

  function addLog(from, to, piece) {
    var ol = el('duLog');
    var li = document.createElement('li');
    li.className = 'du-li';
    var n = document.createElement('b');
    n.textContent = String(S.moves) + '.';
    var t = document.createElement('span');
    t.textContent = (GLYPH_NAME[piece] || '') + ' ' + moveName(from, to);
    li.appendChild(n); li.appendChild(t);
    ol.insertBefore(li, ol.firstChild);
  }

  function tryMove(from, to) {
    var list = C.movesFrom(S.pos, from);
    var mv = null;
    for (var i = 0; i < list.length; i++) if (list[i].to === to) mv = list[i];
    if (!mv) return false;
    var piece = S.pos.b[from] ? S.pos.b[from].t : '';
    S.hist.push({ pos: S.pos, last: S.last, moves: S.moves });
    S.pos = C.makeMove(S.pos, mv);
    S.last = { from: from, to: to };
    S.moves++;
    S.sel = null; S.targets = [];
    addLog(from, to, piece);
    paint();
    if (!checkEnd()) { banner(); beep('good'); }
    return true;
  }

  function onSquare(i) {
    if (S.over || !S.pos) return;
    if (S.targets.indexOf(i) >= 0) { tryMove(S.sel, i); return; }
    var p = S.pos.b[i];
    if (p && p.c === S.pos.turn) {
      S.sel = i;
      S.targets = C.movesFrom(S.pos, i).map(function (m) { return m.to; });
    } else {
      S.sel = null; S.targets = [];
    }
    paint();
  }

  function start() {
    S.names.w = (el('duNameW').value || '').trim() || 'الأبيض';
    S.names.b = (el('duNameB').value || '').trim() || 'الأسود';
    S.pos = C.parseFEN(C.START);
    S.sel = null; S.targets = []; S.last = null; S.hist = []; S.over = false; S.moves = 0;
    el('duLog').textContent = '';
    el('duSetup').hidden = true;
    el('duGame').hidden = false;
    el('duUndo').disabled = false;
    status('ابدأ اللعب. دوس على القطعة وبعدين على المربع.', 'info');
    banner(); paint();
  }

  function undo() {
    if (!S.hist.length) return;
    var h = S.hist.pop();
    S.pos = h.pos; S.last = h.last; S.moves = h.moves;
    S.over = false; S.sel = null; S.targets = [];
    var first = el('duLog').firstChild;
    if (first) first.remove();
    status('رجعت نقلة.', 'info');
    banner(); paint();
  }

  board.el.addEventListener('click', function (e) {
    var d = e.target.closest ? e.target.closest('.sq') : null;
    if (!d) return;
    onSquare(parseInt(d.dataset.sq, 10));
  });
  el('duStart').addEventListener('click', start);
  el('duUndo').addEventListener('click', undo);
  el('duNew').addEventListener('click', function () {
    el('duGame').hidden = true; el('duSetup').hidden = false;
  });
  window.addEventListener('resize', function () { if (S.pos) paint(); });
})();

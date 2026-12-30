/* opening-trainer.js — spaced-repetition opening trainer on openings-data.js */
(function () {
  'use strict';
  var C = window.Chess;
  if (!C) return;
  var EN = (document.documentElement.lang === 'en') || /^\/(?:shatranj\/)?en(\/|$)/.test(location.pathname);
  function T(ar, en) { return EN ? en : ar; }
  var KEY = 'sc.opening.trainer.v1';
  var BOX_MS = [0, 0, 86400000, 259200000, 604800000, 1209600000];
  var POPULAR = [
    'Italian Game', 'Sicilian Defence', 'French Defence', 'Caro-Kann Defence',
    "Queen's Gambit", 'London System', 'Ruy Lopez', "King's Indian Defence",
    'English Opening', 'Scandinavian Defence'
  ];

  var $ = function (id) { return document.getElementById(id); };
  var elQ = $('otQ'), elHits = $('otHits'), elRep = $('otRep'), elDue = $('otDue');
  var elBoard = $('otBoard'), elFb = $('otFb'), elLine = $('otLine');
  var elStatsDue = $('otDueN'), elStatsBox = $('otBox'), elStatsAcc = $('otAcc'), elStatsStreak = $('otStreak');
  if (!elBoard || !elQ) return;

  var ALL = [];
  var state = load();
  var board = new C.Board(elBoard, { silent: true });
  var session = null;

  function load() {
    try {
      var d = JSON.parse(localStorage.getItem(KEY) || '{}');
      if (!d || typeof d !== 'object') d = {};
      d.lines = d.lines || {};
      d.stats = d.stats || { attempts: 0, correct: 0, streak: 0 };
      d.color = d.color === 'b' ? 'b' : 'w';
      return d;
    } catch (e) {
      return { lines: {}, stats: { attempts: 0, correct: 0, streak: 0 }, color: 'w' };
    }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }

  function parseUci(s) {
    var out = [], i = 0;
    s = String(s || '');
    while (i + 3 < s.length) {
      var n = (i + 4 < s.length && /[qrbnQRBN]/.test(s.charAt(i + 4))) ? 5 : 4;
      out.push(s.slice(i, i + n).toLowerCase());
      i += n;
    }
    return out;
  }
  function titleOf(o) { return EN ? o[1] : (o[3] || o[1]); }
  function findMove(pos, u) {
    var from = C.sqIndex(u.slice(0, 2)), to = C.sqIndex(u.slice(2, 4)), promo = u[4] || null;
    var legal = C.legalMoves(pos), i;
    for (i = 0; i < legal.length; i++) {
      var m = legal[i];
      if (m.from === from && m.to === to && ((m.promo || null) === promo || (!promo && !m.promo))) return m;
    }
    return null;
  }
  function applyUci(pos, u) {
    var mv = findMove(pos, u);
    return mv ? C.makeMove(pos, mv) : pos;
  }
  function sanOf(pos, mv) {
    if (!mv) return '';
    if (mv.castle) return mv.castle === 'k' ? 'O-O' : 'O-O-O';
    var piece = pos.b[mv.from];
    var cap = !!pos.b[mv.to] || !!mv.ep;
    var dest = C.sqName(mv.to);
    var san;
    if (piece.t === 'p') {
      san = cap ? C.sqName(mv.from).charAt(0) + 'x' + dest : dest;
      if (mv.promo) san += '=' + mv.promo.toUpperCase();
    } else {
      san = piece.t.toUpperCase() + (cap ? 'x' : '') + dest;
    }
    var next = C.makeMove(pos, mv);
    if (C.legalMoves(next).length === 0 && C.inCheck(next)) san += '#';
    else if (C.inCheck(next)) san += '+';
    return san;
  }
  function sanLine(uciList) {
    var pos = C.parseFEN(C.START), out = [], i, num = 1;
    for (i = 0; i < uciList.length; i++) {
      var mv = findMove(pos, uciList[i]);
      if (!mv) { out.push(uciList[i]); continue; }
      if (pos.turn === 'w') out.push(num + '.' + sanOf(pos, mv));
      else { if (!out.length) out.push(num + '...' + sanOf(pos, mv)); else out.push(sanOf(pos, mv)); num++; }
      pos = C.makeMove(pos, mv);
    }
    return out.join(' ');
  }

  function lineId(o, color) { return o[0] + '|' + o[2] + '|' + color; }
  function dueNow(rec) { return !rec.next || rec.next <= Date.now(); }

  function paintStats() {
    var ids = Object.keys(state.lines), due = 0, boxSum = 0, i;
    for (i = 0; i < ids.length; i++) {
      var rec = state.lines[ids[i]];
      if (dueNow(rec)) due++;
      boxSum += rec.box || 1;
    }
    var acc = state.stats.attempts ? Math.round(100 * state.stats.correct / state.stats.attempts) : 0;
    if (elStatsDue) elStatsDue.textContent = String(due);
    if (elStatsBox) elStatsBox.textContent = ids.length ? (Math.round(boxSum / ids.length * 10) / 10).toFixed(1) : '—';
    if (elStatsAcc) elStatsAcc.textContent = acc + '%';
    if (elStatsStreak) elStatsStreak.textContent = String(state.stats.streak || 0);
    if (elDue) elDue.textContent = due ? T(due + ' خط مستحق للمراجعة', due + ' line' + (due === 1 ? '' : 's') + ' due') : T('لا توجد خطوط مستحقة الآن.', 'No lines are due right now.');
  }

  function renderRep() {
    if (!elRep) return;
    elRep.innerHTML = '';
    var ids = Object.keys(state.lines);
    if (!ids.length) {
      elRep.innerHTML = '<li class="tr-muted">' + T('لم تُضف خطوط بعد. ابحث عن افتتاح أو اختر خطاً شائعاً.', 'No lines yet. Search for an opening or pick a popular starter.') + '</li>';
      paintStats();
      return;
    }
    ids.forEach(function (id) {
      var rec = state.lines[id];
      var li = document.createElement('li');
      var due = dueNow(rec);
      li.innerHTML = '<div class="tr-row" style="justify-content:space-between"><div><b></b><div class="small tr-muted"></div></div></div>';
      li.querySelector('b').textContent = rec.name;
      li.querySelector('.small').textContent = rec.eco + ' · ' + (rec.color === 'w' ? T('أبيض', 'White') : T('أسود', 'Black')) +
        ' · ' + T('الصندوق', 'Box') + ' ' + (rec.box || 1) + (due ? ' · ' + T('مستحق', 'due') : '');
      var row = li.querySelector('.tr-row');
      var go = document.createElement('button');
      go.type = 'button'; go.className = 'btn'; go.textContent = T('راجع', 'Review');
      go.addEventListener('click', function () { startLine(id); });
      var del = document.createElement('button');
      del.type = 'button'; del.className = 'btn btn-ghost'; del.textContent = T('احذف', 'Remove');
      del.addEventListener('click', function () { delete state.lines[id]; save(); renderRep(); });
      row.appendChild(go); row.appendChild(del);
      elRep.appendChild(li);
    });
    paintStats();
  }

  function addOpening(o, color) {
    color = color || state.color;
    var id = lineId(o, color);
    if (!state.lines[id]) {
      state.lines[id] = {
        eco: o[0], name: titleOf(o), uci: parseUci(o[2]), color: color,
        box: 1, next: Date.now(), attempts: 0, correct: 0
      };
      save();
    }
    renderRep();
  }

  function search(q) {
    q = String(q || '').trim().toLowerCase();
    elHits.innerHTML = '';
    var list = ALL, i, shown = 0;
    if (!q) {
      list = ALL.filter(function (o) {
        return POPULAR.some(function (p) { return o[1].indexOf(p) === 0 && o[2].length <= 16; });
      });
    } else {
      list = ALL.filter(function (o) {
        return o[0].toLowerCase().indexOf(q) >= 0 || o[1].toLowerCase().indexOf(q) >= 0 ||
          String(o[3] || '').indexOf(q) >= 0 || o[2].indexOf(q.replace(/\s+/g, '')) >= 0;
      });
    }
    list.slice(0, 24).forEach(function (o) {
      shown++;
      var li = document.createElement('li');
      li.innerHTML = '<div><b></b> <span class="tr-muted"></span><div class="small tr-muted" dir="ltr"></div></div>';
      li.querySelector('b').textContent = titleOf(o);
      li.querySelector('span').textContent = o[0];
      li.querySelector('.small').textContent = sanLine(parseUci(o[2]));
      var btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'btn'; btn.textContent = T('أضف إلى الذخيرة', 'Add to repertoire');
      btn.addEventListener('click', function () { addOpening(o); });
      li.appendChild(btn);
      elHits.appendChild(li);
    });
    if (!shown) elHits.innerHTML = '<li class="tr-muted">' + T('لا توجد نتائج.', 'No results.') + '</li>';
  }

  function renderBoard() {
    if (!session) {
      board.render(C.parseFEN(C.START), {});
      return;
    }
    board.setFlip(session.color === 'b');
    board.render(session.pos, {
      sel: session.sel,
      targets: session.targets,
      lastFrom: session.lastFrom,
      lastTo: session.lastTo,
      hint: session.hintSq,
      check: C.inCheck(session.pos) ? C.kingSquare(session.pos.b, session.pos.turn) : null
    });
    if (elLine) elLine.textContent = sanLine(session.uci.slice(0, session.ply)) || T('وضع البداية', 'Starting position');
  }

  function expectedUci() {
    return session ? session.uci[session.ply] : null;
  }

  function autoOpponent() {
    if (!session) return;
    while (session.ply < session.uci.length && session.pos.turn !== session.color) {
      var u = session.uci[session.ply];
      var mv = findMove(session.pos, u);
      if (!mv) break;
      session.lastFrom = mv.from; session.lastTo = mv.to;
      session.pos = C.makeMove(session.pos, mv);
      session.ply++;
    }
    renderBoard();
    if (session.ply >= session.uci.length) finishLine(true);
    else elFb.textContent = T('دورك: العب النقلة التالية من الخط.', 'Your move: play the next move of the line.');
    elFb.className = 'tr-fb';
  }

  function startLine(id) {
    var rec = state.lines[id];
    if (!rec) return;
    session = {
      id: id, rec: rec, color: rec.color, uci: rec.uci.slice(), ply: 0,
      pos: C.parseFEN(C.START), sel: -1, targets: [], lastFrom: null, lastTo: null, hintSq: null, mistakes: 0
    };
    elFb.textContent = T('ابدأ الخط. يمكنك طلب تلميح.', 'Start the line. You can ask for a hint.');
    elFb.className = 'tr-fb';
    if (session.pos.turn !== session.color) autoOpponent();
    else renderBoard();
    var panel = $('otPlay');
    if (panel) panel.hidden = false;
  }

  function startDue() {
    var ids = Object.keys(state.lines).filter(function (id) { return dueNow(state.lines[id]); });
    if (!ids.length) {
      elFb.textContent = T('لا خطوط مستحقة. راجع خطاً من الذخيرة أو أضف خطوطاً جديدة.', 'Nothing is due. Review a repertoire line or add new ones.');
      return;
    }
    startLine(ids[0]);
  }

  function finishLine(ok) {
    var rec = state.lines[session.id];
    rec.attempts = (rec.attempts || 0) + 1;
    state.stats.attempts++;
    if (ok && session.mistakes === 0) {
      rec.correct = (rec.correct || 0) + 1;
      rec.box = Math.min(5, (rec.box || 1) + 1);
      rec.next = Date.now() + BOX_MS[rec.box];
      state.stats.correct++;
      state.stats.streak = (state.stats.streak || 0) + 1;
      elFb.textContent = T('أحسنت. اكتمل الخط وارتفع إلى الصندوق ', 'Well done. The line is complete and moved to box ') + rec.box + '.';
      elFb.className = 'tr-fb good';
    } else {
      rec.box = 1;
      rec.next = Date.now();
      state.stats.streak = 0;
      elFb.textContent = T('اكتمل الخط مع أخطاء. يعود إلى الصندوق 1 للمراجعة القريبة.', 'The line finished with mistakes and returns to box 1.');
      elFb.className = 'tr-fb';
    }
    save();
    renderRep();
    session = null;
  }

  function onSquare(k) {
    if (!session || session.pos.turn !== session.color) return;
    if (session.sel < 0) {
      var p = session.pos.b[k];
      if (!p || p.c !== session.color) return;
      session.sel = k;
      session.targets = C.legalMoves(session.pos).filter(function (m) { return m.from === k; }).map(function (m) { return m.to; });
      renderBoard();
      return;
    }
    if (k === session.sel) { session.sel = -1; session.targets = []; renderBoard(); return; }
    if (session.targets.indexOf(k) < 0) { session.sel = -1; session.targets = []; renderBoard(); return; }
    var legal = C.legalMoves(session.pos), mv = null, i;
    for (i = 0; i < legal.length; i++) if (legal[i].from === session.sel && legal[i].to === k) { mv = legal[i]; break; }
    var want = expectedUci();
    var got = C.sqName(session.sel) + C.sqName(k) + (mv && mv.promo ? mv.promo : '');
    session.sel = -1; session.targets = []; session.hintSq = null;
    if (want && got.slice(0, 4) === want.slice(0, 4) && (!want[4] || got[4] === want[4] || (!got[4] && want[4] === 'q'))) {
      session.lastFrom = mv.from; session.lastTo = mv.to;
      session.pos = C.makeMove(session.pos, mv);
      session.ply++;
      elFb.textContent = T('صحيح.', 'Correct.');
      elFb.className = 'tr-fb good';
      if (session.ply >= session.uci.length) { renderBoard(); finishLine(true); return; }
      autoOpponent();
    } else {
      session.mistakes++;
      elFb.textContent = T('ليست نقلة الخط. التلميح يعرض النقلة المتوقعة.', 'That is not the line move. A hint shows the expected move.');
      elFb.className = 'tr-fb bad';
      renderBoard();
    }
  }

  function hint() {
    if (!session) return;
    var u = expectedUci();
    if (!u) return;
    session.hintSq = C.sqIndex(u.slice(2, 4));
    session.sel = C.sqIndex(u.slice(0, 2));
    session.targets = [session.hintSq];
    elFb.textContent = T('التلميح: حرّك القطعة المحددة إلى المربع المعلَّم.', 'Hint: move the selected piece to the marked square.');
    renderBoard();
  }

  elBoard.addEventListener('click', function (ev) {
    var d = ev.target && ev.target.closest ? ev.target.closest('.sq') : null;
    if (!d) return;
    onSquare(parseInt(d.getAttribute('data-sq'), 10));
  });

  var colorSel = $('otColor');
  if (colorSel) {
    colorSel.value = state.color;
    colorSel.addEventListener('change', function () { state.color = colorSel.value === 'b' ? 'b' : 'w'; save(); });
  }
  elQ.addEventListener('input', function () { search(elQ.value); });
  var hintBtn = $('otHint'), dueBtn = $('otReviewDue'), resetBtn = $('otReset');
  if (hintBtn) hintBtn.addEventListener('click', hint);
  if (dueBtn) dueBtn.addEventListener('click', startDue);
  if (resetBtn) resetBtn.addEventListener('click', function () {
    if (!window.confirm(T('هل تريد مسح الذخيرة والإحصاءات؟', 'Clear the repertoire and stats?'))) return;
    state = { lines: {}, stats: { attempts: 0, correct: 0, streak: 0 }, color: state.color };
    save(); session = null; renderRep(); renderBoard();
  });

  function boot(data) {
    ALL = data || [];
    search('');
    renderRep();
    renderBoard();
    paintStats();
  }
  if (window.OPENINGS) boot(window.OPENINGS);
  else {
    var s = document.createElement('script');
    s.src = '/openings-data.js';
    s.onload = function () { boot(window.OPENINGS || []); };
    s.onerror = function () { elHits.innerHTML = '<li>' + T('تعذّر تحميل قاعدة الافتتاحيات.', 'Could not load the openings database.') + '</li>'; };
    document.head.appendChild(s);
  }
})();

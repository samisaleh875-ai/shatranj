/* endgames.js — endgame encyclopaedia, scripted drills, and play vs Stockfish */
(function () {
  'use strict';
  var C = window.Chess, DATA = window.Endgames || [];
  var root = document.getElementById('egRoot');
  if (!root || !C) return;

  var EN = (document.documentElement.lang === 'en') || /^\/(?:shatranj\/)?en(\/|$)/.test(location.pathname);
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
  var initialEndgameQuery = (new URLSearchParams(location.search).get('q') || '').slice(0, 160);
  if (search && initialEndgameQuery) { q = initialEndgameQuery; search.value = initialEndgameQuery; }

  function match(e) {
    if (curCat !== 'all' && e.cat !== curCat) return false;
    if (!q) return true;
    return (e.title + ' ' + e.goal + ' ' + e.idea).indexOf(q) > -1;
  }

  function fenOf(p) {
    var rows = [], r, f, e, s, x;
    for (r = 0; r < 8; r++) {
      s = ''; e = 0;
      for (f = 0; f < 8; f++) {
        x = p.b[r * 8 + f];
        if (!x) { e++; continue; }
        if (e) { s += e; e = 0; }
        s += x.c === 'w' ? x.t.toUpperCase() : x.t;
      }
      if (e) s += e;
      rows.push(s);
    }
    return rows.join('/') + ' ' + p.turn + ' ' + (p.castling || '-') + ' ' + (p.ep != null ? C.sqName(p.ep) : '-') + ' ' + (p.half || 0) + ' ' + (p.full || 1);
  }
  function pieceCount(fen) {
    var b = (fen || '').split(' ')[0] || '', n = 0, i;
    for (i = 0; i < b.length; i++) if (/[a-zA-Z]/.test(b.charAt(i))) n++;
    return n;
  }
  function uciOf(m) { return C.sqName(m.from) + C.sqName(m.to) + (m.promo || ''); }
  function parseUci(pos, u) {
    if (!u || u === '(none)') return null;
    var L = C.legalMoves(pos), i;
    for (i = 0; i < L.length; i++) if (uciOf(L[i]) === u) return L[i];
    for (i = 0; i < L.length; i++) if (C.sqName(L[i].from) + C.sqName(L[i].to) === u.slice(0, 4)) return L[i];
    return null;
  }
  function gameOver(pos) {
    var legal = C.legalMoves(pos);
    if (legal.length) return null;
    if (C.inCheck(pos)) return T('كش مات.', 'Checkmate.');
    return T('تعادل بالجمود.', 'Stalemate.');
  }

  var sf = null, sfReady = null;
  function SF() {
    this.w = new Worker('/sf/stockfish-18-lite-single.js');
    this.handlers = [];
    this.chain = Promise.resolve();
    var self = this;
    this.w.onmessage = function (e) {
      var l = typeof e.data === 'string' ? e.data : '';
      if (!l) return;
      for (var i = self.handlers.length - 1; i >= 0; i--) if (self.handlers[i](l)) self.handlers.splice(i, 1);
    };
    this.w.onerror = function () { self.broken = true; };
  }
  SF.prototype.send = function (s) { this.w.postMessage(s); };
  SF.prototype.wait = function (token, ms) {
    var self = this;
    return new Promise(function (res, rej) {
      var t = setTimeout(function () { rej(new Error('timeout')); }, ms);
      self.handlers.push(function (l) { if (l.indexOf(token) === 0) { clearTimeout(t); res(); return true; } return false; });
    });
  };
  SF.prototype.init = function () {
    var self = this;
    var a = this.wait('uciok', 60000);
    this.send('uci');
    return a.then(function () {
      self.send('setoption name Threads value 1');
      self.send('setoption name Hash value 16');
      var b = self.wait('readyok', 20000);
      self.send('isready');
      return b;
    });
  };
  SF.prototype.best = function (fen, ms) {
    var self = this;
    var job = function () {
      return new Promise(function (res) {
        var h = function (l) {
          if (l.indexOf('bestmove') === 0) {
            res(l.split(/\s+/)[1]);
            return true;
          }
          return false;
        };
        self.handlers.push(h);
        self.send('position fen ' + fen);
        self.send('go movetime ' + (ms || 400));
      });
    };
    var p = this.chain.then(job, job);
    this.chain = p.catch(function () {});
    return p;
  };
  function ensureSf() {
    if (sfReady) return sfReady;
    try {
      sf = new SF();
      sfReady = sf.init().catch(function () { sf = null; });
    } catch (e) {
      sf = null;
      sfReady = Promise.resolve();
    }
    return sfReady;
  }

  function tbLookup(fen) {
    if (pieceCount(fen) > 7) return Promise.resolve(null);
    return fetch('https://tablebase.lichess.ovh/standard?fen=' + encodeURIComponent(fen), { cache: 'force-cache' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });
  }
  function tbText(d, fen) {
    if (!d) return T('تعذّر جلب حكم القاعدة الآن.', 'The tablebase verdict is unavailable right now.');
    var turn = (fen.split(' ')[1] === 'b') ? T('الأسود', 'Black') : T('الأبيض', 'White');
    if (d.checkmate) return T('كش مات.', 'Checkmate.');
    if (d.stalemate) return T('تعادل بالجمود.', 'Draw by stalemate.');
    if (d.insufficient_material) return T('تعادل لنقص القطع.', 'Draw by insufficient material.');
    if (d.category === 'win') return T('فوز لصاحب الدور (' + turn + ')', 'Win for the side to move (' + turn + ')');
    if (d.category === 'loss') return T('خسارة لصاحب الدور (' + turn + ')', 'Loss for the side to move (' + turn + ')');
    return T('تعادل مع اللعب الصحيح.', 'Draw with correct play.');
  }

  function attachPlay(box, e) {
    var wrap = document.createElement('div');
    wrap.className = 'eg-play';
    wrap.innerHTML =
      '<p><button type="button" class="btn eg-sfbtn">' + T('العب ضد المحرك', 'Play vs Stockfish') + '</button></p>' +
      '<div class="eg-sfpanel" hidden>' +
      '<p class="small tr-muted">' + T('العب الموقف حتى المات أو التعادل. الحكم يظهر من قاعدة النهايات عندما يكون عدد القطع 7 أو أقل.', 'Play the position to mate or a draw. The tablebase verdict appears when seven or fewer pieces remain.') + '</p>' +
      '<div class="eg-boardwrap"><div class="board eg-sfboard"></div></div>' +
      '<p class="eg-tb-live" aria-live="polite"></p>' +
      '<p class="cl-fb eg-sffb" aria-live="polite"></p>' +
      '<div class="tr-row">' +
      '<button type="button" class="btn eg-sfhint">' + T('تلميح', 'Hint') + '</button>' +
      '<button type="button" class="btn eg-sfundo">' + T('تراجع', 'Undo') + '</button>' +
      '<button type="button" class="btn eg-sfreset">' + T('من البداية', 'Restart') + '</button>' +
      '</div></div>';
    box.appendChild(wrap);

    var panel = wrap.querySelector('.eg-sfpanel');
    var boardEl = wrap.querySelector('.eg-sfboard');
    var live = wrap.querySelector('.eg-tb-live');
    var fb = wrap.querySelector('.eg-sffb');
    var board = null;
    var pos = null, stack = [], sel = -1, targets = [], busy = false, user = 'w';

    function render() {
      if (!board) board = new C.Board(boardEl, { silent: true });
      board.setFlip(user === 'b');
      board.render(pos, {
        sel: sel, targets: targets,
        check: C.inCheck(pos) ? C.kingSquare(pos.b, pos.turn) : null
      });
    }
    function refreshTb() {
      var fen = fenOf(pos);
      live.textContent = T('جارٍ حساب الحكم…', 'Checking the verdict…');
      tbLookup(fen).then(function (d) {
        live.textContent = T('الحكم: ', 'Verdict: ') + tbText(d, fen);
        if (d && d.moves && d.moves[0]) live.textContent += T(' · أفضل نقلة: ', ' · Best move: ') + d.moves[0].san;
      });
    }
    function afterMove() {
      render();
      refreshTb();
      var over = gameOver(pos);
      if (over) { fb.textContent = over; busy = false; return; }
      if (pos.turn !== user) engineMove();
      else { busy = false; fb.textContent = T('دورك.', 'Your move.'); }
    }
    function engineMove() {
      busy = true;
      fb.textContent = T('المحرك يفكر…', 'The engine is thinking…');
      var fen = fenOf(pos);
      ensureSf().then(function () {
        if (sf && !sf.broken) return sf.best(fen, 450);
        if (window.AI && window.AI.choose) {
          var pick = window.AI.choose(pos, { depth: 2 });
          return pick && pick.move ? uciOf(pick.move) : null;
        }
        var legal = C.legalMoves(pos);
        return legal.length ? uciOf(legal[0]) : null;
      }).then(function (u) {
        var mv = parseUci(pos, u);
        if (mv) { stack.push(fenOf(pos)); pos = C.makeMove(pos, mv); }
        afterMove();
      }).catch(function () {
        busy = false;
        fb.textContent = T('تعذّر تشغيل المحرك.', 'The engine could not move.');
      });
    }
    function load() {
      pos = C.parseFEN(e.fen);
      user = pos.turn;
      stack = []; sel = -1; targets = []; busy = false;
      render(); refreshTb();
      fb.textContent = T('العب ضد Stockfish من هذا الموقف.', 'Play this position against Stockfish.');
      if (pos.turn !== user) engineMove();
    }

    wrap.querySelector('.eg-sfbtn').addEventListener('click', function () {
      panel.hidden = !panel.hidden;
      if (!panel.hidden) { ensureSf(); load(); }
    });
    wrap.querySelector('.eg-sfreset').addEventListener('click', load);
    wrap.querySelector('.eg-sfundo').addEventListener('click', function () {
      if (stack.length < 1 || busy) return;
      pos = C.parseFEN(stack.pop());
      if (stack.length && pos.turn !== user) pos = C.parseFEN(stack.pop());
      sel = -1; targets = [];
      render(); refreshTb();
    });
    wrap.querySelector('.eg-sfhint').addEventListener('click', function () {
      var fen = fenOf(pos);
      tbLookup(fen).then(function (d) {
        if (d && d.moves && d.moves[0] && d.moves[0].uci) {
          var mv = parseUci(pos, d.moves[0].uci);
          if (mv) { sel = mv.from; targets = [mv.to]; render(); fb.textContent = T('التلميح من القاعدة: ', 'Tablebase hint: ') + d.moves[0].san; return; }
        }
        ensureSf().then(function () {
          if (sf && !sf.broken) return sf.best(fen, 300);
          return null;
        }).then(function (u) {
          var mv = parseUci(pos, u);
          if (mv) { sel = mv.from; targets = [mv.to]; render(); fb.textContent = T('تلميح المحرك.', 'Engine hint.'); }
        });
      });
    });
    boardEl.addEventListener('click', function (ev) {
      if (busy || panel.hidden || !pos || pos.turn !== user) return;
      var d = ev.target && ev.target.closest ? ev.target.closest('.sq') : null;
      if (!d) return;
      var k = parseInt(d.getAttribute('data-sq'), 10);
      if (sel < 0) {
        var pce = pos.b[k];
        if (!pce || pce.c !== user) return;
        sel = k;
        targets = C.legalMoves(pos).filter(function (m) { return m.from === k; }).map(function (m) { return m.to; });
        render(); return;
      }
      if (k === sel) { sel = -1; targets = []; render(); return; }
      if (targets.indexOf(k) < 0) { sel = -1; targets = []; render(); return; }
      var legal = C.legalMoves(pos), mv = null, i;
      for (i = 0; i < legal.length; i++) if (legal[i].from === sel && legal[i].to === k) { mv = legal[i]; break; }
      if (!mv) return;
      stack.push(fenOf(pos));
      pos = C.makeMove(pos, mv);
      sel = -1; targets = [];
      afterMove();
    });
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
    attachPlay(box, e);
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

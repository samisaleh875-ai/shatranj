/* analyze.js — تحليل المواقف + محرر الرقعة + تصدير FEN/PGN ورابط المشاركة.
   يعتمد على engine.js (window.Chess) و ai.js (window.AI). كل الحساب على جهاز المستخدم. */
(function () {
  'use strict';

  var C = window.Chess;
  var boardEl = document.getElementById('anBoard');
  if (!C || !boardEl) return;

  var EN = (document.documentElement.getAttribute('data-force-lang') === 'en') ||
    /^\/(?:shatranj\/)?en(\/|$)/.test(location.pathname) ||
    (document.documentElement.lang || 'ar').slice(0, 2) === 'en';
  function L(ar, en) { return EN ? en : ar; }

  var PIECE_AR = { k: 'الملك', q: 'الوزير', r: 'الرخ', b: 'الفيل', n: 'الحصان', p: 'البيدق' };
  var PIECE_EN = { k: 'King', q: 'Queen', r: 'Rook', b: 'Bishop', n: 'Knight', p: 'Pawn' };
  var BUDGET = { 1: 100, 2: 400, 3: 900, 4: 1600 };

  var elStatus = document.getElementById('anStatus');
  var elDepth = document.getElementById('anDepth');
  var elGo = document.getElementById('anGo');
  var elUndo = document.getElementById('anUndo');
  var elReset = document.getElementById('anReset');
  var elFen = document.getElementById('anFen');
  var elFenGo = document.getElementById('anFenGo');
  var elFenErr = document.getElementById('anFenErr');
  var elResult = document.getElementById('anResult');
  var elPromo = document.getElementById('anPromo');
  var elEditor = document.getElementById('anEditor');
  var elModePlay = document.getElementById('anModePlay');
  var elModeEdit = document.getElementById('anModeEdit');
  var elCopyFen = document.getElementById('anCopyFen');
  var elExportPgn = document.getElementById('anExportPgn');
  var elShare = document.getElementById('anShare');
  var elFlip = document.getElementById('anFlip');
  var elClear = document.getElementById('anClear');
  var elTurn = document.getElementById('anTurn');
  var elToast = document.getElementById('anToast');

  var S = {
    pos: C.parseFEN(C.START),
    startFen: C.START,
    stack: [],
    uci: [],
    board: new C.Board(boardEl, { silent: true }),
    sel: -1,
    targets: [],
    last: null,
    hint: null,
    thinking: false,
    promoCands: null,
    edit: false,
    brush: { c: 'w', t: 'p' },
    erase: false
  };

  function toFEN(p) {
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
    var ep = '-';
    if (p.ep != null && p.ep >= 0) ep = C.sqName(p.ep);
    return rows.join('/') + ' ' + p.turn + ' ' + (p.castling || '-') + ' ' + ep + ' ' + (p.half || 0) + ' ' + (p.full || 1);
  }

  function clonePos(p) {
    return {
      b: p.b.slice(),
      turn: p.turn,
      castling: p.castling,
      ep: p.ep,
      half: p.half,
      full: p.full,
      rk: p.rk || null
    };
  }

  function toast(msg) {
    if (!elToast) return;
    elToast.textContent = msg;
    elToast.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { elToast.hidden = true; }, 2200);
  }

  function copyText(text, okMsg) {
    function done() { toast(okMsg); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
    } else {
      fallbackCopy(text); done();
    }
  }
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;left:-9999px;top:0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
  }

  function downloadText(name, text) {
    var blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 400);
  }

  function shareUrl() {
    var fen = toFEN(S.pos);
    var base = location.origin + location.pathname;
    return base + '?fen=' + encodeURIComponent(fen);
  }

  function buildPgn() {
    var fen = S.startFen || C.START;
    var lines = [
      '[Event "Shatranj Encyclopedia"]',
      '[Site "analyze"]',
      '[Date "' + new Date().toISOString().slice(0, 10).replace(/-/g, '.') + '"]',
      '[White "White"]',
      '[Black "Black"]',
      '[Result "*"]'
    ];
    if (fen !== C.START) {
      lines.push('[SetUp "1"]');
      lines.push('[FEN "' + fen + '"]');
    }
    lines.push('');
    var start = C.parseFEN(fen);
    var moveNo = start.full || 1;
    var whiteToMove = start.turn === 'w';
    var body = [];
    for (var i = 0; i < S.uci.length; i++) {
      if (whiteToMove) body.push(moveNo + '. ' + S.uci[i]);
      else if (i === 0) body.push(moveNo + '... ' + S.uci[i]);
      else body.push(S.uci[i]);
      if (!whiteToMove) moveNo++;
      whiteToMove = !whiteToMove;
    }
    body.push('*');
    lines.push(body.join(' '));
    return lines.join('\n') + '\n';
  }

  /* ---------- engine worker (falls back to the main thread) ---------- */
  var worker = null, workerBroken = false, seq = 0, pending = {};

  function initWorker() {
    if (workerBroken) return;
    try {
      var _base = location.origin + '/shatranj/';
      var src = "importScripts('" + _base + "engine.js','" + _base + "ai.js');" +
        "self.onmessage=function(e){var d=e.data,r;try{r=AI.choose(d.pos,d.opts);}catch(err){r={error:String(err)}};postMessage({id:d.id,res:r});};";
      var url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
      worker = new Worker(url);
      worker.onmessage = function (e) {
        var cb = pending[e.data.id];
        if (cb) { delete pending[e.data.id]; cb(e.data.res); }
      };
      worker.onerror = function () {
        workerBroken = true;
        worker = null;
        var callbacks = pending;
        pending = {};
        Object.keys(callbacks).forEach(function (id) {
          try { callbacks[id]({ error: 'worker' }); } catch (e) {}
        });
      };
    } catch (err) {
      worker = null;
      workerBroken = true;
    }
  }

  function askEngine(pos, opts, cb) {
    if (worker) {
      var id = ++seq;
      pending[id] = cb;
      try {
        worker.postMessage({ id: id, pos: pos, opts: opts });
        return;
      } catch (err) {
        workerBroken = true;
        worker = null;
        delete pending[id];
      }
    }
    setTimeout(function () {
      var res;
      try { res = window.AI.choose(pos, opts); } catch (err) { res = { error: String(err) }; }
      cb(res);
    }, 30);
  }

  function hasBothKings(pos) {
    return C.kingSquare(pos.b, 'w') >= 0 && C.kingSquare(pos.b, 'b') >= 0;
  }

  function syncFenBox() {
    if (elFen) elFen.value = toFEN(S.pos);
  }

  function syncCastleBoxes() {
    var c = S.pos.castling || '-';
    ['K', 'Q', 'k', 'q'].forEach(function (ch) {
      var el = document.getElementById('anCastle' + ch);
      if (el) el.checked = c.indexOf(ch) >= 0;
    });
    if (elTurn) elTurn.value = S.pos.turn;
  }

  function applyCastleFromBoxes() {
    var s = '';
    ['K', 'Q', 'k', 'q'].forEach(function (ch) {
      var el = document.getElementById('anCastle' + ch);
      if (el && el.checked) s += ch;
    });
    S.pos.castling = s || '-';
  }

  /* ---------- drawing ---------- */
  function draw() {
    var marks = { sel: S.sel, targets: S.targets };
    if (S.last) { marks.lastFrom = S.last.from; marks.lastTo = S.last.to; }
    if (S.hint) { marks.lastFrom = S.hint.from; marks.lastTo = S.hint.to; }
    if (hasBothKings(S.pos) && C.inCheck(S.pos)) marks.check = C.kingSquare(S.pos.b, S.pos.turn);
    S.board.render(S.pos, marks);

    var side = S.pos.turn === 'w' ? L('الأبيض', 'White') : L('الأسود', 'Black');
    var legal = hasBothKings(S.pos) ? C.legalMoves(S.pos) : [];
    var txt = L('الدور على ', 'To move: ') + side;
    if (S.edit) {
      txt = L('وضع المحرر — اختر قطعة ثم مربعًا.', 'Editor mode — pick a piece, then a square.');
    } else if (!hasBothKings(S.pos)) {
      txt = L('الموقف يحتاج ملكًا لكل لون قبل التحليل.', 'The position needs one king of each colour before analysis.');
    } else if (!legal.length) {
      txt = C.inCheck(S.pos)
        ? L('كش مات — ', 'Checkmate — ') + (S.pos.turn === 'w' ? L('الأسود فاز', 'Black wins') : L('الأبيض فاز', 'White wins'))
        : L('تعادل بالخنق (لا نقلة قانونية ولا كش)', 'Stalemate (no legal move and no check)');
    } else if (C.inCheck(S.pos)) {
      txt += L(' — كش!', ' — check!');
    }
    if (elStatus) elStatus.textContent = txt;
    if (elUndo) elUndo.disabled = !S.stack.length || S.thinking || S.edit;
    if (elGo) elGo.disabled = S.thinking || S.edit || !legal.length;
    syncFenBox();
    syncCastleBoxes();
  }

  function clearHint() { S.hint = null; hideResult(); }
  function hideResult() { if (elResult) { elResult.hidden = true; elResult.innerHTML = ''; } }

  function moveText(pos, mv) {
    var names = EN ? PIECE_EN : PIECE_AR;
    var p = pos.b[mv.from];
    var name = p ? names[p.t] : '';
    var t = name + ' ' + C.sqName(mv.from) + (EN ? ' → ' : ' ← ') + C.sqName(mv.to);
    if (mv.promo) t += L(' (ترقية إلى ', ' (promote to ') + names[mv.promo] + ')';
    if (pos.b[mv.to]) {
      t = name + L(' يأخذ ', ' takes ') + (names[pos.b[mv.to].t] || '') + ' ' + C.sqName(mv.from) +
        (EN ? ' → ' : ' ← ') + C.sqName(mv.to) +
        (mv.promo ? L(' (ترقية إلى ', ' (promote to ') + names[mv.promo] + ')' : '');
    }
    return t;
  }

  function uciOf(mv) {
    return C.sqName(mv.from) + C.sqName(mv.to) + (mv.promo || '');
  }

  function applyMove(mv) {
    S.stack.push(clonePos(S.pos));
    S.uci.push(uciOf(mv));
    S.pos = C.makeMove(S.pos, mv);
    S.last = { from: mv.from, to: mv.to };
    S.sel = -1;
    S.targets = [];
    S.promoCands = null;
    if (elPromo) elPromo.hidden = true;
    clearHint();
    draw();
  }

  function askPromo(cands) {
    S.promoCands = cands;
    if (elPromo) elPromo.hidden = false;
  }

  function setMode(edit) {
    S.edit = !!edit;
    S.sel = -1;
    S.targets = [];
    if (elEditor) elEditor.hidden = !S.edit;
    if (elModePlay) elModePlay.setAttribute('aria-pressed', S.edit ? 'false' : 'true');
    if (elModeEdit) elModeEdit.setAttribute('aria-pressed', S.edit ? 'true' : 'false');
    if (S.edit) {
      S.startFen = toFEN(S.pos);
      S.stack = [];
      S.uci = [];
      S.last = null;
      clearHint();
    }
    draw();
  }

  function placeOnSquare(i) {
    var next = clonePos(S.pos);
    if (S.erase) next.b[i] = null;
    else next.b[i] = { c: S.brush.c, t: S.brush.t };
    next.ep = null;
    S.pos = next;
    S.startFen = toFEN(S.pos);
    S.stack = [];
    S.uci = [];
    S.last = null;
    draw();
  }

  function loadFenString(fen, silent) {
    var pos;
    try { pos = C.parseFEN(fen); } catch (err) { pos = null; }
    if (!pos || !pos.b) {
      if (!silent && elFenErr) elFenErr.textContent = L('النص ليس FEN صحيحًا. تحقق منه ثم أعد المحاولة.', 'That is not a valid FEN. Check the text and try again.');
      return false;
    }
    if (!hasBothKings(pos) && !S.edit) {
      if (!silent && elFenErr) elFenErr.textContent = L('الموقف ناقص ملكًا. تأكد من النص ثم أعد المحاولة.', 'The position is missing a king. Check the text and try again.');
      return false;
    }
    S.pos = pos;
    S.startFen = toFEN(pos);
    S.stack = [];
    S.uci = [];
    S.last = null;
    S.sel = -1;
    S.targets = [];
    if (elFenErr) elFenErr.textContent = '';
    clearHint();
    draw();
    return true;
  }

  if (elPromo) {
    elPromo.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('button[data-p]') : null;
      if (!b || !S.promoCands) return;
      var want = b.dataset.p;
      var mv = null;
      for (var i = 0; i < S.promoCands.length; i++) if (S.promoCands[i].promo === want) mv = S.promoCands[i];
      if (mv) applyMove(mv);
    });
  }

  boardEl.addEventListener('click', function (e) {
    var d = e.target && e.target.closest ? e.target.closest('.sq') : null;
    if (!d || S.thinking) return;
    var i = +d.dataset.sq;
    if (S.edit) { placeOnSquare(i); return; }
    if (!hasBothKings(S.pos)) return;
    var legal = C.legalMoves(S.pos);
    var cands = [], j;

    if (S.sel >= 0 && S.targets.indexOf(i) >= 0) {
      for (j = 0; j < legal.length; j++) if (legal[j].from === S.sel && legal[j].to === i) cands.push(legal[j]);
      if (cands.length > 1) { askPromo(cands); return; }
      if (cands.length === 1) { applyMove(cands[0]); return; }
    }

    var p = S.pos.b[i];
    if (p && p.c === S.pos.turn) {
      S.sel = i;
      S.targets = [];
      for (j = 0; j < legal.length; j++) {
        if (legal[j].from === i && S.targets.indexOf(legal[j].to) < 0) S.targets.push(legal[j].to);
      }
      draw();
    } else if (S.sel >= 0) {
      S.sel = -1;
      S.targets = [];
      draw();
    }
  });

  if (elUndo) elUndo.addEventListener('click', function () {
    if (!S.stack.length || S.thinking) return;
    S.pos = S.stack.pop();
    S.uci.pop();
    S.last = null;
    S.sel = -1;
    S.targets = [];
    clearHint();
    draw();
  });

  if (elReset) elReset.addEventListener('click', function () {
    if (S.thinking) return;
    S.pos = C.parseFEN(C.START);
    S.startFen = C.START;
    S.stack = [];
    S.uci = [];
    S.last = null;
    S.sel = -1;
    S.targets = [];
    if (elFen) elFen.value = '';
    if (elFenErr) elFenErr.textContent = '';
    clearHint();
    draw();
  });

  if (elFenGo) elFenGo.addEventListener('click', function () {
    if (S.thinking) return;
    var fen = (elFen && elFen.value || '').trim();
    if (elFenErr) elFenErr.textContent = '';
    if (!fen) { if (elFenErr) elFenErr.textContent = L('اكتب نص FEN أو الصقه أولًا.', 'Type or paste a FEN first.'); return; }
    loadFenString(fen, false);
  });

  if (elGo) elGo.addEventListener('click', function () {
    if (S.thinking || S.edit) return;
    if (!hasBothKings(S.pos)) {
      if (elResult) {
        elResult.hidden = false;
        elResult.textContent = L('ضع ملكًا لكل لون قبل طلب النقلة.', 'Place one king of each colour before asking for a move.');
      }
      return;
    }
    var depth = +(elDepth && elDepth.value) || 2;
    S.thinking = true;
    elGo.disabled = true;
    elGo.textContent = L('جارٍ التفكير…', 'Thinking…');
    hideResult();
    askEngine(S.pos, { depth: depth, budget: BUDGET[depth] || 400, blunder: 0 }, function (res) {
      S.thinking = false;
      elGo.textContent = L('اقترح النقلة', 'Suggest a move');
      if (!res || res.error) {
        elResult.hidden = false;
        elResult.innerHTML = '<p class="small">' + L('حدثت مشكلة في المحرك. حاول مرة أخرى.', 'The engine hit a problem. Try again.') + '</p>';
        draw();
        return;
      }
      if (!res.move || !Number.isInteger(res.move.from) || !Number.isInteger(res.move.to) ||
          res.move.from < 0 || res.move.from > 63 || res.move.to < 0 || res.move.to > 63) {
        elResult.hidden = false;
        elResult.textContent = L('أعاد المحرك نقلة غير صالحة. حاول مرة أخرى.', 'The engine returned an invalid move. Try again.');
        draw();
        return;
      }
      var legalNow = C.legalMoves(S.pos), legalMove = null;
      for (var li = 0; li < legalNow.length; li++) {
        if (legalNow[li].from === res.move.from && legalNow[li].to === res.move.to &&
            (legalNow[li].promo || '') === (res.move.promo || '')) { legalMove = legalNow[li]; break; }
      }
      if (!legalMove) {
        elResult.hidden = false;
        elResult.textContent = L('أعاد المحرك نقلة غير قانونية في الموقف الحالي. حاول مرة أخرى.', 'The engine returned an illegal move in this position. Try again.');
        draw();
        return;
      }
      res.move = legalMove;
      res.depth = Number.isFinite(Number(res.depth)) ? Math.max(0, Math.floor(Number(res.depth))) : 0;
      res.nodes = Number.isFinite(Number(res.nodes)) ? Math.max(0, Math.floor(Number(res.nodes))) : 0;
      res.score = Number.isFinite(Number(res.score)) ? Number(res.score) : 0;
      S.hint = { from: res.move.from, to: res.move.to };
      if (window.SCAuth && window.SCAuth.analysisUsed) window.SCAuth.analysisUsed();
      var html = '<p class="an-best">' + L('أفضل نقلة: ', 'Best move: ') + '<b>' + moveText(S.pos, res.move) + '</b></p>';
      if (res.depth > 0) {
        var sc = res.score;
        if (sc > 899000) {
          html += '<p class="small">' + L('الموقف فيه كش مات إجباري لصاحب الدور.', 'This position has a forced mate for the side to move.') + '</p>';
        } else if (sc < -899000) {
          html += '<p class="small">' + L('الموقف فيه كش مات إجباري ضد صاحب الدور.', 'This position has a forced mate against the side to move.') + '</p>';
        } else {
          var pawns = (Math.abs(sc) / 100).toFixed(1);
          var who = sc > 30 ? L('لصاحب الدور', 'for the side to move') : sc < -30 ? L('ضد صاحب الدور', 'against the side to move') : L('الموقف متعادل تقريبًا', 'the position is roughly equal');
          html += '<p class="small">' + L('التقييم التقريبي: ', 'Approximate score: ') + (sc > 30 || sc < -30 ? pawns + L(' بيدق ', ' pawns ') + who : who) + '.</p>';
        }
        html += '<p class="small muted">' + L('عمق البحث: ', 'Search depth: ') + res.depth + L(' — مواقف مفحوصة: ', ' — positions checked: ') + res.nodes + '</p>';
      } else {
        html += '<p class="small muted">' + L('هذه النقلة القانونية الوحيدة في الموقف.', 'This is the only legal move in the position.') + '</p>';
      }
      elResult.hidden = false;
      elResult.innerHTML = html;
      draw();
    });
  });

  if (elModePlay) elModePlay.addEventListener('click', function () { setMode(false); });
  if (elModeEdit) elModeEdit.addEventListener('click', function () { setMode(true); });

  var palette = document.getElementById('anPalette');
  if (palette) {
    palette.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('button[data-piece],button[data-erase]') : null;
      if (!b) return;
      var buttons = palette.querySelectorAll('button');
      for (var i = 0; i < buttons.length; i++) buttons[i].classList.remove('is-on');
      b.classList.add('is-on');
      if (b.hasAttribute('data-erase')) {
        S.erase = true;
      } else {
        S.erase = false;
        var code = b.getAttribute('data-piece') || 'wp';
        S.brush = { c: code.charAt(0), t: code.charAt(1) };
      }
    });
  }

  if (elClear) elClear.addEventListener('click', function () {
    S.pos = C.parseFEN('8/8/8/8/8/8/8/8 w - - 0 1');
    S.startFen = toFEN(S.pos);
    S.stack = [];
    S.uci = [];
    S.last = null;
    draw();
  });

  if (elFlip) elFlip.addEventListener('click', function () {
    S.board.setFlip(!S.board.flip);
    draw();
  });

  if (elTurn) elTurn.addEventListener('change', function () {
    S.pos.turn = elTurn.value === 'b' ? 'b' : 'w';
    S.startFen = toFEN(S.pos);
    draw();
  });

  ['K', 'Q', 'k', 'q'].forEach(function (ch) {
    var el = document.getElementById('anCastle' + ch);
    if (!el) return;
    el.addEventListener('change', function () {
      applyCastleFromBoxes();
      S.startFen = toFEN(S.pos);
      syncFenBox();
    });
  });

  if (elCopyFen) elCopyFen.addEventListener('click', function () {
    copyText(toFEN(S.pos), L('نُسخ نص FEN.', 'FEN copied.'));
  });
  if (elExportPgn) elExportPgn.addEventListener('click', function () {
    var pgn = buildPgn();
    downloadText('position.pgn', pgn);
    copyText(pgn, L('صُدِّر ملف PGN ونُسخ محتواه.', 'PGN exported and copied.'));
  });
  if (elShare) elShare.addEventListener('click', function () {
    copyText(shareUrl(), L('نُسخ رابط الموقف.', 'Position link copied.'));
  });

  window.SamiStudySource = function () {
    try {
      return { pos: S.pos, type: 'analysis', title: L('موقف من صفحة التحليل', 'Position from the analysis page') };
    } catch (e) { return null; }
  };

  function readQueryFen() {
    var m = location.search.match(/[?&]fen=([^&]*)/);
    if (!m) return '';
    try { return decodeURIComponent(m[1].replace(/\+/g, ' ')).trim(); } catch (e) { return ''; }
  }

  initWorker();
  var qFen = readQueryFen();
  if (qFen) loadFenString(qFen, true);
  else draw();
  if (location.hash === '#editor') setMode(true);
})();

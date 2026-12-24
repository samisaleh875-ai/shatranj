/* gamereview.js — مراجعة مباراة كاملة: PGN → تحليل كل نقلة بمحرك الموقع → أخطاء ودقة. */
(function () {
  'use strict';
  var C = window.Chess, PL = window.PGNLib, AI = window.AI;
  if (!C || !PL || !AI) return;

  var S = {
    ar: {
      ready: 'جاهز. الصق PGN ودوس «حلّل المباراة».',
      parsing: 'بنقرا المباراة…', noMoves: 'مفيش نقلات في النص ده. اتأكد إنه PGN فيه النقلات.',
      illegal: 'في نقلة مش قانونية في المباراة: ', analyzing: 'بنحلّل النقلة {i} من {n}…',
      done: 'خلص التحليل. دوس على أي نقلة تشوفها على الرقعة.', empty: 'اكتب PGN الأول.',
      ply: 'النقلة {i} من {n}', best: 'أفضل نقلة هنا: {m}', bestNone: 'مفيش نقلة مقترحة.',
      blunder: 'خطأ فادح', mistake: 'خطأ', inacc: 'عدم دقة', good: 'كويس', bestTag: 'أفضل نقلة',
      accT: 'نسبة النقلات السليمة', white: 'الأبيض', black: 'الأسود', acpl: 'متوسط خسارة',
      mate: 'كش مات', stop: 'وقّف', fileErr: 'مش قادرين نقرا الملف.', sample: 'مثال: مباراة الأوبرا'
    },
    en: {
      ready: 'Ready. Paste a PGN and press "Analyze game".',
      parsing: 'Reading the game…', noMoves: 'No moves found in that text. Make sure it is a PGN with moves.',
      illegal: 'Illegal move in the game: ', analyzing: 'Analyzing move {i} of {n}…',
      done: 'Analysis done. Click any move to see it on the board.', empty: 'Paste a PGN first.',
      ply: 'Move {i} of {n}', best: 'Best move here: {m}', bestNone: 'No suggestion.',
      blunder: 'Blunder', mistake: 'Mistake', inacc: 'Inaccuracy', good: 'Good', bestTag: 'Best move',
      accT: 'Sound moves', white: 'White', black: 'Black', acpl: 'Avg loss',
      mate: 'Checkmate', stop: 'Stop', fileErr: 'Could not read the file.', sample: 'Sample: the Opera Game'
    }
  };
  function Lg() { return (document.documentElement.lang || 'ar').slice(0, 2) === 'ar' ? S.ar : S.en; }
  function T(k) { return Lg()[k] || k; }
  function fmt(k, o) { var s = T(k); Object.keys(o || {}).forEach(function (x) { s = s.replace('{' + x + '}', o[x]); }); return s; }

  var $ = function (id) { return document.getElementById(id); };
  var elBoard = $('grBoard'), elPgn = $('grPgn'), elGo = $('grGo'), elSample = $('grSample');
  var elFile = $('grFile'), elStatus = $('grStatus'), elMoves = $('grMoves'), elGraph = $('grGraph');
  var elAcc = $('grAcc'), elPly = $('grPly'), elEval = $('grEval'), elBar = $('grBar');
  var elBest = $('grBest'), elBestOut = $('grBestOut');
  if (!elBoard || !elGo) return;

  var board = new C.Board(elBoard);
  var st = { game: null, evals: [], best: [], cls: [], cur: 0, running: false, cancel: false };

  /* ---------- محرك في worker ---------- */
  var worker = null, workerBroken = false, seq = 0, pending = {};
  function initWorker() {
    if (workerBroken) return;
    try {
      // GitHub Pages serves this project beneath /shatranj/, not the origin root.
      var _base = location.origin + '/shatranj/';
      var src = "importScripts('" + _base + "engine.js','" + _base + "ai.js');" +
        "self.onmessage=function(e){var d=e.data,r;try{r=AI.choose(d.pos,d.opts);}catch(err){r={error:String(err)}};postMessage({id:d.id,res:r});};";
      var workerUrl = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
      worker = new Worker(workerUrl);
      URL.revokeObjectURL(workerUrl);
      worker.onmessage = function (e) { var cb = pending[e.data.id]; if (cb) { delete pending[e.data.id]; cb(e.data.res); } };
      worker.onerror = function () {
        workerBroken = true;
        worker = null;
        var callbacks = pending;
        pending = {};
        Object.keys(callbacks).forEach(function (id) {
          try { callbacks[id]({ error: 'Engine worker failed' }); } catch (e) {}
        });
      };
    } catch (e) { worker = null; workerBroken = true; }
  }
  initWorker();

  function askEngine(pos, opts, cb) {
    if (worker) {
      var id = ++seq; pending[id] = cb;
      try {
        worker.postMessage({ id: id, pos: pos, opts: opts });
      } catch (e) {
        delete pending[id];
        workerBroken = true;
        try { worker.terminate(); } catch (ignore) {}
        worker = null;
        setTimeout(function () {
          var r;
          try { r = AI.choose(pos, opts); } catch (err) { r = { error: String(err) }; }
          cb(r);
        }, 0);
      }
      return;
    }
    setTimeout(function () { var r; try { r = AI.choose(pos, opts); } catch (e) { r = { error: String(e) }; } cb(r); }, 0);
  }

  function status(txt, kind) { if (elStatus) { elStatus.textContent = txt; elStatus.className = 'status ' + (kind || 'info'); } }

  /* ---------- تحليل ---------- */
  var CP_CLAMP = 1200;
  function clamp(x) { return Math.max(-CP_CLAMP, Math.min(CP_CLAMP, x)); }
  function isMate(x) { return Math.abs(x) > 100000; }
  function whiteEval(i) {
    var v = st.evals[i];
    if (v == null) return 0;
    if (isMate(v)) v = v > 0 ? 10000 : -10000;
    return st.game.positions[i].turn === 'w' ? v : -v;
  }

  function analyze() {
    var txt = (elPgn.value || '').trim();
    if (!txt) { status(T('empty'), 'bad'); return; }
    if (txt.length > 1024 * 1024) {
      status(Lg() === S.ar ? 'حجم PGN أكبر من الحد المسموح (١ ميجابايت).' : 'PGN exceeds the 1 MB limit.', 'bad');
      return;
    }
    if (st.running) { st.cancel = true; return; }
    status(T('parsing'), 'info');
    var games = PL.splitGames(txt);
    if (!games.length) { status(T('noMoves'), 'bad'); return; }
    var g = PL.load(games[0]);
    if (g.error === 'illegal') { status(T('illegal') + (g.badSan || ''), 'bad'); return; }
    if (!g.moves || !g.moves.length) { status(T('noMoves'), 'bad'); return; }

    /* حد المراجعة للمجاني (٣ في اليوم) — الفرض في الواجهة لحد تحصين السيرفر */
    if (window.SCEntitlement) {
      var gateReview = window.SCEntitlement.can('review');
      if (!gateReview.allowed) {
        var msgReview = window.SCEntitlement.limitMessage('review', gateReview);
        status(msgReview, 'bad');
        window.SCEntitlement.notify(msgReview);
        return;
      }
      window.SCEntitlement.consume('review');
    }

    st.game = g; st.evals = new Array(g.positions.length); st.best = new Array(g.positions.length);
    st.cls = new Array(g.moves.length); st.cur = 0; st.cancel = false; st.running = true;
    elGo.textContent = T('stop');
    elGraph.hidden = true; elAcc.innerHTML = ''; elMoves.innerHTML = '';
    render();

    var i = 0, n = g.positions.length;
    var depth = 2, budget = 240;
    (function step() {
      if (st.cancel || i >= n) { finish(); return; }
      askEngine(g.positions[i], { depth: depth, budget: budget, blunder: 0 }, function (res) {
        st.evals[i] = (res && typeof res.score === 'number') ? res.score : 0;
        st.best[i] = (res && res.move) ? res.move : null;
        i++;
        status(fmt('analyzing', { i: Math.min(i, n), n: n }), 'info');
        setTimeout(step, 0);
      });
    })();
  }

  function finish() {
    st.running = false; st.cancel = false;
    elGo.textContent = Lg() === S.ar ? 'حلّل المباراة' : 'Analyze game';
    if (!st.game) return;
    classify();
    renderMoves();
    renderGraph();
    renderAcc();
    status(T('done'), 'good');
    render();
  }

  function classify() {
    var g = st.game;
    for (var i = 0; i < g.moves.length; i++) {
      var a = st.evals[i], b = st.evals[i + 1];
      if (a == null || b == null) { st.cls[i] = ''; continue; }
      var moverEvalBefore = clamp(isMate(a) ? (a > 0 ? 10000 : -10000) : a);
      var moverEvalAfter = -clamp(isMate(b) ? (b > 0 ? 10000 : -10000) : b);
      var loss = moverEvalBefore - moverEvalAfter;
      var played = g.moves[i];
      var bestMv = st.best[i];
      var isBest = bestMv && played && bestMv.from === C.sqIndex(played.from) && bestMv.to === C.sqIndex(played.to);
      var k = '';
      if (loss >= 250) k = 'blunder';
      else if (loss >= 120) k = 'mistake';
      else if (loss >= 50) k = 'inacc';
      else k = isBest ? 'best' : 'good';
      st.cls[i] = k;
    }
  }

  var GLYPH = { blunder: '??', mistake: '?', inacc: '?!', best: '★', good: '' };
  function renderMoves() {
    var g = st.game;
    var fragment = document.createDocumentFragment();
    for (var i = 0; i < g.moves.length; i += 2) {
      var row = document.createElement('div');
      row.className = 'rev-row';
      var number = document.createElement('span');
      number.className = 'rev-n';
      number.textContent = String((i / 2) + 1) + '.';
      row.appendChild(number);
      row.appendChild(cell(i));
      if (i + 1 < g.moves.length) row.appendChild(cell(i + 1));
      fragment.appendChild(row);
    }
    elMoves.replaceChildren(fragment);
    highlight();
  }
  function cell(i) {
    var g = st.game, mv = g.moves[i], k = st.cls[i] || '';
    var gtxt = GLYPH[k] || '';
    var cls = k === 'blunder' ? 'bad' : k === 'mistake' ? 'warn' : k === 'inacc' ? 'warn2' : k === 'best' ? 'ok' : '';
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'rev-mv' + (cls ? ' ' + cls : '');
    button.setAttribute('data-i', String(i));
    button.textContent = typeof mv.san === 'string' ? mv.san : '';
    button.addEventListener('click', function () {
      st.cur = i + 1;
      render();
      highlight();
    });
    if (gtxt) {
      var glyph = document.createElement('i');
      glyph.className = 'rev-g';
      glyph.textContent = gtxt;
      button.appendChild(glyph);
    }
    return button;
  }
  function highlight() {
    Array.prototype.forEach.call(elMoves.querySelectorAll('.rev-mv'), function (b) {
      var i = parseInt(b.getAttribute('data-i'), 10);
      b.classList.toggle('cur', i === st.cur - 1);
    });
  }

  function render() {
    var g = st.game;
    if (!g) { board.render(C.parseFEN(C.START), {}); return; }
    var pos = g.positions[Math.max(0, Math.min(g.positions.length - 1, st.cur))];
    var marks = {};
    if (st.cur > 0) { var m = g.moves[st.cur - 1]; if (m) { marks.lastFrom = C.sqIndex(m.from); marks.lastTo = C.sqIndex(m.to); } }
    board.render(pos, marks);
    elPly.textContent = fmt('ply', { i: st.cur, n: g.moves.length });
    var w = whiteEval(st.cur);
    if (isMate(st.evals[st.cur])) { elEval.textContent = (w > 0 ? '+' : '-') + 'M'; }
    else elEval.textContent = (w >= 0 ? '+' : '') + (w / 100).toFixed(2);
    var pct = Math.max(3, Math.min(97, 50 + (clamp(w) / CP_CLAMP) * 50));
    elBar.style.width = pct + '%';
    elBestOut.textContent = '';
  }

  function renderGraph() {
    var g = st.game, n = g.positions.length;
    if (n < 2) { elGraph.hidden = true; return; }
    var W = 320, H = 90, pts = [];
    for (var i = 0; i < n; i++) {
      var w = clamp(whiteEval(i));
      var x = (i / (n - 1)) * W;
      var y = H / 2 - (w / CP_CLAMP) * (H / 2 - 4);
      pts.push(x.toFixed(1) + ',' + y.toFixed(1));
    }
    var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" role="img" aria-label="تقييم المباراة">' +
      '<line x1="0" y1="' + (H / 2) + '" x2="' + W + '" y2="' + (H / 2) + '" stroke="#23414c" stroke-width="1"/>' +
      '<polyline fill="none" stroke="#1b8a6b" stroke-width="2" points="' + pts.join(' ') + '"/></svg>';
    elGraph.innerHTML = svg;
    elGraph.hidden = false;
    elGraph.onclick = function (e) {
      var r = elGraph.getBoundingClientRect();
      var f = (e.clientX - r.left) / r.width;
      st.cur = Math.max(0, Math.min(n - 1, Math.round(f * (n - 1))));
      render(); highlight();
    };
  }

  function renderAcc() {
    var g = st.game, wSum = 0, wN = 0, bSum = 0, bN = 0;
    for (var i = 0; i < g.moves.length; i++) {
      if (st.evals[i] == null || st.evals[i + 1] == null) continue;
      var a = clamp(isMate(st.evals[i]) ? (st.evals[i] > 0 ? 10000 : -10000) : st.evals[i]);
      var b = clamp(isMate(st.evals[i + 1]) ? (st.evals[i + 1] > 0 ? 10000 : -10000) : st.evals[i + 1]);
      var loss = Math.max(0, a + b);
      if (g.positions[i].turn === 'w') { wSum += loss; wN++; } else { bSum += loss; bN++; }
    }
    var wAcpl = wN ? wSum / wN : 0, bAcpl = bN ? bSum / bN : 0;
    /* نسبة النقلات السليمة: النقلات اللي خسارتها أقل من 50 سنت (مفيش معادلة مخترعة) */
    function sound(isWhite) {
      var n = 0, ok = 0;
      for (var i = 0; i < g.moves.length; i++) {
        if (st.evals[i] == null || st.evals[i + 1] == null) continue;
        if ((g.positions[i].turn === 'w') !== isWhite) continue;
        var a = clamp(isMate(st.evals[i]) ? (st.evals[i] > 0 ? 10000 : -10000) : st.evals[i]);
        var b = clamp(isMate(st.evals[i + 1]) ? (st.evals[i + 1] > 0 ? 10000 : -10000) : st.evals[i + 1]);
        n++; if (Math.max(0, a + b) < 50) ok++;
      }
      return n ? Math.round(100 * ok / n) : 0;
    }
    var blunders = st.cls.filter(function (k) { return k === 'blunder'; }).length;
    var mistakes = st.cls.filter(function (k) { return k === 'mistake'; }).length;
    var inaccs = st.cls.filter(function (k) { return k === 'inacc'; }).length;
    elAcc.innerHTML =
      '<div class="rev-accbox"><span class="small muted">' + T('white') + '</span><b>' + sound(true) + '%</b><span class="small muted">' + T('acpl') + ' ' + Math.round(wAcpl) + '</span></div>' +
      '<div class="rev-accbox"><span class="small muted">' + T('black') + '</span><b>' + sound(false) + '%</b><span class="small muted">' + T('acpl') + ' ' + Math.round(bAcpl) + '</span></div>' +
      '<div class="rev-accbox"><span class="small muted">' + T('blunder') + '</span><b class="bad">' + blunders + '</b></div>' +
      '<div class="rev-accbox"><span class="small muted">' + T('mistake') + '</span><b class="warn">' + mistakes + '</b></div>' +
      '<div class="rev-accbox"><span class="small muted">' + T('inacc') + '</span><b class="warn2">' + inaccs + '</b></div>';
  }

  /* ---------- التنقل ---------- */
  function go(d) {
    if (!st.game) return;
    st.cur = Math.max(0, Math.min(st.game.moves.length, st.cur + d));
    render(); highlight();
  }
  $('grFirst') && $('grFirst').addEventListener('click', function () { if (st.game) { st.cur = 0; render(); highlight(); } });
  $('grPrev') && $('grPrev').addEventListener('click', function () { go(-1); });
  $('grNext') && $('grNext').addEventListener('click', function () { go(1); });
  $('grLast') && $('grLast').addEventListener('click', function () { if (st.game) { st.cur = st.game.moves.length; render(); highlight(); } });

  elBest && elBest.addEventListener('click', function () {
    if (!st.game) { elBestOut.textContent = T('bestNone'); return; }
    var mv = st.best[st.cur];
    if (!mv) { elBestOut.textContent = T('bestNone'); return; }
    var pos = st.game.positions[st.cur];
    var marks = { lastFrom: mv.from, lastTo: mv.to, sel: mv.from };
    board.render(pos, marks);
    elBestOut.textContent = fmt('best', { m: C.sqName(mv.from) + ' → ' + C.sqName(mv.to) });
  });

  elGo.addEventListener('click', analyze);

  elFile && elFile.addEventListener('change', function () {
    var f = elFile.files && elFile.files[0];
    if (!f) return;
    if (typeof f.size === 'number' && f.size > 1024 * 1024) {
      status(Lg() === S.ar ? 'حجم الملف أكبر من الحد المسموح (١ ميجابايت).' : 'File exceeds the 1 MB limit.', 'bad');
      elFile.value = '';
      return;
    }
    var r = new FileReader();
    r.onload = function () { elPgn.value = String(r.result || ''); analyze(); };
    r.onerror = function () { status(T('fileErr'), 'bad'); };
    r.readAsText(f);
  });

  var SAMPLE = '[Event "Paris Opera"]\n[Site "Paris FRA"]\n[Date "1858.??.??"]\n[White "Morphy, Paul"]\n[Black "Duke Karl / Count Isouard"]\n[Result "1-0"]\n\n1.e4 e5 2.Nf3 d6 3.d4 Bg4 4.dxe5 Bxf3 5.Qxf3 dxe5 6.Bc4 Nf6 7.Qb3 Qe7 8.Nc3 c6 9.Bg5 b5 10.Nxb5 cxb5 11.Bxb5+ Nbd7 12.O-O-O Rd8 13.Rxd7 Rxd7 14.Rd1 Qe6 15.Bxd7+ Nxd7 16.Qb8+ Nxb8 17.Rd8# 1-0';
  elSample && elSample.addEventListener('click', function () { elPgn.value = SAMPLE; analyze(); });

  status(T('ready'), 'info');
  board.render(C.parseFEN(C.START), {});
  /* خطّاف «دراساتي»: الموقف الحالي والنقلات في صفحة المراجعة */
  window.SamiStudySource = function () {
    try {
      var g = st.game;
      if (!g) return null;
      var idx = Math.max(0, Math.min(g.positions.length - 1, st.cur));
      return { pos: g.positions[idx], pgn: (elPgn && elPgn.value) || '', type: 'review', title: 'موقف من مراجعة مباراة' };
    } catch (e) { return null; }
  };
})();

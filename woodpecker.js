/* woodpecker.js — Woodpecker method: fixed puzzle sets, faster cycles, local progress. */
(function () {
  'use strict';
  var C = window.Chess, W = window.Wave5;
  var root = document.getElementById('wpRoot');
  if (!C || !W || !root || !window.Puzzles) return;
  var L = W.L;
  var KEY = 'sc_woodpecker_v1';

  function uciMove(pos, s) { return W.parseUci(pos, s); }
  function validatePuzzle(p) {
    try {
      if (!p || !p.fen || !p.moves) return false;
      var pos = C.parseFEN(p.fen);
      if (!pos || !pos.b) return false;
      var mv = String(p.moves).trim().split(/\s+/);
      if (mv.length < 2) return false;
      for (var i = 0; i < mv.length; i++) {
        var m = uciMove(pos, mv[i]);
        if (!m) return false;
        pos = C.makeMove(pos, m);
      }
      return true;
    } catch (e) { return false; }
  }

  function themesOf(p) {
    var tags = [];
    var rating = p.rating || 1200;
    if (rating < 1200) tags.push('easy');
    else if (rating < 1600) tags.push('medium');
    else if (rating < 2000) tags.push('hard');
    else tags.push('expert');
    if (p.tier) tags.push(p.tier);
    try {
      var pos = C.parseFEN(p.fen);
      var line = String(p.moves).trim().split(/\s+/);
      var i, m, pc, caps = 0, checks = 0, promo = false, pieces = 0, k;
      for (k = 0; k < 64; k++) if (pos.b[k]) pieces++;
      if (pieces <= 10) tags.push('endgame');
      else if ((pos.full || 1) <= 12) tags.push('opening');
      else tags.push('middlegame');
      for (i = 0; i < line.length; i++) {
        m = uciMove(pos, line[i]);
        if (!m) break;
        pc = pos.b[m.from];
        if (pos.b[m.to] || m.ep) caps++;
        if (m.promo) promo = true;
        pos = C.makeMove(pos, m);
        if (C.inCheck(pos)) checks++;
      }
      if (caps) tags.push('capture');
      if (checks) tags.push('check');
      if (promo) tags.push('promotion');
      if (C.legalMoves(pos).length === 0 && C.inCheck(pos)) tags.push('mate');
    } catch (e) {}
    return tags;
  }

  var POOL = window.Puzzles.filter(validatePuzzle).map(function (p) {
    return { id: p.id, fen: p.fen, moves: p.moves, rating: p.rating, tier: p.tier, themes: themesOf(p) };
  });

  var state = W.storeJson(KEY, { sets: [], current: null });
  var pp = new C.PuzzlePlayer(root, POOL);
  pp.recordSolved = function () {};
  pp.celebrate = function () {};

  var cycleOn = false;
  var idx = 0;
  var t0 = 0;
  var mistakes = 0;
  var solved = 0;
  var puzzleMistakes = {};

  var elMsg = document.getElementById('wpMsg');
  var elHist = document.getElementById('wpHist');
  var elChart = document.getElementById('wpChart');
  var elTime = document.getElementById('wpTime');
  var elAcc = document.getElementById('wpAcc');
  var elCycle = document.getElementById('wpCycle');

  function setMsg(t, kind) {
    if (!elMsg) return;
    elMsg.textContent = t || '';
    elMsg.className = 'w5-msg' + (kind ? ' ' + kind : '');
  }
  function persist() { W.storeJsonSet(KEY, state); }
  function currentSet() {
    if (!state.current) return null;
    for (var i = 0; i < state.sets.length; i++) if (state.sets[i].id === state.current) return state.sets[i];
    return null;
  }

  function filterPool() {
    var minR = parseInt(document.getElementById('wpMin').value, 10) || 800;
    var maxR = parseInt(document.getElementById('wpMax').value, 10) || 2200;
    var theme = document.getElementById('wpTheme').value;
    return POOL.filter(function (p) {
      if ((p.rating || 0) < minR || (p.rating || 0) > maxR) return false;
      if (theme && theme !== 'all' && p.themes.indexOf(theme) < 0) return false;
      return true;
    });
  }

  function buildSet() {
    var n = parseInt(document.getElementById('wpSize').value, 10) || 50;
    var pool = filterPool();
    if (pool.length < n) {
      setMsg(L('لا يكفي عدد الألغاز المطابقة. المتاح: ', 'Not enough matching puzzles. Available: ') + pool.length, 'bad');
      return;
    }
    var copy = pool.slice();
    copy.sort(function () { return Math.random() - 0.5; });
    var ids = copy.slice(0, n).map(function (p) { return p.id; });
    var set = {
      id: 'wp' + Date.now(),
      size: n,
      min: parseInt(document.getElementById('wpMin').value, 10) || 800,
      max: parseInt(document.getElementById('wpMax').value, 10) || 2200,
      theme: document.getElementById('wpTheme').value,
      ids: ids,
      cycles: []
    };
    state.sets.push(set);
    state.current = set.id;
    persist();
    paintHist();
    setMsg(L('أُنشئت مجموعة ثابتة من ', 'Built a fixed set of ') + n + L(' لغزاً.', ' puzzles.'), 'good');
  }

  function puzzleById(id) {
    for (var i = 0; i < POOL.length; i++) if (POOL[i].id === id) return POOL[i];
    return null;
  }

  function startCycle() {
    var set = currentSet();
    if (!set) { setMsg(L('أنشئ مجموعة أولاً.', 'Build a set first.'), 'bad'); return; }
    cycleOn = true; idx = 0; mistakes = 0; solved = 0; puzzleMistakes = {};
    t0 = Date.now();
    loadIdx();
    tick();
    setMsg(L('بدأت الدورة. حل المجموعة نفسها بأسرع ما يمكن مع الحفاظ على الدقة.', 'Cycle started. Solve the same set as quickly as you can while keeping accuracy.'));
  }

  function loadIdx() {
    var set = currentSet();
    if (!set) return;
    if (idx >= set.ids.length) { finishCycle(); return; }
    var p = puzzleById(set.ids[idx]);
    if (!p) { idx++; loadIdx(); return; }
    pp.locked = false;
    pp.load(p);
    if (elCycle) elCycle.textContent = String((set.cycles.length || 0) + 1);
  }

  function tick() {
    if (!cycleOn) return;
    var sec = Math.floor((Date.now() - t0) / 1000);
    if (elTime) elTime.textContent = String(sec);
    var done = solved + mistakes;
    if (elAcc) elAcc.textContent = done ? Math.round((solved / Math.max(1, solved + mistakes)) * 100) + '%' : '100%';
    setTimeout(tick, 400);
  }

  function finishCycle() {
    cycleOn = false;
    var set = currentSet();
    if (!set) return;
    var total = Date.now() - t0;
    var rec = {
      n: set.cycles.length + 1,
      ms: total,
      accuracy: Math.round((solved / Math.max(1, set.ids.length)) * 100),
      mistakes: puzzleMistakes,
      at: new Date().toISOString()
    };
    set.cycles.push(rec);
    persist();
    paintHist();
    drawChart(set);
    var target = set.cycles.length === 1 ? '' : L(' هدف الدورة التالية: نصف زمن الدورة الأولى تقريباً.', ' Next cycle target: about half the first cycle time.');
    setMsg(L('انتهت الدورة في ', 'Cycle finished in ') + Math.round(total / 1000) + L(' ثانية. الدقة ', ' seconds. Accuracy ') + rec.accuracy + '%.' + target, 'good');
  }

  function paintHist() {
    var set = currentSet();
    if (!elHist) return;
    if (!set) { elHist.innerHTML = L('لا توجد مجموعة بعد.', 'No set yet.'); return; }
    var html = '<b>' + L('المجموعة الحالية: ', 'Current set: ') + set.ids.length + '</b><ul>';
    set.cycles.forEach(function (c) {
      html += '<li>' + L('الدورة ', 'Cycle ') + c.n + ': ' + Math.round(c.ms / 1000) + L(' ث · دقة ', ' s · accuracy ') + c.accuracy + '%</li>';
    });
    html += '</ul>';
    elHist.innerHTML = html;
    drawChart(set);
  }

  function drawChart(set) {
    if (!elChart || !elChart.getContext) return;
    var ctx = elChart.getContext('2d');
    var w = elChart.width = elChart.clientWidth || 640;
    var h = elChart.height = 220;
    ctx.clearRect(0, 0, w, h);
    var cycles = set && set.cycles ? set.cycles : [];
    if (!cycles.length) return;
    var max = 1, i;
    for (i = 0; i < cycles.length; i++) if (cycles[i].ms > max) max = cycles[i].ms;
    var pad = 28;
    var bw = Math.max(12, (w - pad * 2) / cycles.length - 10);
    var light = document.documentElement.getAttribute('data-theme') === 'light' ||
      document.documentElement.getAttribute('data-jqt') === 'arctic';
    ctx.fillStyle = light ? '#102033' : '#f4f8ff';
    ctx.font = '12px sans-serif';
    for (i = 0; i < cycles.length; i++) {
      var bh = Math.round((cycles[i].ms / max) * (h - pad * 2));
      var x = pad + i * ((w - pad * 2) / cycles.length);
      ctx.fillStyle = '#1aa7c4';
      ctx.fillRect(x, h - pad - bh, bw, bh);
      ctx.fillStyle = light ? '#102033' : '#f4f8ff';
      ctx.fillText(String(Math.round(cycles[i].ms / 1000)) + 's', x, h - pad - bh - 6);
      ctx.fillText('C' + cycles[i].n, x, h - 8);
    }
  }

  var orig = pp.setStatus;
  pp.setStatus = function (key, kind, suffix) {
    orig.call(pp, key, kind, suffix);
    if (!cycleOn) return;
    var set = currentSet();
    var pid = set && set.ids[idx];
    if (key === 'puzzleSolved') {
      solved++;
      idx++;
      setTimeout(loadIdx, 240);
    } else if (key === 'puzzleWrong') {
      mistakes++;
      if (pid) puzzleMistakes[pid] = (puzzleMistakes[pid] || 0) + 1;
    }
  };

  document.getElementById('wpBuild').addEventListener('click', buildSet);
  document.getElementById('wpStart').addEventListener('click', startCycle);
  document.getElementById('wpExport').addEventListener('click', function () {
    var blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'woodpecker-progress.json';
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 500);
  });
  document.getElementById('wpImport').addEventListener('change', function () {
    var f = this.files && this.files[0];
    if (!f) return;
    var rd = new FileReader();
    rd.onload = function () {
      try {
        var obj = JSON.parse(String(rd.result || ''));
        if (!obj || !obj.sets) throw new Error('bad');
        state = obj;
        persist();
        paintHist();
        setMsg(L('تم استيراد التقدّم.', 'Progress imported.'), 'good');
      } catch (e) {
        setMsg(L('ملف الاستيراد غير صالح.', 'The import file is not valid.'), 'bad');
      }
    };
    rd.readAsText(f);
  });

  paintHist();
  setMsg(L('طريقة النقار: ثبّت مجموعة ألغاز ثم أعد حلها في دورات أسرع. الفكرة لسميث وتيكانن.', 'Woodpecker method: fix a puzzle set, then repeat it in faster cycles. The method is from Smith and Tikkanen.'));

  window.__woodpecker = {
    poolSize: POOL.length,
    buildSet: buildSet,
    startCycle: startCycle,
    state: function () { return { cycleOn: cycleOn, idx: idx, set: currentSet() }; },
    solveCurrent: function () {
      if (!pp.puzzle) return;
      var guard = 0;
      function stepOnce() {
        if (!pp.puzzle || guard++ > 24) return;
        if (pp.locked) { setTimeout(stepOnce, 80); return; }
        var line = pp.cur || pp.puzzle.moves;
        if (pp.step >= line.length) return;
        var mv = uciMove(pp.pos, line[pp.step]);
        if (!mv) return;
        pp.onSquare(mv.from);
        pp.onSquare(mv.to);
        setTimeout(stepOnce, 500);
      }
      stepOnce();
    }
  };
})();

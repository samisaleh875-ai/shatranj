/* pgn-analysis.js — client-side PGN batch import, replay, and Stockfish analysis. */
(function () {
  'use strict';
  var C = window.Chess, W = window.Wave5, PL = window.PGNLib;
  if (!C || !W || !PL || !document.getElementById('pgnRoot')) return;
  var L = W.L;

  var games = [];
  var sortKey = 'n';
  var sortDir = 1;
  var current = -1;
  var ply = 0;
  var boardEl = document.getElementById('pgnBoard');
  var board = new C.Board(boardEl, { silent: true });
  var analysis = {};
  var running = false;
  var cancel = false;
  var sf = null;

  var elMsg = document.getElementById('pgnMsg');
  var elSkip = document.getElementById('pgnSkip');
  var elTable = document.getElementById('pgnTable');
  var elMoves = document.getElementById('pgnMoves');
  var elBar = document.getElementById('pgnBar');
  var elProg = document.getElementById('pgnProg');
  var elSummary = document.getElementById('pgnSummary');
  var elGraph = document.getElementById('pgnGraph');

  function setMsg(t, kind) {
    if (!elMsg) return;
    elMsg.textContent = t || '';
    elMsg.className = 'w5-msg' + (kind ? ' ' + kind : '');
  }

  function robustSplit(text) {
    text = String(text || '').replace(/\r/g, '').replace(/^\uFEFF/, '');
    return PL.splitGames(text);
  }

  function parseAll(text) {
    games = [];
    var skipped = [];
    var raw = robustSplit(text);
    if (raw.length > 200) raw = raw.slice(0, 200);
    raw.forEach(function (g, i) {
      var loaded = PL.load(g);
      if (!loaded || loaded.error || !loaded.moves || !loaded.moves.length) {
        skipped.push({
          n: i + 1,
          why: loaded && loaded.error === 'illegal'
            ? L('نقلة غير قانونية: ', 'Illegal move: ') + (loaded.badSan || '')
            : L('تعذّر قراءة المباراة.', 'Could not read the game.')
        });
        return;
      }
      var tags = loaded.tags || {};
      games.push({
        n: games.length + 1,
        white: tags.White || '?',
        black: tags.Black || '?',
        result: loaded.result || tags.Result || '*',
        date: tags.Date || '',
        event: tags.Event || '',
        eco: tags.ECO || tags.Opening || '',
        opening: tags.Opening || tags.ECO || '',
        moves: loaded.moves.length,
        loaded: loaded,
        tags: tags,
        raw: g
      });
    });
    if (elSkip) {
      elSkip.innerHTML = skipped.length
        ? skipped.map(function (s) { return '<div class="w5-skip">' + L('تُركت المباراة ', 'Skipped game ') + s.n + ': ' + s.why + '</div>'; }).join('')
        : '';
    }
    renderTable();
    setMsg(L('قُرئت ', 'Parsed ') + games.length + L(' مباراة. المتروك: ', ' games. Skipped: ') + skipped.length, games.length ? 'good' : 'bad');
  }

  function cmp(a, b) {
    var va = a[sortKey], vb = b[sortKey];
    if (sortKey === 'moves' || sortKey === 'n') return ((va || 0) - (vb || 0)) * sortDir;
    va = String(va || ''); vb = String(vb || '');
    return va.localeCompare(vb) * sortDir;
  }

  function renderTable() {
    if (!elTable) return;
    var rows = games.slice().sort(cmp);
    var heads = {
      n: L('الرقم', '#'),
      white: L('الأبيض', 'White'),
      black: L('الأسود', 'Black'),
      result: L('النتيجة', 'Result'),
      date: L('التاريخ', 'Date'),
      event: L('الحدث', 'Event'),
      eco: L('الافتتاح', 'ECO'),
      moves: L('النقلات', 'Moves')
    };
    var html = '<table class="w5-table"><thead><tr>' +
      ['n', 'white', 'black', 'result', 'date', 'event', 'eco', 'moves'].map(function (k) {
        return '<th data-sort="' + k + '"' + (k === 'n' || k === 'result' || k === 'date' || k === 'eco' || k === 'moves' ? ' class="w5-ltr"' : '') + (k === 'event' ? ' class="w5-event"' : '') + '>' + heads[k] + '</th>';
      }).join('') + '</tr></thead><tbody>';
    rows.forEach(function (g) {
      html += '<tr data-n="' + g.n + '"' + (current === g.n ? ' class="is-on"' : '') + '>' +
        '<td class="w5-ltr" dir="ltr"><bdi>' + g.n + '</bdi></td>' +
        '<td><bdi>' + esc(g.white) + '</bdi></td>' +
        '<td><bdi>' + esc(g.black) + '</bdi></td>' +
        '<td class="w5-ltr" dir="ltr"><bdi>' + esc(g.result) + '</bdi></td>' +
        '<td class="w5-ltr" dir="ltr"><bdi>' + esc(g.date) + '</bdi></td>' +
        '<td class="w5-event"><bdi>' + esc(g.event) + '</bdi></td>' +
        '<td class="w5-ltr" dir="ltr"><bdi>' + esc(g.eco || g.opening) + '</bdi></td>' +
        '<td class="w5-ltr" dir="ltr"><bdi>' + g.moves + '</bdi></td></tr>';
    });
    html += '</tbody></table>';
    elTable.innerHTML = html;
    Array.prototype.forEach.call(elTable.querySelectorAll('th'), function (th) {
      th.addEventListener('click', function () {
        var k = th.getAttribute('data-sort');
        if (sortKey === k) sortDir = -sortDir; else { sortKey = k; sortDir = 1; }
        renderTable();
      });
    });
    Array.prototype.forEach.call(elTable.querySelectorAll('tbody tr'), function (tr) {
      tr.addEventListener('click', function () { openGame(parseInt(tr.getAttribute('data-n'), 10)); });
    });
  }

  function esc(s) {
    return String(s || '').replace(/[&<>"]/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c];
    });
  }

  function gameByN(n) {
    for (var i = 0; i < games.length; i++) if (games[i].n === n) return games[i];
    return null;
  }

  function openGame(n) {
    var g = gameByN(n);
    if (!g) return;
    current = n; ply = 0;
    renderTable();
    renderBoard();
    renderMoves();
    drawGraph(g);
  }

  function renderBoard() {
    var g = gameByN(current);
    if (!g) return;
    var pos = g.loaded.positions[ply];
    var last = ply > 0 ? g.loaded.moves[ply - 1] : null;
    board.render(pos, last ? { lastFrom: C.sqIndex(last.from), lastTo: C.sqIndex(last.to) } : {});
  }

  function renderMoves() {
    var g = gameByN(current);
    if (!elMoves) return;
    if (!g) { elMoves.innerHTML = ''; return; }
    var html = '';
    var cls = (analysis[g.n] && analysis[g.n].cls) || [];
    g.loaded.moves.forEach(function (m, i) {
      if (i % 2 === 0) html += '<span>' + ((i / 2) + 1) + '.</span>';
      html += '<button type="button" data-ply="' + (i + 1) + '" class="' + (cls[i] || '') + (ply === i + 1 ? ' is-on' : '') + '">' + esc(m.san) + '</button>';
    });
    elMoves.innerHTML = html;
    Array.prototype.forEach.call(elMoves.querySelectorAll('button'), function (b) {
      b.addEventListener('click', function () { ply = parseInt(b.getAttribute('data-ply'), 10); renderBoard(); renderMoves(); });
    });
  }

  function classify(evals, moves, positions) {
    var cls = [];
    function clamp(x) { return Math.max(-1200, Math.min(1200, x)); }
    for (var i = 0; i < moves.length; i++) {
      var a = evals[i], b = evals[i + 1];
      if (a == null || b == null) { cls[i] = ''; continue; }
      var before = clamp(a);
      var after = -clamp(b);
      var loss = before - after;
      if (loss >= 250) cls[i] = 'blunder';
      else if (loss >= 120) cls[i] = 'mistake';
      else if (loss >= 50) cls[i] = 'inacc';
      else cls[i] = 'good';
    }
    return cls;
  }

  function accuracyOf(cls, side) {
    var n = 0, good = 0, i;
    for (i = 0; i < cls.length; i++) {
      if ((side === 'w' && i % 2) || (side === 'b' && i % 2 === 0)) continue;
      n++;
      if (cls[i] === 'good' || cls[i] === '') good++;
    }
    return n ? Math.round((good / n) * 100) : 0;
  }

  function analyzeGames(list) {
    if (running) return;
    if (!list.length) { setMsg(L('اختر مباراة واحدة على الأقل.', 'Select at least one game.'), 'bad'); return; }
    running = true; cancel = false;
    var depth = parseInt(document.getElementById('pgnDepth').value, 10) || 10;
    var total = 0, done = 0, gi;
    list.forEach(function (g) { total += g.loaded.positions.length; });
    setMsg(L('جارٍ التحليل في عامل مستقل…', 'Analysing in a worker…'));
    W.ensureSf().then(function (engine) {
      sf = engine;
      if (!sf) { running = false; setMsg(L('تعذّر تشغيل ستوكفيش.', 'Stockfish could not start.'), 'bad'); return; }
      gi = 0;
      function nextGame() {
        if (cancel || gi >= list.length) { finishBatch(list); return; }
        var g = list[gi];
        var evals = new Array(g.loaded.positions.length);
        var pi = 0;
        function nextPos() {
          if (cancel) { finishBatch(list); return; }
          if (pi >= g.loaded.positions.length) {
            var cls = classify(evals, g.loaded.moves, g.loaded.positions);
            analysis[g.n] = {
              evals: evals, cls: cls,
              accW: accuracyOf(cls, 'w'), accB: accuracyOf(cls, 'b')
            };
            gi++;
            nextGame();
            return;
          }
          var fen = W.fenOf(g.loaded.positions[pi]);
          if (!W.isLegalFen(fen) && pi > 0) {
            evals[pi] = 0; pi++; done++; progress(done, total); nextPos(); return;
          }
          sf.analyze(fen, depth).then(function (r) {
            var cp = r && typeof r.cp === 'number' ? r.cp : 0;
            evals[pi] = cp;
            pi++; done++;
            progress(done, total);
            nextPos();
          }).catch(function () {
            evals[pi] = 0; pi++; done++; progress(done, total); nextPos();
          });
        }
        nextPos();
      }
      nextGame();
    });
  }

  function progress(done, total) {
    var pct = total ? Math.round((done / total) * 100) : 0;
    if (elBar) elBar.style.width = pct + '%';
    if (elProg) elProg.textContent = pct + '%';
  }

  function finishBatch(list) {
    running = false;
    if (sf && cancel) sf.stop();
    setMsg(cancel ? L('أُلغي التحليل.', 'Analysis cancelled.') : L('اكتمل التحليل.', 'Analysis complete.'), cancel ? 'bad' : 'good');
    if (current > 0) { renderMoves(); drawGraph(gameByN(current)); }
    renderSummary(list);
  }

  function renderSummary(list) {
    if (!elSummary) return;
    var players = {}, openings = {}, mistakes = {}, i, g, a;
    list = list || games;
    list.forEach(function (g) {
      function addP(name, score) {
        if (!players[name]) players[name] = { n: 0, score: 0, acc: 0, accN: 0 };
        players[name].n++; players[name].score += score;
      }
      var res = g.result;
      addP(g.white, res === '1-0' ? 1 : res === '1/2-1/2' ? 0.5 : 0);
      addP(g.black, res === '0-1' ? 1 : res === '1/2-1/2' ? 0.5 : 0);
      var op = g.eco || g.opening || '?';
      openings[op] = (openings[op] || 0) + 1;
      a = analysis[g.n];
      if (a) {
        players[g.white].acc += a.accW; players[g.white].accN++;
        players[g.black].acc += a.accB; players[g.black].accN++;
        a.cls.forEach(function (c, idx) {
          if (c === 'mistake' || c === 'blunder') {
            var mvn = Math.floor(idx / 2) + 1;
            mistakes[mvn] = (mistakes[mvn] || 0) + 1;
          }
        });
      }
    });
    var html = '<h2>' + L('ملخص الدفعة', 'Batch summary') + '</h2>';
    html += '<h3>' + L('نتائج اللاعبين', 'Player scores') + '</h3><ul>';
    Object.keys(players).sort().forEach(function (n) {
      var p = players[n];
      var acc = p.accN ? Math.round(p.acc / p.accN) : '—';
      html += '<li>' + esc(n) + ': ' + p.score + '/' + p.n + L(' · متوسط الدقة ', ' · avg accuracy ') + acc + '</li>';
    });
    html += '</ul><h3>' + L('تكرار الافتتاح', 'Opening frequency') + '</h3><ul>';
    Object.keys(openings).sort(function (a, b) { return openings[b] - openings[a]; }).slice(0, 12).forEach(function (k) {
      html += '<li>' + esc(k) + ': ' + openings[k] + '</li>';
    });
    html += '</ul><h3>' + L('أكثر أرقام النقلات خطأً', 'Most common mistake move numbers') + '</h3><ul>';
    Object.keys(mistakes).sort(function (a, b) { return mistakes[b] - mistakes[a]; }).slice(0, 8).forEach(function (k) {
      html += '<li>' + L('النقلة ', 'Move ') + k + ': ' + mistakes[k] + '</li>';
    });
    html += '</ul>';
    elSummary.innerHTML = html;
  }

  function drawGraph(g) {
    if (!elGraph || !elGraph.getContext || !g) return;
    var ctx = elGraph.getContext('2d');
    var w = elGraph.width = elGraph.clientWidth || 640;
    var h = elGraph.height = 220;
    ctx.clearRect(0, 0, w, h);
    var a = analysis[g.n];
    if (!a || !a.evals) return;
    var mid = h / 2;
    ctx.strokeStyle = '#32e0ff';
    ctx.beginPath();
    a.evals.forEach(function (cp, i) {
      var x = (i / Math.max(1, a.evals.length - 1)) * (w - 16) + 8;
      var whiteCp = (g.loaded.positions[i].turn === 'w') ? cp : -cp;
      var y = mid - Math.max(-400, Math.min(400, whiteCp)) / 400 * (mid - 12);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
  }

  function exportAnnotated() {
    var out = [];
    games.forEach(function (g) {
      var tags = g.tags || {};
      Object.keys(tags).forEach(function (k) { out.push('[' + k + ' "' + String(tags[k]).replace(/"/g, '\\"') + '"]'); });
      out.push('');
      var a = analysis[g.n];
      var line = [];
      g.loaded.moves.forEach(function (m, i) {
        if (i % 2 === 0) line.push(((i / 2) + 1) + '.');
        var nag = '';
        if (a && a.cls[i] === 'blunder') nag = '??';
        else if (a && a.cls[i] === 'mistake') nag = '?';
        else if (a && a.cls[i] === 'inacc') nag = '?!';
        var ev = '';
        if (a && a.evals[i + 1] != null) ev = ' { [%eval ' + (a.evals[i + 1] / 100).toFixed(2) + '] }';
        line.push(m.san + nag + ev);
      });
      line.push(g.result || '*');
      out.push(line.join(' '));
      out.push('');
    });
    var blob = new Blob([out.join('\n')], { type: 'application/x-chess-pgn' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'analysis.pgn';
    a.click();
  }

  document.getElementById('pgnParse').addEventListener('click', function () {
    parseAll(document.getElementById('pgnText').value);
  });
  document.getElementById('pgnFile').addEventListener('change', function () {
    var f = this.files && this.files[0];
    if (!f) return;
    var rd = new FileReader();
    rd.onload = function () {
      document.getElementById('pgnText').value = String(rd.result || '');
      parseAll(String(rd.result || ''));
    };
    rd.readAsText(f);
  });
  document.getElementById('pgnAnalyze').addEventListener('click', function () {
    var g = gameByN(current);
    analyzeGames(g ? [g] : games.slice(0, 1));
  });
  document.getElementById('pgnAnalyzeAll').addEventListener('click', function () { analyzeGames(games.slice()); });
  document.getElementById('pgnCancel').addEventListener('click', function () { cancel = true; if (sf) sf.stop(); });
  document.getElementById('pgnExport').addEventListener('click', exportAnnotated);
  document.getElementById('pgnPrev').addEventListener('click', function () { if (ply > 0) { ply--; renderBoard(); renderMoves(); } });
  document.getElementById('pgnNext').addEventListener('click', function () {
    var g = gameByN(current);
    if (g && ply < g.loaded.moves.length) { ply++; renderBoard(); renderMoves(); }
  });
  document.getElementById('pgnStart').addEventListener('click', function () { ply = 0; renderBoard(); renderMoves(); });
  document.getElementById('pgnEnd').addEventListener('click', function () {
    var g = gameByN(current);
    if (g) { ply = g.loaded.moves.length; renderBoard(); renderMoves(); }
  });

  var SAMPLE = '[Event "Sample A"]\n[White "Alice"]\n[Black "Bob"]\n[Result "1-0"]\n[Date "2024.01.01"]\n[ECO "C20"]\n\n1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6?? 4. Qxf7# 1-0\n\n' +
    '[Event "Sample B"]\n[White "Carol"]\n[Black "Dan"]\n[Result "0-1"]\n[Date "2024.01.02"]\n[ECO "C50"]\n\n1. e4 e5 2. Nf3 {keep} Nc6 3. Bc4 Bc5 4. b4 Bxb4 5. c3 Ba5 $1 6. d4 exd4 7. O-O dxc3 0-1\n\n' +
    '[Event "Sample C"]\n[White "Eve"]\n[Black "Finn"]\n[Result "1/2-1/2"]\n[Date "2024.01.03"]\n\n1. d4 d5 2. c4 e6 3. Nc3 Nf6 4. Bg5 Be7 {[%clk 0:03:00]} 5. e3 O-O 1/2-1/2\n';
  document.getElementById('pgnSample').addEventListener('click', function () {
    document.getElementById('pgnText').value = SAMPLE;
    parseAll(SAMPLE);
  });

  setMsg(L('الصق ملف PGN أو ارفعه. كل المعالجة تتم على جهازك دون رفع إلى خادم.', 'Paste or upload a PGN file. All processing stays on your device, with no server upload.'));

  window.__pgnAnalysis = {
    parseAll: parseAll,
    sample: SAMPLE,
    analyzeFirst: function () { if (games[0]) { current = games[0].n; analyzeGames([games[0]]); } },
    state: function () { return { games: games.length, current: current, running: running, analysis: analysis }; }
  };
})();

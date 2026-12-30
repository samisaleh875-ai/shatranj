/* pairing.js — browser tournament pairings: round-robin (Berger) and Swiss */
(function () {
  'use strict';
  var EN = (document.documentElement.lang === 'en') || /^\/(?:shatranj\/)?en(\/|$)/.test(location.pathname);
  function T(ar, en) { return EN ? en : ar; }
  var KEY = 'sc.pairing.v1';
  var $ = function (id) { return document.getElementById(id); };

  var state = load();

  function load() {
    try {
      var d = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (d && d.players) return d;
    } catch (e) {}
    return { name: '', system: 'swiss', players: [], rounds: [], current: 0 };
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }

  function uid() { return 'p' + Math.random().toString(36).slice(2, 9); }

  function addPlayer(name, rating) {
    name = String(name || '').trim();
    if (!name) return;
    state.players.push({ id: uid(), name: name, rating: parseInt(rating, 10) || 0, bye: false });
    save(); paint();
  }

  function scoreOf(id) {
    var s = 0, r, g;
    for (r = 0; r < state.rounds.length; r++) {
      for (g = 0; g < state.rounds[r].games.length; g++) {
        var m = state.rounds[r].games[g];
        if (m.white === id) s += resultPts(m.result, true);
        if (m.black === id) s += resultPts(m.result, false);
        if (m.bye === id) s += 1;
      }
    }
    return s;
  }
  function resultPts(res, asWhite) {
    if (res === '1-0') return asWhite ? 1 : 0;
    if (res === '0-1') return asWhite ? 0 : 1;
    if (res === '1/2-1/2' || res === '½-½') return 0.5;
    return 0;
  }
  function played(a, b) {
    var r, g;
    for (r = 0; r < state.rounds.length; r++) {
      for (g = 0; g < state.rounds[r].games.length; g++) {
        var m = state.rounds[r].games[g];
        if ((m.white === a && m.black === b) || (m.white === b && m.black === a)) return true;
      }
    }
    return false;
  }
  function colorCount(id) {
    var w = 0, b = 0, last = null, r, g;
    for (r = 0; r < state.rounds.length; r++) {
      for (g = 0; g < state.rounds[r].games.length; g++) {
        var m = state.rounds[r].games[g];
        if (m.white === id) { w++; last = 'w'; }
        if (m.black === id) { b++; last = 'b'; }
      }
    }
    return { w: w, b: b, last: last };
  }
  function hadBye(id) {
    var r, g;
    for (r = 0; r < state.rounds.length; r++) {
      for (g = 0; g < state.rounds[r].games.length; g++) if (state.rounds[r].games[g].bye === id) return true;
    }
    return false;
  }
  function opponents(id) {
    var out = [], r, g;
    for (r = 0; r < state.rounds.length; r++) {
      for (g = 0; g < state.rounds[r].games.length; g++) {
        var m = state.rounds[r].games[g];
        if (m.white === id && m.black) out.push(m.black);
        if (m.black === id && m.white) out.push(m.white);
      }
    }
    return out;
  }
  function buchholz(id) {
    return opponents(id).reduce(function (s, oid) { return s + scoreOf(oid); }, 0);
  }
  function sonneborn(id) {
    var s = 0, r, g;
    for (r = 0; r < state.rounds.length; r++) {
      for (g = 0; g < state.rounds[r].games.length; g++) {
        var m = state.rounds[r].games[g];
        if (m.white === id && m.black) {
          var pts = resultPts(m.result, true);
          s += pts === 1 ? scoreOf(m.black) : pts === 0.5 ? scoreOf(m.black) / 2 : 0;
        }
        if (m.black === id && m.white) {
          var ptsb = resultPts(m.result, false);
          s += ptsb === 1 ? scoreOf(m.white) : ptsb === 0.5 ? scoreOf(m.white) / 2 : 0;
        }
      }
    }
    return s;
  }

  function bergerRounds(ids) {
    var list = ids.slice();
    if (list.length % 2) list.push(null);
    var n = list.length, rounds = [], r, i;
    for (r = 0; r < n - 1; r++) {
      var games = [];
      for (i = 0; i < n / 2; i++) {
        var a = list[i], b = list[n - 1 - i];
        if (a == null) games.push({ white: null, black: b, bye: b, result: 'bye' });
        else if (b == null) games.push({ white: a, black: null, bye: a, result: 'bye' });
        else if (r % 2 === 0) games.push({ white: a, black: b, result: '' });
        else games.push({ white: b, black: a, result: '' });
      }
      rounds.push({ games: games });
      var last = list.pop();
      list.splice(1, 0, last);
    }
    return rounds;
  }

  function assignColors(a, b) {
    var ca = colorCount(a), cb = colorCount(b);
    if (ca.w - ca.b > cb.w - cb.b) return { white: b, black: a, result: '' };
    if (cb.w - cb.b > ca.w - ca.b) return { white: a, black: b, result: '' };
    if (ca.last === 'w' && cb.last !== 'w') return { white: b, black: a, result: '' };
    if (cb.last === 'w' && ca.last !== 'w') return { white: a, black: b, result: '' };
    return { white: a, black: b, result: '' };
  }

  function swissRound() {
    var ranked = state.players.slice().sort(function (x, y) {
      var ds = scoreOf(y.id) - scoreOf(x.id);
      if (ds) return ds;
      return (y.rating || 0) - (x.rating || 0);
    });
    var pool = ranked.map(function (p) { return p.id; });
    var games = [];
    if (pool.length % 2) {
      var i;
      for (i = pool.length - 1; i >= 0; i--) {
        if (!hadBye(pool[i])) {
          games.push({ white: null, black: pool[i], bye: pool[i], result: 'bye' });
          pool.splice(i, 1);
          break;
        }
      }
      if (pool.length % 2) {
        var last = pool.pop();
        games.push({ white: null, black: last, bye: last, result: 'bye' });
      }
    }
    var used = {};
    function take(id) { used[id] = 1; }
    var p;
    for (p = 0; p < pool.length; p++) {
      var a = pool[p];
      if (used[a]) continue;
      var partner = null, q;
      for (q = p + 1; q < pool.length; q++) {
        var b = pool[q];
        if (used[b] || played(a, b)) continue;
        partner = b; break;
      }
      if (!partner) {
        for (q = p + 1; q < pool.length; q++) if (!used[pool[q]]) { partner = pool[q]; break; }
      }
      if (!partner) continue;
      take(a); take(partner);
      games.push(assignColors(a, partner));
    }
    return { games: games };
  }

  function startEvent() {
    if (state.players.length < 2) {
      alert(T('أضف لاعبين اثنين على الأقل.', 'Add at least two players.'));
      return;
    }
    state.rounds = [];
    state.current = 0;
    if (state.system === 'rr') {
      state.rounds = bergerRounds(state.players.map(function (p) { return p.id; }));
    } else {
      state.rounds = [swissRound()];
    }
    save(); paint();
  }

  function nextRound() {
    if (state.system === 'rr') {
      if (state.current + 1 < state.rounds.length) state.current++;
    } else {
      if (!roundComplete(state.rounds[state.current])) {
        alert(T('أدخل نتائج الجولة الحالية أولاً.', 'Enter the current round results first.'));
        return;
      }
      state.rounds.push(swissRound());
      state.current = state.rounds.length - 1;
    }
    save(); paint();
  }

  function roundComplete(round) {
    if (!round) return false;
    return round.games.every(function (g) { return g.bye || g.result; });
  }

  function nameOf(id) {
    var p = state.players.filter(function (x) { return x.id === id; })[0];
    return p ? p.name : '—';
  }

  function paint() {
    var list = $('prPlayers');
    if (list) {
      list.innerHTML = '';
      state.players.forEach(function (p, idx) {
        var li = document.createElement('li');
        li.textContent = (idx + 1) + '. ' + p.name + (p.rating ? ' (' + p.rating + ')' : '');
        var del = document.createElement('button');
        del.type = 'button'; del.className = 'btn btn-ghost'; del.textContent = T('حذف', 'Remove');
        del.addEventListener('click', function () {
          state.players = state.players.filter(function (x) { return x.id !== p.id; });
          save(); paint();
        });
        li.appendChild(del);
        list.appendChild(li);
      });
    }
    var sys = $('prSystem');
    if (sys) sys.value = state.system;
    var nm = $('prName');
    if (nm && document.activeElement !== nm) nm.value = state.name || '';

    var roundBox = $('prRound');
    if (roundBox) {
      roundBox.innerHTML = '';
      var round = state.rounds[state.current];
      if (!round) {
        roundBox.innerHTML = '<p class="tr-muted">' + T('ابدأ البطولة بعد إدخال اللاعبين.', 'Start the event after entering the players.') + '</p>';
      } else {
        var h = document.createElement('h2');
        h.textContent = T('الجولة ', 'Round ') + (state.current + 1);
        roundBox.appendChild(h);
        round.games.forEach(function (g, gi) {
          var row = document.createElement('div');
          row.className = 'tr-card pr-pair';
          if (g.bye) {
            row.innerHTML = '<span></span>';
            row.querySelector('span').textContent = nameOf(g.bye) + ' — ' + T('إعفاء (نقطة)', 'bye (1 point)');
          } else {
            var lab = document.createElement('span');
            lab.textContent = nameOf(g.white) + T(' (أبيض)', ' (White)') + ' — ' + nameOf(g.black) + T(' (أسود)', ' (Black)');
            var sel = document.createElement('select');
            sel.setAttribute('aria-label', T('النتيجة', 'Result'));
            [['', T('النتيجة', 'Result')], ['1-0', '1-0'], ['1/2-1/2', '½-½'], ['0-1', '0-1']].forEach(function (opt) {
              var o = document.createElement('option');
              o.value = opt[0]; o.textContent = opt[1];
              if (g.result === opt[0]) o.selected = true;
              sel.appendChild(o);
            });
            sel.addEventListener('change', function () {
              state.rounds[state.current].games[gi].result = sel.value;
              save(); paintStandings();
            });
            row.appendChild(lab); row.appendChild(sel);
          }
          roundBox.appendChild(row);
        });
      }
    }
    paintStandings();
  }

  function paintStandings() {
    var box = $('prStand');
    if (!box) return;
    var rows = state.players.map(function (p) {
      return { p: p, pts: scoreOf(p.id), bh: buchholz(p.id), sb: sonneborn(p.id) };
    }).sort(function (a, b) {
      if (b.pts !== a.pts) return b.pts - a.pts;
      if (b.bh !== a.bh) return b.bh - a.bh;
      return b.sb - a.sb;
    });
    var html = '<div class="table-wrap"><table class="pr-table"><thead><tr>' +
      '<th>#</th><th>' + T('اللاعب', 'Player') + '</th><th>' + T('نقاط', 'Pts') + '</th>' +
      '<th>Buchholz</th><th>Sonneborn-Berger</th></tr></thead><tbody>';
    rows.forEach(function (r, i) {
      html += '<tr><td>' + (i + 1) + '</td><td>' + escapeHtml(r.p.name) + '</td><td>' + r.pts + '</td><td>' +
        r.bh.toFixed(1) + '</td><td>' + r.sb.toFixed(1) + '</td></tr>';
    });
    html += '</tbody></table></div>';
    box.innerHTML = html;
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }

  function exportJson() {
    download('pairing.json', JSON.stringify(state, null, 2), 'application/json');
  }
  function exportCsv() {
    var lines = ['rank,player,rating,points,buchholz,sonneborn'];
    var rows = state.players.map(function (p) {
      return { p: p, pts: scoreOf(p.id), bh: buchholz(p.id), sb: sonneborn(p.id) };
    }).sort(function (a, b) { return b.pts - a.pts || b.bh - a.bh; });
    rows.forEach(function (r, i) {
      lines.push([i + 1, '"' + r.p.name.replace(/"/g, '""') + '"', r.p.rating || 0, r.pts, r.bh.toFixed(1), r.sb.toFixed(1)].join(','));
    });
    download('pairing.csv', lines.join('\n'), 'text/csv');
  }
  function download(name, text, type) {
    var blob = new Blob([text], { type: type });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
  }

  var addBtn = $('prAdd');
  if (addBtn) addBtn.addEventListener('click', function () {
    addPlayer($('prPlayer').value, $('prRating').value);
    $('prPlayer').value = ''; $('prRating').value = '';
  });
  var sys = $('prSystem');
  if (sys) sys.addEventListener('change', function () { state.system = sys.value === 'rr' ? 'rr' : 'swiss'; save(); });
  var nm = $('prName');
  if (nm) nm.addEventListener('input', function () { state.name = nm.value; save(); });
  if ($('prStart')) $('prStart').addEventListener('click', startEvent);
  if ($('prNext')) $('prNext').addEventListener('click', nextRound);
  if ($('prPrint')) $('prPrint').addEventListener('click', function () { window.print(); });
  if ($('prJson')) $('prJson').addEventListener('click', exportJson);
  if ($('prCsv')) $('prCsv').addEventListener('click', exportCsv);
  if ($('prReset')) $('prReset').addEventListener('click', function () {
    if (!window.confirm(T('مسح البطولة الحالية؟', 'Clear the current event?'))) return;
    state = { name: '', system: 'swiss', players: [], rounds: [], current: 0 };
    save(); paint();
  });
  paint();
})();

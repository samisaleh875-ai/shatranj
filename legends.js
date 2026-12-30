/* legends.js — عارض الأدوار الأسطورية: نقلات + شرح عربي لكل نقلة مهمة. */
(function () {
  'use strict';
  var C = window.Chess, L = window.PGNLib, DATA = window.LEGENDS || [];
  var boardEl = document.getElementById('lgBoard');
  if (!C || !L || !boardEl || !DATA.length) return;

  var EN = (document.documentElement.lang === 'en') || /^\/(?:shatranj\/)?en(\/|$)/.test(location.pathname);
  function nm(game) { return (EN && game.en) ? game.en : game.ar; }
  var NAME = {
    'أدولف أندرسن': 'Adolf Anderssen',
    'بول مورفي': 'Paul Morphy',
    'دونالد بيرن': 'Donald Byrne',
    'الدوق كارل و الكونت إيزوار': 'Duke Karl and Count Isouard',
    'بوبي فيشر': 'Bobby Fischer',
    'جان دوفريزن': 'Jean Dufresne',
    'ليونيل كيزيريتسكي': 'Lionel Kieseritzky',
    'باريس': 'Paris',
    'برلين': 'Berlin',
    'لندن': 'London',
    'نيويورك': 'New York'
  };
  function label(s) { return EN && NAME[s] ? NAME[s] : s; }
  var board = new C.Board(boardEl, {});
  var elPick = document.getElementById('lgPick');
  var elMoves = document.getElementById('lgMoves');
  var elNote = document.getElementById('lgNote');
  var elHead = document.getElementById('lgHead');
  var elInfo = document.getElementById('lgInfo');
  var elCount = document.getElementById('lgCount');
  var btnFirst = document.getElementById('lgFirst'), btnPrev = document.getElementById('lgPrev');
  var btnNext = document.getElementById('lgNext'), btnLast = document.getElementById('lgLast');
  var btnPlay = document.getElementById('lgPlay');

  var cur = DATA[0], g = null, idx = 0, timer = null, mvBtns = [];

  function side(c) { return c === 'w' ? (EN ? 'White' : 'الأبيض') : (EN ? 'Black' : 'الأسود'); }
  function num(i) { return Math.ceil(i / 2); }

  function stop() { if (timer) { clearInterval(timer); timer = null; } if (btnPlay) btnPlay.textContent = EN ? '▶ Autoplay' : '▶ تشغيل تلقائي'; }

  function load(game) {
    stop();
    cur = game;
    g = L.load(L.splitGames(game.pgn)[0]);
    if (g && g.error) { elNote.textContent = EN ? 'This game could not be read.' : 'مشكلة في قراءة المباراة.'; return; }
    elHead.textContent = nm(game);
    elInfo.innerHTML = '<b>' + label(game.white) + '</b> ' + (EN ? 'vs' : 'ضد') + ' <b>' + label(game.black) + '</b> — ' + label(game.place) + ' ' + game.year +
      ' · ' + (game.result === '1-0' ? (EN ? 'White won' : 'الأبيض كسب') : game.result === '0-1' ? (EN ? 'Black won' : 'الأسود كسب') : (EN ? 'Draw' : 'تعادل'));
    buildList();
    idx = 0;
    render();
    Array.prototype.forEach.call(elPick.querySelectorAll('button'), function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-g') === game.id));
    });
  }

  function buildList() {
    elMoves.textContent = '';
    mvBtns = [];
    g.moves.forEach(function (m, i) {
      if (i % 2 === 0) {
        var n = document.createElement('span'); n.className = 'gv-no'; n.textContent = (i / 2 + 1) + '.';
        elMoves.appendChild(n);
      }
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'gv-mv'; b.textContent = m.san;
      if (cur.notes && cur.notes[String(i + 1)]) b.classList.add('has-note');
      b.addEventListener('click', function () { stop(); idx = i + 1; render(); });
      elMoves.appendChild(b); mvBtns.push(b);
    });
  }

  function render() {
    var total = g.moves.length;
    var pos = g.positions[idx];
    var marks = {};
    if (idx > 0) {
      var mv = g.moves[idx - 1];
      marks.lastFrom = C.sqIndex(mv.from); marks.lastTo = C.sqIndex(mv.to);
    }
    if (C.inCheck(pos)) marks.check = C.kingSquare(pos.b, pos.turn);
    board.render(pos, marks);

    btnFirst.disabled = btnPrev.disabled = idx === 0;
    btnNext.disabled = btnLast.disabled = idx === total;
    mvBtns.forEach(function (b, i) {
      b.classList.toggle('on', i === idx - 1);
      b.classList.toggle('done', i < idx - 1);
    });
    elCount.textContent = EN ? ('Move ' + idx + ' of ' + total) : ('النقلة ' + idx + ' من ' + total);

    var note = cur.notes && cur.notes[String(idx)];
    if (idx === 0) {
      elNote.innerHTML = '<b>' + (EN ? 'Start.' : 'البداية.') + '</b> ' + (EN && cur.about_en ? cur.about_en : (EN ? '' : cur.about));
    } else {
      var mv2 = g.moves[idx - 1];
      var head = '<b>' + num(idx) + (pos.turn === 'w' ? '... ' : '. ') + mv2.san + '</b> — ';
      elNote.innerHTML = head + ((note && !EN) ? note.replace(/^\d+\.[^\s]*\s/, '') : (EN ? 'Follow the game move by move. Highlighted moves are the key moments.' : (note ? note.replace(/^\d+\.[^\s]*\s/, '') : 'نقلة عادية، مفيش شرح مخصوص ليها. اضغط «التالي» لحد ما توصل لنقلة مشروحة (اللي بلون مختلف في القائمة).')));
    }
  }

  function step(d) { stop(); idx = Math.max(0, Math.min(g.moves.length, idx + d)); render(); }

  if (btnFirst) btnFirst.addEventListener('click', function () { stop(); idx = 0; render(); });
  if (btnPrev) btnPrev.addEventListener('click', function () { step(-1); });
  if (btnNext) btnNext.addEventListener('click', function () { step(1); });
  if (btnLast) btnLast.addEventListener('click', function () { stop(); idx = g.moves.length; render(); });
  if (btnPlay) btnPlay.addEventListener('click', function () {
    if (timer) { stop(); return; }
    btnPlay.textContent = EN ? '⏸ Pause' : '⏸ وقف';
    timer = setInterval(function () {
      if (idx >= g.moves.length) { stop(); return; }
      idx++; render();
    }, 1400);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') step(-1);
    else if (e.key === 'ArrowRight') step(1);
  });

  elPick.innerHTML = DATA.map(function (game) {
    return '<button type="button" class="chip" data-g="' + game.id + '" aria-pressed="false">' + nm(game) + '</button>';
  }).join('');
  elPick.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('button[data-g]');
    if (!b) return;
    var game = DATA.filter(function (x) { return x.id === b.getAttribute('data-g'); })[0];
    if (game) load(game);
  });

  load(DATA[0]);
})();

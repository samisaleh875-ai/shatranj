/* replay.js — صفحة مشغّل الأدوار. تعتمد على engine.js وpgnlib.js فقط. */
(function () {
  'use strict';
  var C = window.Chess, L = window.PGNLib;
  var $ = function (id) { return document.getElementById(id); };
  var boardEl = document.querySelector('.board');
  if (!C || !L || !boardEl) return;
  var board = new C.Board(boardEl, {});
  var ta = $('pgnIn'), msg = $('pgnMsg'), info = $('gInfo'), statusEl = $('rpStatus'), movesEl = $('rpMoves');

  /* أسماء لاعبي المباريات المحفوظة بالعربي (مفيش إنجليزي جوه صفحة عربية) */
  var AR_NAMES = {
    'Paul Morphy': 'بول مورفي',
    'Duke of Brunswick and Count Isouard': 'دوق برونزويك والكونت إسوار',
    'Adolf Anderssen': 'أدولف أندرسن',
    'Lionel Kieseritzky': 'ليونيل كيزيريتزكي',
    'Jean Dufresne': 'جان دوفريسن',
    'Legall de Kermeur': 'ليغال دي كيرمور',
    'Saint Brie': 'سان بري',
    'Esteban Canal': 'إستيبان كانال',
    'Amateur': 'لاعب هاوٍ'
  };
  var IS_AR = (document.documentElement.lang || 'ar').slice(0, 2) === 'ar';
  var EN_PLACES = { 'باريس': 'Paris', 'دار الأوبرا': 'Paris Opera', 'لندن': 'London', 'برلين': 'Berlin' };
  function T(ar, en) { return IS_AR ? ar : en; }
  function pname(s) {
    if (!s) return '؟';
    return IS_AR ? (AR_NAMES[s] || s) : (EN_PLACES[s] || s);
  }
  var pick = $('gamePick'), pickWrap = $('pickWrap'), speed = $('speed'), playBtn = $('btnPlay');
  var g = null, idx = 0, timer = null, btns = [], all = [];

  var SAMPLE = '[Event "باريس"]\n[Site "دار الأوبرا"]\n[Date "1858.??.??"]\n[White "Paul Morphy"]\n[Black "Duke of Brunswick and Count Isouard"]\n[Result "1-0"]\n\n1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7 8. Nc3 c6 9. Bg5 b5 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7 14. Rd1 Qe6 15. Bxd7+ Nxd7 16. Qb8+ Nxb8 17. Rd8# 1-0';

  function side(c) { return c === 'w' ? T('الأبيض', 'White') : T('الأسود', 'Black'); }
  function resText(r) { return r === '1-0' ? T('الأبيض كسب', 'White won') : r === '0-1' ? T('الأسود كسب', 'Black won') : r === '1/2-1/2' ? T('تعادل', 'Draw') : T('النتيجة غير محددة', 'Result not given'); }

  function stop() { if (timer) { clearInterval(timer); timer = null; } playBtn.textContent = T('▶ شغّل', '▶ Play'); }
  function setMsg(t, bad) { msg.textContent = t; msg.className = 'small ' + (bad ? 'rp-bad' : 'muted'); }

  function build() {
    movesEl.textContent = ''; btns = [];
    g.moves.forEach(function (m, i) {
      if (i % 2 === 0) { var n = document.createElement('span'); n.className = 'gv-no'; n.textContent = (i / 2 + 1) + '.'; movesEl.appendChild(n); }
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'gv-mv'; b.textContent = m.san;
      b.addEventListener('click', function () { stop(); set(i + 1); });
      movesEl.appendChild(b); btns.push(b);
    });
  }

  function render() {
    var pos = g.positions[idx], marks = {};
    if (idx > 0) { marks.lastFrom = C.sqIndex(g.moves[idx - 1].from); marks.lastTo = C.sqIndex(g.moves[idx - 1].to); }
    var st = L.status(g, idx);
    if (st.check) marks.check = C.kingSquare(pos.b, pos.turn);
    board.render(pos, marks);
    for (var i = 0; i < btns.length; i++) btns[i].classList.toggle('cur', i === idx - 1);
    var cur = btns[idx - 1];
    if (cur) {
      var top = cur.offsetTop - movesEl.offsetTop;
      if (top < movesEl.scrollTop || top + cur.offsetHeight > movesEl.scrollTop + movesEl.clientHeight) movesEl.scrollTop = Math.max(0, top - movesEl.clientHeight / 2);
    } else movesEl.scrollTop = 0;
    var total = g.moves.length, t;
    var head = T('نصف النقلة ', 'Half-move ') + idx + T(' من ', ' of ') + total + (idx > 0 ? ' · ' + g.moves[idx - 1].san : '') + ' — ';
    if (st.mate) t = T('كش مات! ', 'Checkmate! ') + side(pos.turn === 'w' ? 'b' : 'w') + T(' كسب.', ' wins.');
    else if (st.stalemate) t = T('تعادل بالجمود: مفيش نقلة قانونية والملك مش في كش.', 'Stalemate: no legal move and the king is not in check.');
    else if (st.insufficient) t = T('تعادل: مفيش قطع كفاية للمات.', 'Draw: not enough material to mate.');
    else {
      t = (st.check ? T('كش! ', 'Check! ') : '') + T('الدور على ', 'To move: ') + side(pos.turn) + '.';
      if (st.threefold) t += T(' الوضع اتكرر 3 مرات، ممكن يُطلب التعادل.', ' The position repeated three times, a draw can be claimed.');
      if (st.fifty) t += T(' عدّى 50 نقلة من غير أكل أو حركة بيدق، ممكن يُطلب التعادل.', ' Fifty moves passed with no capture or pawn move, a draw can be claimed.');
    }
    if (idx === total && total > 0) t += T(' نتيجة الدور المكتوبة: ', ' Score of the game: ') + resText(g.result) + '.';
    statusEl.textContent = head + t;
    $('btnFirst').disabled = $('btnPrev').disabled = idx === 0;
    $('btnNext').disabled = $('btnLast').disabled = idx === total;
  }

  function set(i) { idx = Math.max(0, Math.min(g.moves.length, i)); render(); }

  function show(game) {
    stop();
    var r = L.load(game);
    if (r.error === 'fen') { setMsg('الـFEN اللي في الدور مش مظبوط، مش قادر أرسم الرقعة.', true); return false; }
    g = r;
    var tg = g.tags, line = [];
    if (tg.White || tg.Black) line.push(pname(tg.White) + ' – ' + pname(tg.Black));
    if (tg.Event) line.push(pname(tg.Event));
    if (tg.Date && !/^\?/.test(tg.Date)) line.push(tg.Date.replace(/\.\?\?/g, ''));
    info.textContent = line.join(' · ');
    build();
    idx = 0; render();
    if (g.error === 'illegal') {
      setMsg('وقفت عند النقلة رقم ' + g.badIndex + ' («' + g.badSan + '») لأنها مش قانونية في الوضع ده. اتحمّل ' + g.moves.length + ' نصف نقلة قبلها بس.', true);
    } else if (g.moves.length === 0) {
      setMsg(T('الدور اتحمّل من غير نقلات. الرقعة بتبين الوضع الابتدائي.', 'The game loaded with no moves. The board shows the starting position.'), false);
    } else {
      setMsg(T('اتحمّل الدور: ', 'Game loaded: ') + g.moves.length + T(' نصف نقلة.', ' half-moves.'), false);
    }
    return true;
  }

  function loadText(text) {
    var gs = L.splitGames(text);
    if (!gs.length) { setMsg(T('مفيش PGN في النص. الصق الدور أو اختار ملف.', 'No PGN found in the text. Paste a game or pick a file.'), true); return; }
    all = gs;
    pick.textContent = '';
    gs.forEach(function (x, i) {
      var t = L.parseTags(x.tags), o = document.createElement('option');
      o.value = i; o.textContent = (i + 1) + '. ' + pname(t.White) + ' – ' + pname(t.Black);
      pick.appendChild(o);
    });
    pickWrap.hidden = gs.length < 2;
    show(gs[0]);
    if (gs.length > 1) setMsg(T('الملف فيه ' + gs.length + ' دور. اتحمّل الأول، واختار غيره من القايمة.', 'The file has ' + gs.length + ' games. The first one loaded, pick another from the list.'), false);
  }

  function interval() { return parseInt(speed.value, 10) || 1000; }
  function startPlay() {
    if (!g || !g.moves.length) return;
    if (idx >= g.moves.length) set(0);
    playBtn.textContent = T('⏸ وقّف', '⏸ Pause');
    timer = setInterval(function () { if (idx >= g.moves.length) { stop(); return; } set(idx + 1); if (idx >= g.moves.length) stop(); }, interval());
  }

  $('btnLoad').addEventListener('click', function () { loadText(ta.value); });
  $('btnSample').addEventListener('click', function () { ta.value = SAMPLE; loadText(SAMPLE); });
  $('btnClear').addEventListener('click', function () { stop(); ta.value = ''; setMsg('', false); });
  $('fileIn').addEventListener('change', function (e) {
    var f = e.target.files[0]; if (!f) return;
    if (f.size > 5 * 1024 * 1024) { setMsg(T('الملف أكبر من 5 ميجا.', 'The file is larger than 5 MB.'), true); return; }
    var rd = new FileReader();
    rd.onload = function () { ta.value = String(rd.result).slice(0, 2000000); loadText(ta.value); };
    rd.onerror = function () { setMsg(T('معرفتش أقرا الملف.', 'Could not read the file.'), true); };
    rd.readAsText(f);
    e.target.value = '';
  });
  pick.addEventListener('change', function () { show(all[parseInt(pick.value, 10)]); });
  $('btnFirst').addEventListener('click', function () { if (g) { stop(); set(0); } });
  $('btnPrev').addEventListener('click', function () { if (g) { stop(); set(idx - 1); } });
  $('btnNext').addEventListener('click', function () { if (g) { stop(); set(idx + 1); } });
  $('btnLast').addEventListener('click', function () { if (g) { stop(); set(g.moves.length); } });
  playBtn.addEventListener('click', function () { if (!g) return; if (timer) stop(); else startPlay(); });
  speed.addEventListener('change', function () { if (timer) { stop(); startPlay(); } });
  document.addEventListener('keydown', function (e) {
    if (!g || /^(TEXTAREA|SELECT|INPUT)$/.test((e.target.tagName || ''))) return;
    if (e.key === 'ArrowLeft') { stop(); set(idx + 1); e.preventDefault(); }
    else if (e.key === 'ArrowRight') { stop(); set(idx - 1); e.preventDefault(); }
    else if (e.key === 'Home') { stop(); set(0); }
    else if (e.key === 'End') { stop(); set(g.moves.length); }
  });
  // الحالة قبل تحميل أي دور: أزرار التحكم معطلة لأنه مفيش دور
  ['btnFirst', 'btnPrev', 'btnNext', 'btnLast', 'btnPlay'].forEach(function (id) { $(id).disabled = true; });
  var origShow = show;
  show = function (x) { var ok = origShow(x); if (ok) { playBtn.disabled = false; } return ok; };
  var GAMES = {
    opera: "[Event \"Paris\"]\n[Date \"1858.??.??\"]\n[White \"Paul Morphy\"]\n[Black \"Duke of Brunswick and Count Isouard\"]\n[Result \"1-0\"]\n\n1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7 8. Nc3 c6 9. Bg5 b5 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7 14. Rd1 Qe6 15. Bxd7+ Nxd7 16. Qb8+ Nxb8 17. Rd8# 1-0",
    immortal: "[Event \"London\"]\n[Date \"1851.06.21\"]\n[White \"Adolf Anderssen\"]\n[Black \"Lionel Kieseritzky\"]\n[Result \"1-0\"]\n\n1. e4 e5 2. f4 exf4 3. Bc4 Qh4+ 4. Kf1 b5 5. Bxb5 Nf6 6. Nf3 Qh6 7. d3 Nh5 8. Nh4 Qg5 9. Nf5 c6 10. g4 Nf6 11. Rg1 cxb5 12. h4 Qg6 13. h5 Qg5 14. Qf3 Ng8 15. Bxf4 Qf6 16. Nc3 Bc5 17. Nd5 Qxb2 18. Bd6 Bxg1 19. e5 Qxa1+ 20. Ke2 Na6 21. Nxg7+ Kd8 22. Qf6+ Nxf6 23. Be7# 1-0",
    evergreen: "[Event \"Berlin\"]\n[Date \"1852.??.??\"]\n[White \"Adolf Anderssen\"]\n[Black \"Jean Dufresne\"]\n[Result \"1-0\"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. b4 Bxb4 5. c3 Ba5 6. d4 exd4 7. O-O d3 8. Qb3 Qf6 9. e5 Qg6 10. Re1 Nge7 11. Ba3 b5 12. Qxb5 Rb8 13. Qa4 Bb6 14. Nbd2 Bb7 15. Ne4 Qf5 16. Bxd3 Qh5 17. Nf6+ gxf6 18. exf6 Rg8 19. Rad1 Qxf3 20. Rxe7+ Nxe7 21. Qxd7+ Kxd7 22. Bf5+ Ke8 23. Bd7+ Kf8 24. Bxe7# 1-0",
    legal: "[Event \"Paris\"]\n[Date \"1750.??.??\"]\n[White \"Legall de Kermeur\"]\n[Black \"Saint Brie\"]\n[Result \"1-0\"]\n\n1. e4 e5 2. Nf3 d6 3. Bc4 Bg4 4. Nc3 g6 5. Nxe5 Bxd1 6. Bxf7+ Ke7 7. Nd5# 1-0",
    peruvian: "[Event \"Paris\"]\n[Date \"1934.??.??\"]\n[White \"Esteban Canal\"]\n[Black \"Amateur\"]\n[Result \"1-0\"]\n\n1. e4 d5 2. exd5 Qxd5 3. Nc3 Qa5 4. d4 c6 5. Nf3 Bg4 6. Bf4 e6 7. h3 Bxf3 8. Qxf3 Bb4 9. Be2 Nd7 10. a3 O-O-O 11. axb4 Qxa1+ 12. Kd2 Qxh1 13. Qxc6+ bxc6 14. Ba6# 1-0"
  };
  board.render(C.parseFEN(C.START), {});
  statusEl.textContent = T('الصق دور بصيغة PGN أو اختار ملف، وبعدين اضغط «حمّل الدور».', 'Paste a game in PGN or pick a file, then press Load.');
  // دور محدد في الرابط: /replay?id=opera
  (function () {
    var q = location.search.replace(/^\?/, '').split('&'), id = '';
    for (var i = 0; i < q.length; i++) { var kv = q[i].split('='); if (kv[0] === 'id') id = decodeURIComponent(kv[1] || ''); }
    if (id && GAMES[id]) { ta.value = GAMES[id]; loadText(GAMES[id]); }
  })();
})();

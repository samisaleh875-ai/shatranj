/* coach-level.js — باب واحد من أبواب المدرّب العربي: درس + تمارين على رقعة + فيديوهات + كتب. */
(function () {
  'use strict';
  var C = window.Chess;
  var root = document.getElementById('clRoot');
  if (!C || !root) return;

  var N = parseInt(document.body.getAttribute('data-level') || '1', 10);
  var LV = (window.CoachLevels || []).filter(function (x) { return x.n === N; })[0];
  if (!LV) { root.innerHTML = '<p>الباب ده مش موجود.</p>'; return; }
  var EN = (document.documentElement.getAttribute('data-force-lang') === 'en') || ((document.documentElement.lang || '').slice(0, 2) === 'en') || /^\/(?:shatranj\/)?en(\/|$)/.test(location.pathname);
  function tx(ar, en) { return EN ? en : ar; }

  var K = 'ch_lv_prog';
  var AR = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
  function arNum(n) { return AR[n - 1] || String(n); }
  function prog() { try { return JSON.parse(localStorage.getItem(K) || '{}'); } catch (e) { return {}; } }
  function saveProg(p) { try { localStorage.setItem(K, JSON.stringify(p)); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function uci(m) { return C.sqName(m.from) + C.sqName(m.to) + (m.promo || ''); }
  var PC_KEY = { 'البيدق': 'pawn', 'الحصان': 'knight', 'الفيل': 'bishop', 'الرخ': 'rook', 'الوزير': 'queen', 'الملك': 'king' };

  var P = prog();
  var done = (P[N] && P[N].d) || [];
  function markDone(i) {
    var p = prog(); p[N] = p[N] || { d: [] };
    if (p[N].d.indexOf(i) < 0) p[N].d.push(i);
    saveProg(p);
    updateCount();
  }
  function updateCount() {
    var p = prog(), d = (p[N] && p[N].d) || [];
    var el = document.getElementById('clCount');
    if (!el) return;
    var total = LV.drills.length;
    if (d.length >= total) {
      el.innerHTML = EN ? '<b>You finished every drill in this chapter.</b> Play a game at this level? <button type="button" class="btn" id="clDoneSay" style="margin-top:8px">Listen to the coach</button>' : '<b>خلصت كل تمارين الباب ✓</b> — إيه رأيك تلعب مباراة على المستوى ده؟ <button type="button" class="btn" id="clDoneSay" style="margin-top:8px">🔊 اسمع كلمة المدرّب</button>';
      var db = document.getElementById('clDoneSay');
      if (db) db.addEventListener('click', function () {
        if (window.CoachAudio) CoachAudio.play('coach_done', 'تمام! خلصت الباب. إيه رأيك تلعب مباراة على المستوى ده وتشوف الفرق؟');
      });
    }
    else el.innerHTML = EN ? ('Finished <b>' + d.length + '</b> of <b>' + total + '</b> drills.') : ('خلصت <b>' + arNum(d.length) + '</b> من <b>' + arNum(total) + '</b> تمارين.');
  }

  /* ---------- header ---------- */
  var prevLv = LV.n > 1 ? LV.n - 1 : 0, nextLv = LV.n < 6 ? LV.n + 1 : 0;
  var h = '';
  h += '<p class="cl-crumb"><a href="' + (EN ? '/en/coach' : '/coach') + '">' + tx('المدرّب العربي', 'Coach') + '</a> ' + tx('← الباب ', 'Chapter ') + (EN ? LV.n : arNum(LV.n)) + '</p>';
  var _h1 = document.getElementById('clH1');
  if (_h1 && !EN) _h1.textContent = 'الباب ' + arNum(LV.n) + ': ' + LV.name;
  h += '<p class="cl-tag">' + esc(EN ? 'Lesson' : LV.tag) + ' · 10–20 ' + tx('دقيقة', 'minutes') + '</p>';
  h += '<p class="lead">' + esc(EN ? 'Work through the lesson, then try the board drills.' : LV.goal) + '</p>';
  h += '<p class="cl-audio"><button type="button" class="btn" id="clListen">🔊 ' + tx('اسمع مقدمة الباب', 'Listen to the chapter introduction') + '</button></p>';
  h += '<div class="cl-prog" id="clCount"></div>';

  /* ---------- lesson ---------- */
  h += '<section class="cl-sec"><h2>' + tx('الشرح', 'Lesson') + '</h2>';
  LV.lesson.forEach(function (s) {
    h += '<div class="cl-less"><h3>' + esc(EN ? 'Key idea' : s.h) + '</h3><p>' + esc(EN ? 'Read the board, then try the drill below.' : s.p) + '</p></div>';
  });
  h += '</section>';

  /* ---------- piece demos ---------- */
  if (LV.pieces && LV.pieces.length) {
    h += '<section class="cl-sec"><h2>' + esc(EN ? 'The pieces one by one' : (LV.demoTitle || 'القطع واحدة واحدة')) + '</h2><p class="small muted">' + esc(EN ? 'Each piece is shown on its own board. Watch the move, then try it yourself.' : (LV.demoIntro || 'كل قطعة على رقعة لوحدها، والأسهم بتوريك كل المربعات اللي تقدر تروحها. دوس «اسمع» تسمع شرحها، و«شوف الحركة» تشوفها بتتحرك خطوة خطوة، وبعدها تلعبها إنت بنفسك في «دورك إنت» — ولو غلطت هنقولك السبب.')) + '</p>';
    LV.pieces.forEach(function (pc, i) {
      var isPiece = !!PC_KEY[pc.name];
      h += '<div class="cl-pdemo" data-pc="' + i + '">' +
        '<p class="cl-ask"><b>' + esc(EN ? ({'البيدق':'Pawn','الحصان':'Knight','الفيل':'Bishop','الرخ':'Rook','الوزير':'Queen','الملك':'King'}[pc.name] || 'Piece') : pc.name) + '</b></p>' +
        (isPiece ? '' : '<p class="cl-line">' + esc(EN ? 'Watch how this piece moves.' : pc.line) + '</p>') +
        '<div class="cl-bwrap"><div class="cl-board"></div><svg class="cl-arrows" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"></svg></div>' +
        '<p class="cl-fb"></p>' +
        '<div class="cl-row">' + (isPiece ? '<button type="button" class="btn cl-say">🔊 ' + tx('اسمع: ', 'Listen: ') + esc(EN ? ({'البيدق':'Pawn','الحصان':'Knight','الفيل':'Bishop','الرخ':'Rook','الوزير':'Queen','الملك':'King'}[pc.name] || 'Piece') : pc.name) + '</button>' : '') + '<button type="button" class="btn cl-demo">' + tx('شوف الحركة', 'Show the move') + '</button></div>' +
        (pc.practice && pc.practice.length ? '<div class="cl-prac">' +
          '<p class="cl-ask cl-turn"><b>' + tx('دورك إنت:', 'Your turn:') + '</b> <span class="cl-task"></span></p>' +
          '<div class="cl-bwrap"><div class="cl-board"></div></div>' +
          '<p class="cl-fb" aria-live="polite"></p>' +
          '<div class="cl-row"><button type="button" class="btn cl-undo">↺ ' + tx('رجّع', 'Undo') + '</button><button type="button" class="btn cl-again">' + tx('من الأول', 'Start again') + '</button></div>' +
          '</div>' : '') +
        '</div>';
    });
    h += '</section>';
  }

  /* ---------- drills ---------- */
  h += '<section class="cl-sec"><h2>' + tx('تمارين على الرقعة', 'Board drills') + '</h2><p class="small muted">' + tx('دوس على القطعة وبعدين على المربع اللي عايز تروحه. مفيش خسارة: تقدر تعيد من الأول.', 'Tap the piece, then the square you want. There is no penalty: you can start again.') + '</p>';
  LV.drills.forEach(function (d, i) {
    h += '<div class="cl-drill" data-i="' + i + '">' +
      '<p class="cl-ask"><b>' + tx('تمرين ', 'Drill ') + (EN ? (i + 1) : arNum(i + 1)) + '.</b> ' + esc(EN ? 'Play the move that solves this position.' : d.ask) + '</p>' +
      '<div class="cl-board"></div>' +
      '<p class="cl-fb" aria-live="polite"></p>' +
      '<div class="cl-row"><button type="button" class="btn cl-hint">' + tx('تلميح', 'Hint') + '</button><button type="button" class="btn cl-reset">' + tx('من الأول', 'Start again') + '</button></div>' +
      '<p class="cl-why small muted" hidden></p>' +
      '</div>';
  });
  h += '</section>';

  /* ---------- videos ---------- */
  h += '<section class="cl-sec"><h2>' + tx('فيديوهات للباب ده', 'Videos for this chapter') + '</h2><p class="small muted">' + tx('من قنوات يوتيوب الرسمية (Saint Louis Chess Club). الفيديو بيفتح لما تدوس عليه، عشان الصفحة تفضل خفيفة على النت الضعيف.', 'From official YouTube channels. The video loads when you tap it, so the page stays light.') + '</p><div class="cl-vids">';
  (LV.videos || []).forEach(function (v) {
    var meta = null;
    (window.VIDEOS || []).forEach(function (x) { if (x.i === v.i) meta = x; });
    var title = meta ? meta.t : v.note;
    var chan = meta ? meta.c : 'YouTube';
    h += '<div class="cl-vid" data-vid="' + esc(v.i) + '">' +
      '<button type="button" class="cl-thumb" aria-label="' + tx('شغّل الفيديو', 'Play the video') + '">' +
      '<img loading="lazy" alt="" src="https://i.ytimg.com/vi/' + esc(v.i) + '/hqdefault.jpg" width="320" height="180">' +
      '<span class="cl-play">▶</span></button>' +
      '<p class="cl-vt"><b>' + esc(title) + '</b></p>' +
      '<p class="small muted">' + esc(EN ? 'Lesson video' : v.note) + ' · ' + esc(chan) + ' · <a href="https://www.youtube.com/watch?v=' + esc(v.i) + '" target="_blank" rel="noopener">' + tx('اتفرج على يوتيوب', 'Watch on YouTube') + '</a></p>' +
      '</div>';
  });
  h += '</div></section>';

  /* ---------- books ---------- */
  h += '<section class="cl-sec"><h2>' + tx('كتب مجانية قانونًا', 'Legally free books') + '</h2><p class="small muted">' + tx('كتب ملكية عامة (نُشرت قبل 1929 ومؤلفوها متوفيين من سنين)، بتفتح على مشروع جوتنبرج أو أرشيف الإنترنت. أغلبها بالإنجليزي، فخدها كمصدر إضافي مش كأول كتاب.', 'Public-domain books that open on Project Gutenberg or the Internet Archive.') + '</p><ul class="cl-books">';
  (LV.books || []).forEach(function (b) {
    h += '<li><b>' + esc(b.t) + '</b> — ' + esc(b.a) + ' (' + b.y + ')<br><span class="small muted">' + esc(EN ? 'Public-domain chess book' : b.note) + '</span> · <a href="' + esc(b.u) + '" target="_blank" rel="noopener">' + tx('اقرأ', 'Read') + '</a></li>';
  });
  h += '</ul></section>';

  /* ---------- links + game ---------- */
  h += '<section class="cl-sec"><h2>' + tx('كمّل من هنا', 'Continue from here') + '</h2><ul class="cl-links">';
  (LV.links || []).forEach(function (l) { h += '<li><a href="' + esc(EN ? ('/en' + l[0]) : l[0]) + '">' + esc(EN ? 'Open the related lesson' : l[1]) + '</a></li>'; });
  h += '</ul>';
  h += '<p><a class="btn cl-play-btn" href="' + (EN ? '/en/coach' : '/coach') + '?level=' + (LV.gameLevel || 2) + '">' + tx('العب مباراة على مستوى الباب ده', 'Play a game at this chapter level') + '</a></p></section>';

  h += '<nav class="cl-nav">' + (prevLv ? '<a href="' + (EN ? '/en/coach/' : '/coach/') + prevLv + '">' + tx('← الباب ', 'Chapter ') + (EN ? prevLv : arNum(prevLv)) + '</a>' : '<a href="' + (EN ? '/en/coach' : '/coach') + '">' + tx('← كل الأبواب', 'All chapters') + '</a>') +
    (nextLv ? '<a href="' + (EN ? '/en/coach/' : '/coach/') + nextLv + '">' + tx('الباب ', 'Chapter ') + (EN ? nextLv : arNum(nextLv)) + ' →</a>' : '<a href="' + (EN ? '/en/coach' : '/coach') + '">' + tx('كل الأبواب →', 'All chapters →') + '</a>') + '</nav>';

  root.innerHTML = h;
  var lb = document.getElementById('clListen');
  if (lb) lb.addEventListener('click', function () {
    if (window.CoachAudio) CoachAudio.play('lv' + N + '_intro', LV.goal);
  });
  updateCount();

  /* ---------- drill engine ---------- */
  Array.prototype.forEach.call(root.querySelectorAll('.cl-drill'), function (box) {
    var i = parseInt(box.getAttribute('data-i'), 10);
    var d = LV.drills[i];
    var boardEl = box.querySelector('.cl-board');
    var fb = box.querySelector('.cl-fb');
    var whyEl = box.querySelector('.cl-why');
    var solved = false, sel = -1, targets = [], step = 0, pos = null, board = null;
    var seq = d.kind === 'puzzle' ? d.moves.split(' ') : [d.uci];

    function render(marks) {
      marks = marks || {};
      marks.sel = sel;
      marks.targets = targets;
      board.render(pos, marks);
    }
    function reset() {
      pos = C.parseFEN(d.fen);
      sel = -1; targets = []; step = 0; solved = false;
      fb.textContent = ''; fb.className = 'cl-fb';
      whyEl.hidden = true;
      render();
    }
    function ok(msg) {
      fb.textContent = msg; fb.className = 'cl-fb cl-good';
      whyEl.hidden = false; whyEl.textContent = d.why || '';
      if (!solved) { solved = true; markDone(i); }
    }
    function wrong() {
      fb.textContent = 'مش دي النقلة. جرّب تاني — بص على القطعة اللي مش محمية أو على ملك الخصم.';
      fb.className = 'cl-fb cl-bad';
      box.classList.add('cl-shake');
      setTimeout(function () { box.classList.remove('cl-shake'); }, 400);
    }
    function apply(u) {
      var L = C.legalMoves(pos);
      for (var k = 0; k < L.length; k++) {
        var m = L[k];
        if (uci(m) === u || (uci(m) === u.slice(0, 4) && (m.promo || 'q') === (u[4] || 'q'))) { pos = C.makeMove(pos, m); return true; }
      }
      return false;
    }
    function afterUser(mvUci) {
      if (!apply(mvUci)) { wrong(); return; }
      step++;
      sel = -1; targets = [];
      if (step >= seq.length) { render(); ok(d.kind === 'puzzle' ? 'صح! اللغز اتحل.' : 'صح! ' + (d.why || '')); if (d.kind === 'move') { whyEl.hidden = true; } return; }
      render();
      // رد الخصم
      setTimeout(function () {
        apply(seq[step]); step++;
        render();
        if (step >= seq.length) ok('صح! اللغز اتحل.');
        else { fb.textContent = 'كمّل: لسه فيه نقلة.'; fb.className = 'cl-fb'; }
      }, 380);
    }

    board = new C.Board(boardEl, { silent: true });
    reset();

    boardEl.addEventListener('click', function (e) {
      if (solved) return;
      var sq = e.target.closest ? e.target.closest('.sq') : null;
      if (!sq) return;
      var k = parseInt(sq.getAttribute('data-sq'), 10);
      var pc = pos.b[k];
      if (sel < 0) {
        if (!pc || pc.c !== pos.turn) return;
        sel = k;
        targets = C.legalMoves(pos).filter(function (m) { return m.from === k; }).map(function (m) { return m.to; });
        render();
        return;
      }
      if (k === sel) { sel = -1; targets = []; render(); return; }
      if (targets.indexOf(k) < 0) {
        if (pc && pc.c === pos.turn) { sel = k; targets = C.legalMoves(pos).filter(function (m) { return m.from === k; }).map(function (m) { return m.to; }); render(); }
        return;
      }
      var from = sel;
      var want = seq[step];
      var promo = null;
      var p = pos.b[from];
      if (p && p.t === 'p' && (k < 8 || k > 55)) promo = 'q';
      var played = C.sqName(from) + C.sqName(k) + (promo || '');
      var matches = played === want || (played.slice(0, 4) === want.slice(0, 4) && (promo || 'q') === (want[4] || 'q'));
      if (matches) { afterUser(want); }
      else {
        // جرّب النقلة فعلاً عشان يشوف النتيجة، وبعدها رجّع الموقف
        var before = pos;
        if (apply(played)) { render(); }
        wrong();
        setTimeout(function () { pos = before; sel = -1; targets = []; render(); }, 450);
      }
    });

    box.querySelector('.cl-hint').addEventListener('click', function () {
      var u = seq[step] || seq[seq.length - 1];
      fb.textContent = 'تلميح: بص على المربع ' + u.slice(0, 2) + ' — فيه قطعة تقدر تعمل حاجة مهمة.';
      fb.className = 'cl-fb';
    });
    box.querySelector('.cl-reset').addEventListener('click', reset);
  });


  /* ---------- piece demos: arrows + sound ---------- */
  function say(text) {
    try {
      if (window.speechSynthesis) {
        var u = new SpeechSynthesisUtterance(text);
        u.lang = 'ar-EG'; u.rate = 0.95;
        var vs = window.speechSynthesis.getVoices() || [];
        var ar = vs.filter(function (v) { return /^ar/i.test(v.lang); })[0];
        if (ar) u.voice = ar;
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(u);
        return true;
      }
    } catch (e) {}
    return false;
  }
  function pathSquares(from, to) {
    var f0 = 'abcdefgh'.indexOf(from[0]), r0 = parseInt(from[1], 10);
    var f1 = 'abcdefgh'.indexOf(to[0]), r1 = parseInt(to[1], 10);
    var df = f1 === f0 ? 0 : (f1 > f0 ? 1 : -1);
    var dr = r1 === r0 ? 0 : (r1 > r0 ? 1 : -1);
    var n = Math.max(Math.abs(f1 - f0), Math.abs(r1 - r0));
    var out = [];
    for (var k = 1; k <= n; k++) out.push('abcdefgh'.charAt(f0 + df * k) + (r0 + dr * k));
    return out;
  }
  function movePieceFen(fen, from, to) {
    var parts = fen.split(' ');
    var rows = parts[0].split('/').map(function (row) {
      var arr = [], i, j;
      for (i = 0; i < row.length; i++) {
        var ch = row.charAt(i);
        if (ch >= '1' && ch <= '8') { for (j = 0; j < +ch; j++) arr.push(''); }
        else arr.push(ch);
      }
      return arr;
    });
    var a = { r: 8 - parseInt(from[1], 10), c: 'abcdefgh'.indexOf(from[0]) };
    var b = { r: 8 - parseInt(to[1], 10), c: 'abcdefgh'.indexOf(to[0]) };
    var piece = rows[a.r] && rows[a.r][a.c];
    if (!piece) return fen;
    rows[a.r][a.c] = '';
    rows[b.r][b.c] = piece;
    parts[0] = rows.map(function (row) {
      var s2 = '', n2 = 0;
      row.forEach(function (ch) { if (ch === '') n2++; else { if (n2) { s2 += n2; n2 = 0; } s2 += ch; } });
      if (n2) s2 += n2;
      return s2;
    }).join('/');
    return parts.join(' ');
  }
  function idx(sq) { return (8 - parseInt(sq[1], 10)) * 8 + 'abcdefgh'.indexOf(sq[0]); }
  function pieceKeyAt(fen, sq) {
    var pos = C.parseFEN(fen), pc0 = pos.b[C.sqIndex(sq)];
    var map = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
    return pc0 ? (map[pc0.t] || '') : '';
  }
  function center(sq) {
    var f = 'abcdefgh'.indexOf(sq[0]), r = 8 - parseInt(sq[1], 10);
    return { x: f * 12.5 + 6.25, y: r * 12.5 + 6.25 };
  }
  Array.prototype.forEach.call(root.querySelectorAll('.cl-pdemo'), function (box) {
    var i = parseInt(box.getAttribute('data-pc'), 10);
    var pc = LV.pieces[i];
    var boardEl = box.querySelector('.cl-board');
    var svg = box.querySelector('.cl-arrows');
    var fb = box.querySelector('.cl-fb');
    var pos = C.parseFEN(pc.fen);
    var board = new C.Board(boardEl, { silent: true });
    var sqs = C.legalMoves(pos).filter(function (m) { return C.sqName(m.from) === pc.sq; });
    var targets = sqs.map(function (m) { return m.to; });
    board.render(pos, { sel: C.sqIndex ? C.sqIndex(pc.sq) : -1, targets: targets });
    var NS = 'http://www.w3.org/2000/svg';
    var defs = document.createElementNS(NS, 'defs');
    defs.innerHTML = '<marker id="clah' + i + '" markerWidth="4" markerHeight="4" refX="2.6" refY="2" orient="auto"><path d="M0,0 L4,2 L0,4 z" fill="#e0b552" opacity="0.9"/></marker>';
    svg.appendChild(defs);
    var src = center(pc.sq);
    targets.forEach(function (t) {
      var c = center(C.sqName(t));
      var ln = document.createElementNS(NS, 'line');
      ln.setAttribute('x1', src.x); ln.setAttribute('y1', src.y);
      ln.setAttribute('x2', c.x); ln.setAttribute('y2', c.y);
      ln.setAttribute('stroke', '#e0b552'); ln.setAttribute('stroke-width', '1.1');
      ln.setAttribute('stroke-opacity', '0.75'); ln.setAttribute('stroke-linecap', 'round');
      ln.setAttribute('marker-end', 'url(#clah' + i + ')');
      svg.appendChild(ln);
    });
    var sayBtn = box.querySelector('.cl-say');
    if (sayBtn) sayBtn.addEventListener('click', function () {
      var key = PC_KEY[pc.name] || '';
      var played = window.CoachAudio ? CoachAudio.play(key ? 'pc_' + key : '', pc.name + '. ' + pc.line) : null;
      var spoke = played || say(pc.name + '. ' + pc.line);
      fb.textContent = pc.line;
      fb.className = 'cl-fb';
      if (!spoke && window.Sound) { try { window.Sound.play('click'); } catch (e) {} }
    });
    var demoBusy = false, curTask = 0;
    function animate(m) {
      if (demoBusy) return;
      demoBusy = true;
      var from = C.sqName(m.from), to = C.sqName(m.to);
      var pk = PC_KEY[pc.name] || pieceKeyAt(pc.fen, pc.sq);
      var path = pk === 'knight' ? [from.charAt(0) + to.charAt(1), to] : pathSquares(from, to);
      if (path[0] === from) path = path.slice(1);
      var step = 0, prev = from;
      svg.style.opacity = '0';
      fb.textContent = 'بص على ' + pc.name + ': من ' + from + ' لـ ' + to + '.';
      fb.className = 'cl-fb';
      if (window.Sound) { try { window.Sound.play('move'); } catch (e) {} }
      (function tick() {
        if (step >= path.length) {
          board.render(pos, { sel: C.sqIndex ? C.sqIndex(pc.sq) : -1, targets: targets });
          svg.style.opacity = '1';
          fb.textContent = pc.name + ' مشي من ' + from + ' لـ ' + to + '. دلوقتي جرّبها إنت تحت.';
          fb.className = 'cl-fb cl-good';
          demoBusy = false;
          return;
        }
        var sq = path[step];
        board.render(C.parseFEN(movePieceFen(pc.fen, pc.sq, sq)), { lastFrom: prev, lastTo: sq });
        prev = sq; step++;
        setTimeout(tick, 320);
      })();
    }
    box.querySelector('.cl-demo').addEventListener('click', function () {
      if (pc.practice && pc.practice.length) { animate({ from: idx(pc.sq), to: idx(pc.practice[curTask].to) }); return; }
      if (!sqs.length) return;
      animate(sqs[Math.floor(Math.random() * sqs.length)]);
    });

    /* ---------- practice: العبها إنت ---------- */
    var pr = box.querySelector('.cl-prac');
    if (pr && pc.practice && pc.practice.length) {
      var pEl = pr.querySelector('.cl-board');
      var pfb = pr.querySelector('.cl-fb');
      var ptask = pr.querySelector('.cl-task');
      var ppos = null, psel = -1, ptargets = [], pi = 0;
      var pboard = new C.Board(pEl, { silent: true });
      var pname = PC_KEY[pc.name] ? pc.name : 'القطعة';
      var prule = PC_KEY[pc.name] ? ('قانون ' + pc.name) : 'قواعد الحركة';
      function prender() { pboard.render(ppos, { sel: psel, targets: ptargets }); }
      function pload(k) {
        pi = k; curTask = k;
        ppos = C.parseFEN(pc.practice[k].fen);
        psel = -1; ptargets = [];
        ptask.textContent = EN ? 'Play the practice move for this piece.' : pc.practice[k].ask;
        pfb.textContent = EN ? 'Tap the piece, then the square you want.' : ('دوس على ' + pname + ' وبعدها على المربع اللي عايزه.');
        pfb.className = 'cl-fb';
        prender();
      }
      pEl.addEventListener('click', function (e) {
        var d = e.target && e.target.closest ? e.target.closest('.sq') : null;
        if (!d) return;
        var k = parseInt(d.getAttribute('data-sq'), 10);
        var t = pc.practice[pi];
        if (psel < 0) {
          var pce = ppos.b[k];
          if (!pce || pce.c !== ppos.turn) { pfb.textContent = EN ? 'Tap the piece first.' : ('دوس على ' + pname + ' الأول.'); pfb.className = 'cl-fb'; return; }
          psel = k;
          ptargets = C.legalMoves(ppos).filter(function (m) { return m.from === k; }).map(function (m) { return m.to; });
          prender();
          return;
        }
        if (k === psel) { psel = -1; ptargets = []; prender(); return; }
        if (ptargets.indexOf(k) < 0) {
          pfb.textContent = 'الحركة دي مش من ' + prule + '. ' + (pc.rule || '');
          pfb.className = 'cl-fb';
          psel = -1; ptargets = []; prender();
          return;
        }
        var lm = C.legalMoves(ppos), mv = null, i2;
        for (i2 = 0; i2 < lm.length; i2++) { if (lm[i2].from === psel && lm[i2].to === k) { mv = lm[i2]; break; } }
        if (C.sqName(k) === t.to) {
          if (mv) ppos = C.makeMove(ppos, mv);
          psel = -1; ptargets = []; prender();
          if (window.Sound) { try { window.Sound.play('move'); } catch (e) {} }
          var last = pi + 1 >= pc.practice.length;
          pfb.textContent = 'صح ✓ ' + (t.ok || '') + (last ? ' خلصت ' + pc.name + ' — كمّل اللي بعده.' : '');
          pfb.className = 'cl-fb cl-good';
          if (!last) setTimeout(function () { pload(pi + 1); }, 1400);
        } else {
          pfb.textContent = 'الحركة دي مسموحة، بس المطلوب نوصل لـ ' + t.to + '. ' + (t.hint || '');
          pfb.className = 'cl-fb';
          psel = -1; ptargets = []; prender();
        }
      });
      pr.querySelector('.cl-undo').addEventListener('click', function () { pload(pi); });
      pr.querySelector('.cl-again').addEventListener('click', function () { pload(0); });
      pload(0);
    }
  });

  /* ---------- hide the install button while a practice board is on screen ---------- */
  var pracEls = root.querySelectorAll('.cl-prac');
  if (pracEls.length) {
    var pracPend = false;
    var updatePracVis = function () {
      var any = false, vh = window.innerHeight || 0;
      Array.prototype.forEach.call(pracEls, function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom > 80 && r.top < vh - 80) any = true;
      });
      document.body.classList.toggle('cl-prac-visible', any);
    };
    var onPracScroll = function () {
      if (pracPend) return;
      pracPend = true;
      setTimeout(function () { pracPend = false; updatePracVis(); }, 120);
    };
    window.addEventListener('scroll', onPracScroll, { passive: true });
    window.addEventListener('resize', onPracScroll);
    updatePracVis();
    setTimeout(updatePracVis, 400);
  }

  /* ---------- videos: click to load ---------- */
  Array.prototype.forEach.call(root.querySelectorAll('.cl-vid'), function (v) {
    v.querySelector('.cl-thumb').addEventListener('click', function () {
      var id = v.getAttribute('data-vid');
      var f = document.createElement('div');
      f.className = 'cl-frame';
      f.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0" title="فيديو تعليمي" loading="lazy" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
      v.insertBefore(f, v.firstChild);
      v.querySelector('.cl-thumb').remove();
    });
  });
})();

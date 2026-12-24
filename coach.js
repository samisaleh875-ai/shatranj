/* coach.js — المدرّب العربي: Stockfish شغال على جهازك + تعليق عربي مكتوب.
   مفيش سيرفر ولا مفتاح: المحرّك بيحلل، والقوالب العربية بتشرح. */
(function () {
  'use strict';
  var C = window.Chess;
  var boardEl = document.getElementById('chBoard');
  if (!C || !boardEl) return;

  var VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
  var NAME = { p: 'البيدق', n: 'الحصان', b: 'الفيل', r: 'الرخ', q: 'الوزير', k: 'الملك' };
  var $ = function (id) { return document.getElementById(id); };
  var el = {
    status: $('chStatus'), start: $('chStart'), color: $('chColor'), level: $('chLevel'),
    hint: $('chHint'), undo: $('chUndo'), resign: $('chResign'), promo: $('chPromo'),
    card: $('chCard'), log: $('chLog'), sum: $('chSum'), load: $('chLoad'), err: $('chErr')
  };

  /* ---------- helpers ---------- */
  function sqn(i) { return C.sqName(i); }
  function sq(i) { return '<bdi dir="ltr">' + sqn(i) + '</bdi>'; }
  function opp(c) { return c === 'w' ? 'b' : 'w'; }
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
    return rows.join('/') + ' ' + p.turn + ' ' + (p.castling || '-') + ' ' + (p.ep != null ? sqn(p.ep) : '-') + ' ' + (p.half || 0) + ' ' + (p.full || 1);
  }
  function uciOf(m) { return sqn(m.from) + sqn(m.to) + (m.promo || ''); }
  function parseUci(pos, u) {
    if (!u || u === '(none)') return null;
    var L = C.legalMoves(pos), i;
    for (i = 0; i < L.length; i++) if (uciOf(L[i]) === u) return L[i];
    for (i = 0; i < L.length; i++) if (sqn(L[i].from) + sqn(L[i].to) === u.slice(0, 4) && (L[i].promo || 'q') === (u[4] || 'q')) return L[i];
    return null;
  }
  function desc(pos, m) {
    var p = pos.b[m.from], t = pos.b[m.to];
    if (!p) return '';
    if (m.castle) return m.castle === 'k' ? 'تبييت قصير' : 'تبييت طويل';
    var s = NAME[p.t] + ' ' + sq(m.from) + ' ← ' + sq(m.to);
    if (t || m.ep) s = NAME[p.t] + ' ' + sq(m.from) + ' ياخد ' + (t ? NAME[t.t] : 'البيدق') + ' على ' + sq(m.to);
    if (m.promo) s += ' (ترقية لـ' + NAME[m.promo] + ')';
    return s;
  }
  function toCp(l) {
    if (!l) return 0;
    if (l.mate != null) return (l.mate > 0 ? 1 : -1) * (10000 - Math.min(99, Math.abs(l.mate)) * 10);
    return l.cp || 0;
  }
  function clip(x) { return Math.max(-1000, Math.min(1000, x)); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function pawnsTxt(cp) { return (Math.abs(cp) / 100).toFixed(1); }

  /* ---------- Stockfish wrapper ---------- */
  var SFILE = '/sf/stockfish-18-lite-single.js';
  var sf = null;
  function SF() {
    var self = this;
    this.w = new Worker(SFILE);
    this.handlers = [];
    this.chain = Promise.resolve();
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
  SF.prototype.analyze = function (fen, ms, k) {
    var self = this;
    var job = function () {
      return new Promise(function (res) {
        var lines = {}, done = false;
        var h = function (l) {
          if (l.indexOf('info ') === 0 && l.indexOf(' score ') > 0 && l.indexOf('bound') < 0 && l.indexOf(' pv ') > 0) {
            var mp = /multipv (\d+)/.exec(l), cp = /score cp (-?\d+)/.exec(l), md = /score mate (-?\d+)/.exec(l), dp = /depth (\d+)/.exec(l);
            var n = mp ? +mp[1] : 1;
            lines[n] = { n: n, cp: cp ? +cp[1] : null, mate: md ? +md[1] : null, depth: dp ? +dp[1] : 0, pv: l.split(' pv ')[1].trim().split(/\s+/) };
            return false;
          }
          if (l.indexOf('bestmove') === 0) {
            var arr = Object.keys(lines).map(function (x) { return lines[x]; }).sort(function (a, b) { return a.n - b.n; });
            done = true;
            res({ lines: arr, best: l.split(/\s+/)[1] });
            return true;
          }
          return false;
        };
        self.handlers.push(h);
        self.send('setoption name MultiPV value ' + (k || 1));
        self.send('position fen ' + fen);
        self.send('go movetime ' + ms);
      });
    };
    var p = this.chain.then(job, job);
    this.chain = p.catch(function () {});
    return p;
  };
  SF.prototype.stop = function () { try { this.send('stop'); } catch (e) {} };

  /* ---------- state ---------- */
  var S = {
    pos: null, stack: [], user: 'w', level: 2, busy: false, over: false, token: 0,
    sel: -1, targets: [], last: null, p0: null, comments: [], hintUsed: false, started: false, promoCands: null,
    seen: {}
  };
  var board = new C.Board(boardEl, { silent: false });

  /* ---------- اسم الافتتاحية + ملاحظات الخصم ---------- */
  var opEl = document.createElement('p');
  opEl.className = 'small muted ch-open';
  opEl.style.cssText = 'margin:0 0 8px;line-height:1.7';
  if (el.status && el.status.parentNode) el.status.parentNode.insertBefore(opEl, el.status.nextSibling);
  S.moves = []; S.oppNote = '';
  function openName() {
    var L = window.OPENINGS_LITE; if (!L || !S.moves.length) return null;
    var k = Math.min(S.moves.length, 4), i, key;
    for (i = k; i >= 2; i--) { key = S.moves.slice(0, i).join(' '); if (L[key]) return L[key]; }
    return null;
  }
  function refreshOpen() {
    if (!opEl) return;
    opEl.textContent = '';
    var o = openName();
    if (o) {
      var label = document.createTextNode('الافتتاحية: ');
      var name = document.createElement('b');
      name.textContent = String(o[2] || o[1] || '');
      opEl.appendChild(label);
      opEl.appendChild(name);
      if (o[2]) {
        opEl.appendChild(document.createTextNode(' '));
        var code = document.createElement('span');
        code.dir = 'ltr';
        code.textContent = '(' + String(o[1] || '') + ')';
        opEl.appendChild(code);
      }
      opEl.appendChild(document.createTextNode(' · ' + String(o[0] || '')));
    }
    if (S.oppNote) {
      if (opEl.childNodes.length) opEl.appendChild(document.createElement('br'));
      opEl.appendChild(document.createTextNode(String(S.oppNote)));
    }
  }

  function repKey(p) { return toFEN(p).split(' ').slice(0, 4).join(' '); }

  function gameOver(pos) {
    var L = C.legalMoves(pos);
    if (!L.length) return C.inCheck(pos) ? { r: 'mate', loser: pos.turn } : { r: 'stale' };
    if (pos.half >= 100) return { r: 'fifty' };
    var cnt = S.seen[repKey(pos)] || 0;
    if (cnt >= 3) return { r: 'rep' };
    var pcs = [], i;
    for (i = 0; i < 64; i++) if (pos.b[i] && pos.b[i].t !== 'k') pcs.push(pos.b[i].t);
    if (!pcs.length || (pcs.length === 1 && (pcs[0] === 'n' || pcs[0] === 'b'))) return { r: 'material' };
    return null;
  }

  /* ---------- drawing ---------- */
  function draw() {
    var marks = { sel: S.sel, targets: S.targets };
    if (S.last) { marks.lastFrom = S.last.from; marks.lastTo = S.last.to; }
    if (S.hintSq != null) marks.hint = S.hintSq;
    if (S.pos && C.inCheck(S.pos)) marks.check = C.kingSquare(S.pos.b, S.pos.turn);
    board.render(S.pos, marks);
    boardEl.classList.toggle('ch-flip', S.user === 'b');
    el.undo.disabled = S.busy || S.stack.length === 0 || S.over;
    el.hint.disabled = S.busy || S.over || !S.started || S.pos.turn !== S.user;
    el.resign.disabled = S.over || !S.started;
  }
  function setStatus(t) { el.status.textContent = t; }

  /* ---------- opponent ---------- */
  function pickOpp(a) {
    var L = a.lines, r = Math.random(), idx = 0;
    if (L.length > 1) {
      var d1 = clip(toCp(L[0])) - clip(toCp(L[1]));
      if (S.level === 1) idx = r < 0.4 ? 0 : (r < 0.78 || L.length < 3 ? 1 : 2);
      else if (S.level === 2) idx = (r < 0.3 && d1 < 80) ? 1 : 0;
    }
    var m = parseUci(S.pos, (L[idx] && L[idx].pv[0]) || a.best);
    return m || parseUci(S.pos, a.best);
  }
  var EVAL_MS = { 1: 500, 2: 600, 3: 900 };

  function afterMoveEnd(token) {
    if (token !== S.token) return;
    S.seen[repKey(S.pos)] = (S.seen[repKey(S.pos)] || 0) + 1;
    var go = gameOver(S.pos);
    if (go) { finish(go); return; }
    S.busy = false;
    S.p0 = sf.analyze(toFEN(S.pos), 600, 1);
    setStatus('دورك. العب نقلة وأنا هعلّق عليها.');
    draw();
  }

  function engineMove(token, thenComment) {
    return sf.analyze(toFEN(S.pos), EVAL_MS[S.level], 3).then(function (a) {
      if (token !== S.token) return null;
      if (thenComment) thenComment(a);
      var m = pickOpp(a);
      if (!m) { afterMoveEnd(token); return a; }
      // هل الخصم مشى نقلة أضعف من الأفضل؟ (من تحليل المحرّك لنقلته)
      var chosen = null, j;
      for (j = 0; j < (a.lines || []).length; j++) { if (a.lines[j].pv && a.lines[j].pv[0] === uciOf(m)) chosen = a.lines[j]; }
      var gap = (a.lines && a.lines[0] && chosen) ? toCp(a.lines[0]) - toCp(chosen) : 0;
      S.oppNote = gap >= 80 ? 'الخصم مشى نقلة أضعف من الأفضل — موقفك اتحسن حوالي ' + pawnsTxt(gap) + ' بيدق.' : '';
      setTimeout(function () {
        if (token !== S.token) return;
        S.stack[S.stack.length - 1] && (S.stack[S.stack.length - 1].oppUci = uciOf(m));
        S.pos = C.makeMove(S.pos, m);
        S.last = { from: m.from, to: m.to };
        S.moves.push(uciOf(m)); refreshOpen();
        draw();
        afterMoveEnd(token);
      }, 250);
      return a;
    });
  }

  /* ---------- user move + coaching ---------- */
  function applyUser(mv) {
    if (S.busy || S.over || S.pos.turn !== S.user) return;
    var token = S.token, before = S.pos, p0 = S.p0;
    S.busy = true; S.hintSq = null;
    S.stack.push({ pos: before, last: S.last, p0: p0, nComments: S.comments.length, seen: JSON.stringify(S.seen) });
    S.pos = C.makeMove(before, mv);
    S.last = { from: mv.from, to: mv.to };
    S.moves.push(uciOf(mv)); S.oppNote = ''; refreshOpen();
    S.sel = -1; S.targets = []; S.promoCands = null; el.promo.hidden = true;
    S.seen[repKey(S.pos)] = (S.seen[repKey(S.pos)] || 0) + 1;
    draw();
    var go = gameOver(S.pos);
    if (go) {
      var cm = { no: before.full, side: before.turn, mvDesc: desc(before, mv), grade: 'best', loss: 0, motif: 'mate', l1: go.r === 'mate' ? 'كش مات! ختمت الماتش بنقلة قوية.' : 'الماتش خلص.', l2: '', E: null };
      addComment(cm); finish(go); return;
    }
    setStatus('المدرّب بيحلل نقلتك…');
    p0.then(function (a0) {
      if (token !== S.token) return;
      return engineMove(token, function (a1) {
        var cm = coach(before, mv, S.pos, a0, a1);
        addComment(cm);
        setStatus('الخصم بيفكّر…');
      });
    }).catch(function () {
      if (token !== S.token) return;
      showErr('المحرّك وقف فجأة. دوس «لعبة جديدة» وجرّب تاني.');
    });
  }

  function gradeOf(loss, same) {
    if (same || loss <= 15) return 'best';
    if (loss <= 40) return 'good';
    if (loss <= 90) return 'inacc';
    if (loss <= 250) return 'mist';
    return 'blun';
  }
  var GL = { best: 'ممتازة', good: 'كويسة', inacc: 'غير دقيقة', mist: 'غلطة', blun: 'غلطة فادحة' };

  function pawnStats(b, c) {
    var files = [0, 0, 0, 0, 0, 0, 0, 0], i;
    for (i = 0; i < 64; i++) if (b[i] && b[i].t === 'p' && b[i].c === c) files[i % 8]++;
    var dbl = [], iso = [];
    for (i = 0; i < 8; i++) {
      if (files[i] > 1) dbl.push(i);
      if (files[i] > 0 && !(i > 0 && files[i - 1]) && !(i < 7 && files[i + 1])) iso.push(i);
    }
    return { dbl: dbl, iso: iso };
  }
  function hasQueens(b) { var n = 0, i; for (i = 0; i < 64; i++) if (b[i] && b[i].t === 'q') n++; return n >= 2; }
  function homeSqs(c) { return c === 'w' ? [57, 62, 58, 61] : [1, 6, 2, 5]; }
  function undeveloped(b, c) {
    var h = homeSqs(c), n = 0, i;
    for (i = 0; i < 4; i++) { var p = b[h[i]]; if (p && p.c === c && (p.t === 'n' || p.t === 'b')) n++; }
    return n;
  }
  function isCenterSq(i) { return i === 27 || i === 28 || i === 35 || i === 36; }
  var FILE = 'abcdefgh';

  function why(pos, mv, line) {
    var p = pos.b[mv.from], t = pos.b[mv.to], me = pos.turn, o = opp(me);
    var q = C.makeMove(pos, mv);
    if (line && line.mate != null && line.mate > 0 && line.mate <= 4) return line.mate === 1 ? 'بتدي كش مات على طول.' : 'بتوصل لكش مات إجباري في ' + line.mate + ' نقلات.';
    if (mv.castle) return 'بتبيّت الملك فتأمّنه وتطلّع الرخ للعب.';
    if (t) {
      var free = !C.attacked(q.b, mv.to, o);
      if (free) return pick([
        'بتكسب ' + NAME[t.t] + ' ومفيش حاجة بتحميه، ومحدش يقدر ياخد قطعتك بعدها.',
        NAME[t.t] + ' على ' + sq(mv.to) + ' مكشوف ومش محمي، فالمكسب مضمون.',
        'بتاخد ' + NAME[t.t] + ' مجانًا، لأن مفيش قطعة بتدافع عنه.'
      ]);
      if (VAL[t.t] > VAL[p.t]) return 'بتاخد ' + NAME[t.t] + ' بقطعة أقل منه في القيمة، فالتبديل في صالحك.';
      if (VAL[t.t] === VAL[p.t]) return 'بتبدّل قطعة بقطعة بنفس القيمة، والمحرّك شايف التبديل ده مناسب للموقف.';
      return 'بتبدّل القطع بطريقة بتحسّن تقييم موقفك.';
    }
    if (C.inCheck(q)) return pick([
      'بتدي كش وبتاخد المبادرة، والخصم لازم يرد.',
      'كش! الخصم مجبر يرد على الكش قبل ما يعمل خطته.',
      'بتشوّش على ملك الخصم بكش، وبكده تكسب وقت.'
    ]);
    if (C.attacked(pos.b, mv.from, o) && !C.attacked(q.b, mv.to, o)) return 'بتنقذ ' + NAME[p.t] + ' من هجوم الخصم.';
    var home = me === 'w' ? [57, 62, 58, 61] : [1, 6, 2, 5];
    if ((p.t === 'n' || p.t === 'b') && home.indexOf(mv.from) >= 0 && pos.full <= 14) return 'بتطوّر ' + NAME[p.t] + ' لمكان نشيط، وده أساس بداية الماتش.';
    if (p.t === 'p' && isCenterSq(mv.to)) return 'بتاخد مركز الرقعة بالبيدق، وده بيدّي قطعك مساحة.';
    if (p.t === 'r') {
      var f = mv.to % 8, hasP = false, i;
      for (i = 0; i < 64; i++) if (pos.b[i] && pos.b[i].t === 'p' && i % 8 === f) hasP = true;
      if (!hasP) return 'بتحط الرخ على عمود مفتوح، فيبقى له تأثير أقوى.';
    }
    return pick([
      'بتحسّن مكان قطعك وتقوّي موقفك، والمحرّك شايفها أقوى نقلة.',
      'بتقرّب قطعتك من مكان أنشط، وده بيرفع تقييم موقفك.',
      'نقلة بتكسب مساحة وتخلّي قطعك مترابطة أكتر.'
    ]);
  }

  function coach(before, mv, after, a0, a1) {
    var u = before.turn, o = opp(u);
    var L0 = a0.lines[0], L1 = a1.lines[0];
    var E0 = toCp(L0), E1 = -toCp(L1);
    var best0 = parseUci(before, a0.best);
    var same = uciOf(mv) === a0.best;
    var loss = same ? 0 : Math.max(0, clip(E0) - clip(E1));
    // لو الكفّة محسومة قبل وبعد، الفرق مش مهم
    if (!same && ((clip(E0) >= 700 && clip(E1) >= 500) || (clip(E0) <= -700 && clip(E1) <= -500)) && loss < 250) loss = Math.min(loss, 30);
    var grade = gradeOf(loss, same);
    var p = before.b[mv.from], t = before.b[mv.to];
    var motif = 'other', l1 = '', l2 = '';
    var r1 = parseUci(after, L1 && L1.pv[0]);

    if (grade === 'best' || grade === 'good') {
      motif = 'ok';
      l1 = (same ? 'دي نفس نقلة المحرّك. ' : (grade === 'best' ? 'نقلة قوية قريبة جدًا من الأحسن. ' : 'نقلة معقولة. ')) + why(before, mv, same ? L0 : null);
      if (!same && grade === 'good' && best0) l2 = 'كان في نقلة أدق: ' + desc(before, best0) + '. ' + why(before, best0, L0);
    } else {
      var big = loss >= 80;
      // كش مات
      if (L1 && L1.mate != null && L1.mate < 0 && E0 > -5000) {
        motif = 'mate';
        l1 = 'نقلتك سمحت للخصم بكش مات إجباري' + (r1 ? ' (يبدأ بـ' + desc(after, r1) + ')' : '') + '.';
      } else if (L0 && L0.mate != null && L0.mate > 0 && best0) {
        motif = 'mate';
        l1 = 'كان عندك كش مات إجباري في ' + L0.mate + ' نقلات وفوّتّه.';
      }
      // تعليق قطعة
      if (motif === 'other' && r1 && after.b[r1.to] && after.b[r1.to].c === u && big) {
        var X = after.b[r1.to], cp = after.b[r1.from];
        var defended = C.attacked(after.b, r1.to, u);
        if (VAL[X.t] >= 3 && (!defended || VAL[cp.t] < VAL[X.t])) {
          motif = 'hang';
          if (r1.to === mv.to) l1 = 'نقلت ' + NAME[X.t] + ' لـ' + sq(mv.to) + (defended ? ' وده مكان ممكن يتاخد منه بقطعة أرخص (' + NAME[cp.t] + ').' : ' وهو مش محمي، فالخصم ياخده.');
          else l1 = 'سبت ' + NAME[X.t] + ' على ' + sq(r1.to) + (defended ? ' بحيث يتاخد بقطعة أرخص (' + NAME[cp.t] + ').' : ' من غير حماية، والخصم ياخده.');
        }
      }
      // فرصة فاتت
      if (motif === 'other' && best0 && big && before.b[best0.to] && before.b[best0.to].c === o && VAL[before.b[best0.to].t] >= 3) {
        var Y = before.b[best0.to];
        motif = 'missed';
        l1 = 'كان عندك فرصة تكسب ' + NAME[Y.t] + ' على ' + sq(best0.to) + ' وما استغلتهاش.';
      }
      // كش مكشوف
      if (motif === 'other' && r1 && big) {
        var q2 = C.makeMove(after, r1);
        if (C.inCheck(q2)) {
          var ks = C.kingSquare(q2.b, u);
          var tmp = q2.b.map(function (pc, i) { return pc && (pc.c !== o || i === r1.to) ? pc : null; });
          if (!C.attacked(tmp, ks, o)) { motif = 'disc'; l1 = 'نقلتك سمحت بكش مكشوف: الخصم يحرّك قطعة وقطعة تانية بتدي كش، وبكده يكسب مكاسب.'; }
          else { motif = 'disc'; l1 = 'نقلتك سابت ملكك معرّض لكش قوي بعد ' + desc(after, r1) + '، وبعدها موقفك بيضعف.'; }
        }
      }
      // أمان الملك
      if (motif === 'other' && loss >= 40) {
        var kq = hasQueens(before.b);
        if (p.t === 'k' && !mv.castle && kq && before.full <= 20 && /[KQkq]/.test(before.castling)) {
          motif = 'king'; l1 = 'حرّكت الملك بنفسه وضيّعت حقك في التبييت، والوزراء لسه على الرقعة، فملكك بقى أقل أمانًا.';
        } else if (p.t === 'p') {
          var ksq = C.kingSquare(before.b, u), kf = ksq % 8, kr = Math.floor(ksq / 8);
          var homeRank = u === 'w' ? 7 : 0;
          if (kr === homeRank && Math.abs((mv.from % 8) - kf) <= 1 && Math.floor(mv.from / 8) === (u === 'w' ? 6 : 1) && (kf >= 5 || kf <= 2)) {
            motif = 'king'; l1 = 'حرّكت بيدق من قدام ملكك، وده بيفتح خطوط الهجوم عليه.';
          }
        }
      }
      // تطوير متأخر
      if (motif === 'other' && loss >= 30 && before.full >= 5 && undeveloped(before.b, u) >= 2 && !mv.castle && !(((p.t === 'n') || (p.t === 'b')) && homeSqs(u).indexOf(mv.from) >= 0)) {
        motif = 'dev'; l1 = 'تطوير متأخر: لسه عندك ' + undeveloped(before.b, u) + ' قطع خفيفة ما اتحركتش من مكانها، والأحسن تخرّجها الأول.';
      }
      // ضعف بيادق
      if (motif === 'other' && loss >= 30 && (p.t === 'p' || t)) {
        var s0 = pawnStats(before.b, u), s1 = pawnStats(after.b, u), nd = s1.dbl.filter(function (f) { return s0.dbl.indexOf(f) < 0; }), ni = s1.iso.filter(function (f) { return s0.iso.indexOf(f) < 0; });
        if (nd.length) { motif = 'pawn'; l1 = 'بيادقك اتضاعفت على عمود <bdi dir="ltr">' + FILE[nd[0]] + '</bdi>، وده ضعف في تركيبة البيادق.'; }
        else if (ni.length) { motif = 'pawn'; l1 = 'بقى عندك بيدق معزول على عمود <bdi dir="ltr">' + FILE[ni[0]] + '</bdi>: مفيش بيدق جنبه يحميه، وهيبقى هدف.'; }
      }
      // وزير بدري
      if (motif === 'other' && loss >= 30 && p.t === 'q' && before.full <= 7) {
        motif = 'queen'; l1 = 'طلعت الوزير بدري، والخصم هيهاجمه بقطع أرخص ويكسب وقت.';
      }
      // مركز
      if (motif === 'other' && loss >= 30 && before.full <= 10 && best0 && before.b[best0.from] && before.b[best0.from].t === 'p' && isCenterSq(best0.to) && !(p.t === 'p' && isCenterSq(mv.to))) {
        motif = 'center'; l1 = 'في أول الماتش المركز مهم، ونقلتك ما أخدتش منه حاجة. الأقوى كان تتحكم في المركز.';
      }
      // أنماط إضافية: شوكة وتثبيت (من coach-motifs.js)
      if (motif === 'other' && grade !== 'inacc' && grade !== 'mist' && grade !== 'blun' && window.CoachMotifs) {
        var fk = window.CoachMotifs.forkAfter(C, before, mv, after, u);
        if (fk) {
          motif = 'fork';
          l1 = 'شوكة! ' + fk.piece + ' بقى بيهدد ' + fk.targets.join(' و') + ' في نفس الوقت، والخصم مش هيقدر يحمي الاتنين.';
        } else {
          var pn = window.CoachMotifs.pinAfter(C, before, mv, after, u);
          if (pn) { motif = 'pin'; l1 = 'تثبيت: ' + pn.front + ' بتاع الخصم مش قادر يتحرك لأن وراه ' + pn.back + '، فتقدر تهاجمه وهو مربوط.'; }
        }
      }
      if (motif === 'other') {
        l1 = grade === 'inacc' ? 'نقلة مش دقيقة: موقفك قلّ حوالي ' + pawnsTxt(loss) + ' بيدق عن الأحسن.' : 'موقفك قلّ حوالي ' + pawnsTxt(loss) + ' بيدق بعد النقلة دي، والمحرّك كان شايف خطة أقوى.';
      }
      if (best0) l2 = 'الأحسن كان: ' + desc(before, best0) + '. ' + why(before, best0, L0);
    }

    var ev;
    if (L1 && L1.mate != null) ev = L1.mate < 0 ? 'في كش مات إجباري ليك.' : 'الخصم عنده كش مات إجباري.';
    else if (Math.abs(E1) < 30) ev = 'الموقف متعادل تقريبًا.';
    else ev = (E1 > 0 ? 'إنت متقدّم بحوالي ' : 'إنت متأخر بحوالي ') + pawnsTxt(E1) + ' بيدق.';
    return { no: before.full, side: u, mvDesc: desc(before, mv), grade: grade, loss: loss, motif: motif, l1: l1, l2: l2, E: ev, bestDesc: best0 ? desc(before, best0) : '', same: same, tip: tipOf(motif), tipAudio: tipAudioFor(motif) };
  }

  /* ---------- comments ui ---------- */
  var TIPS = {
    ok: ['حافظ على تطوير قطعك قبل ما تبدأ هجوم.', 'خليك باصص على تهديدات الخصم بعد كل نقلة.', 'لو الموقف متعادل، حسّن أسوأ قطعة عندك.'],
    hang: ['قبل ما تسيب قطعة، بص عليها: مين بيحميها؟ ومين ممكن ياخدها؟', 'أي قطعة كبيرة من غير حماية بتبقى هدف سهل.', 'دوس على القطعة في دماغك وشوف كل قطع الخصم اللي بتوصلها.'],
    missed: ['كل نقلة للخصم فرصة: شوف لو فيه قطعة سايبة من غير حماية.', 'الفرص المجانية بتتاخد بسرعة قبل ما الخصم يحميها.', 'قبل ما تلعب نقلة هادية، شوف لو فيه مكسب على الرقعة.'],
    disc: ['خلي بالك من القطع اللي بين ملكك وقطع الخصم، هي اللي بتعمل الكش المكشوف.', 'الملك في النص بيتعرض لكش مكشوف كتير، فالتبييت بيأمّنه.', 'لو ملكك على عمود مفتوح، أي حركة قطعة ممكن تفتح كش.'],
    king: ['التبييت مش رفاهية: بيحمي الملك وبيطلّع الرخ في نفس النقلة.', 'متفتحش بيادق قدام ملكك وإنت لسه ما بيّتّش.', 'أمان الملك أهم من كسب بيدق في أول الماتش.'],
    dev: ['خرّج الحصنة والفيلة قبل ما تحرك الوزير أو تعمل هجوم.', 'كل نقلة تطوير بتزوّد قوة موقفك من غير مخاطرة.', 'القطع اللي في مكانها الأصلي مش بتشارك في اللعب.'],
    pawn: ['البيادق مش بترجع، ففكّر قبل ما تحركها.', 'البيدق المعزول بيفضل هدف طول الماتش.', 'حاول تخلي بيادقك متساندة ومش مزدوجة على عمود.'],
    center: ['اللي بيتحكم في المركز بيدّي قطعه مساحة أكتر.', 'بيدقين في النص أقوى من بيدق واحد على الجناح.', 'السيطرة على المركز بتخلي الهجوم على الملك أسهل.'],
    queen: ['الوزير قطعة غالية، طلّعه بعد القطع الصغيرة.', 'الوزير المبكر بيتطارد، وده بيخلي الخصم يطوّر وهو مرتاح.', 'لو وزيرك طلع بدري، خلّي له خط رجوع آمن.'],
    fork: ['الشوكة أقوى حاجة في الشطرنج للمبتدئ: قطعة واحدة تهدد اتنين.', 'الحصان بيعمل شوكة من مربعات محدش بياخد باله منها.', 'قبل ما تلعب، شوف لو فيه نقلتين بيتهددوا من مربع واحد.'],
    pin: ['القطعة المثبتة مش بتقدر تتحرك، فاهاجمها بزيادة.', 'الفيل والرخ والوزير بيعملوا تثبيت على الخطوط.', 'لو عايز تفك تثبيت على ملكك، حرّك الملك أو حط قطعة في السكة.'],
    mate: ['بص على ملك الخصم: كام قطعة بتهاجمه؟ وكام قطعة بتدافع عنه؟', 'كش مات بيتبني بقطعتين على الأقل في الغالب.', 'لو عندك مات في نقلة، دور عليه قبل أي حاجة.'],
    other: ['قيّم كل نقلة بسؤال: إيه اللي بتعمله؟ هجوم، دفاع، ولا تحسين مكان؟', 'النقلة الكويسة بتحسّن قطعة أو بتوقف خطة الخصم.', 'لو مش لاقي نقلة قوية، حسّن أضعف قطعة عندك.']
  };
  function tipOf(motif) { return TIPS[motif] ? pick(TIPS[motif]) : ''; }
  var TIP_AUDIO = { hang: 2, missed: 2, king: 2, dev: 1, pawn: 2, fork: 2, center: 1 };
  function tipAudioFor(motif) {
    var n = TIP_AUDIO[motif];
    return n ? 'tip_' + motif + '_' + (1 + Math.floor(Math.random() * n)) : '';
  }
  function tipBtn(cm, i) {
    if (!cm.tipAudio) return '';
    return ' <button type="button" class="ch-say" data-i="' + i + '" aria-label="اسمع النصيحة" title="اسمع النصيحة">🔊</button>';
  }
  var MOTIF_AR = { fork: 'شوكة', pin: 'تثبيت', hang: 'تعليق قطع', missed: 'فرص فاتت', disc: 'كش مكشوف وخطر على الملك', king: 'أمان الملك', dev: 'تطوير متأخر', pawn: 'ضعف البيادق', center: 'المركز', queen: 'وزير بدري', mate: 'كش مات', other: 'نقلات أضعف من الأحسن' };
  if (el.card) el.card.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('.ch-say') : null;
    if (!b) return;
    var c = S.comments[parseInt(b.getAttribute('data-i'), 10) || 0];
    if (c && window.CoachAudio) CoachAudio.play(c.tipAudio, c.tip);
  });
  function addComment(cm) {
    S.comments.push(cm);
    var h = '<div class="ch-head"><b>نقلتك ' + cm.no + ': ' + cm.mvDesc + '</b><span class="ch-b ch-' + cm.grade + '">' + GL[cm.grade] + '</span></div>' +
      '<p>' + cm.l1 + '</p>' + (cm.l2 ? '<p>' + cm.l2 + '</p>' : '') + (cm.tip ? '<p class="ch-tip"><b>نصيحة:</b> ' + cm.tip + tipBtn(cm, S.comments.length - 1) + '</p>' : '') + (cm.E ? '<p class="small muted">' + cm.E + '</p>' : '');
    el.card.innerHTML = h; el.card.hidden = false;
    var li = document.createElement('li');
    li.className = 'ch-li ch-' + cm.grade;
    li.innerHTML = '<span>' + cm.no + '. ' + cm.mvDesc + '</span><em>' + GL[cm.grade] + '</em>';
    el.log.insertBefore(li, el.log.firstChild);
  }
  function rebuildLog() {
    el.log.innerHTML = '';
    S.comments.forEach(function (cm) {
      var li = document.createElement('li');
      li.className = 'ch-li ch-' + cm.grade;
      li.innerHTML = '<span>' + cm.no + '. ' + cm.mvDesc + '</span><em>' + GL[cm.grade] + '</em>';
      el.log.insertBefore(li, el.log.firstChild);
    });
    var c = S.comments[S.comments.length - 1];
    if (c) el.card.innerHTML = '<div class="ch-head"><b>نقلتك ' + c.no + ': ' + c.mvDesc + '</b><span class="ch-b ch-' + c.grade + '">' + GL[c.grade] + '</span></div><p>' + c.l1 + '</p>' + (c.l2 ? '<p>' + c.l2 + '</p>' : '') + (c.tip ? '<p class="ch-tip"><b>نصيحة:</b> ' + c.tip + tipBtn(c, S.comments.length - 1) + '</p>' : '');
    else el.card.hidden = true;
  }

  function summary(go) {
    var cs = S.comments;
    var n = cs.length, cnt = { best: 0, good: 0, inacc: 0, mist: 0, blun: 0 }, mot = {};
    cs.forEach(function (c) { cnt[c.grade]++; if (c.grade === 'inacc' || c.grade === 'mist' || c.grade === 'blun') mot[c.motif] = (mot[c.motif] || 0) + 1; });
    var top = Object.keys(mot).sort(function (a, b) { return mot[b] - mot[a]; })[0];
    var worst = cs.filter(function (c) { return c.loss >= 90; }).sort(function (a, b) { return b.loss - a.loss; }).slice(0, 3);
    var res;
    if (go && go.r === 'mate') res = go.loser === S.user ? 'خسرت بكش مات.' : 'كسبت بكش مات. مبروك!';
    else if (go && go.r === 'resign') res = 'استسلمت.';
    else res = 'الماتش انتهى بتعادل.';
    var h = '<h2 style="margin-top:0">ملخص الماتش</h2><p><b>' + res + '</b></p>';
    if (n) {
      h += '<p>عدد نقلاتك: ' + n + '. ممتازة: ' + cnt.best + '، كويسة: ' + cnt.good + '، غير دقيقة: ' + cnt.inacc + '، غلطات: ' + (cnt.mist + cnt.blun) + '.</p>';
      if (top) h += '<p>أكتر نوع بتغلط فيه: <b>' + MOTIF_AR[top] + '</b>. ركّز عليه في الماتش الجاي.</p>';
      else h += '<p>ماتش نضيف من غير غلطات كبيرة. كمّل كده.</p>';
      if (worst.length) {
        h += '<p>أكبر غلطاتك:</p><ul>';
        worst.forEach(function (c) { h += '<li>نقلة ' + c.no + ': لعبت ' + c.mvDesc + (c.bestDesc ? '، والأحسن ' + c.bestDesc : '') + '.</li>'; });
        h += '</ul>';
      }
    }
    h += '<p class="small muted">التقييم من محرّك بيحلل على جهازك، والشرح بقوالب مكتوبة. مفيش تقييم رسمي هنا.</p>';
    el.sum.innerHTML = h; el.sum.hidden = false;
  }

  function finish(go) {
    S.over = true; S.busy = false;
    setStatus(go.r === 'mate' ? (go.loser === S.user ? 'كش مات. الخصم كسب.' : 'كش مات! إنت كسبت.') : go.r === 'resign' ? 'استسلمت.' : 'تعادل.');
    summary(go); draw();
  }
  function showErr(t) { el.err.textContent = t; el.err.hidden = false; S.busy = false; draw(); }

  /* ---------- input ---------- */
  boardEl.addEventListener('click', function (e) {
    var d = e.target && e.target.closest ? e.target.closest('.sq') : null;
    if (!d || !S.started || S.busy || S.over || S.pos.turn !== S.user) return;
    var i = +d.dataset.sq, legal = C.legalMoves(S.pos), cands = [], j;
    if (S.sel >= 0 && S.targets.indexOf(i) >= 0) {
      for (j = 0; j < legal.length; j++) if (legal[j].from === S.sel && legal[j].to === i) cands.push(legal[j]);
      if (cands.length > 1) { S.promoCands = cands; el.promo.hidden = false; return; }
      if (cands.length === 1) { applyUser(cands[0]); return; }
    }
    var p = S.pos.b[i];
    if (p && p.c === S.pos.turn) {
      S.sel = i; S.targets = [];
      for (j = 0; j < legal.length; j++) if (legal[j].from === i && S.targets.indexOf(legal[j].to) < 0) S.targets.push(legal[j].to);
    } else { S.sel = -1; S.targets = []; }
    draw();
  });
  el.promo.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('button[data-p]') : null;
    if (!b || !S.promoCands) return;
    var mv = null, i;
    for (i = 0; i < S.promoCands.length; i++) if (S.promoCands[i].promo === b.dataset.p) mv = S.promoCands[i];
    if (mv) applyUser(mv);
  });

  el.hint.addEventListener('click', function () {
    if (!S.p0 || S.busy) return;
    S.p0.then(function (a) {
      var m = parseUci(S.pos, a.best);
      if (!m) return;
      S.hintSq = m.from; S.hintUsed = true; draw();
      setStatus('تلميح: حرّك القطعة المتعلّمة. (' + NAME[S.pos.b[m.from].t] + ')');
    });
  });
  el.undo.addEventListener('click', function () {
    if (S.busy || !S.stack.length || S.over) return;
    var st = S.stack.pop();
    S.token++;
    S.pos = st.pos; S.last = st.last; S.p0 = st.p0 || sf.analyze(toFEN(st.pos), 600, 1);
    S.comments.length = st.nComments;
    S.seen = JSON.parse(st.seen);
    S.sel = -1; S.targets = []; S.hintSq = null; el.sum.hidden = true;
    rebuildLog();
    setStatus('رجعت نقلتك. العب تاني.');
    draw();
  });
  el.resign.addEventListener('click', function () {
    if (S.over || !S.started) return;
    S.token++; if (sf) sf.stop();
    finish({ r: 'resign' });
  });

  /* ---------- start ---------- */
  function begin() {
    S.token++;
    var tk = S.token;
    S.level = +el.level.value || 2;
    var c = el.color.value; if (c === 'r') c = Math.random() < 0.5 ? 'w' : 'b';
    S.user = c; S.pos = C.parseFEN(C.START); S.stack = []; S.comments = []; S.over = false; S.busy = false; S.moves = []; S.oppNote = ''; refreshOpen();
    S.sel = -1; S.targets = []; S.last = null; S.hintSq = null; S.seen = {}; S.seen[repKey(S.pos)] = 1; S.started = true;
    el.log.innerHTML = ''; el.card.hidden = true; el.sum.hidden = true; el.err.hidden = true; el.promo.hidden = true;
    draw();
    if (S.user === 'w') {
      S.p0 = sf.analyze(toFEN(S.pos), 600, 1);
      setStatus('إنت بالأبيض. ابدأ بنقلتك الأولى.');
    } else {
      S.busy = true; setStatus('الخصم بيفكّر…'); draw();
      engineMove(tk, null);
    }
  }
  function load() {
    el.err.hidden = true;
    if (!window.Worker || !window.WebAssembly) { showErr('متصفحك قديم ومش بيشغّل المحرّك. جرّب متصفح أحدث. تقدر تستخدم صفحة «تحليل» في الوقت ده.'); return; }
    if (sf && sf.ready) { begin(); return; }
    el.start.disabled = true; el.load.hidden = false;
    setStatus('بحمّل المحرّك (حوالي 7 ميجا، مرة واحدة وبعدها بيتخزّن)…');
    try { sf = new SF(); } catch (e) { el.start.disabled = false; el.load.hidden = true; showErr('المحرّك ماقدرش يشتغل على المتصفح ده.'); return; }
    sf.init().then(function () {
      sf.ready = true; el.load.hidden = true; el.start.disabled = false; el.start.textContent = 'لعبة جديدة'; begin();
    }).catch(function () {
      sf = null; el.start.disabled = false; el.load.hidden = true;
      showErr('المحرّك ماتحمّلش. اتأكد من النت ودوس «ابدأ» تاني.');
      setStatus('');
    });
  }
  el.start.addEventListener('click', load);

  S.pos = C.parseFEN(C.START); draw();
  /* ---------- حلّل موقف: FEN ---------- */
  var fenEl = $('chFen'), fenGo = $('chFenGo'), fenCur = $('chFenCur'), fenOut = $('chFenOut');

  function ensureEngine() {
    if (sf && sf.ready) return Promise.resolve();
    if (!window.Worker || !window.WebAssembly) return Promise.reject(new Error('nobrowser'));
    if (!sf) sf = new SF();
    return sf.init().then(function () { sf.ready = true; });
  }
  function validPos(pos) {
    var wk = 0, bk = 0, i, p;
    for (i = 0; i < 64; i++) { p = pos.b[i]; if (p && p.t === 'k') { if (p.c === 'w') wk++; else bk++; } }
    return wk === 1 && bk === 1;
  }
  function adviceList(pos) {
    var out = [], me = pos.turn, o = opp(me), i, p, mat = 0;
    if (C.inCheck(pos)) out.push('ملكك في كش دلوقتي، لازم ترد عليه قبل أي خطة.');
    var und = undeveloped(pos.b, me);
    if (und >= 2 && pos.full <= 16) out.push('لسه عندك ' + und + ' قطع خفيفة في مكانها الأصلي، خرّجها الأول.');
    if (pos.full <= 12 && /[KQkq]/.test(pos.castling || '')) {
      var k = C.kingSquare(pos.b, me);
      if (Math.floor(k / 8) === (me === 'w' ? 7 : 0)) out.push('بيّت لو ينفع، أمان الملك أهم من كسب بيدق.');
    }
    var ps = pawnStats(pos.b, me);
    if (ps.iso.length) out.push('عندك بيدق معزول على عمود ' + FILE[ps.iso[0]] + '، ده هيفضل هدف للخصم.');
    if (ps.dbl.length) out.push('بيادقك مزدوجة على عمود ' + FILE[ps.dbl[0]] + '، وقوتهم أقل من العادي.');
    for (i = 0; i < 64; i++) { p = pos.b[i]; if (p && p.t !== 'k') mat += (p.c === me ? 1 : -1) * VAL[p.t]; }
    if (mat >= 2) out.push('إنت متقدم في القطع بحوالي ' + mat + ' نقطة، فبسّط الموقف وبدّل القطع.');
    else if (mat <= -2) out.push('إنت ناقص في القطع، فالأحسن تلعب بحذر وتدوّر على تعويض.');
    if (!out.length) out.push('الموقف متوازن، ركّز على تحسين أضعف قطعة عندك.');
    return out;
  }
  function renderReport(pos, a) {
    var me = pos.turn, side = me === 'w' ? 'الأبيض' : 'الأسود';
    var L0 = a.lines[0], E = L0 ? toCp(L0) : 0;
    var ev;
    if (L0 && L0.mate != null) ev = L0.mate > 0 ? 'المحرّك شايف كش مات لصالح ' + side + ' في ' + L0.mate + ' نقلات.' : 'المحرّك شايف كش مات على ' + side + ' في ' + Math.abs(L0.mate) + ' نقلات.';
    else if (Math.abs(E) < 30) ev = 'الموقف متعادل تقريبًا.';
    else ev = side + (E > 0 ? ' متقدم بحوالي ' : ' متأخر بحوالي ') + pawnsTxt(E) + ' بيدق.';

    var heading = document.createElement('h3');
    heading.style.marginTop = '0';
    heading.textContent = 'قراية المدرّب للموقف';
    fenOut.replaceChildren(heading);

    var summary = document.createElement('p');
    var turn = document.createElement('b');
    turn.textContent = side;
    summary.appendChild(document.createTextNode('الدور على '));
    summary.appendChild(turn);
    summary.appendChild(document.createTextNode('، و' + ev));
    fenOut.appendChild(summary);

    var movesTitle = document.createElement('p');
    var movesStrong = document.createElement('b');
    movesStrong.textContent = 'أقوى النقلات:';
    movesTitle.appendChild(movesStrong);
    fenOut.appendChild(movesTitle);

    var movesList = document.createElement('ul');
    movesList.className = 'ch-list';
    var shown = 0;
    for (var i = 0; i < a.lines.length && shown < 3; i++) {
      var ln = a.lines[i], m = parseUci(pos, ln.pv[0]);
      if (!m) continue;
      shown++;
      var item = document.createElement('li');
      var move = document.createElement('b');
      move.textContent = desc(pos, m).replace(/<[^>]*>/g, '');
      item.appendChild(move);
      item.appendChild(document.createTextNode(' — ' + why(pos, m, ln)));
      movesList.appendChild(item);
    }
    if (!shown) {
      var empty = document.createElement('li');
      empty.textContent = 'مفيش نقلات قانونية في الموقف ده.';
      movesList.appendChild(empty);
    }
    fenOut.appendChild(movesList);

    var adviceTitle = document.createElement('p');
    var adviceStrong = document.createElement('b');
    adviceStrong.textContent = 'نصايح للموقف ده:';
    adviceTitle.appendChild(adviceStrong);
    fenOut.appendChild(adviceTitle);

    var adviceListEl = document.createElement('ul');
    adviceListEl.className = 'ch-list';
    adviceList(pos).forEach(function (advice) {
      var item = document.createElement('li');
      item.textContent = advice;
      adviceListEl.appendChild(item);
    });
    fenOut.appendChild(adviceListEl);

    var note = document.createElement('p');
    note.className = 'small muted';
    note.textContent = 'التحليل من المحرّك على جهازك، والشرح بقوالب عربية مكتوبة. مفيش تقييم رسمي هنا.';
    fenOut.appendChild(note);
    fenOut.hidden = false;
  }
  function analyzeFen() {
    if (!fenOut || !fenEl) return;
    var raw = (fenEl.value || '').trim();
    if (!raw) { raw = toFEN(S.pos); fenEl.value = raw; }
    var pos;
    try { pos = C.parseFEN(raw); } catch (e) { fenOut.textContent = 'الموقف مش مفهوم. اتأكد إنه بصيغة FEN صحيحة.'; fenOut.hidden = false; return; }
    if (!validPos(pos)) { fenOut.textContent = 'الموقف ناقص: لازم يكون فيه ملك أبيض وملك أسود.'; fenOut.hidden = false; return; }
    fenOut.textContent = 'بحلّل الموقف… أول مرة ممكن ياخد لحظات لحد ما المحرّك يتحمّل.';
    fenOut.hidden = false;
    ensureEngine().then(function () {
      return sf.analyze(toFEN(pos), 1200, 3);
    }).then(function (a) {
      renderReport(pos, a);
    }).catch(function (e) {
      fenOut.textContent = (e && e.message === 'nobrowser') ? 'المتصفح ده مش بيشغّل المحرّك. جرّب متصفح أحدث.' : 'المحرّك ما قدرش يحلل الموقف. جرّب تاني.';
    });
  }
  if (fenGo) fenGo.addEventListener('click', analyzeFen);
  if (fenCur) fenCur.addEventListener('click', function () { if (fenEl) { fenEl.value = toFEN(S.pos); } });

  window.__coach = { coach: coach, toFEN: toFEN, S: S, parseUci: parseUci };
})();

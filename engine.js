/* Chess rules + puzzle player. No dependencies. */
(function (global) {
  'use strict';

  var FILES = 'abcdefgh';
  var START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

  function sqIndex(name) {
    var f = FILES.indexOf(name[0]);
    var r = 8 - parseInt(name[1], 10);
    return r * 8 + f;
  }
  function sqName(i) { return FILES[i % 8] + (8 - Math.floor(i / 8)); }
  function inside(f, r) { return f >= 0 && f < 8 && r >= 0 && r < 8; }

  function parseFEN(fen) {
    var parts = fen.trim().split(/\s+/);
    var rows = parts[0].split('/');
    var b = new Array(64).fill(null);
    for (var r = 0; r < 8; r++) {
      var f = 0, row = rows[r] || '';
      for (var i = 0; i < row.length; i++) {
        var ch = row[i];
        if (ch >= '1' && ch <= '8') { f += parseInt(ch, 10); }
        else {
          b[r * 8 + f] = { t: ch.toLowerCase(), c: ch === ch.toUpperCase() ? 'w' : 'b' };
          f++;
        }
      }
    }
    return {
      b: b,
      turn: parts[1] === 'b' ? 'b' : 'w',
      castling: parts[2] || '-',
      ep: (parts[3] && parts[3] !== '-') ? sqIndex(parts[3]) : null,
      half: parts[4] ? parseInt(parts[4], 10) : 0,
      full: parts[5] ? parseInt(parts[5], 10) : 1
    };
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

  var KNIGHT = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
  var BISHOP = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  var ROOK = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  var KING = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];

  function attacked(b, target, by) {
    var tf = target % 8, tr = Math.floor(target / 8), i, f, r, p;
    // pawns
    var pdir = by === 'w' ? 1 : -1; // a white pawn attacks from below (larger r)
    for (i = 0; i < 2; i++) {
      f = tf + (i === 0 ? -1 : 1);
      r = tr + pdir;
      if (inside(f, r)) {
        p = b[r * 8 + f];
        if (p && p.c === by && p.t === 'p') return true;
      }
    }
    for (i = 0; i < KNIGHT.length; i++) {
      f = tf + KNIGHT[i][0]; r = tr + KNIGHT[i][1];
      if (inside(f, r)) {
        p = b[r * 8 + f];
        if (p && p.c === by && p.t === 'n') return true;
      }
    }
    for (i = 0; i < KING.length; i++) {
      f = tf + KING[i][0]; r = tr + KING[i][1];
      if (inside(f, r)) {
        p = b[r * 8 + f];
        if (p && p.c === by && p.t === 'k') return true;
      }
    }
    function slide(dirs, types) {
      for (var d = 0; d < dirs.length; d++) {
        var ff = tf + dirs[d][0], rr = tr + dirs[d][1];
        while (inside(ff, rr)) {
          var pp = b[rr * 8 + ff];
          if (pp) {
            if (pp.c === by && types.indexOf(pp.t) >= 0) return true;
            break;
          }
          ff += dirs[d][0]; rr += dirs[d][1];
        }
      }
      return false;
    }
    if (slide(ROOK, ['r', 'q'])) return true;
    if (slide(BISHOP, ['b', 'q'])) return true;
    return false;
  }

  function kingSquare(b, c) {
    for (var i = 0; i < 64; i++) {
      var p = b[i];
      if (p && p.c === c && p.t === 'k') return i;
    }
    return -1;
  }

  /* Castle move (works for standard chess and Chess960).
     kingFile: where the king stands now, rookFile: where its rook stands,
     kingTo: 6 for the g-file side, 2 for the c-file side. */
  function castleMove(p, kingSq, kingFile, homeRank, rookFile, kingTo) {
    var b = p.b, turn = p.turn;
    var rookSq = homeRank * 8 + rookFile;
    var rook = b[rookSq];
    if (!rook || rook.t !== 'r' || rook.c !== turn) return null;
    var kingToSq = homeRank * 8 + kingTo;
    var rookToSq = homeRank * 8 + (kingTo === 6 ? 5 : 3);
    var i, f;
    // squares strictly between king and rook must be empty
    var lo = Math.min(kingFile, rookFile), hi = Math.max(kingFile, rookFile);
    for (f = lo + 1; f < hi; f++) if (b[homeRank * 8 + f]) return null;
    // every square the king crosses must be empty (except king and rook themselves)
    var a = Math.min(kingFile, kingTo), z = Math.max(kingFile, kingTo);
    for (f = a; f <= z; f++) {
      var sq = homeRank * 8 + f;
      if (sq === kingSq || sq === rookSq) continue;
      if (b[sq]) return null;
    }
    // the destination squares must be empty, apart from the king and the castling rook
    var dests = [kingToSq, rookToSq];
    for (i = 0; i < 2; i++) {
      var d = dests[i];
      if (d === kingSq || d === rookSq) continue;
      if (b[d]) return null;
    }
    // the king may not start in, pass through, or land on an attacked square
    for (f = a; f <= z; f++) {
      if (attacked(b, homeRank * 8 + f, opp(turn))) return null;
    }
    return { from: kingSq, to: kingToSq, castle: kingTo === 6 ? 'k' : 'q', rookFrom: rookSq, rookTo: rookToSq };
  }

  function pseudoMoves(p, only) {
    var b = p.b, turn = p.turn, out = [];
    for (var i = 0; i < 64; i++) {
      var piece = b[i];
      if (!piece || piece.c !== turn) continue;
      if (only !== undefined && i !== only) continue;
      var f = i % 8, r = Math.floor(i / 8);
      if (piece.t === 'p') {
        var dir = turn === 'w' ? -1 : 1;
        var startRank = turn === 'w' ? 6 : 1;
        var lastRank = turn === 'w' ? 0 : 7;
        var f1 = r + dir;
        if (inside(f, f1) && !b[f1 * 8 + f]) {
          pushPawn(out, i, f1 * 8 + f, f1 === lastRank);
          var f2 = r + 2 * dir;
          if (r === startRank && !b[f2 * 8 + f]) out.push({ from: i, to: f2 * 8 + f });
        }
        for (var df = -1; df <= 1; df += 2) {
          var tf = f + df, tr = r + dir;
          if (!inside(tf, tr)) continue;
          var t = tr * 8 + tf, tp = b[t];
          if (tp && tp.c !== turn) pushPawn(out, i, t, tr === lastRank);
          else if (!tp && p.ep === t) out.push({ from: i, to: t, ep: true });
        }
      } else if (piece.t === 'n' || piece.t === 'k') {
        var dirs = piece.t === 'n' ? KNIGHT : KING;
        for (var k = 0; k < dirs.length; k++) {
          var nf = f + dirs[k][0], nr = r + dirs[k][1];
          if (!inside(nf, nr)) continue;
          var nt = nr * 8 + nf, np = b[nt];
          if (!np || np.c !== turn) out.push({ from: i, to: nt });
        }
        if (piece.t === 'k') {
          var homeRank = turn === 'w' ? 7 : 0;
          if (r === homeRank) {
            var kSide = turn === 'w' ? 'K' : 'k';
            var qSide = turn === 'w' ? 'Q' : 'q';
            var rk = p.rk && p.rk[turn];
            if (p.castling.indexOf(kSide) >= 0) {
              var cm = castleMove(p, i, f, homeRank, rk ? rk.k : 7, 6);
              if (cm) out.push(cm);
            }
            if (p.castling.indexOf(qSide) >= 0) {
              var cm2 = castleMove(p, i, f, homeRank, rk ? rk.q : 0, 2);
              if (cm2) out.push(cm2);
            }
          }
        }
      } else {
        var sdirs = piece.t === 'b' ? BISHOP : piece.t === 'r' ? ROOK : KING;
        for (var s = 0; s < sdirs.length; s++) {
          var sf = f + sdirs[s][0], sr = r + sdirs[s][1];
          while (inside(sf, sr)) {
            var st = sr * 8 + sf, sp = b[st];
            if (sp) {
              if (sp.c !== turn) out.push({ from: i, to: st });
              break;
            }
            out.push({ from: i, to: st });
            sf += sdirs[s][0]; sr += sdirs[s][1];
          }
        }
      }
    }
    return out;
  }

  function pushPawn(out, from, to, promote) {
    if (promote) {
      ['q', 'r', 'b', 'n'].forEach(function (pr) { out.push({ from: from, to: to, promo: pr }); });
    } else out.push({ from: from, to: to });
  }

  function opp(c) { return c === 'w' ? 'b' : 'w'; }

  function makeMove(p, mv) {
    var q = clonePos(p);
    var b = q.b;
    var piece = b[mv.from];
    var captured = b[mv.to];
    b[mv.to] = piece;
    b[mv.from] = null;
    if (mv.ep) {
      var capSq = mv.to + (piece.c === 'w' ? 8 : -8);
      b[capSq] = null;
    }
    if (mv.castle) {
      var rFrom = (mv.rookFrom != null) ? mv.rookFrom : (mv.castle === 'k' ? mv.from + 3 : mv.from - 4);
      var rTo = (mv.rookTo != null) ? mv.rookTo : (mv.castle === 'k' ? mv.from + 1 : mv.from - 1);
      var rookP = p.b[rFrom];
      /* clear both origins first: in Chess960 the rook can stand on the king's
         destination square (or the king on the rook's), so order matters */
      b[mv.from] = null;
      b[mv.to] = null;
      if (rFrom !== mv.to) b[rFrom] = null;
      b[mv.to] = piece;
      b[rTo] = rookP;
    }
    if (mv.promo) b[mv.to] = { t: mv.promo, c: piece.c };

    var cast = q.castling;
    function strip(ch) { cast = cast.replace(ch, ''); }
    if (piece.t === 'k') {
      if (piece.c === 'w') { strip('K'); strip('Q'); } else { strip('k'); strip('q'); }
    }
    var rkW = p.rk && p.rk.w, rkB = p.rk && p.rk.b;
    var Ksq = rkW ? 56 + rkW.k : 63, Qsq = rkW ? 56 + rkW.q : 56;
    var ksq = rkB ? 0 + rkB.k : 7, qsq = rkB ? 0 + rkB.q : 0;
    if (piece.t === 'r') {
      if (mv.from === Ksq) strip('K');
      if (mv.from === Qsq) strip('Q');
      if (mv.from === ksq) strip('k');
      if (mv.from === qsq) strip('q');
    }
    if (captured && captured.t === 'r') {
      if (mv.to === Ksq) strip('K');
      if (mv.to === Qsq) strip('Q');
      if (mv.to === ksq) strip('k');
      if (mv.to === qsq) strip('q');
    }
    q.castling = cast === '' ? '-' : cast;
    q.ep = null;
    if (piece.t === 'p' && Math.abs(mv.to - mv.from) === 16) {
      q.ep = (mv.from + mv.to) / 2;
    }
    q.half = (piece.t === 'p' || captured) ? 0 : q.half + 1;
    if (q.turn === 'b') q.full += 1;
    q.turn = opp(q.turn);
    return q;
  }

  /* نفس النتيجة بالحرف، بس من غير ما نعمل نسخة كاملة من الرقعة لكل نقلة:
     بنطبّق النقلة على مصفوفة مؤقتة واحدة وبنرجّعها بعد كل اختبار. */
  function legalMoves(p) {
    var moves = pseudoMoves(p);
    var out = [];
    var src = p.b, b = src.slice(), turn = p.turn, other = opp(turn);
    var ks0 = kingSquare(src, turn);   /* ملكنا ما بيتحركش إلا في نقلة الملك نفسها */
    for (var i = 0; i < moves.length; i++) {
      var m = moves[i];
      var from = m.from, to = m.to;
      var piece = src[from], captured = src[to];
      var epSq = -1, epPiece = null, rFrom = -1, rTo = -1, rPiece = null;
      b[to] = piece; b[from] = null;
      if (m.ep) { epSq = to + (piece.c === 'w' ? 8 : -8); epPiece = src[epSq]; b[epSq] = null; }
      if (m.castle) {
        rFrom = (m.rookFrom != null) ? m.rookFrom : (m.castle === 'k' ? from + 3 : from - 4);
        rTo = (m.rookTo != null) ? m.rookTo : (m.castle === 'k' ? from + 1 : from - 1);
        rPiece = src[rFrom];
        var rDestBefore = src[rTo];
        /* Chess960 may leave the rook in place or place it on the king's
           origin square. Clear both origins before placing either piece. */
        b[from] = null; b[rFrom] = null;
        b[to] = piece; b[rTo] = rPiece;
      }
      var ks = (piece.t === 'k') ? to : ks0;
      if (ks < 0 || !attacked(b, ks, other)) out.push(m);
      b[from] = piece; b[to] = captured;
      if (epSq >= 0) b[epSq] = epPiece;
      if (m.castle) { b[rFrom] = rPiece; b[rTo] = rDestBefore; }
    }
    return out;
  }

  function movesFrom(p, from) {
    return legalMoves(p).filter(function (m) { return m.from === from; });
  }

  function inCheck(p) {
    var ks = kingSquare(p.b, p.turn);
    return ks >= 0 && attacked(p.b, ks, opp(p.turn));
  }

  /* ---------- board rendering ---------- */
  var GLYPH = { k: '\u265A', q: '\u265B', r: '\u265C', b: '\u265D', n: '\u265E', p: '\u265F' };

  function Board(el, opts) {
    this.el = el;
    this.opts = opts || {};
    this.squares = [];
    this.selected = null;
    this.targets = [];
    this.build();
    var self = this;
    this._keyHandler = function (event) {
      var cell = event.target && event.target.closest ? event.target.closest('.sq') : null;
      if (!cell || !self.el.contains(cell)) return;
      var current = parseInt(cell.dataset.sq, 10);
      if (!isFinite(current)) return;
      var visual = self.flip ? 63 - current : current;
      var row = Math.floor(visual / 8), col = visual % 8;
      var nextRow = row, nextCol = col;
      if (event.key === 'ArrowUp') nextRow--;
      else if (event.key === 'ArrowDown') nextRow++;
      else if (event.key === 'ArrowLeft') nextCol--;
      else if (event.key === 'ArrowRight') nextCol++;
      else if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        cell.click();
        return;
      } else return;
      event.preventDefault();
      if (nextRow < 0 || nextRow > 7 || nextCol < 0 || nextCol > 7) return;
      var nextVisual = nextRow * 8 + nextCol;
      var nextIndex = self.flip ? 63 - nextVisual : nextVisual;
      var nextCell = self.squares[nextIndex];
      if (!nextCell) return;
      cell.tabIndex = -1;
      nextCell.tabIndex = 0;
      nextCell.focus();
    };
    this.el.addEventListener('keydown', this._keyHandler);
    this._resize = function () { self.fit(); };
    global.addEventListener('resize', this._resize);
    this.fit();
  }
  /* اللوحة بتتبني بالترتيب اللي بيتشاف. لو flip (اللاعب أسود) الترتيب بيتعكس،
     لكن this.squares بيفضل مفهرس برقم المربع الحقيقي عشان الرسم يشتغل زي ما هو. */
  Board.prototype.build = function () {
    this.el.innerHTML = '';
    this.el.setAttribute('role', 'group');
    this.el.setAttribute('aria-label', 'Chessboard. Use arrow keys to move between squares, then Enter or Space to select a square.');
    this.squares = new Array(64);
    for (var j = 0; j < 64; j++) {
      var i = this.flip ? (63 - j) : j;
      var d = document.createElement('div');
      var f = i % 8, r = Math.floor(i / 8);
      var vrow = Math.floor(j / 8), vcol = j % 8;
      d.className = 'sq ' + ((f + r) % 2 === 0 ? 'light' : 'dark');
      d.dataset.sq = String(i);
      d.setAttribute('role', 'button');
      d.setAttribute('tabindex', j === 0 ? '0' : '-1');
      d.setAttribute('aria-label', sqName(i));
      if (vrow === 7) {
        var cf = document.createElement('span');
        cf.className = 'coords f'; cf.textContent = FILES[f];
        d.appendChild(cf);
      }
      if (vcol === 0) {
        var cr = document.createElement('span');
        cr.className = 'coords r'; cr.textContent = String(8 - r);
        d.appendChild(cr);
      }
      var pc = document.createElement('span');
      pc.className = 'pc';
      d.appendChild(pc);
      this.el.appendChild(d);
      this.squares[i] = d;
    }
  };
  Board.prototype.setFlip = function (flip) {
    flip = !!flip;
    if (!!this.flip === flip) return;
    this.flip = flip;
    this.build();
    if (this.lastPos) this.render(this.lastPos, this.lastMarks || {});
  };
  Board.prototype.fit = function () {
    var w = this.el.clientWidth || 320;
    this.el.style.fontSize = (w / 8 * 0.8) + 'px';
  };
  Board.prototype.render = function (pos, marks) {
    marks = marks || {};
    this.lastPos = pos; this.lastMarks = marks;
    if (global.Sound && global.Sound.onBoard && !this.opts.silent) { try { global.Sound.onBoard(this, pos, marks, global.Chess); } catch (e) {} }
    for (var i = 0; i < 64; i++) {
      var d = this.squares[i];
      var p = pos.b[i];
      var pc = d.querySelector('.pc');
      var txt = p ? GLYPH[p.t] : '';
      d.setAttribute('aria-label', sqName(i) + (p ? ' ' + txt : ' empty'));
      if (pc.textContent !== txt) pc.textContent = txt;
      pc.className = 'pc' + (p ? ' ' + p.c : '');
      d.classList.toggle('sel', marks.sel === i);
      d.classList.toggle('last', marks.lastFrom === i || marks.lastTo === i);
      d.classList.toggle('check', marks.check === i);
      d.classList.toggle('hint', marks.hint === i);
      var dot = d.querySelector('.dot'), ring = d.querySelector('.ring');
      var isTarget = marks.targets && marks.targets.indexOf(i) >= 0;
      if (isTarget && !p) {
        if (!dot) { dot = document.createElement('span'); dot.className = 'dot'; d.appendChild(dot); }
      } else if (dot) dot.remove();
      if (isTarget && p) {
        if (!ring) { ring = document.createElement('span'); ring.className = 'ring'; d.appendChild(ring); }
      } else if (ring) ring.remove();
    }
  };

  /* ---------- puzzle player ---------- */
  function PuzzlePlayer(root, puzzles) {
    this.root = root;
    this.all = puzzles || [];
    this.tier = 'all';
    this.streak = 0;
    this.board = new Board(root.querySelector('#board'));
    this.statusEl = root.querySelector('#status');
    this.metaEl = root.querySelector('#meta');
    this.solvedEl = root.querySelector('#solved');
    this.pos = null;
    this.puzzle = null;
    this.targets = [];
    this.selected = null;
    this.step = 0;
    this.locked = false;
    this.lastMove = null;
    var self = this;
    this.board.el.addEventListener('click', function (e) {
      var d = e.target.closest ? e.target.closest('.sq') : null;
      if (!d) return;
      self.onSquare(parseInt(d.dataset.sq, 10));
    });
  }

  var FB_AR = { tier_easy: 'سهل', tier_medium: 'متوسط', tier_hard: 'صعب', tier_expert: 'خبير',
    movesToFind: 'النقلات المطلوبة: {n}', puzzleYourTurn: 'دورك: ابحث عن أفضل نقلة.',
    puzzleWrong: 'مش دي النقلة. جرّب تاني.', puzzleGood: 'صح! كمل.',
    puzzleSolved: 'أحسنت! اللغز اتحل بالكامل.', puzzleHint: 'دي القطعة اللي محتاجة تتحرك.', puzzleSolution: 'الحل:' };
  var FB_EN = { tier_easy: 'Easy', tier_medium: 'Medium', tier_hard: 'Hard', tier_expert: 'Expert',
    movesToFind: 'Moves to find: {n}', puzzleYourTurn: 'Your turn: find the best move.',
    puzzleWrong: 'Not that move. Try again.', puzzleGood: 'Correct! Keep going.',
    puzzleSolved: 'Well done! Puzzle solved.', puzzleHint: 'This piece needs to move.', puzzleSolution: 'Solution:' };
  PuzzlePlayer.prototype.t = function (k) {
    var v = global.T && global.T(k);
    if (v && v !== k) return v;
    var en = (document.documentElement.lang || 'ar').slice(0, 2) === 'en';
    var fb = en ? FB_EN : FB_AR;
    return fb[k] || k;
  };

  PuzzlePlayer.prototype.pool = function () {
    var t = this.tier;
    if (t === 'all') return this.all;
    return this.all.filter(function (p) { return p.tier === t; });
  };

  PuzzlePlayer.prototype.next = function () {
    var pool = this.pool();
    if (!pool.length) return;
    var p = pool[Math.floor(Math.random() * pool.length)];
    if (this.puzzle && pool.length > 1) {
      var guard = 0;
      while (p.id === this.puzzle.id && guard++ < 20) p = pool[Math.floor(Math.random() * pool.length)];
    }
    this.load(p);
  };

  PuzzlePlayer.prototype.load = function (p) {
    // moves arrive as a space-separated UCI string; work with an array
    var mv = typeof p.moves === 'string' ? p.moves.trim().split(/\s+/) : p.moves.slice();
    this.puzzle = { id: p.id, fen: p.fen, moves: mv, tier: p.tier, rating: p.rating };
    /* بدائل: كل نقلة أولى تانية بتحقق المات، ومعاها خطها الكامل. أول نقلة في
       كل سطر هي نقلة اللاعب (التمهيد mv[0] بيتحط قبلها). المدرّب بيقبل أي سطر
       منهم، وكمان أي نقلة بتحقق مات حتى لو مش مخزّنة. */
    this.lines = [mv];
    if (p.alts && p.alts.length) {
      for (var ai = 0; ai < p.alts.length; ai++) {
        var alt = typeof p.alts[ai] === 'string' ? p.alts[ai].trim().split(/\s+/) : p.alts[ai].slice();
        if (alt.length) this.lines.push([mv[0]].concat(alt));
      }
    }
    this.cur = mv;
    this.played = [mv[0]];
    this.step = 0;
    this.locked = false;
    this.selected = null;
    this.targets = [];
    this.pos = parseFEN(p.fen);
    // first move in the list is the opponent's move that sets up the puzzle
    var first = uci(mv[0]);
    var nm = this.findMove(this.pos, first);
    if (nm) {
      this.pos = makeMove(this.pos, nm);
      this.lastMove = { from: nm.from, to: nm.to };
    }
    this.step = 1;
    try { if (global.PZ && global.PZ.onLoad) global.PZ.onLoad(this.puzzle); } catch (err) {}
    this.paint();
    this.setStatus('puzzleYourTurn', 'info');
    this.updateMeta();
  };

  PuzzlePlayer.prototype.findMove = function (pos, u) {
    var legal = legalMoves(pos);
    for (var i = 0; i < legal.length; i++) {
      if (legal[i].from === u.from && legal[i].to === u.to) {
        if (u.promo && legal[i].promo && legal[i].promo !== u.promo) continue;
        if (u.promo && !legal[i].promo) continue;
        return legal[i];
      }
    }
    return null;
  };

  PuzzlePlayer.prototype.paint = function () {
    var marks = {
      sel: this.selected,
      lastFrom: this.lastMove ? this.lastMove.from : null,
      lastTo: this.lastMove ? this.lastMove.to : null,
      targets: this.targets,
      check: inCheck(this.pos) ? kingSquare(this.pos.b, this.pos.turn) : null
    };
    this.board.render(this.pos, marks);
  };

  PuzzlePlayer.prototype.updateMeta = function () {
    if (!this.metaEl) return;
    var t = this.puzzle;
    var tierNames = { easy: this.t('tier_easy'), medium: this.t('tier_medium'), hard: this.t('tier_hard'), expert: this.t('tier_expert') };
    this.metaEl.innerHTML = '<span class="badge">' + (tierNames[t.tier] || '') + '</span>' +
      '<span class="badge">' + this.t('movesToFind').replace('{n}', String(Math.ceil((t.moves.length - 1) / 2))) + '</span>';
    if (this.solvedEl) this.solvedEl.textContent = String(this.solvedCount());
  };

  /* عدّاد الألغاز المحلولة: ألغاز مختلفة اتحلت فعلًا (من غير «أظهر الحل»)، محفوظة على الجهاز */
  PuzzlePlayer.prototype.solvedList = function () {
    try { var a = JSON.parse(global.localStorage.getItem('pz_solved') || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; }
  };
  PuzzlePlayer.prototype.solvedCount = function () { return this.solvedList().length; };
  PuzzlePlayer.prototype.recordSolved = function () {
    if (!this.puzzle) return;
    var a = this.solvedList();
    if (a.indexOf(this.puzzle.id) < 0) { a.push(this.puzzle.id); try { global.localStorage.setItem('pz_solved', JSON.stringify(a)); } catch (e) {} }
    try {
      if (global.PZ && global.PZ.onSolved) global.PZ.onSolved(this.puzzle);
      else if (global.SCAuth && global.SCAuth.puzzleSolved) global.SCAuth.puzzleSolved(this.puzzle.id);
    } catch (e) {}
  };

  PuzzlePlayer.prototype.celebrate = function () {
    try {
      var d = global.document, el = this.board && this.board.el;
      if (!el || (global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
      var r = el.getBoundingClientRect(), layer = d.createElement('div');
      layer.className = 'confetti'; layer.setAttribute('aria-hidden', 'true');
      layer.style.cssText = 'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px';
      var colors = ['#e0b552', '#1b8a6b', '#e46a5a', '#7d9c7a', '#eddfc2'];
      for (var i = 0; i < 18; i++) {
        var p = d.createElement('i');
        p.style.cssText = 'left:' + (5 + i * 5) + '%;background:' + colors[i % 5] + ';animation-delay:' + ((i % 6) * 60) + 'ms;--dx:' + (((i * 37) % 60) - 30) + 'px';
        layer.appendChild(p);
      }
      d.body.appendChild(layer);
      setTimeout(function () { if (layer.parentNode) layer.parentNode.removeChild(layer); }, 1500);
    } catch (e) {}
  };

  PuzzlePlayer.prototype.setStatus = function (key, kind, suffix) {
    this.lastKey = key;
    this.lastKind = kind || 'info';
    this.lastSuffix = suffix || '';
    if (!this.statusEl) return;
    this.statusEl.textContent = this.t(key) + (this.lastSuffix ? ' ' + this.lastSuffix : '');
    this.statusEl.className = 'status ' + this.lastKind;
  };

  PuzzlePlayer.prototype.reLang = function () {
    this.updateMeta();
    if (this.lastKey) this.setStatus(this.lastKey, this.lastKind, this.lastSuffix);
  };

  PuzzlePlayer.prototype.onSquare = function (i) {
    if (!this.pos || this.locked) return;
    var self = this;
    var target = this.targets.indexOf(i) >= 0;
    if (target) {
      this.tryMove(this.selected, i);
      return;
    }
    var p = this.pos.b[i];
    if (p && p.c === this.pos.turn) {
      this.selected = i;
      this.targets = movesFrom(this.pos, i).map(function (m) { return m.to; });
      this.paint();
    } else {
      this.selected = null;
      this.targets = [];
      this.paint();
    }
  };

  PuzzlePlayer.prototype.expected = function () {
    return uci((this.cur || this.puzzle.moves)[this.step]);
  };

  /* أي سطر من سطور الحل بيتطابق مع اللي اتلعب لحد دلوقتي؟ بيرجّع نقلة السطر
     اللي عليه الدور، وبيحوّل اللعب على السطر ده. */
  PuzzlePlayer.prototype.pickLine = function (got) {
    var lines = this.lines || [this.puzzle.moves];
    for (var i = 0; i < lines.length; i++) {
      var L = lines[i], ok = true;
      for (var j = 0; j < this.step; j++) {
        var was = String(this.played[j] || '').toLowerCase();
        if (was !== String(L[j] || '').toLowerCase()) { ok = false; break; }
      }
      if (!ok) continue;
      var u = uci(L[this.step]);
      if (u && u.from === got.from && u.to === got.to) { this.cur = L; return u; }
    }
    return null;
  };

  /* نقلة بتحقق كش مات على الطبيعة — بتتقبل حتى لو مش موجودة في أي سطر مخزّن.
     الحكم على المات نفسه مش على قايمة نقلات. */
  PuzzlePlayer.prototype.mateMove = function (from, to) {
    var legal = legalMoves(this.pos);
    for (var i = 0; i < legal.length; i++) {
      if (legal[i].from !== from || legal[i].to !== to) continue;
      var p2 = makeMove(this.pos, legal[i]);
      if (legalMoves(p2).length === 0 && inCheck(p2)) return legal[i];
    }
    return null;
  };

  PuzzlePlayer.prototype.tryMove = function (from, to) {
    if (from == null) return;
    var got = { from: from, to: to };
    var want = this.pickLine(got);
    var mv = want ? this.findMove(this.pos, want) : null;
    var mate = false;
    if (mv) {
      this.played[this.step] = String((this.cur || this.puzzle.moves)[this.step]);
    } else {
      mv = this.mateMove(from, to);
      mate = !!mv;
      if (mv) this.played[this.step] = sqName(mv.from) + sqName(mv.to) + (mv.promo || '');
    }
    if (mv) {
      this.pos = makeMove(this.pos, mv);
      this.lastMove = { from: mv.from, to: mv.to };
      this.step++;
      if (mate) this.step = (this.cur || this.puzzle.moves).length;
      this.selected = null;
      this.targets = [];
      this.paint();
      this.advance();
    } else {
      // wrong move
      this.board.el.classList.add('shake');
      var self = this;
      setTimeout(function () { self.board.el.classList.remove('shake'); }, 320);
      this.selected = null;
      this.targets = [];
      this.paint();
      this.setStatus('puzzleWrong', 'bad');
      try { if (global.PZ && global.PZ.onWrong) global.PZ.onWrong(this.puzzle); } catch (e) {}
    }
  };

  PuzzlePlayer.prototype.advance = function () {
    var self = this;
    if (this.step >= (this.cur || this.puzzle.moves).length) {
      this.locked = true;
      this.streak += 1;
      this.recordSolved();
      this.celebrate();
      this.updateMeta();
      this.setStatus('puzzleSolved', 'ok');
      return;
    }
    var line = this.cur || this.puzzle.moves;
    var reply = uci(line[this.step]);
    this.played[this.step] = String(line[this.step]);
    var mv = this.findMove(this.pos, reply);
    if (!mv) { // safety
      this.setStatus('puzzleSolved', 'ok');
      return;
    }
    this.locked = true;
    this.setStatus('puzzleGood', 'ok');
    setTimeout(function () {
      self.pos = makeMove(self.pos, mv);
      self.lastMove = { from: mv.from, to: mv.to };
      self.step++;
      self.paint();
      self.locked = false;
      if (self.step >= (self.cur || self.puzzle.moves).length) {
        self.locked = true;
        self.streak += 1;
        self.recordSolved();
        self.celebrate();
        self.updateMeta();
        self.setStatus('puzzleSolved', 'ok');
      } else {
        self.setStatus('puzzleYourTurn', 'info');
      }
    }, 420);
  };

  PuzzlePlayer.prototype.hint = function () {
    if (!this.pos || this.locked) return;
    var want = this.expected();
    if (!want) return;
    this.paint();
    this.board.render(this.pos, {
      sel: want.from,
      lastFrom: this.lastMove ? this.lastMove.from : null,
      lastTo: this.lastMove ? this.lastMove.to : null,
      targets: [want.to],
      hint: want.from,
      check: inCheck(this.pos) ? kingSquare(this.pos.b, this.pos.turn) : null
    });
    this.selected = want.from;
    this.targets = [want.to];
    this.setStatus('puzzleHint', 'info');
  };

  PuzzlePlayer.prototype.solution = function () {
    if (!this.puzzle) return;
    var pos = parseFEN(this.puzzle.fen);
    var parts = [];
    var line = this.cur || this.puzzle.moves;
    for (var i = 0; i < line.length; i++) {
      var u = uci(line[i]);
      var mv = this.findMove(pos, u);
      if (!mv) break;
      var piece = pos.b[mv.from];
      parts.push((i % 2 === 0 ? '' : '') + (piece ? piece.t.toUpperCase() : '') + sqName(mv.from) + '→' + sqName(mv.to));
      pos = makeMove(pos, mv);
    }
    this.locked = true;
    this.setStatus('puzzleSolution', 'info', parts.join('  '));
  };

  function uci(s) {
    if (!s) return null;
    return { from: sqIndex(s.slice(0, 2)), to: sqIndex(s.slice(2, 4)), promo: s.length > 4 ? s[4] : null };
  }

  /* ---- Chess960 (Fischer Random) ---- */
  function rngFrom(seed) {
    var x = (seed >>> 0) || 1;
    return function () { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
  }
  function back960(seed) {
    var rnd = rngFrom(seed || (Date.now() & 0x7fffffff));
    var row = new Array(8).fill(null);
    function empties() { var e = []; for (var i = 0; i < 8; i++) if (!row[i]) e.push(i); return e; }
    function any() { var e = empties(); return e[Math.floor(rnd() * e.length)]; }
    row[[0, 2, 4, 6][Math.floor(rnd() * 4)]] = 'b';
    row[[1, 3, 5, 7][Math.floor(rnd() * 4)]] = 'b';
    row[any()] = 'q';
    row[any()] = 'n';
    row[any()] = 'n';
    var e = empties();
    row[e[0]] = 'r'; row[e[1]] = 'k'; row[e[2]] = 'r';
    return row;
  }
  function start960(seed) {
    var row = back960(seed);
    var b = new Array(64).fill(null);
    var kf = 0, rq = -1, rkf = -1;
    for (var f = 0; f < 8; f++) {
      var ch = row[f];
      b[56 + f] = { t: ch, c: 'w' };
      b[f] = { t: ch, c: 'b' };
      b[48 + f] = { t: 'p', c: 'w' };
      b[8 + f] = { t: 'p', c: 'b' };
      if (ch === 'k') kf = f;
    }
    for (var f2 = 0; f2 < kf; f2++) if (row[f2] === 'r') rq = f2;
    for (var f3 = 7; f3 > kf; f3--) if (row[f3] === 'r') rkf = f3;
    return {
      b: b, turn: 'w', castling: 'KQkq', ep: null, half: 0, full: 1,
      rk: { w: { k: rkf, q: rq }, b: { k: rkf, q: rq } }
    };
  }

  global.Chess = {
    parseFEN: parseFEN,
    legalMoves: legalMoves,
    movesFrom: movesFrom,
    makeMove: makeMove,
    inCheck: inCheck,
    kingSquare: kingSquare,
    attacked: attacked,
    Board: Board,
    PuzzlePlayer: PuzzlePlayer,
    sqName: sqName,
    sqIndex: sqIndex,
    START: START,
    start960: start960
  };
})(typeof window !== 'undefined' ? window : globalThis);

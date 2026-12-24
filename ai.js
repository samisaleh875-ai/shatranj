/* ai.js — small chess engine for the browser board (play vs computer).
   Works with engine.js (window.Chess): legalMoves / makeMove / attacked / kingSquare / inCheck. */
(function (root) {
  'use strict';

  var VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };

  var PST = {
    p: [
      0, 0, 0, 0, 0, 0, 0, 0,
      50, 50, 50, 50, 50, 50, 50, 50,
      10, 10, 20, 30, 30, 20, 10, 10,
      5, 5, 10, 25, 25, 10, 5, 5,
      0, 0, 0, 20, 20, 0, 0, 0,
      5, -5, -10, 0, 0, -10, -5, 5,
      5, 10, 10, -20, -20, 10, 10, 5,
      0, 0, 0, 0, 0, 0, 0, 0
    ],
    n: [
      -50, -40, -30, -30, -30, -30, -40, -50,
      -40, -20, 0, 0, 0, 0, -20, -40,
      -30, 0, 10, 15, 15, 10, 0, -30,
      -30, 5, 15, 20, 20, 15, 5, -30,
      -30, 0, 15, 20, 20, 15, 0, -30,
      -30, 5, 10, 15, 15, 10, 5, -30,
      -40, -20, 0, 5, 5, 0, -20, -40,
      -50, -40, -30, -30, -30, -30, -40, -50
    ],
    b: [
      -20, -10, -10, -10, -10, -10, -10, -20,
      -10, 0, 0, 0, 0, 0, 0, -10,
      -10, 0, 5, 10, 10, 5, 0, -10,
      -10, 5, 5, 10, 10, 5, 5, -10,
      -10, 0, 10, 10, 10, 10, 0, -10,
      -10, 10, 10, 10, 10, 10, 10, -10,
      -10, 5, 0, 0, 0, 0, 5, -10,
      -20, -10, -10, -10, -10, -10, -10, -20
    ],
    r: [
      0, 0, 0, 0, 0, 0, 0, 0,
      5, 10, 10, 10, 10, 10, 10, 5,
      -5, 0, 0, 0, 0, 0, 0, -5,
      -5, 0, 0, 0, 0, 0, 0, -5,
      -5, 0, 0, 0, 0, 0, 0, -5,
      -5, 0, 0, 0, 0, 0, 0, -5,
      -5, 0, 0, 0, 0, 0, 0, -5,
      0, 0, 0, 5, 5, 0, 0, 0
    ],
    q: [
      -20, -10, -10, -5, -5, -10, -10, -20,
      -10, 0, 0, 0, 0, 0, 0, -10,
      -10, 0, 5, 5, 5, 5, 0, -10,
      -5, 0, 5, 5, 5, 5, 0, -5,
      0, 0, 5, 5, 5, 5, 0, -5,
      -10, 5, 5, 5, 5, 5, 0, -10,
      -10, 0, 5, 0, 0, 0, 0, -10,
      -20, -10, -10, -5, -5, -10, -10, -20
    ],
    k: [
      -30, -40, -40, -50, -50, -40, -40, -30,
      -30, -40, -40, -50, -50, -40, -40, -30,
      -30, -40, -40, -50, -50, -40, -40, -30,
      -30, -40, -40, -50, -50, -40, -40, -30,
      -20, -30, -30, -40, -40, -30, -30, -20,
      -10, -20, -20, -20, -20, -20, -20, -10,
      20, 20, 0, 0, 0, 0, 20, 20,
      20, 30, 10, 0, 0, 10, 30, 20
    ]
  };

  var N_OFF = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
  var K_OFF = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  var B_OFF = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  var R_OFF = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  var INF = 1e9, MATE = 900000, TIMEOUT = { timeout: true };
  var nodes = 0, deadline = 0;

  function opp(c) { return c === 'w' ? 'b' : 'w'; }
  function onb(f, r) { return f >= 0 && f < 8 && r >= 0 && r < 8; }

  function pushPromo(out, from, to) {
    var i;
    for (i = 0; i < 4; i++) out.push({ from: from, to: to, promo: ['q', 'r', 'b', 'n'][i] });
  }

  function gen(pos) {
    var b = pos.b, turn = pos.turn, out = [], i, f, r, p, k, s;
    for (i = 0; i < 64; i++) {
      p = b[i];
      if (!p || p.c !== turn) continue;
      f = i & 7; r = i >> 3;
      if (p.t === 'p') {
        var dir = turn === 'w' ? -1 : 1;
        var startR = turn === 'w' ? 6 : 1;
        var lastR = turn === 'w' ? 0 : 7;
        var r1 = r + dir;
        if (onb(f, r1) && !b[r1 * 8 + f]) {
          if (r1 === lastR) pushPromo(out, i, r1 * 8 + f);
          else {
            out.push({ from: i, to: r1 * 8 + f });
            var r2 = r + 2 * dir;
            if (r === startR && !b[r2 * 8 + f]) out.push({ from: i, to: r2 * 8 + f });
          }
        }
        for (var d = -1; d <= 1; d += 2) {
          var tf = f + d, tr = r + dir;
          if (!onb(tf, tr)) continue;
          var t = tr * 8 + tf, tp = b[t];
          if (tp && tp.c !== turn) {
            if (tr === lastR) pushPromo(out, i, t);
            else out.push({ from: i, to: t });
          } else if (!tp && pos.ep === t) {
            out.push({ from: i, to: t, ep: true });
          }
        }
      } else if (p.t === 'n' || p.t === 'k') {
        var offs = p.t === 'n' ? N_OFF : K_OFF;
        for (k = 0; k < offs.length; k++) {
          var nf = f + offs[k][0], nr = r + offs[k][1];
          if (!onb(nf, nr)) continue;
          var nt = nr * 8 + nf, np = b[nt];
          if (!np || np.c !== turn) out.push({ from: i, to: nt });
        }
        if (p.t === 'k' && root.Chess) {
          var home = turn === 'w' ? 60 : 4;
          if (i === home) {
            var ks = turn === 'w' ? 'K' : 'k', qs = turn === 'w' ? 'Q' : 'q';
            var e = opp(turn), A = root.Chess.attacked;
            if (pos.castling.indexOf(ks) >= 0 && !b[home + 1] && !b[home + 2] &&
                !A(b, home, e) && !A(b, home + 1, e) && !A(b, home + 2, e)) {
              out.push({ from: i, to: home + 2, castle: 'k' });
            }
            if (pos.castling.indexOf(qs) >= 0 && !b[home - 1] && !b[home - 2] && !b[home - 3] &&
                !A(b, home, e) && !A(b, home - 1, e) && !A(b, home - 2, e)) {
              out.push({ from: i, to: home - 2, castle: 'q' });
            }
          }
        }
      } else {
        var dirs = p.t === 'b' ? B_OFF : p.t === 'r' ? R_OFF : K_OFF;
        for (s = 0; s < dirs.length; s++) {
          var sf = f + dirs[s][0], sr = r + dirs[s][1];
          while (onb(sf, sr)) {
            var st = sr * 8 + sf, sp = b[st];
            if (sp) {
              if (sp.c !== turn) out.push({ from: i, to: st });
              break;
            }
            out.push({ from: i, to: st });
            sf += dirs[s][0]; sr += dirs[s][1];
          }
        }
      }
    }
    return out;
  }

  function evalPos(pos) {
    var b = pos.b, s = 0, wb = 0, bb = 0, i, p, v, tbl;
    for (i = 0; i < 64; i++) {
      p = b[i];
      if (!p) continue;
      v = VAL[p.t] || 0;
      tbl = PST[p.t];
      if (tbl) v += p.c === 'w' ? tbl[i] : tbl[i ^ 56];
      if (p.c === 'w') { s += v; if (p.t === 'b') wb++; }
      else { s -= v; if (p.t === 'b') bb++; }
    }
    if (wb >= 2) s += 30;
    if (bb >= 2) s -= 30;
    return pos.turn === 'w' ? s : -s;
  }

  function tick() {
    if (((++nodes) & 255) === 0 && Date.now() > deadline) throw TIMEOUT;
  }

  function shuffle(a) {
    var i, j, t;
    for (i = a.length - 1; i > 0; i--) {
      j = Math.floor(Math.random() * (i + 1));
      t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function orderMoves(pos, moves) {
    var b = pos.b, i, m, cap, s;
    for (i = 0; i < moves.length; i++) {
      m = moves[i];
      cap = b[m.to];
      s = 0;
      if (cap) s += 1000 + (VAL[cap.t] || 0) * 8 - (VAL[b[m.from].t] || 0);
      if (m.promo) s += 800 + (VAL[m.promo] || 0);
      if (m.castle) s += 60;
      m._s = s;
    }
    moves.sort(function (x, y) { return y._s - x._s; });
    return moves;
  }

  function quiesce(pos, alpha, beta, ply, left) {
    tick();
    var C = root.Chess;
    if (C.kingSquare(pos.b, pos.turn) < 0) return -MATE + ply;
    var stand = evalPos(pos);
    if (left <= 0) return stand;
    if (stand >= beta) return beta;
    if (stand > alpha) alpha = stand;
    var all = gen(pos), caps = [], i, m, sc, child;
    for (i = 0; i < all.length; i++) {
      m = all[i];
      if (pos.b[m.to] || m.promo) caps.push(m);
    }
    orderMoves(pos, caps);
    for (i = 0; i < caps.length; i++) {
      child = C.makeMove(pos, caps[i]);
      sc = -quiesce(child, -beta, -alpha, ply + 1, left - 1);
      if (sc >= beta) return beta;
      if (sc > alpha) alpha = sc;
    }
    return alpha;
  }

  function search(pos, depth, alpha, beta, ply) {
    tick();
    var C = root.Chess;
    if (C.kingSquare(pos.b, pos.turn) < 0) return -MATE + ply;
    if (depth <= 0) return quiesce(pos, alpha, beta, ply, 2);
    var moves = gen(pos), i, sc, child;
    if (!moves.length) return C.inCheck(pos) ? -MATE + ply : 0;
    orderMoves(pos, moves);
    for (i = 0; i < moves.length; i++) {
      child = C.makeMove(pos, moves[i]);
      sc = -search(child, depth - 1, -beta, -alpha, ply + 1);
      if (sc >= beta) return beta;
      if (sc > alpha) alpha = sc;
    }
    return alpha;
  }

  /* choose(pos, {depth, budget, blunder}) -> {move, score, depth, nodes} */
  function choose(pos, opts) {
    opts = opts || {};
    var C = root.Chess;
    if (!C) return { move: null, error: 'no-engine' };
    var legal = C.legalMoves(pos);
    if (!legal.length) return { move: null, score: 0, depth: 0, nodes: 0 };
    if (legal.length === 1) return { move: legal[0], score: 0, depth: 0, nodes: 0 };

    var budget = opts.budget || 400;
    var maxDepth = Math.max(1, Math.min(5, opts.depth || 2));
    var blunder = opts.blunder || 0;
    var rnd = Math.random;

    if (blunder > 0 && rnd() < blunder) {
      return { move: legal[Math.floor(rnd() * legal.length)], score: 0, depth: 0, nodes: 0, random: true };
    }

    deadline = Date.now() + budget;
    nodes = 0;
    var best = legal[0], bestScore = 0, reached = 0;
    var ordered = orderMoves(pos, shuffle(legal.slice()));
    var d, i, mv, child, sc, alpha, localBest, localScore;

    for (d = 1; d <= maxDepth; d++) {
      alpha = -INF; localBest = null; localScore = -INF;
      try {
        for (i = 0; i < ordered.length; i++) {
          mv = ordered[i];
          child = C.makeMove(pos, mv);
          sc = -search(child, d - 1, -INF, -alpha, 1);
          if (sc > localScore) {
            localScore = sc;
            localBest = mv;
            if (sc > alpha) alpha = sc;
          }
        }
      } catch (err) {
        if (err !== TIMEOUT) throw err;
        break;
      }
      if (localBest) {
        best = localBest;
        bestScore = localScore;
        reached = d;
        ordered = [best].concat(ordered.filter(function (m) { return m !== best; }));
      }
      if (Date.now() > deadline) break;
      if (bestScore > MATE - 1000) break;
    }

    return { move: best, score: Math.round(bestScore), depth: reached, nodes: nodes };
  }

  root.AI = { choose: choose, eval: evalPos, generate: gen };
})(typeof self !== 'undefined' ? self : this);

/* pgnlib.js — قراءة PGN وتشغيله على محرك engine.js. بدون أي مكتبة خارجية. */
(function (global) {
  'use strict';
  var C = global.Chess;
  var FILES = 'abcdefgh';

  function splitGames(text) {
    text = text.replace(/\r/g, '').replace(/^\uFEFF/, '');
    var lines = text.split('\n'), games = [], cur = null, inMoves = false;
    lines.forEach(function (ln) {
      var isTag = /^\s*\[\s*[A-Za-z0-9_]+\s+"/.test(ln);
      if (isTag) {
        if (!cur || inMoves) { cur = { tags: '', moves: '' }; games.push(cur); inMoves = false; }
        cur.tags += ln + '\n';
      } else if (ln.trim() !== '') {
        if (!cur) { cur = { tags: '', moves: '' }; games.push(cur); }
        inMoves = true;
        cur.moves += ln + '\n';
      }
    });
    return games.filter(function (g) { return g.moves.trim() !== '' || g.tags !== ''; });
  }

  function parseTags(s) {
    var t = {}, re = /\[\s*([A-Za-z0-9_]+)\s+"((?:[^"\\]|\\.)*)"\s*\]/g, m;
    while ((m = re.exec(s))) t[m[1]] = m[2].replace(/\\(.)/g, '$1');
    return t;
  }

  function tokens(s) {
    // شيل التعليقات {..} و;.. والتفرعات (..) والـNAG
    var out = '', depth = 0, i = 0;
    while (i < s.length) {
      var ch = s[i];
      if (ch === '{') { var e = s.indexOf('}', i); i = e < 0 ? s.length : e + 1; out += ' '; continue; }
      if (ch === ';') { var n = s.indexOf('\n', i); i = n < 0 ? s.length : n + 1; out += ' '; continue; }
      if (ch === '(') { depth++; i++; continue; }
      if (ch === ')') { if (depth > 0) depth--; i++; continue; }
      if (depth === 0) out += ch; 
      i++;
    }
    out = out.replace(/\$\d+/g, ' ').replace(/\d+\s*\.(\.\.)?/g, ' ').replace(/\.\.\./g, ' ');
    var res = null, toks = [];
    out.split(/\s+/).forEach(function (t) {
      if (!t) return;
      if (/^(1-0|0-1|1\/2-1\/2|\*)$/.test(t)) { res = t; return; }
      toks.push(t);
    });
    return { toks: toks, result: res };
  }

  function same(a, b) { return a.b[0] === b.b[0]; }

  function findMove(pos, san) {
    var clean = san.replace(/[+#!?]+$/g, '');
    var legal = C.legalMoves(pos);
    if (/^[O0]-[O0](-[O0])?$/.test(clean)) {
      var side = clean.split('-').length === 3 ? 'q' : 'k';
      for (var i = 0; i < legal.length; i++) if (legal[i].castle === side) return legal[i];
      return null;
    }
    var m = /^([KQRBN])?([a-h])?([1-8])?(x)?([a-h][1-8])(?:=?([QRBN]))?$/.exec(clean);
    if (!m) return null;
    var pt = (m[1] || 'P').toLowerCase() === 'p' ? 'p' : m[1].toLowerCase();
    var capture = !!m[4];
    var to = C.sqIndex(m[5]);
    var promo = m[6] ? m[6].toLowerCase() : null;

    // SAN pawn notation: quiet moves have no origin qualifier; captures require
    // exactly the pawn's origin file and the mandatory "x" marker.
    if (pt === 'p') {
      if (capture ? (!m[2] || !!m[3]) : (!!m[2] || !!m[3])) return null;
    } else if (m[2] && m[3]) {
      // SAN disambiguates a piece by file OR rank, never both.
      return null;
    }

    var found = [];
    legal.forEach(function (mv) {
      var pc = pos.b[mv.from];
      if (!pc || pc.t !== pt || mv.to !== to || mv.castle) return;
      if ((mv.promo || null) !== promo) return;
      var fn = C.sqName(mv.from);
      if (m[2] && fn[0] !== m[2]) return;
      if (m[3] && fn[1] !== m[3]) return;
      var isCapture = !!mv.ep || !!pos.b[mv.to];
      if (capture !== isCapture) return;
      found.push(mv);
    });
    return found.length === 1 ? found[0] : null;
  }

  function insufficient(pos) {
    var minors = [], other = false;
    for (var i = 0; i < 64; i++) {
      var p = pos.b[i]; if (!p || p.t === 'k') continue;
      if (p.t === 'b' || p.t === 'n') minors.push({ t: p.t, sq: i }); else other = true;
    }
    if (other) return false;
    if (minors.length <= 1) return true;
    if (minors.every(function (x) { return x.t === 'b'; })) {
      var col = minors.map(function (x) { return (Math.floor(x.sq / 8) + x.sq % 8) % 2; });
      return col.every(function (c) { return c === col[0]; });
    }
    return false;
  }

  function key(pos) {
    var s = '';
    for (var i = 0; i < 64; i++) { var p = pos.b[i]; s += p ? (p.c === 'w' ? p.t.toUpperCase() : p.t) : '.'; }
    var ep = pos.ep !== null && C.legalMoves(pos).some(function (mv) { return !!mv.ep; }) ? pos.ep : null;
    return s + pos.turn + pos.castling + (ep === null ? '-' : ep);
  }

  // يرجع { tags, startFen, positions[], moves[{san,from,to}], result, error }
  function load(game) {
    var tags = parseTags(game.tags || '');
    var fen = tags.FEN && tags.SetUp !== '0' ? tags.FEN : C.START;
    var pos;
    try { pos = C.parseFEN(fen); } catch (e) { return { error: 'fen' }; }
    var tk = tokens(game.moves || '');
    var positions = [pos], moves = [];
    for (var i = 0; i < tk.toks.length; i++) {
      var mv = findMove(pos, tk.toks[i]);
      if (!mv) {
        return { tags: tags, startFen: fen, positions: positions, moves: moves, result: tk.result || tags.Result || '*',
          error: 'illegal', badSan: tk.toks[i], badIndex: i + 1 };
      }
      moves.push({ san: tk.toks[i].replace(/[!?]+$/g, ''), from: C.sqName(mv.from), to: C.sqName(mv.to) });
      pos = C.makeMove(pos, mv);
      positions.push(pos);
    }
    return { tags: tags, startFen: fen, positions: positions, moves: moves, result: tk.result || tags.Result || '*' };
  }

  // حالة وضع رقم idx
  function status(g, idx) {
    var pos = g.positions[idx];
    var legal = C.legalMoves(pos);
    var chk = C.inCheck(pos);
    var st = {
      turn: pos.turn, check: chk, mate: false, stalemate: false, insufficient: false,
      fifty: false, seventyFive: false, threefold: false, fivefold: false
    };
    if (legal.length === 0) { if (chk) st.mate = true; else st.stalemate = true; }
    if (insufficient(pos)) st.insufficient = true;

    // Claimable 50-move / threefold thresholds and automatic 75-move / fivefold draws.
    // Checkmate takes precedence over the automatic draw thresholds.
    if (!st.mate) {
      if (pos.half >= 100) st.fifty = true;
      if (pos.half >= 150) st.seventyFive = true;
    }
    var k = key(pos), n = 0;
    for (var i = 0; i <= idx; i++) if (key(g.positions[i]) === k) n++;
    if (!st.mate && n >= 3) st.threefold = true;
    if (!st.mate && n >= 5) st.fivefold = true;
    return st;
  }

  global.PGNLib = { splitGames: splitGames, parseTags: parseTags, load: load, status: status, key: key };
  if (typeof module !== 'undefined') module.exports = global.PGNLib;
})(typeof window !== 'undefined' ? window : globalThis);

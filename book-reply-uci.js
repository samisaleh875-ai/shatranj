/* book-reply-uci.js — parse opening move strings without treating the next move as a promotion. */
(function (global) {
  'use strict';

  function findMove(C, pos, uci) {
    if (!uci || uci.length < 4) return null;
    var from = C.sqIndex(uci.slice(0, 2));
    var to = C.sqIndex(uci.slice(2, 4));
    var promo = uci.length > 4 ? uci.charAt(4).toLowerCase() : null;
    var legal = C.legalMoves(pos), i, m;
    for (i = 0; i < legal.length; i++) {
      m = legal[i];
      if (m.from !== from || m.to !== to) continue;
      if (promo) {
        if ((m.promo || null) === promo) return m;
      } else if (!m.promo) {
        return m;
      }
    }
    return null;
  }

  function isPromoPiece(ch) {
    return ch === 'q' || ch === 'r' || ch === 'b' || ch === 'n';
  }

  function pawnReachesLastRank(C, pos, fromSq, toSq) {
    var piece = pos.b[fromSq];
    if (!piece || piece.t !== 'p') return false;
    var rank = C.sqName(toSq).charAt(1);
    return (piece.c === 'w' && rank === '8') || (piece.c === 'b' && rank === '1');
  }

  function parseOpeningLine(C, raw) {
    var text = String(raw || '').trim().toLowerCase();
    var pos = C.parseFEN(C.START);
    var out = [];
    if (!text) return { ok: false, moves: out, error: 'empty' };

    function take(uci) {
      var mv = findMove(C, pos, uci);
      if (!mv) return false;
      out.push(uci);
      pos = C.makeMove(pos, mv);
      return true;
    }

    if (/\s/.test(text)) {
      var parts = text.split(/\s+/), i, tok, promo;
      for (i = 0; i < parts.length; i++) {
        tok = parts[i];
        if (!tok) continue;
        if (tok.length === 5 && isPromoPiece(tok.charAt(4))) {
          if (!take(tok)) return { ok: false, moves: out, error: 'illegal', at: tok };
        } else if (tok.length === 4) {
          if (!take(tok)) return { ok: false, moves: out, error: 'illegal', at: tok };
        } else {
          return { ok: false, moves: out, error: 'bad-token', at: tok };
        }
      }
      return { ok: out.length > 0, moves: out, error: out.length ? null : 'empty' };
    }

    var i = 0;
    while (i + 3 < text.length) {
      var base = text.slice(i, i + 4);
      if (!/^[a-h][1-8][a-h][1-8]$/.test(base)) {
        return { ok: false, moves: out, error: 'bad-token', at: base };
      }
      var fifth = text.charAt(i + 4);
      var uci = base;
      if (isPromoPiece(fifth)) {
        var fromSq = C.sqIndex(base.slice(0, 2));
        var toSq = C.sqIndex(base.slice(2, 4));
        if (pawnReachesLastRank(C, pos, fromSq, toSq) && findMove(C, pos, base + fifth)) {
          uci = base + fifth;
        }
      }
      if (!take(uci)) return { ok: false, moves: out, error: 'illegal', at: uci };
      i += uci.length;
    }
    if (i !== text.length) return { ok: false, moves: out, error: 'trailing', at: text.slice(i) };
    return { ok: out.length > 0, moves: out, error: out.length ? null : 'empty' };
  }

  global.BookReplyUci = { parseOpeningLine: parseOpeningLine, findMove: findMove };
  if (typeof module !== 'undefined') module.exports = global.BookReplyUci;
})(typeof window !== 'undefined' ? window : globalThis);

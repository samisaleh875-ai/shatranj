/* fen-check.js — strict FEN checks for study tools. Does not replace engine.js parseFEN. */
(function (global) {
  'use strict';

  function validateFen(fen) {
    if (typeof fen !== 'string' || !fen.trim()) return { ok: false, error: 'empty' };
    var parts = fen.trim().split(/\s+/);
    if (parts.length !== 6) return { ok: false, error: 'fields' };
    var rows = parts[0].split('/');
    if (rows.length !== 8) return { ok: false, error: 'ranks' };
    var kings = { w: 0, b: 0 };
    for (var r = 0; r < 8; r++) {
      var row = rows[r], f = 0, i, ch;
      if (!row) return { ok: false, error: 'rank' };
      for (i = 0; i < row.length; i++) {
        ch = row.charAt(i);
        if (ch >= '1' && ch <= '8') f += Number(ch);
        else if (/^[prnbqkPRNBQK]$/.test(ch)) {
          if (ch === 'K') kings.w++;
          if (ch === 'k') kings.b++;
          f++;
        } else return { ok: false, error: 'piece' };
        if (f > 8) return { ok: false, error: 'files' };
      }
      if (f !== 8) return { ok: false, error: 'files' };
    }
    if (kings.w !== 1 || kings.b !== 1) return { ok: false, error: 'kings' };
    if (!/^[wb]$/.test(parts[1])) return { ok: false, error: 'turn' };
    if (parts[2] !== '-' && (!/^[KQkq]+$/.test(parts[2]) || new Set(parts[2].split('')).size !== parts[2].length)) {
      return { ok: false, error: 'castling' };
    }
    if (parts[3] !== '-') {
      if (!/^[a-h][36]$/.test(parts[3])) return { ok: false, error: 'ep' };
      if ((parts[1] === 'w' && parts[3].charAt(1) !== '6') || (parts[1] === 'b' && parts[3].charAt(1) !== '3')) {
        return { ok: false, error: 'ep-rank' };
      }
    }
    if (!/^\d+$/.test(parts[4]) || !/^[1-9]\d*$/.test(parts[5])) return { ok: false, error: 'counters' };
    return { ok: true, error: null, fen: parts.join(' ') };
  }

  global.FenCheck = { validateFen: validateFen };
  if (typeof module !== 'undefined') module.exports = global.FenCheck;
})(typeof window !== 'undefined' ? window : globalThis);

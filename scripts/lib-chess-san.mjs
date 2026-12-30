/* Shared SAN helpers for encyclopedia verification. Uses the in-repo engine. */
import fs from 'node:fs';
import vm from 'node:vm';

export function loadEngine(enginePath) {
  vm.runInThisContext(fs.readFileSync(enginePath, 'utf8'), {
    filename: 'engine.js'
  });
  const C = globalThis.Chess;
  if (!C) throw new Error('Chess engine must expose globalThis.Chess');
  return C;
}

export function fenOf(C, pos) {
  const rows = [];
  for (let r = 0; r < 8; r++) {
    let row = '', empty = 0;
    for (let f = 0; f < 8; f++) {
      const p = pos.b[r * 8 + f];
      if (!p) { empty++; continue; }
      if (empty) { row += empty; empty = 0; }
      row += p.c === 'w' ? p.t.toUpperCase() : p.t;
    }
    if (empty) row += empty;
    rows.push(row);
  }
  const ep = pos.ep == null ? '-' : C.sqName(pos.ep);
  return `${rows.join('/')} ${pos.turn} ${pos.castling || '-'} ${ep} ${pos.half} ${pos.full}`;
}

export function pieceAt(pos, sq) {
  return pos.b[typeof sq === 'number' ? sq : null];
}

function findKing(pos, color) {
  for (let i = 0; i < 64; i++) {
    const p = pos.b[i];
    if (p && p.t === 'k' && p.c === color) return i;
  }
  return -1;
}

export function validateFen(C, fen) {
  const errors = [];
  if (typeof fen !== 'string' || !fen.trim()) {
    return ['empty FEN'];
  }
  const parts = fen.trim().split(/\s+/);
  if (parts.length < 4) errors.push('FEN needs at least 4 fields');
  const rows = (parts[0] || '').split('/');
  if (rows.length !== 8) errors.push('FEN must have 8 ranks');
  let wk = 0, bk = 0, wp = 0, bp = 0;
  const pieces = { w: {}, b: {} };
  for (let r = 0; r < rows.length; r++) {
    let f = 0;
    for (const ch of rows[r]) {
      if (ch >= '1' && ch <= '8') { f += Number(ch); continue; }
      if (!/[prnbqkPRNBQK]/.test(ch)) { errors.push('bad piece letter ' + ch); f++; continue; }
      const color = ch === ch.toUpperCase() ? 'w' : 'b';
      const t = ch.toLowerCase();
      pieces[color][t] = (pieces[color][t] || 0) + 1;
      if (t === 'k') { if (color === 'w') wk++; else bk++; }
      if (t === 'p') {
        if (color === 'w') wp++; else bp++;
        if (r === 0 || r === 7) errors.push('pawn on first or eighth rank');
      }
      f++;
    }
    if (f !== 8) errors.push('rank ' + (8 - r) + ' does not have 8 files');
  }
  if (wk !== 1) errors.push('need exactly one white king, found ' + wk);
  if (bk !== 1) errors.push('need exactly one black king, found ' + bk);
  if (wp > 8) errors.push('too many white pawns');
  if (bp > 8) errors.push('too many black pawns');

  let pos;
  try { pos = C.parseFEN(fen); }
  catch (e) { errors.push('parseFEN failed: ' + e.message); return errors; }

  const wks = findKing(pos, 'w');
  const bks = findKing(pos, 'b');
  if (wks >= 0 && bks >= 0) {
    const df = Math.abs((wks % 8) - (bks % 8));
    const dr = Math.abs(Math.floor(wks / 8) - Math.floor(bks / 8));
    if (df <= 1 && dr <= 1) errors.push('kings are adjacent');
  }

  const opp = pos.turn === 'w' ? 'b' : 'w';
  const oppKing = findKing(pos, opp);
  if (oppKing >= 0 && C.attacked(pos.b, oppKing, pos.turn)) {
    errors.push('side not to move is in check');
  }

  const castle = pos.castling || '-';
  if (castle !== '-') {
    const need = {
      K: [['e1', 'k', 'w'], ['h1', 'r', 'w']],
      Q: [['e1', 'k', 'w'], ['a1', 'r', 'w']],
      k: [['e8', 'k', 'b'], ['h8', 'r', 'b']],
      q: [['e8', 'k', 'b'], ['a8', 'r', 'b']]
    };
    for (const ch of castle) {
      if (!need[ch]) { errors.push('bad castling flag ' + ch); continue; }
      for (const [sq, t, c] of need[ch]) {
        const p = pos.b[C.sqIndex(sq)];
        if (!p || p.t !== t || p.c !== c) errors.push('castling ' + ch + ' inconsistent with ' + sq);
      }
    }
  }

  if (pos.ep != null) {
    const epName = C.sqName(pos.ep);
    const rank = epName[1];
    if (pos.turn === 'w' && rank !== '6') errors.push('white to move but ep square is not on rank 6');
    if (pos.turn === 'b' && rank !== '3') errors.push('black to move but ep square is not on rank 3');
  }

  return errors;
}

function disambiguate(C, pos, move, legal) {
  const piece = pos.b[move.from];
  if (!piece || piece.t === 'p' || piece.t === 'k') return '';
  const rivals = legal.filter(m => m.to === move.to && m.from !== move.from && pos.b[m.from] && pos.b[m.from].t === piece.t && pos.b[m.from].c === piece.c);
  if (!rivals.length) return '';
  const fromName = C.sqName(move.from);
  const sameFile = rivals.some(m => C.sqName(m.from)[0] === fromName[0]);
  const sameRank = rivals.some(m => C.sqName(m.from)[1] === fromName[1]);
  if (!sameFile) return fromName[0];
  if (!sameRank) return fromName[1];
  return fromName;
}

export function moveToSan(C, pos, move, legal = C.legalMoves(pos)) {
  if (move.castle === 'k') {
    const next = C.makeMove(pos, move);
    let san = 'O-O';
    if (C.inCheck(next)) san += C.legalMoves(next).length === 0 ? '#' : '+';
    return san;
  }
  if (move.castle === 'q') {
    const next = C.makeMove(pos, move);
    let san = 'O-O-O';
    if (C.inCheck(next)) san += C.legalMoves(next).length === 0 ? '#' : '+';
    return san;
  }
  const piece = pos.b[move.from];
  const dest = C.sqName(move.to);
  const from = C.sqName(move.from);
  const capture = !!(pos.b[move.to] || move.ep);
  let san = '';
  if (piece.t === 'p') {
    if (capture) san += from[0] + 'x';
    san += dest;
    if (move.promo) san += '=' + move.promo.toUpperCase();
  } else {
    san += piece.t.toUpperCase();
    san += disambiguate(C, pos, move, legal);
    if (capture) san += 'x';
    san += dest;
  }
  const next = C.makeMove(pos, move);
  if (C.inCheck(next)) san += C.legalMoves(next).length === 0 ? '#' : '+';
  return san;
}

export function normalizeSan(san) {
  return String(san || '')
    .replace(/0-0-0/g, 'O-O-O')
    .replace(/0-0/g, 'O-O')
    .replace(/[+#]+$/g, '')
    .replace(/e\.p\.$/i, '')
    .trim();
}

export function findSan(C, pos, san) {
  const want = normalizeSan(san);
  const legal = C.legalMoves(pos);
  const matches = [];
  for (const m of legal) {
    const got = normalizeSan(moveToSan(C, pos, m, legal));
    if (got === want) matches.push(m);
  }
  return matches;
}

export function applySan(C, pos, san) {
  const matches = findSan(C, pos, san);
  if (matches.length !== 1) {
    throw new Error('SAN ' + san + ' matched ' + matches.length + ' legal moves');
  }
  return C.makeMove(pos, matches[0]);
}

export function statusOf(C, pos) {
  const legal = C.legalMoves(pos);
  const check = C.inCheck(pos);
  if (legal.length === 0 && check) return 'mate';
  if (legal.length === 0 && !check) return 'stalemate';
  if (check) return 'check';
  return 'play';
}

export function playLine(C, fen, sans) {
  let pos = C.parseFEN(fen);
  const fens = [fenOf(C, pos)];
  for (const san of sans) {
    pos = applySan(C, pos, san);
    fens.push(fenOf(C, pos));
  }
  return { pos, fens, status: statusOf(C, pos) };
}

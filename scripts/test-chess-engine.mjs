/* Functional smoke tests for the site's in-repo chess rules engine. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

vm.runInThisContext(fs.readFileSync(new URL('../engine.js', import.meta.url), 'utf8'), {
  filename: 'engine.js'
});
const C = globalThis.Chess;
assert.ok(C, 'Chess engine must expose globalThis.Chess');

function perft(pos, depth) {
  if (depth === 0) return 1;
  let nodes = 0;
  for (const move of C.legalMoves(pos)) {
    nodes += perft(C.makeMove(pos, move), depth - 1);
  }
  return nodes;
}

const start = C.parseFEN(C.START);
assert.equal(C.legalMoves(start).length, 20, 'initial position has 20 legal moves');
assert.equal(perft(start, 2), 400, 'initial position perft(2)');
assert.equal(perft(start, 3), 8902, 'initial position perft(3)');

const castle = C.parseFEN('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
const castles = C.legalMoves(castle).filter(m => m.castle);
assert.deepEqual(castles.map(m => m.castle).sort(), ['k', 'q'], 'both castling sides are legal when unobstructed');

const c960Stay = C.parseFEN('4k3/8/8/8/8/8/8/4KR2 w K - 0 1');
c960Stay.rk = { w: { k: 5, q: 0 } };
const stayCastle = C.legalMoves(c960Stay).find(m => m.castle === 'k');
assert.ok(stayCastle, 'Chess960 castling supports a rook already on its destination square');
const stayAfter = C.makeMove(c960Stay, stayCastle);
assert.equal(C.sqName(C.kingSquare(stayAfter.b, 'w')), 'g1');
assert.equal(stayAfter.b[C.sqIndex('f1')].t, 'r');

const c960Cross = C.parseFEN('4k3/8/8/8/8/8/8/5K1R w K - 0 1');
c960Cross.rk = { w: { k: 7, q: 0 } };
const crossCastle = C.legalMoves(c960Cross).find(m => m.castle === 'k');
assert.ok(crossCastle, 'Chess960 castling supports the rook landing on the king origin square');
const crossAfter = C.makeMove(c960Cross, crossCastle);
assert.equal(C.sqName(C.kingSquare(crossAfter.b, 'w')), 'g1');
assert.equal(crossAfter.b[C.sqIndex('f1')].t, 'r');

assert.doesNotThrow(() => C.parseFEN('8/8/8/8/3N4/8/8/8 w - - 0 1'), 'quiz teaching diagrams may omit a king');
assert.doesNotThrow(() => C.parseFEN('8/8/8/8/8/8/8/8 w - - 0 1'), 'analyze clear-board may be empty');

const ep = C.parseFEN('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1');
assert.ok(C.legalMoves(ep).some(m => m.ep && C.sqName(m.from) === 'e5' && C.sqName(m.to) === 'd6'),
  'en passant capture is generated');

const promo = C.parseFEN('4k3/P7/8/8/8/8/8/4K3 w - - 0 1');
const promotions = C.legalMoves(promo).filter(m => C.sqName(m.from) === 'a7' && C.sqName(m.to) === 'a8');
assert.deepEqual(promotions.map(m => m.promo).sort(), ['b', 'n', 'q', 'r'], 'all four promotions are generated');

const mate = C.parseFEN('7k/6Q1/6K1/8/8/8/8/8 b - - 0 1');
assert.equal(C.legalMoves(mate).length, 0, 'checkmate position has no legal moves');
assert.equal(C.inCheck(mate), true, 'checkmate position is check');

const stalemate = C.parseFEN('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1');
assert.equal(C.legalMoves(stalemate).length, 0, 'stalemate position has no legal moves');
assert.equal(C.inCheck(stalemate), false, 'stalemate position is not check');

console.log('Chess engine smoke tests passed: start position, perft 2/3, standard and Chess960 castling, en passant, promotion, checkmate, stalemate.');

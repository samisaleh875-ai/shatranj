import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

vm.runInThisContext(fs.readFileSync(new URL('../engine.js', import.meta.url), 'utf8'), { filename: 'engine.js' });
vm.runInThisContext(fs.readFileSync(new URL('../pgnlib.js', import.meta.url), 'utf8'), { filename: 'pgnlib.js' });
const P = globalThis.PGNLib;
const C = globalThis.Chess;
assert.ok(P, 'PGN library must expose globalThis.PGNLib');

const valid = P.load({ moves: '1. e4 d5 2. exd5' });
assert.equal(valid.error, undefined, 'capture SAN with x is accepted');
assert.equal(valid.moves.length, 3);

const missingCapture = P.load({ moves: '1. e4 d5 2. ed5' });
assert.equal(missingCapture.error, 'illegal', 'capture SAN without x is rejected');
assert.equal(missingCapture.badSan, 'ed5');

const falsePawnDisambiguation = P.load({ moves: '1. ee4' });
assert.equal(falsePawnDisambiguation.error, 'illegal', 'quiet pawn SAN cannot include an origin file');
const missingPawnCaptureFile = P.load({ moves: '1. e4 d5 2. xd5' });
assert.equal(missingPawnCaptureFile.error, 'illegal', 'pawn capture SAN must include its origin file');
const pawnRankDisambiguation = P.load({ moves: '1. e4 d5 2. e2xd5' });
assert.equal(pawnRankDisambiguation.error, 'illegal', 'pawn SAN cannot include an origin rank');

const falseCapture = P.load({ moves: '1. e4 d5 2. exd4' });
assert.equal(falseCapture.error, 'illegal', 'SAN with x to an empty square is rejected');

const pieceCapture = P.load({ moves: '1. e4 d5 2. Nf3 Nc6 3. Bb5 a6 4. Bxc6 bxc6' });
assert.equal(pieceCapture.error, undefined, 'piece capture with x is accepted');
const pieceMissingCapture = P.load({ moves: '1. e4 d5 2. Nf3 Nc6 3. Bb5 a6 4. Bc6' });
assert.equal(pieceMissingCapture.error, 'illegal', 'piece capture without x is rejected');
const pieceFalseCapture = P.load({ moves: '1. e4 e5 2. Nxf3' });
assert.equal(pieceFalseCapture.error, 'illegal', 'x marker on a quiet piece move is rejected');

const normal = P.load({ moves: '1. e4 e5 2. Nf3 Nc6' });
assert.equal(normal.error, undefined, 'ordinary non-capture SAN remains accepted');

console.log('PGN SAN tests passed: capture marker, non-capture marker, and ordinary SAN.');

const noLegalEp = C.parseFEN('4k3/8/8/3p4/8/8/8/4K3 w - d6 0 1');
const noEp = C.parseFEN('4k3/8/8/3p4/8/8/8/4K3 w - - 0 1');
assert.equal(P.key(noLegalEp), P.key(noEp), 'an uncapturable en-passant target does not distinguish repetition positions');
const legalEp = C.parseFEN('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1');
assert.notEqual(P.key(legalEp), P.key(C.parseFEN('4k3/8/8/3pP3/8/8/8/4K3 w - - 0 1')), 'a legal en-passant capture distinguishes repetition positions');
const cycle = Array(38).fill('Nf3 Nf6 Ng1 Ng8').join(' ');
const repeated = P.load({ moves: cycle });
assert.equal(repeated.error, undefined, 'repetition test PGN loads');
const threefold = P.status(repeated, 8);
assert.equal(threefold.threefold, true, 'third occurrence is reported');
assert.equal(threefold.fivefold, false, 'fifth occurrence is not reported prematurely');
const fivefold = P.status(repeated, 16);
assert.equal(fivefold.threefold, true, 'third occurrence remains reported');
assert.equal(fivefold.fivefold, true, 'fifth occurrence is reported');
const fiftyPosition = { ...repeated.positions[0], half: 100 };
const fifty = P.status({ positions: [fiftyPosition] }, 0);
assert.equal(fifty.fifty, true, '50-move threshold is reported');
assert.equal(fifty.seventyFive, false, '75-move threshold is not reported prematurely');
const seventyFivePosition = { ...repeated.positions[0], half: 150 };
const seventyFive = P.status({ positions: [seventyFivePosition] }, 0);
assert.equal(seventyFive.fifty, true, '50-move threshold remains reported');
assert.equal(seventyFive.seventyFive, true, '75-move threshold is reported');

const mateAt75 = C.parseFEN('7k/6Q1/6K1/8/8/8/8/8 b - - 150 75');
const mateStatus = P.status({ positions: [mateAt75] }, 0);
assert.equal(mateStatus.mate, true, 'checkmate remains the terminal result');
assert.equal(mateStatus.fifty, false, 'checkmate takes precedence over the 50-move claim');
assert.equal(mateStatus.seventyFive, false, 'checkmate takes precedence over the automatic 75-move draw');

console.log('PGN status tests passed: repetition en-passant identity, threefold/fivefold, and 50/75-move thresholds.');

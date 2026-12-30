#!/usr/bin/env node
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ctx = { console, window: {}, globalThis: {} };
ctx.window = ctx;
ctx.globalThis = ctx;
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'engine.js'), 'utf8'), ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'fen-check.js'), 'utf8'), ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'pgnlib.js'), 'utf8'), ctx);

const C = ctx.Chess;
assert.equal(ctx.FenCheck.validateFen(C.START).ok, true);
assert.equal(ctx.FenCheck.validateFen('8/8/8/8/8/8/8/8 w - - 0 1').ok, false);
assert.equal(ctx.FenCheck.validateFen('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq d3 0 1').ok, false);
assert.doesNotThrow(() => C.parseFEN('8/8/8/8/3N4/8/8/8 w - - 0 1'));
assert.doesNotThrow(() => C.parseFEN('8/8/8/8/8/8/8/8 w - - 0 1'));

const epDead = C.parseFEN('rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq e6 0 2');
const epLive = C.parseFEN('rnbqkbnr/ppp1pppp/8/3pP3/8/8/PPPP1PPP/RNBQKBNR w KQkq d6 0 3');
assert.equal(C.legalMoves(epDead).some(m => m.ep), false);
assert.equal(C.legalMoves(epLive).some(m => m.ep && C.sqName(m.from) === 'e5' && C.sqName(m.to) === 'd6'), true);
const dawson = C.parseFEN('4k3/1p2P2p/2N1P1N1/2PpKpP1/3PpP2/4P3/4P3/8 w - f6 0 1');
assert.equal(C.legalMoves(dawson).some(m => m.ep && C.sqName(m.from) === 'g5' && C.sqName(m.to) === 'f6'), true);
const langstaffEp = C.parseFEN('4k2r/8/5B1P/3R1KpP/8/8/8/8 w k g6 0 1');
assert.equal(C.legalMoves(langstaffEp).some(m => m.ep && C.sqName(m.from) === 'h5' && C.sqName(m.to) === 'g6'), true);

function replayPage(file) {
  const html = fs.readFileSync(file, 'utf8');
  const m = html.match(/<script id="gamesData" type="application\/json">([\s\S]*?)<\/script>/);
  if (!m) return { file, games: 0, fail: 0 };
  const data = JSON.parse(m[1]);
  let fail = 0;
  for (const game of data.games || []) {
    let pos = C.parseFEN(game.startFen || C.START);
    for (const step of game.steps || []) {
      const legal = C.legalMoves(pos);
      const promo = /=([QRBNqrbn])/.exec(step.san || '');
      const wantPromo = promo ? promo[1].toLowerCase() : null;
      const choices = legal.filter(x => C.sqName(x.from) === step.from && C.sqName(x.to) === step.to);
      const mv = wantPromo ? choices.find(x => x.promo === wantPromo) : (choices.find(x => !x.promo) || choices[0]);
      if (!mv) { fail++; break; }
      pos = C.makeMove(pos, mv);
      const fen = fenOf(pos);
      if (step.fen && fen.split(' ').slice(0, 2).join(' ') !== step.fen.split(' ').slice(0, 2).join(' ')) {
        fail++;
        break;
      }
    }
  }
  return { file: path.relative(root, file), games: (data.games || []).length, fail };
}

function fenOf(p) {
  const rows = [];
  for (let r = 0; r < 8; r++) {
    let s = '', e = 0;
    for (let f = 0; f < 8; f++) {
      const x = p.b[r * 8 + f];
      if (!x) { e++; continue; }
      if (e) { s += e; e = 0; }
      s += x.c === 'w' ? x.t.toUpperCase() : x.t;
    }
    if (e) s += e;
    rows.push(s);
  }
  const ep = (p.ep != null && p.ep >= 0) ? C.sqName(p.ep) : '-';
  return rows.join('/') + ' ' + p.turn + ' ' + (p.castling || '-') + ' ' + ep;
}

const pages = [];
for (const dir of ['champions/games', 'en/champions/games']) {
  for (const name of fs.readdirSync(path.join(root, dir))) {
    if (name.endsWith('.html')) pages.push(path.join(root, dir, name));
  }
}
const reports = pages.map(replayPage);
const fail = reports.reduce((n, r) => n + r.fail, 0);
const games = reports.reduce((n, r) => n + r.games, 0);
console.log(JSON.stringify({ pages: reports.length, games, fail }, null, 2));
if (!games || fail) process.exitCode = 1;

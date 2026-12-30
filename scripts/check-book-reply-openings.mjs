#!/usr/bin/env node
/**
 * Replay every openings-data.js entry with the book-reply UCI parser.
 * Exit 0 only when all entries parse and every move is legal.
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ctx = { console, window: {}, globalThis: {} };
ctx.window = ctx;
ctx.globalThis = ctx;
ctx.module = { exports: {} };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'engine.js'), 'utf8'), ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'book-reply-uci.js'), 'utf8'), ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'openings-data.js'), 'utf8'), ctx);

const openings = ctx.OPENINGS || ctx.window.OPENINGS || [];
const parser = ctx.BookReplyUci || ctx.module.exports;
const failures = [];

for (let i = 0; i < openings.length; i++) {
  const row = openings[i];
  const parsed = parser.parseOpeningLine(ctx.Chess, row[2]);
  if (!parsed.ok) {
    failures.push({ i, eco: row[0], name: row[1], error: parsed.error, at: parsed.at, moves: row[2] });
    continue;
  }
  let pos = ctx.Chess.parseFEN(ctx.Chess.START);
  for (let p = 0; p < parsed.moves.length; p++) {
    const mv = parser.findMove(ctx.Chess, pos, parsed.moves[p]);
    if (!mv) {
      failures.push({ i, eco: row[0], name: row[1], error: 'replay', at: parsed.moves[p], ply: p });
      break;
    }
    pos = ctx.Chess.makeMove(pos, mv);
  }
}

const report = {
  entries: openings.length,
  failures: failures.length,
  sample: failures.slice(0, 8)
};
console.log(JSON.stringify(report, null, 2));
if (openings.length !== 3864 || failures.length) {
  console.error('book-reply opening replay failed');
  process.exitCode = 1;
}

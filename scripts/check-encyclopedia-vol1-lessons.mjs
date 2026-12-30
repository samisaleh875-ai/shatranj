#!/usr/bin/env node
/**
 * Verify FENs, claimed moves, worked lines, word counts, and lesson structure
 * for encyclopedia volume 1 lessons 1-9.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  loadEngine, validateFen, statusOf, applySan, playLine, fenOf, findSan, moveToSan
} from './lib-chess-san.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const C = loadEngine(path.join(ROOT, 'engine.js'));
const LESSONS = [
  'encyclopedia/board-and-pieces.html',
  'encyclopedia/check-mate-castling.html',
  'encyclopedia/draws-and-rules.html',
  'encyclopedia/notation.html',
  'encyclopedia/piece-values.html',
  'encyclopedia/thinking-checklist.html',
  'encyclopedia/trading-pieces.html',
  'encyclopedia/full-game.html',
  'encyclopedia/world-championship.html'
];
const EXPANDED = new Set(LESSONS.slice(3));

const findings = [];
function fail(file, msg) { findings.push({ file, msg }); }

function attr(tag, name) {
  const m = tag.match(new RegExp(name + '=(["\'])([\\s\\S]*?)\\1'));
  return m ? m[2] : null;
}

function decode(s) {
  return String(s || '').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
}

function visibleLessonText(html) {
  const start = html.indexOf('<h1 class="enc-h1">');
  const end = html.indexOf('<div class="enc-sec enc-rel">');
  const slice = html.slice(start, end > 0 ? end : undefined);
  return slice
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function wordCount(text) {
  return text.split(/\s+/).filter(Boolean).length;
}

function checkFen(file, fen, ctx) {
  const errs = validateFen(C, fen);
  if (errs.length) fail(file, ctx + ' illegal FEN ' + fen + ' :: ' + errs.join('; '));
  return errs.length === 0;
}

function checkClaim(file, fen, san, status, ctx) {
  if (!checkFen(file, fen, ctx)) return;
  const pos = C.parseFEN(fen);
  if (san) {
    const matches = findSan(C, pos, san);
    if (matches.length !== 1) {
      fail(file, ctx + ' SAN ' + san + ' matched ' + matches.length + ' moves in ' + fen);
      return;
    }
    const next = applySan(C, pos, san);
    if (status && statusOf(C, next) !== status) {
      fail(file, ctx + ' after ' + san + ' expected ' + status + ' got ' + statusOf(C, next));
    }
  } else if (status && statusOf(C, pos) !== status) {
    fail(file, ctx + ' expected status ' + status + ' got ' + statusOf(C, pos) + ' in ' + fen);
  }
}

const report = { lessons: [] };

for (const rel of LESSONS) {
  const file = path.join(ROOT, rel);
  const html = fs.readFileSync(file, 'utf8');
  const lesson = {
    file: rel,
    words: 0,
    diagrams: 0,
    exercises: 0,
    answers: 0,
    fens: 0,
    lines: 0
  };

  if (!html.includes('lang="ar"')) fail(rel, 'missing lang=ar');
  if (!html.includes('fresh-check.js')) fail(rel, 'missing fresh-check.js');
  if (!/hreflang="ar"/.test(html) || !/hreflang="en"/.test(html) || !/hreflang="x-default"/.test(html)) {
    fail(rel, 'hreflang set incomplete');
  }
  if (/hreflang="(es|fr|de)"/.test(html)) fail(rel, 'unexpected extra hreflang');
  if (html.includes('color-mix(')) fail(rel, 'bare or present color-mix');
  if (!html.includes('data-fen=')) fail(rel, 'no data-fen diagrams');
  if (!html.includes('<details')) fail(rel, 'missing collapsible answer key');
  if (!html.includes('مقدمة')) fail(rel, 'missing introduction');
  if (!html.includes('أهداف التعلم')) fail(rel, 'missing learning goals');
  if (!html.includes('أخطاء شائعة')) fail(rel, 'missing common mistakes');
  if (!html.includes('خلاصة الفصل')) fail(rel, 'missing summary');
  if (!html.includes('تمارين')) fail(rel, 'missing exercises heading');
  if (!html.includes('مفتاح الأجوبة')) fail(rel, 'missing answer key heading');
  if (textIncludesFilesWord(html)) fail(rel, 'used ملفات for files; use الأعمدة');

  const text = visibleLessonText(html);
  lesson.words = wordCount(text);
  if (lesson.words < 1200 || lesson.words > 1800) {
    fail(rel, 'word count ' + lesson.words + ' outside 1200-1800');
  }

  const dialect = ['مفيش', 'إيه', 'دلوقتي', 'عايز', 'كده', 'إزاي', 'جوه', 'اللي', 'من غير'];
  for (const w of dialect) {
    if (text.includes(w)) fail(rel, 'colloquial token: ' + w);
  }
  if (/(?<![\p{L}])مش(?![\p{L}])/u.test(text)) fail(rel, 'colloquial token: مش');
  if (/\b(?:ده|دي)\b/.test(text)) fail(rel, 'colloquial token: ده/دي');

  const fenTags = [...html.matchAll(/<div class="board"[^>]*data-fen="([^"]+)"[^>]*>/g)];
  lesson.diagrams = fenTags.length;
  lesson.fens = fenTags.length;
  for (const m of fenTags) {
    const tag = m[0];
    const fen = decode(m[1]);
    const san = attr(tag, 'data-claim-san');
    const status = attr(tag, 'data-claim-status');
    checkClaim(rel, fen, san, status, 'diagram');
  }

  const pgns = [...html.matchAll(/<div class="enc-pgn"[^>]*>/g)];
  for (const m of pgns) {
    const tag = m[0];
    const fens = JSON.parse(decode(attr(tag, 'data-fens')));
    const sans = JSON.parse(decode(attr(tag, 'data-sans')));
    lesson.lines++;
    if (fens.length !== sans.length + 1) fail(rel, 'pgn fen/san length mismatch');
    fens.forEach((fen, i) => checkFen(rel, fen, 'pgn[' + i + ']'));
    try {
      const played = playLine(C, fens[0], sans);
      for (let i = 0; i < played.fens.length; i++) {
        const a = played.fens[i].split(' ').slice(0, 4).join(' ');
        const b = fens[i].split(' ').slice(0, 4).join(' ');
        if (a !== b) fail(rel, 'pgn FEN mismatch at ply ' + i + ': engine ' + played.fens[i] + ' html ' + fens[i]);
      }
    } catch (e) {
      fail(rel, 'pgn line failed: ' + e.message);
    }
  }

  lesson.exercises = (html.match(/data-exercise="/g) || []).length;
  const minEx = EXPANDED.has(rel) ? 6 : 5;
  if (lesson.exercises < minEx || lesson.exercises > 8) fail(rel, 'exercise count ' + lesson.exercises);
  lesson.answers = (html.match(/data-answer="/g) || []).length;
  if (lesson.answers !== lesson.exercises) fail(rel, 'answer count ' + lesson.answers + ' != exercises ' + lesson.exercises);

  const answers = [...html.matchAll(/<details data-answer="(\d+)"([^>]*)>/g)];
  for (const m of answers) {
    const attrs = m[2];
    const fen = (attrs.match(/data-check-fen="([^"]+)"/) || [])[1];
    const san = (attrs.match(/data-san="([^"]+)"/) || [])[1];
    const status = (attrs.match(/data-claim-status="([^"]+)"/) || [])[1];
    if (fen) checkClaim(rel, fen, san, status, 'answer ' + m[1]);
  }

  if (EXPANDED.has(rel)) {
    if (lesson.diagrams < 4 || lesson.diagrams > 12) fail(rel, 'diagram count ' + lesson.diagrams + ' outside 4-12');
  } else if (lesson.diagrams < 3) {
    fail(rel, 'need at least 3 board diagrams, found ' + lesson.diagrams);
  }

  const mateExercises = [];
  const exercises = [...html.matchAll(/<div class="enc-ex" data-exercise="(\d+)">([\s\S]*?)(?=<div class="enc-ex"|<div class="enc-sec enc-key">)/g)];
  for (const ex of exercises) {
    const id = ex[1];
    const block = ex[2];
    const fen = (block.match(/data-fen="([^"]+)"/) || [])[1];
    if (!fen) continue;
    const asksMate = /مات/.test(block);
    if (!asksMate) continue;
    const pos = C.parseFEN(fen);
    const legal = C.legalMoves(pos);
    const mates = legal
      .filter(m => statusOf(C, C.makeMove(pos, m)) === 'mate')
      .map(m => moveToSan(C, pos, m, legal))
      .sort();
    const answer = (html.match(new RegExp('<details data-answer="' + id + '"[\\s\\S]*?<\\/details>')) || [])[0] || '';
    const answerText = answer.replace(/<[^>]+>/g, ' ');
    const missing = mates.filter(san => !answerText.includes(san));
    const item = { exercise: Number(id), fen, mates, missingFromAnswer: missing };
    mateExercises.push(item);
    if (mates.length && missing.length) {
      fail(rel, 'exercise ' + id + ' mate-in-1 solutions [' + mates.join(', ') + '] but the answer omits [' + missing.join(', ') + ']');
    }
    if (mates.length > 1 && !missing.length) {
      item.note = 'multiple mate-in-1 solutions, all listed in the answer';
    }
  }
  lesson.mateInOne = mateExercises;
  report.lessons.push(lesson);
}

function dests(fen, sq) {
  const pos = C.parseFEN(fen);
  return C.legalMoves(pos).filter(m => C.sqName(m.from) === sq).map(m => C.sqName(m.to)).sort();
}
function same(a, b) { return a.length === b.length && a.every((x, i) => x === b[i]); }

function textIncludesFilesWord(html) {
  const start = html.indexOf('<h1 class="enc-h1">');
  const end = html.indexOf('<div class="enc-sec enc-rel">');
  const slice = html.slice(start, end > 0 ? end : undefined).replace(/<[^>]+>/g, ' ');
  return slice.includes('ملفات');
}

const extra = [];
function expectDests(label, fen, sq, want) {
  const got = dests(fen, sq);
  const ok = same(got, [...want].sort());
  extra.push({ label, ok, got, want });
  if (!ok) fail('answers', label + ' dest mismatch: ' + got.join(',') + ' != ' + want.join(','));
}
expectDests('lesson1 bishop c1 start', 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', 'c1', []);
expectDests('lesson1 knight g1 start', 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', 'g1', ['f3', 'h3']);
expectDests('lesson1 knight e4', '4k3/8/8/8/4N3/8/8/4K3 w - - 0 1', 'e4', ['c3', 'c5', 'd2', 'd6', 'f2', 'f6', 'g3', 'g5']);
expectDests('lesson1 rook a1', '4k3/8/8/8/8/8/P7/R3K3 w - - 0 1', 'a1', ['b1', 'c1', 'd1']);
expectDests('lesson1 bishop c4', '4k3/8/8/3P4/2B5/8/8/4K3 w - - 0 1', 'c4', ['a2', 'a6', 'b3', 'b5', 'd3', 'e2', 'f1']);
expectDests('lesson2 king escapes', '4k3/8/8/8/8/8/8/4R1K1 b - - 0 1', 'e8', ['d7', 'd8', 'f7', 'f8']);
expectDests('lesson3 king a8', 'k7/8/2K5/8/8/8/8/8 b - - 0 1', 'a8', ['a7', 'b8']);
if (C.legalMoves(C.parseFEN(C.START)).length !== 20) fail('answers', 'start position does not have 20 legal moves');
if (!findSan(C, C.parseFEN('4k3/8/8/8/8/8/5r2/R3K2R w KQ - 0 1'), 'O-O-O').length) fail('answers', 'O-O-O should remain legal when f1 is attacked');
if (findSan(C, C.parseFEN('4k3/8/8/8/8/8/5r2/R3K2R w KQ - 0 1'), 'O-O').length) fail('answers', 'O-O should be illegal when f1 is attacked');
report.answerFacts = extra;


report.findingCount = findings.length;
report.findings = findings;
console.log(JSON.stringify(report, null, 2));
if (findings.length) {
  console.error('encyclopedia lesson check failed: ' + findings.length);
  process.exitCode = 1;
} else {
  console.error('encyclopedia lesson check passed');
}

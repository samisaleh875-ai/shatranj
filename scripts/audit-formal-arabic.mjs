#!/usr/bin/env node
/**
 * Heuristic scan for colloquial Arabic in Arabic HTML pages.
 * This is a review aid, not a linguistic proof. Run: node scripts/audit-formal-arabic.mjs
 */
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, relative } from 'node:path';

const ROOT = process.cwd();
const SKIP = new Set(['en', 'es', 'node_modules', '.git', '.wrangler']);
const patterns = [
  ['مفيش', /مفيش/g], ['إيه', /إيه/g], ['دلوقتي', /دلوقتي/g],
  ['عايز/عاوز', /عا(?:يز|وز)(?:ة|ين)?/g], 
  ['مش (كلمة مستقلة)', /(?<![\\p{L}])مش(?![\\p{L}])/gu], ['من غير', /من\s+غير/g], ['جوه', /جوه/g],
  ['كده', /كده/g], ['إزاي', /إزاي/g], 
  ['بتبدأ', /بتبدأ/g], ['هتـ', /هت[\p{L}]*/gu], ['اللي', /اللي/g],
  ['ده/دي', /\b(?:ده|دي|دا)\b/g]
];
const files = [];
async function walk(dir) {
  for (const ent of await readdir(dir, { withFileTypes: true })) {
    if (ent.isDirectory() && SKIP.has(ent.name)) continue;
    const full = join(dir, ent.name);
    if (ent.isDirectory()) await walk(full);
    else if (ent.isFile() && ent.name.endsWith('.html')) files.push(full);
  }
}
function visibleText(html) {
  return html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(script|style|noscript|template)\b[\s\S]*?<\/\1\s*>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&(?:nbsp|amp|quot|lt|gt|#\d+|#x[\da-f]+);/gi, ' ')
    .replace(/\s+/g, ' ');
}
await walk(ROOT);
const findings = [];
for (const file of files) {
  const rel = relative(ROOT, file).replaceAll('\\', '/');
  if (rel.startsWith('en/') || rel.startsWith('es/')) continue;
  const text = visibleText(await readFile(file, 'utf8'));
  for (const [label, re] of patterns) {
    re.lastIndex = 0;
    let match, count = 0;
    while ((match = re.exec(text)) && count < 12) {
      const start = Math.max(0, match.index - 55);
      const end = Math.min(text.length, match.index + match[0].length + 75);
      findings.push({ file: rel, pattern: label, excerpt: text.slice(start, end) });
      count++;
    }
  }
}
const report = { generatedAt: new Date().toISOString(), scannedArabicHtmlPages: files.length, findingCount: findings.length, note: 'Heuristic flags require human review; legitimate quotations or names may be false positives.', findings };
const output = JSON.stringify(report, null, 2);
await writeFile('formal-arabic-audit.json', output);
process.stdout.write(JSON.stringify({ scannedArabicHtmlPages: report.scannedArabicHtmlPages, findingCount: report.findingCount, report: 'formal-arabic-audit.json' }) + '\n');

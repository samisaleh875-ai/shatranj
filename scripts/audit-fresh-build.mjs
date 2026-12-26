#!/usr/bin/env node
/**
 * After the Pages build injects cache-busting tags, every HTML page must carry
 * meta[name=build] and fresh-check.js. Source pages are injected at deploy time.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = fs.existsSync(path.join(process.cwd(), 'out'))
  ? path.join(process.cwd(), 'out')
  : process.cwd();

const missing = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name.endsWith('.html')) {
      const html = fs.readFileSync(full, 'utf8');
      const rel = path.relative(ROOT, full).split(path.sep).join('/');
      const hasMeta = /<meta\s+name=["']build["']/.test(html);
      const hasFresh = /fresh-check\.js/.test(html);
      if (!hasMeta || !hasFresh) missing.push({ file: rel, hasMeta, hasFresh });
    }
  }
}

if (!fs.existsSync(path.join(ROOT, 'build.json'))) {
  console.error('build.json is missing from the built tree');
  process.exit(1);
}
walk(ROOT);
const report = { root: ROOT, missingCount: missing.length, missing: missing.slice(0, 50) };
console.log(JSON.stringify(report, null, 2));
if (missing.length) {
  console.error('fresh-build audit failed: ' + missing.length + ' page(s) missing meta build or fresh-check.js');
  process.exitCode = 1;
}

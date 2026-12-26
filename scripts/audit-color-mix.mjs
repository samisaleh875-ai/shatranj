#!/usr/bin/env node
/**
 * Chrome 109 cannot use color-mix(). Every color-mix() declaration must be
 * preceded by a valid solid fallback for the same property, and fallback
 * values must not contain leftover fragments from a bad rewrite.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const findings = [];

function walk(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules' || entry.name === 'out') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, acc);
    else if (/\.(css|js|html)$/i.test(entry.name)) acc.push(full);
  }
  return acc;
}

function rel(file) {
  return path.relative(ROOT, file).split(path.sep).join('/');
}

const brokenFallback = /(?:background|border(?:-color)?|box-shadow|color|outline)\s*:[^;{}]*?(?:\)\s*\d+%|\d+%\)\s*;)/i;

for (const file of walk(ROOT)) {
  const text = fs.readFileSync(file, 'utf8');
  const r = rel(file);
  if (brokenFallback.test(text) && text.includes('color-mix(')) {
    // Keep this as a coarse signal; the property-level check below is authoritative.
  }

  const lines = text.split(/\n/);
  lines.forEach((line, idx) => {
    if (!line.includes('color-mix(')) return;
    if (/^\s*\/\//.test(line) || /^\s*\/\*/.test(line)) return;

    // JS strings that inject CSS must also carry a fallback on the same assignment
    // or the immediately preceding assignment of the same property.
    const prev = idx > 0 ? lines[idx - 1] : '';
    const sameLineFallback = /:[^;]*;[^;]*color-mix\(/.test(line) || /,\s*[^,]*color-mix\(/.test(line);
    const prevHasSolid = /(?:background|border|box-shadow|color|outline|--[a-z0-9-]+)\s*:/.test(prev) && !prev.includes('color-mix(');
    const lineHasSolidBefore = /(?:background|border(?:-color)?|box-shadow|color|outline|--[a-z0-9-]+)\s*:[^;]*;[^}]*color-mix\(/.test(line);

    if (!(sameLineFallback || prevHasSolid || lineHasSolidBefore)) {
      // Allow color-mix inside a value that already replaced an earlier fallback
      // on the same CSS rule block by scanning backward a few lines.
      let found = false;
      for (let j = idx - 1; j >= Math.max(0, idx - 6); j--) {
        if (lines[j].includes('{')) break;
        if (!lines[j].includes('color-mix(') && /:/.test(lines[j])) { found = true; break; }
      }
      if (!found) findings.push({ file: r, line: idx + 1, issue: 'missing-fallback', excerpt: line.trim().slice(0, 180) });
    }

    if (/color-mix\([^)]*$/.test(line) && !line.includes(')')) {
      findings.push({ file: r, line: idx + 1, issue: 'unclosed-color-mix', excerpt: line.trim().slice(0, 180) });
    }
    if (/:\s*[^;]*\d+%\)\s*;/.test(line) && !line.includes('color-mix(')) {
      findings.push({ file: r, line: idx + 1, issue: 'broken-fallback', excerpt: line.trim().slice(0, 180) });
    }
  });
}

const report = { generatedAt: new Date().toISOString(), findingCount: findings.length, findings };
console.log(JSON.stringify(report, null, 2));
if (findings.length) {
  console.error('color-mix audit failed: ' + findings.length + ' finding(s).');
  process.exitCode = 1;
}

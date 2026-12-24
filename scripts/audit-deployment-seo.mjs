#!/usr/bin/env node
/* Deployment SEO audit: canonical and language URLs must target GitHub Pages. */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = fs.existsSync(path.join(process.cwd(), 'out')) ? path.join(process.cwd(), 'out') : process.cwd();
const EXPECTED_ORIGIN = 'https://samisaleh875-ai.github.io';
const EXPECTED_PREFIX = '/shatranj';
const htmlFiles = [];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.isFile() && entry.name.endsWith('.html')) htmlFiles.push(full);
  }
}
function attrs(tag) {
  const out = {};
  for (const m of tag.matchAll(/([a-zA-Z:-]+)\s*=\s*["']([^"']*)["']/g)) out[m[1].toLowerCase()] = m[2];
  return out;
}
function inspect(value, file, kind, findings) {
  let url;
  try { url = new URL(value, EXPECTED_ORIGIN + EXPECTED_PREFIX + '/'); }
  catch { findings.push({ file, kind, value, issue: 'invalid-url' }); return; }
  if (url.origin !== EXPECTED_ORIGIN) {
    findings.push({ file, kind, value, issue: 'wrong-origin', actualOrigin: url.origin });
    return;
  }
  if (!(url.pathname === EXPECTED_PREFIX || url.pathname.startsWith(EXPECTED_PREFIX + '/'))) {
    findings.push({ file, kind, value, issue: 'missing-project-prefix', actualPath: url.pathname });
  }
}
walk(ROOT);
const findings = [];
let canonicalCount = 0, hreflangCount = 0, ogUrlCount = 0;
for (const full of htmlFiles) {
  const file = path.relative(ROOT, full).split(path.sep).join('/');
  const source = fs.readFileSync(full, 'utf8');
  for (const m of source.matchAll(/<link\b[^>]*>/gi)) {
    const a = attrs(m[0]);
    if (a.rel === 'canonical' && a.href) { canonicalCount++; inspect(a.href, file, 'canonical', findings); }
    if (a.rel === 'alternate' && a.hreflang && a.href) { hreflangCount++; inspect(a.href, file, 'hreflang:' + a.hreflang, findings); }
  }
  for (const m of source.matchAll(/<meta\b[^>]*>/gi)) {
    const a = attrs(m[0]);
    if (a.property === 'og:url' && a.content) { ogUrlCount++; inspect(a.content, file, 'og:url', findings); }
  }
}
const byIssue = {};
for (const item of findings) byIssue[item.issue] = (byIssue[item.issue] || 0) + 1;
const report = {
  generatedAt: new Date().toISOString(),
  expectedDeployment: EXPECTED_ORIGIN + EXPECTED_PREFIX + '/',
  htmlPages: htmlFiles.length,
  checked: { canonical: canonicalCount, hreflang: hreflangCount, ogUrl: ogUrlCount },
  mismatchCount: findings.length,
  byIssue,
  findings
};
console.log(JSON.stringify(report, null, 2));
if (findings.length) {
  console.error('Deployment SEO audit failed: ' + findings.length + ' canonical, hreflang, or og:url mismatches.');
  process.exitCode = 1;
}


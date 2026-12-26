#!/usr/bin/env node
/**
 * Owner-rule guardrails for the active Arabic/English site.
 * Spanish/French/German files may remain in the repo; they must not appear
 * on active AR/EN surfaces, the sitemap, or as visible language choices.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = process.cwd();
const findings = [];

function walk(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules' || entry.name === 'out') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, acc);
    else acc.push(full);
  }
  return acc;
}

function rel(file) {
  return path.relative(ROOT, file).split(path.sep).join('/');
}

function isActiveHtml(file) {
  const r = rel(file);
  return r.endsWith('.html') && !r.startsWith('es/') && !r.startsWith('fr/') && !r.startsWith('de/');
}

function add(file, issue, detail) {
  findings.push({ file, issue, detail });
}

const files = walk(ROOT);
const htmlFiles = files.filter(isActiveHtml);

for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  const r = rel(file);
  if (/hreflang=["']es["']/.test(html)) add(r, 'hreflang-es', 'active page still declares hreflang=es');
  if (html.includes('Español')) add(r, 'espanol-visible', 'active page still shows Español');
  if (/href=["'][^"']*\/es\//.test(html) || /href=["']\/es["']/.test(html)) add(r, 'es-link', 'active page still links to /es/');
  if (html.includes('تطبيقاتي') || html.includes('sami-apps.pages.dev')) add(r, 'my-apps', 'active page still links to تطبيقاتي');

  const stripped = html
    .replace(/©[\s\S]{0,80}سامي صالح — جميع الحقوق محفوظة\.?/g, '')
    .replace(/©[\s\S]{0,80}Sami Saleh — All rights reserved\.?/g, '')
    .replace(/"footer_rights"\s*:\s*"[^"]*"/g, '');
  if (/سامي صالح|Sami Saleh/.test(stripped)) {
    add(r, 'name-leak', 'Sami name appears outside the copyright notice');
  }
}

const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
if (sitemap.includes('/es/')) add('sitemap.xml', 'sitemap-es', 'sitemap still lists /es/ URLs');

const latest = path.join(ROOT, 'download', 'latest.apk');
const numbered = path.join(ROOT, 'download', 'ShatranjPro-1.28.1.apk');
const version = JSON.parse(fs.readFileSync(path.join(ROOT, 'version.json'), 'utf8'));
if (!fs.existsSync(numbered)) {
  add('download/ShatranjPro-1.28.1.apk', 'apk-missing', 'numbered 1.28.1 APK is missing');
} else {
  const latestBuf = fs.readFileSync(latest);
  const numberedBuf = fs.readFileSync(numbered);
  const latestHash = crypto.createHash('sha256').update(latestBuf).digest('hex');
  const numberedHash = crypto.createHash('sha256').update(numberedBuf).digest('hex');
  if (latestBuf.length !== numberedBuf.length || latestHash !== numberedHash) {
    add('download/ShatranjPro-1.28.1.apk', 'apk-mismatch', 'numbered APK is not a byte-for-byte copy of latest.apk');
  }
  if (version.latest?.sha256 !== latestHash || version.latest?.bytes !== latestBuf.length) {
    add('version.json', 'apk-version-mismatch', 'version.json hash/size does not match latest.apk');
  }
  if (version.latest?.filename !== 'ShatranjPro-1.28.1.apk') {
    add('version.json', 'apk-filename', 'version.json filename is not ShatranjPro-1.28.1.apk');
  }
}

for (const page of ['download.html', 'en/download.html']) {
  const html = fs.readFileSync(path.join(ROOT, page), 'utf8');
  if (!html.includes('1.28.0') || !/uninstall|امسح|احذف/i.test(html)) {
    add(page, 'update-wording', 'download page does not tell 1.28.0 users to uninstall first');
  }
}

const report = {
  generatedAt: new Date().toISOString(),
  activeHtmlPages: htmlFiles.length,
  findingCount: findings.length,
  findings
};
console.log(JSON.stringify(report, null, 2));
if (findings.length) {
  console.error('Owner-rule audit failed: ' + findings.length + ' finding(s).');
  process.exitCode = 1;
}

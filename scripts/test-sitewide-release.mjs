import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';

const read = (p) => fs.readFileSync(p, 'utf8');
const version = JSON.parse(read('version.json'));
const sw = read('sw.js');
const release = read('release.js');
const css = read('style.css');

const swVersion = (sw.match(/var VERSION = '([^']+)'/) || [])[1];
assert.equal(swVersion, version.version, 'Service Worker and site version must match');

for (const asset of ['/style.css','/app.js','/engine.js','/release.js','/sami-colors.js','/sami-color-icon.js','/sami-color-icon.css']) {
  assert.ok(sw.includes("'" + asset + "'"), 'offline shell is missing ' + asset);
}

for (const token of ['--arena-glass','--arena-edge','--arena-glow','--arena-focus']) {
  assert.ok(css.includes(token), 'shared visual system token missing: ' + token);
}
assert.ok(css.includes(':focus-visible'), 'shared keyboard focus treatment is required');
assert.ok(css.includes('@media(max-width:760px)'), 'mobile layout rules are required');
assert.ok(css.includes('@media(prefers-reduced-motion:reduce)'), 'reduced-motion support is required');
assert.ok(css.includes('Cross-page content safety'), 'cross-page content safety layer is required');

const field = (name) => {
  const match = release.match(new RegExp('\\\\b' + name + \\\":\\\\s*'([^']*)'" ));
  assert.ok(match, 'release.js is missing ' + name);
  return match[1];
};
const releaseVersion = field('version');
const releaseFilename = field('filename');
const releaseSha = field('sha256');
const releaseUrl = field('url');
const bytesMatch = release.match(/\\bbytes:\\s*(\\d+)/);
assert.ok(bytesMatch, 'release.js is missing APK byte size');
const releaseBytes = Number(bytesMatch[1]);

const latest = version.latest;
assert.equal(latest.version, releaseVersion, 'version.json and release.js versions must match');
assert.equal(latest.filename, releaseFilename, 'version.json and release.js filenames must match');
assert.equal(latest.sha256, releaseSha, 'version.json and release.js SHA-256 values must match');
assert.equal(latest.bytes, releaseBytes, 'version.json and release.js byte counts must match');
assert.equal(latest.url, '/shatranj' + releaseUrl, 'version.json URL must match the GitHub Pages deployment path');

const apkPath = 'download/latest.apk';
assert.ok(fs.existsSync(apkPath), 'latest Android package must exist');
const apk = fs.readFileSync(apkPath);
assert.equal(apk.length, releaseBytes, 'published APK byte size must match release metadata');
const sha = crypto.createHash('sha256').update(apk).digest('hex');
assert.equal(sha, releaseSha, 'published APK SHA-256 must match release metadata');

console.log('Sitewide release checks passed: shared design tokens, keyboard focus, mobile/reduced-motion rules, Service Worker version, offline shell, APK version/size/hash and GitHub Pages download path.');

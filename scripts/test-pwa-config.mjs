/* PWA configuration regression checks for the GitHub Pages project deployment. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.webmanifest'), 'utf8'));
const match = sw.match(/var SHELL = \[([\s\S]*?)\];/);
assert.ok(match, 'Service Worker must declare a static SHELL list');

const shell = Array.from(match[1].matchAll(/'([^']+)'/g), m => m[1]);
assert.ok(shell.length >= 40, 'offline shell should include the core application assets');
assert.equal(new Set(shell).size, shell.length, 'offline shell must not contain duplicate entries');
assert.ok(shell.includes('/lang/ar.json'), 'Arabic dictionary must be precached');
assert.ok(shell.includes('/lang/en.json'), 'English dictionary must be precached');
assert.ok(shell.includes('/api-bridge.js'), 'cross-origin API session bridge must be precached');
assert.ok(!shell.some(p => p.indexOf('/api/') === 0), 'API responses must never be precached');

for (const resource of shell) {
  if (/\.(?:css|js|png|jpe?g|webp|svg|ico|json|xml|pdf|mp3|mp4|webmanifest|wasm|woff2?)$/i.test(resource)) {
    const local = path.join(ROOT, resource.replace(/^\//, ''));
    assert.ok(fs.existsSync(local), 'precache resource must exist: ' + resource);
  }
}

const manifestURL = new URL('https://example.test/shatranj/manifest.webmanifest');
const expectedScope = new URL('./', manifestURL);
const actualScope = new URL(manifest.scope, manifestURL);
const startURL = new URL(manifest.start_url, manifestURL);
const appId = new URL(manifest.id, manifestURL);
assert.equal(actualScope.href, expectedScope.href, 'PWA scope must remain inside /shatranj/');
assert.ok(startURL.href.startsWith(expectedScope.href), 'PWA start_url must remain inside /shatranj/');
assert.ok(appId.href.startsWith(expectedScope.href), 'PWA id must remain inside /shatranj/');

for (const icon of manifest.icons || []) {
  const iconURL = new URL(icon.src, manifestURL);
  assert.ok(iconURL.href.startsWith(expectedScope.href), 'manifest icons must remain inside the project scope');
  const local = path.join(ROOT, new URL(icon.src, 'https://example.test/').pathname.replace(/^\//, ''));
  assert.ok(fs.existsSync(local), 'manifest icon must exist: ' + icon.src);
}
for (const shortcut of manifest.shortcuts || []) {
  const shortcutURL = new URL(shortcut.url, manifestURL);
  assert.ok(shortcutURL.href.startsWith(expectedScope.href), 'shortcut must remain inside the project scope: ' + shortcut.url);
}

/* سياسة ٢٥ ديسمبر ٢٠٢٥: مفيش service worker بيخدم طلبات — التحديث يظهر على طول.
   الـsw.js بقى بيمسح الكاشات ويلغي نفسه، فمفيش كاش يتخطاه ولا مسارات تتعامل معاه. */
assert.ok(sw.includes('registration.unregister()'), 'Service Worker must unregister itself');
assert.ok(!/addEventListener\(\s*['"]fetch['"]/.test(sw), 'Service Worker must not serve any request');

console.log('PWA regression checks passed: offline shell, duplicate detection, language dictionaries, manifest scope, icons, shortcuts, and network-only endpoints.');

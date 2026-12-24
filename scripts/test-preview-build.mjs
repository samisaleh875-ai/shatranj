import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve('preview-site');
assert.ok(fs.existsSync(root), 'preview-site must exist after the build');

const bridge = fs.readFileSync(path.join(root, 'api-bridge.js'), 'utf8');
assert.ok(bridge.includes("var API_ORIGIN = 'https://mawso3at-alshatranj.pages.dev';"), 'preview must preserve the separate API backend origin');
assert.ok(bridge.includes("url.pathname === '/api'"), 'bridge must recognize the API root');
assert.ok(bridge.includes("url.pathname.indexOf('/api/') === 0"), 'bridge must recognize API endpoints');

const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
assert.ok(sw.includes("'/api-bridge.js'"), 'offline shell must cache the API bridge');
assert.ok(!sw.includes("'/shatranj/api-bridge.js'"), 'Service Worker shell paths must not be double-prefixed');
assert.ok(sw.includes("var VERSION = 'sc-v378'"), 'Service Worker cache version must match site metadata');

const htmlFiles = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.isFile() && entry.name.endsWith('.html')) htmlFiles.push(full);
  }
}
walk(root);
assert.equal(htmlFiles.length, 510, 'all 510 HTML pages must be present');
for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  const firstScriptStart = html.indexOf('<script');
  const firstScriptEnd = firstScriptStart < 0 ? -1 : html.indexOf('>', firstScriptStart);
  const firstScript = firstScriptStart < 0 || firstScriptEnd < 0 ? '' : html.slice(firstScriptStart, firstScriptEnd + 1);
  assert.ok(firstScript.includes('/shatranj/api-bridge.js?v=1'), 'API bridge must be the first script in ' + path.relative(root, file));
}

const readme = fs.readFileSync(path.join(root, 'PREVIEW-README.txt'), 'utf8');
assert.ok(readme.includes('https://mawso3at-alshatranj.pages.dev'), 'preview README must document API backend');
assert.ok(readme.includes('not been deployed to the live site'), 'preview README must state that it is not live');
console.log('Preview integration checks passed: API origin, 510 early bridge injections, offline bridge caching, and service-worker path safety.');

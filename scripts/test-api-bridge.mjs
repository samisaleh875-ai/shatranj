/* Regression tests for cross-origin API routing and session credentials. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const source = fs.readFileSync(new URL('../api-bridge.js', import.meta.url), 'utf8');
const calls = [];
const window = {
  location: {
    origin: 'https://samisaleh875-ai.github.io',
    href: 'https://samisaleh875-ai.github.io/shatranj/'
  },
  fetch: (...args) => {
    calls.push(args);
    return Promise.resolve({ ok: true });
  }
};
vm.runInNewContext(source, { window, URL, Request });

await window.fetch('/api/me');
assert.equal(calls[0][0], 'https://mawso3at-alshatranj.pages.dev/api/me');
assert.equal(calls[0][1].credentials, 'include');

await window.fetch('/api/live/state?code=ABC', { method: 'GET', cache: 'no-store' });
assert.equal(calls[1][0], 'https://mawso3at-alshatranj.pages.dev/api/live/state?code=ABC');
assert.equal(calls[1][1].credentials, 'include');
assert.equal(calls[1][1].cache, 'no-store');

await window.fetch('https://mawso3at-alshatranj.pages.dev/api/live-board');
assert.equal(calls[2][0], 'https://mawso3at-alshatranj.pages.dev/api/live-board');
assert.equal(calls[2][1].credentials, 'include');

await window.fetch('/shatranj/app.js');
assert.equal(calls[3][0], '/shatranj/app.js');
assert.equal(calls[3][1], undefined);

await window.fetch('https://example.com/data.json');
assert.equal(calls[4][0], 'https://example.com/data.json');
assert.equal(calls[4][1], undefined);

const request = new Request('https://mawso3at-alshatranj.pages.dev/api/live/move', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ code: 'ABC' })
});
await window.fetch(request);
assert.equal(calls[5][0].url, 'https://mawso3at-alshatranj.pages.dev/api/live/move');
assert.equal(calls[5][1].credentials, 'include');

const output = path.join(process.cwd(), 'out');
if (fs.existsSync(output)) {
  assert.ok(fs.existsSync(path.join(output, 'api-bridge.js')), 'built API bridge must be present');
  const bridgeHtmlTag = '<script src="/shatranj/api-bridge.js"></script>';
  const htmlFiles = [];
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile() && entry.name.endsWith('.html')) htmlFiles.push(full);
    }
  }
  walk(output);
  const pagesWithHead = htmlFiles.filter(file => {
    const html = fs.readFileSync(file, 'utf8');
    return /<head\b/i.test(html) && !/<meta[^>]+name=["']robots["'][^>]+content=["'][^"']*noindex/i.test(html);
  });
  const pagesWithBridge = htmlFiles.filter(file => fs.readFileSync(file, 'utf8').includes(bridgeHtmlTag));
  assert.ok(pagesWithHead.length > 0, 'built site must contain indexable HTML head elements');
  assert.equal(pagesWithBridge.length, pagesWithHead.length, 'every indexable built HTML page with a head must load the API bridge');
  const builtSw = fs.readFileSync(path.join(output, 'sw.js'), 'utf8');
  assert.ok(builtSw.includes('/shatranj/api-bridge.js'), 'built Service Worker must precache the bridge within project scope');
}

console.log('API bridge tests passed: relative and absolute API routing, session credentials, non-API passthrough, Request bodies, and built-page injection.');

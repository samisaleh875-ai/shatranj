import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source = fs.readFileSync(new URL('../api-bridge.js', import.meta.url), 'utf8');
const calls = [];
const window = {
  location: { origin: 'https://samisaleh875-ai.github.io', href: 'https://samisaleh875-ai.github.io/shatranj/' },
  fetch: (...args) => { calls.push(args); return Promise.resolve({ ok: true }); }
};
vm.runInNewContext(source, { window, URL, Request });

await window.fetch('/api/me');
assert.equal(calls[0][0], 'https://mawso3at-alshatranj.pages.dev/api/me');
assert.equal(calls[0][1].credentials, 'include');

await window.fetch('/api/live/state?code=ABC', { method: 'GET', cache: 'no-store' });
assert.equal(calls[1][0], 'https://mawso3at-alshatranj.pages.dev/api/live/state?code=ABC');
assert.equal(calls[1][1].credentials, 'include');
assert.equal(calls[1][1].cache, 'no-store');

await window.fetch('/shatranj/app.js');
assert.equal(calls[2][0], '/shatranj/app.js');
assert.equal(calls[2][1], undefined);

await window.fetch('https://example.com/data.json');
assert.equal(calls[3][0], 'https://example.com/data.json');

const builder = fs.readFileSync(new URL('./build-github-pages-preview.mjs', import.meta.url), 'utf8');
const sw = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
assert.match(builder, /api-bridge\.js/);
assert.match(builder, /apiBridgePages/);
assert.ok(builder.includes("sub !== 'sw.js' && sub !== 'api-bridge.js'"));
assert.match(sw, /api-bridge\.js/);
console.log('API bridge routing, credential forwarding, and preview injection tests passed.');

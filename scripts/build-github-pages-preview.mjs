#!/usr/bin/env node
/* Build a GitHub Pages project-site preview without mutating source files. */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const OUT = path.resolve(ROOT, 'preview-site');
const PREFIX = '/shatranj';
const OLD_HOST = 'https://mawso3at-alshatranj.pages.dev';
const SKIP = new Set(['.git','node_modules','.github','preview-site']);
const TEXT = /\.(?:html?|css|mjs|cjs|js|json|webmanifest|xml|txt|svg)$/i;
let copied = 0, rewritten = 0, apiKept = 0, apiBridgePages = 0;

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

function walk(src, rel='') {
  for (const ent of fs.readdirSync(src, {withFileTypes:true})) {
    if (SKIP.has(ent.name)) continue;
    const full = path.join(src, ent.name);
    const sub = path.posix.join(rel, ent.name);
    if (ent.isDirectory()) {
      fs.mkdirSync(path.join(OUT, sub), {recursive:true});
      walk(full, sub);
      continue;
    }
    if (!ent.isFile()) continue;
    const dest = path.join(OUT, sub);
    fs.mkdirSync(path.dirname(dest), {recursive:true});
    if (!TEXT.test(ent.name)) {
      fs.copyFileSync(full,dest);
      copied++;
      continue;
    }

    let s = fs.readFileSync(full,'utf8');
    const before = s;

    // sw.js already applies BASE to its shell paths; api-bridge.js must keep its backend origin.
    if (sub !== 'sw.js' && sub !== 'api-bridge.js') {
      s = s.replaceAll(OLD_HOST, 'https://samisaleh875-ai.github.io' + PREFIX);
      // Prefix root-absolute local URLs in attributes, CSS url(), and quoted JS paths.
      s = s.replace(/(["'\x60])\/(?!\/)([^"'\x60\s]*)\1/g, (whole,q,tail) => {
        if (/^(?:api\/|enter\/|shatranj\/)/.test(tail)) {
          if (tail.startsWith('api/')) apiKept++;
          return whole;
        }
        if (!tail) return q + PREFIX + '/' + q;
        if (tail.startsWith('#')) return q + PREFIX + '/' + tail + q;
        return q + PREFIX + '/' + tail + q;
      });
      // Prefix the path inside JavaScript-generated lesson-feedback markup.
      s = s.replace(/href=(["'])\/feedback\?topic=lesson&lesson=/g, 'href=$1' + PREFIX + '/feedback?topic=lesson&lesson=');
      s = s.replace(/url\(\s*(['"]?)(\/(?!\/)[^)'"\s]+)\1\s*\)/g, (whole,q,p) => p.startsWith(PREFIX + '/') ? whole : 'url(' + q + PREFIX + p + q + ')');
    }

    // Load the API bridge synchronously at the start of every document head.
    if (ent.name.toLowerCase().endsWith('.html') && !s.includes(PREFIX + '/api-bridge.js')) {
      const bridgeTag = '<script src="' + PREFIX + '/api-bridge.js?v=1"></script>';
      const injected = s.replace(/<head\b[^>]*>/i, head => head + '\n    ' + bridgeTag);
      if (injected === s) throw new Error('Cannot inject API bridge: missing <head> in ' + sub);
      s = injected;
      apiBridgePages++;
    }
    if (s !== before) rewritten++;
    fs.writeFileSync(dest,s);
    copied++;
  }
}
walk(ROOT);
fs.writeFileSync(path.join(OUT,'PREVIEW-README.txt'), [
  'Shatranj experimental GitHub Pages preview',
  '',
  'Target: https://samisaleh875-ai.github.io/shatranj/',
  'API backend: https://mawso3at-alshatranj.pages.dev',
  'The API bridge is loaded before page scripts and forwards /api/* requests with credentials.',
  'The Service Worker caches the bridge as part of its offline shell.',
  '',
  'This is a review build. It has not been deployed to the live site.',
  'The backend domain and cross-site session behavior still require live browser verification.'
].join('\n') + '\n');
fs.writeFileSync(path.join(OUT,'preview-build-report.json'), JSON.stringify({
  deployment:'https://samisaleh875-ai.github.io/shatranj/',
  copiedFiles:copied, rewrittenTextFiles:rewritten, preservedApiReferences:apiKept,
  apiBridgePages, apiOrigin:'https://mawso3at-alshatranj.pages.dev',
  note:'Generated preview output only. Source files are unchanged. API endpoints remain external/backend dependencies and require live validation.'
},null,2)+'\n');
console.log(JSON.stringify({out:OUT,copiedFiles:copied,rewrittenTextFiles:rewritten,preservedApiReferences:apiKept,apiBridgePages},null,2));

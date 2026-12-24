/* Route and asset inventory for the experimental static site.
 * This is a source-tree audit, not a substitute for browser/network testing.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const htmlFiles = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.isFile() && entry.name.endsWith('.html')) htmlFiles.push(full);
  }
}
walk(ROOT);

const redirects = fs.existsSync(path.join(ROOT, '_redirects'))
  ? fs.readFileSync(path.join(ROOT, '_redirects'), 'utf8').split(/\r?\n/)
      .map(line => line.trim()).filter(line => line && !line.startsWith('#'))
      .map(line => line.split(/\s+/)[0])
  : [];

function existsLocal(urlPath, fromFile, kind) {
  let clean = urlPath.split(/[?#]/)[0];
  if (!clean || clean === '/') return true;
  try { clean = decodeURIComponent(clean); } catch { return false; }
  if (clean.includes('\\') || clean.split('/').includes('..')) return false;
  // GitHub Pages project sites are served beneath /shatranj/ even though
  // the repository source tree begins at the project root. Normalize that
  // deployment prefix before resolving root-absolute local references.
  if (clean.startsWith('/shatranj/')) clean = '/' + clean.slice('/shatranj/'.length);
  else if (clean === '/shatranj') clean = '/';
  const base = clean.startsWith('/')
    ? path.join(ROOT, clean.slice(1))
    : path.resolve(path.dirname(fromFile), clean);
  const candidates = kind === 'route'
    ? [base, base + '.html', path.join(base, 'index.html')]
    : [base];
  return candidates.some(p => {
    const rel = path.relative(ROOT, p);
    return !rel.startsWith('..') && fs.existsSync(p) && fs.statSync(p).isFile();
  });
}
function isRedirect(urlPath) {
  return redirects.some(rule => {
    if (rule === urlPath) return true;
    if (rule.endsWith('/*')) return urlPath.startsWith(rule.slice(0, -1));
    return false;
  });
}

const missingRoutes = [];
const missingAssets = [];
const missingDeploymentPrefix = [];
const backendApiReferences = [];
const missingPrefixByPath = new Map();
let links = 0, assets = 0, pagesWithMain = 0, pagesWithTitle = 0;
const langCounts = { ar: 0, en: 0, es: 0, other: 0 };
for (const file of htmlFiles) {
  const rel = path.relative(ROOT, file).replaceAll(path.sep, '/');
  const html = fs.readFileSync(file, 'utf8');
  if (/<main\b/i.test(html)) pagesWithMain++;
  if (/<title\b[^>]*>\s*[^<]/i.test(html)) pagesWithTitle++;
  const lang = rel.startsWith('en/') ? 'en' : rel.startsWith('es/') ? 'es' : rel.includes('/') ? 'other' : 'ar';
  langCounts[lang]++;
  for (const m of html.matchAll(/\b(href|src)\s*=\s*["']([^"'<>]+)["']/gi)) {
    const attr = m[1].toLowerCase(), value = m[2].trim();
    if (/^(?:https?:|mailto:|tel:|data:|javascript:|blob:|#|\/\/)/i.test(value)) continue;
    if (value.startsWith('{') || value.includes('${')) continue;
    if (value.startsWith('/api/')) {
      backendApiReferences.push({ page: rel, ref: value, attr });
      continue;
    }
    if (value.startsWith('/') && value !== '/shatranj' && !value.startsWith('/shatranj/')) {
      missingDeploymentPrefix.push({ page: rel, ref: value, attr });
      const key = value.split(/[?#]/)[0];
      const item = missingPrefixByPath.get(key) || { path: key, count: 0, examples: [] };
      item.count++;
      if (item.examples.length < 5 && !item.examples.includes(rel)) item.examples.push(rel);
      missingPrefixByPath.set(key, item);
      continue;
    }
    if (attr === 'href') {
      if (/\.(?:css|js|png|jpe?g|webp|svg|ico|json|xml|pdf|mp3|mp4|webmanifest|wasm|woff2?)(?:[?#]|$)/i.test(value)) {
        assets++;
        if (!existsLocal(value, file, 'asset')) missingAssets.push({ page: rel, ref: value });
      } else {
        links++;
        const routePath = value.startsWith('/') ? value : '/' + path.posix.normalize(path.posix.join(path.posix.dirname(rel), value));
        if (!existsLocal(value, file, 'route') && !isRedirect(routePath)) missingRoutes.push({ page: rel, ref: value });
      }
    } else {
      assets++;
      if (!existsLocal(value, file, 'asset')) missingAssets.push({ page: rel, ref: value });
    }
  }
}

const report = {
  generatedAt: new Date().toISOString(),
  scope: 'Experimental branch source tree only; no live HTTP or browser execution.',
  inventory: {
    htmlPages: htmlFiles.length,
    pagesWithMain,
    pagesWithTitle,
    languageBuckets: langCounts,
    localRouteReferences: links,
    localAssetReferences: assets
  },
  deployment: {
    missingProjectPrefixCount: missingDeploymentPrefix.length,
    missingProjectPrefixUniquePathCount: missingPrefixByPath.size,
    missingProjectPrefixByPath: [...missingPrefixByPath.values()].sort((x, y) => y.count - x.count),
    missingProjectPrefix: missingDeploymentPrefix.slice(0, 100)
  },
  backend: {
    apiReferenceCount: backendApiReferences.length,
    apiUniquePathCount: new Set(backendApiReferences.map(x => x.ref.split(/[?#]/)[0])).size,
    apiReferences: backendApiReferences.slice(0, 100)
  },
  unresolved: {
    routeCount: missingRoutes.length,
    assetCount: missingAssets.length,
    routes: missingRoutes.slice(0, 150),
    assets: missingAssets.slice(0, 150)
  },
  note: 'Unresolved references require manual review; dynamic routes and server-side redirects may be false positives.'
};
console.log(JSON.stringify(report, null, 2));
if (process.argv.includes('--strict') && (missingRoutes.length > 0 || missingAssets.length > 0 || missingDeploymentPrefix.length > 0)) {
  process.exitCode = 1;
}

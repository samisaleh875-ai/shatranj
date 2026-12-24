/* Audit the built GitHub Pages tree, not the source tree.
 * Absolute project URLs are rooted at /shatranj/ on GitHub Pages,
 * while the artifact directory itself is the project root.
 */
import fs from 'node:fs';
import path from 'node:path';

const PROJECT_PREFIX = '/shatranj';
const ROOT = fs.existsSync(path.join(process.cwd(), 'out'))
  ? path.join(process.cwd(), 'out')
  : process.cwd();
const htmlFiles = [];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.isFile() && entry.name.toLowerCase().endsWith('.html')) htmlFiles.push(full);
  }
}

function localPath(value) {
  let clean = value.split(/[?#]/)[0].trim();
  if (!clean) return '';
  try { clean = decodeURIComponent(clean); } catch { return null; }
  if (clean.includes('\\') || clean.split('/').includes('..')) return null;
  if (clean === PROJECT_PREFIX) clean = '/';
  else if (clean.startsWith(PROJECT_PREFIX + '/')) clean = clean.slice(PROJECT_PREFIX.length);
  return clean;
}

function candidatesFor(value, fromFile, kind) {
  const clean = localPath(value);
  if (clean === null) return [];
  if (!clean) return [fromFile];
  const base = clean.startsWith('/')
    ? path.join(ROOT, clean.slice(1))
    : path.resolve(path.dirname(fromFile), clean);
  const candidates = kind === 'route'
    ? (clean.endsWith('/')
        ? [path.join(base, 'index.html')]
        : [base, base + '.html', path.join(base, 'index.html')])
    : [base];
  return candidates.filter(p => {
    const rel = path.relative(ROOT, p);
    return rel !== '..' && !rel.startsWith('..' + path.sep) && !path.isAbsolute(rel);
  });
}

function existsLocal(value, fromFile, kind) {
  return candidatesFor(value, fromFile, kind).some(p => {
    try { return fs.statSync(p).isFile(); } catch { return false; }
  });
}

walk(ROOT);
const missingRoutes = [];
const missingAssets = [];
let routeRefs = 0, assetRefs = 0, pagesWithMain = 0, pagesWithTitle = 0;
const languageBuckets = { ar: 0, en: 0, es: 0, other: 0 };

for (const file of htmlFiles) {
  const rel = path.relative(ROOT, file).split(path.sep).join('/');
  const html = fs.readFileSync(file, 'utf8');
  if (/<main\b/i.test(html)) pagesWithMain++;
  if (/<title\b[^>]*>\s*[^<]/i.test(html)) pagesWithTitle++;
  const lang = rel.startsWith('en/') ? 'en' : rel.startsWith('es/') ? 'es' : rel.includes('/') ? 'other' : 'ar';
  languageBuckets[lang]++;

  for (const m of html.matchAll(/\b(href|src)\s*=\s*["']([^"'<>]+)["']/gi)) {
    const attr = m[1].toLowerCase();
    const value = m[2].trim();
    if (/^(?:https?:|mailto:|tel:|data:|javascript:|blob:|#|\/\/)/i.test(value)) continue;
    if (value.startsWith('{') || value.includes('\${')) continue;

    const isAsset = attr === 'src' ||
      /\.(?:css|js|png|jpe?g|webp|svg|ico|json|xml|pdf|mp3|mp4|webmanifest|wasm|woff2?)(?:[?#]|$)/i.test(value);
    if (isAsset) {
      assetRefs++;
      if (!existsLocal(value, file, 'asset')) missingAssets.push({ page: rel, ref: value });
    } else {
      routeRefs++;
      if (!existsLocal(value, file, 'route')) missingRoutes.push({ page: rel, ref: value });
    }
  }
}

const report = {
  generatedAt: new Date().toISOString(),
  scope: 'Built GitHub Pages artifact only; local reference resolution after removing /shatranj deployment prefix.',
  deploymentRoot: ROOT,
  inventory: {
    htmlPages: htmlFiles.length,
    pagesWithMain,
    pagesWithTitle,
    languageBuckets,
    localRouteReferences: routeRefs,
    localAssetReferences: assetRefs
  },
  unresolved: {
    routeCount: missingRoutes.length,
    assetCount: missingAssets.length,
    routes: missingRoutes.slice(0, 100),
    assets: missingAssets.slice(0, 100)
  },
  note: 'This is a static local-reference audit. Dynamic routes, fragment-only links, and runtime-generated assets are outside its scope.'
};
console.log(JSON.stringify(report, null, 2));
if (missingRoutes.length || missingAssets.length) {
  console.error('Route/asset audit failed: ' + missingRoutes.length + ' unresolved routes, ' + missingAssets.length + ' unresolved assets.');
  process.exitCode = 1;
}


#!/usr/bin/env node
/**
 * Static internationalisation and SEO-route audit.
 * Run: node scripts/audit-i18n.mjs
 * Use --strict to fail on known coverage or metadata gaps.
 */
import { readdir, readFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';

const ROOT = process.cwd();
const SITE_ORIGIN = 'https://mawso3at-alshatranj.pages.dev';
const ALLOWED_ORIGINS = new Set([SITE_ORIGIN, 'https://samisaleh875-ai.github.io']);
const LOCALES = ['ar', 'en', 'es'];
const EXCLUDED = new Set(['node_modules', '.git', '.wrangler']);
const INTENTIONAL_EMPTY_KEYS = new Set(['mt_note']);
const files = [];

async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.isDirectory() && EXCLUDED.has(entry.name)) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) await walk(full);
    else if (entry.isFile() && entry.name.endsWith('.html')) files.push(full);
  }
}

function routeFor(file) {
  const path = relative(ROOT, file).split(sep).join('/');
  for (const locale of ['en', 'es']) {
    if (path.startsWith(locale + '/')) return { locale, route: path.slice(locale.length + 1) };
  }
  return { locale: 'ar', route: path };
}

function attrs(tag) {
  const result = {};
  for (const match of tag.matchAll(/([a-zA-Z:-]+)\s*=\s*["']([^"']*)["']/g)) {
    result[match[1].toLowerCase()] = match[2];
  }
  return result;
}

function routeExists(urlValue, expectedLocale, pages) {
  let url;
  try { url = new URL(urlValue, SITE_ORIGIN); } catch { return false; }
  if (!ALLOWED_ORIGINS.has(url.origin)) return false;
  let path = decodeURIComponent(url.pathname);
  while (path.startsWith('/')) path = path.slice(1);
  if (url.origin === 'https://samisaleh875-ai.github.io' && path.startsWith('shatranj/')) path = path.slice('shatranj/'.length);
  else if (url.origin === 'https://samisaleh875-ai.github.io' && path === 'shatranj') path = '';
  let locale = 'ar';
  if (path.startsWith('en/')) { locale = 'en'; path = path.slice(3); }
  else if (path === 'en') { locale = 'en'; path = ''; }
  else if (path.startsWith('es/')) { locale = 'es'; path = path.slice(3); }
  else if (path === 'es') { locale = 'es'; path = ''; }
  if (expectedLocale && locale !== expectedLocale) return false;
  const candidates = path === ''
    ? ['index.html']
    : path.endsWith('/')
      ? [path + 'index.html']
      : path.endsWith('.html')
        ? [path]
        : [path + '.html', path + '/index.html'];
  return candidates.some(candidate => pages.get(locale).has(candidate));
}

function keysIn(html) {
  return [...html.matchAll(/(?:data-i18n(?:-aria|-ph)?|data-title-key|data-desc-key)=["']([^"']+)["']/g)].map(m => m[1]);
}

await walk(ROOT);

const dictionaries = {};
for (const locale of LOCALES) {
  try {
    dictionaries[locale] = JSON.parse(await readFile(join(ROOT, 'lang', locale + '.json'), 'utf8'));
  } catch (error) {
    dictionaries[locale] = {};
    process.stderr.write('Unable to read dictionary ' + locale + ': ' + error.message + '\n');
  }
}

const pages = new Map(LOCALES.map(locale => [locale, new Map()]));
const metadata = new Map();
const pageKeyGaps = [];

for (const file of files) {
  const source = await readFile(file, 'utf8');
  const item = routeFor(file);
  const relativePath = relative(ROOT, file).split(sep).join('/');
  const inlineKeys = [...new Set(keysIn(source).filter(key => !(key in dictionaries[item.locale])))];
  pages.get(item.locale).set(item.route, { file: relativePath, source, inlineKeys });
  const htmlTag = (source.match(/<html\b[^>]*>/i) || [''])[0];
  const declaredLang = attrs(htmlTag).lang || null;
  const metas = [...source.matchAll(/<meta\b[^>]*>/gi)].map(match => attrs(match[0]));
  const noindex = metas.some(meta => meta.name === 'robots' && /noindex/i.test(meta.content || ''));
  const links = [...source.matchAll(/<link\b[^>]*>/gi)].map(match => attrs(match[0]));
  const alternates = links.filter(link => link.rel === 'alternate' && link.hreflang && link.href);
  const canonical = links.find(link => link.rel === 'canonical' && link.href);
  metadata.set(relativePath, { locale: item.locale, route: item.route, lang: declaredLang, noindex, alternates, canonical });

}

// Page-specific data-i18n keys are often paired with translated text embedded
// directly in each locale's HTML. They are not shared dictionary keys, so this
// static audit records their presence but does not infer translation parity.
const inlinePageKeyAudit = {
  pagesWithInlineKeys: [...pages.values()].reduce((sum, localePages) =>
    sum + [...localePages.values()].filter(page => page.inlineKeys.length > 0).length, 0),
  uniqueInlineKeys: [...new Set([...pages.values()].flatMap(localePages =>
    [...localePages.values()].flatMap(page => page.inlineKeys)))].length,
  status: 'manual-review-required',
  note: 'Localized page text and JS-generated strings require human and runtime review.'
};

const arabicRoutes = [...pages.get('ar').keys()].sort();
const routeCoverage = {};
for (const locale of LOCALES) {
  const current = pages.get(locale);
  const missing = arabicRoutes.filter(route => !current.has(route));
  routeCoverage[locale] = {
    htmlPages: current.size,
    coveragePercent: locale === 'ar' ? 100 : Number(((arabicRoutes.length - missing.length) / Math.max(arabicRoutes.length, 1) * 100).toFixed(1)),
    missingCounterparts: missing
  };
}

const baseKeys = Object.keys(dictionaries.ar);
const dictionaryCoverage = {};
for (const locale of LOCALES) {
  const dict = dictionaries[locale];
  const emptyValues = Object.entries(dict)
    .filter(([, value]) => typeof value !== 'string' || value.trim() === '')
    .map(([key]) => key);
  const intentionalEmptyValues = emptyValues.filter(key => INTENTIONAL_EMPTY_KEYS.has(key));
  const unexpectedEmptyValues = emptyValues.filter(key => !INTENTIONAL_EMPTY_KEYS.has(key));
  dictionaryCoverage[locale] = {
    keys: Object.keys(dict).length,
    missingArabicKeys: baseKeys.filter(key => !(key in dict)),
    extraKeys: Object.keys(dict).filter(key => !(key in dictionaries.ar)),
    emptyValues,
    intentionalEmptyValues,
    unexpectedEmptyValues
  };
}

const htmlLangMissing = [];
const htmlLangMismatch = [];
const hreflangMissing = [];
const hreflangBroken = [];
const canonicalMissing = [];
const canonicalBroken = [];

for (const [file, meta] of metadata) {
  if (!meta.lang) htmlLangMissing.push(file);
  else if (meta.lang.toLowerCase().slice(0, 2) !== meta.locale) {
    htmlLangMismatch.push({ file, expected: meta.locale, actual: meta.lang });
  }
  const hasLocaleCounterpart = LOCALES.some(locale => locale !== meta.locale && pages.get(locale).has(meta.route));
  if (!meta.noindex && hasLocaleCounterpart && meta.alternates.length === 0) hreflangMissing.push(file);
  for (const alt of meta.alternates) {
    const expected = alt.hreflang === 'x-default' ? null : alt.hreflang.slice(0, 2);
    if (!routeExists(alt.href, expected, pages)) hreflangBroken.push({ file, hreflang: alt.hreflang, href: alt.href });
  }
  if (!meta.noindex && !meta.canonical) canonicalMissing.push(file);
  if (meta.canonical && !routeExists(meta.canonical.href, meta.locale, pages)) {
    canonicalBroken.push({ file, href: meta.canonical.href });
  }
}

const report = {
  generatedAt: new Date().toISOString(),
  scope: 'Static HTML route parity, shared dictionary keys, inline page-key inventory, HTML lang declarations, canonical routes and hreflang target routes. Translation quality, JS-generated strings and runtime behavior require separate review.',
  routeCoverage,
  dictionaryCoverage,
  pageKeyGaps: [],
  inlinePageKeyAudit,
  metadata: {
    publicHtmlPages: [...metadata.values()].filter(item => !item.noindex).length,
    missingHtmlLang: htmlLangMissing,
    htmlLangMismatch,
    missingHreflang: hreflangMissing,
    brokenHreflangTargets: hreflangBroken,
    missingCanonical: canonicalMissing,
    brokenCanonicalTargets: canonicalBroken
  }
};

process.stdout.write(JSON.stringify(report, null, 2) + String.fromCharCode(10));
const hasGaps =
  LOCALES.some(locale =>
    routeCoverage[locale].missingCounterparts.length ||
    dictionaryCoverage[locale].missingArabicKeys.length ||
    dictionaryCoverage[locale].unexpectedEmptyValues.length
  ) ||
  htmlLangMissing.length > 0 ||
  htmlLangMismatch.length > 0 ||
  hreflangMissing.length > 0 ||
  hreflangBroken.length > 0 ||
  canonicalMissing.length > 0 ||
  canonicalBroken.length > 0;
if (process.argv.includes('--strict') && hasGaps) process.exitCode = 1;

#!/usr/bin/env node
/**
 * Build-time promotion of the 48 new encyclopedia pages into the local search index.
 * Also normalizes their preview-only labels and keeps the six alternate lab copies
 * out of indexing and the sitemap. Run: node scripts/build-promoted-search-index.mjs out
 */
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(process.argv[2] || "out");
const promoted = [
  "achievements", "assessment-lab", "board-lab", "challenge-center", "chess-atlas",
  "chess-composition-studio", "chess-formats-atlas", "chess-history-atlas", "chess-rules",
  "command-center", "computer-chess-lab", "course-lab", "creator-studio", "data-audit",
  "endgame-atlas", "endgame-encyclopedia", "endgame-lab", "historical-games",
  "knowledge-graph", "knowledge", "learner-activity", "learner-dashboard",
  "learner-data-center", "learning-paths", "learning-toolkit", "live-arena",
  "model-games-atlas", "opening-encyclopedia", "opening-path", "opening-strategy-atlas",
  "personal-knowledge", "pgn-study", "player-dashboard", "practice-lab", "repertoire",
  "retrograde-analysis-lab", "revision-center", "strategy-atlas", "strategy-structures",
  "study-journal", "study-planner", "tactical-patterns", "tactics-atlas",
  "tournament-center", "tournament-prep-lab", "training", "worksheet-library",
  "world-champions"
];
const labSlugs = [
  "book-studio-lab", "coach-lab", "game-review-lab", "head-to-head-lab",
  "opening-trainer-lab", "search-lab", "preview-hub"
];
const replacements = [
  ["PRIVATE PREVIEW", "PRIVATE WORKSPACE"],
  ["معاينة موسوعة الشطرنج", "موسوعة الشطرنج"],
  ["معاينة الشطرنج", "موسوعة الشطرنج"],
  ["نسخة المعاينة المستقلة", "الموسوعة"],
  ["نسخة المعاينة", "الموسوعة"],
  ["النسخة التجريبية", "الموسوعة"],
  ["وحدة تجريبية محلية", "وحدة محلية"],
  ["أداة تجريبية", "أداة تدريبية"],
  ["العودة إلى المعاينة", "العودة إلى الموسوعة"],
  ["نسخة تجريبية مستقلة", "وحدة مستقلة"],
  ["نسخة تجريبية", "وحدة تعليمية"],
  ["نسخة معاينة", "وحدة تعليمية"],
  ["مساحة المعاينة", "المساحة التعليمية"],
  ["واجهة المعاينة", "واجهة الموسوعة"],
  ["بوابة المعاينة", "بوابة الموسوعة"],
  ["العودة للمعاينة", "العودة للموسوعة"],
  ["معاينة مستقلة", "وحدة مستقلة"],
  ["المعاينة المستقلة", "الوحدة المستقلة"],
  ["ضمن المعاينة", "ضمن الموسوعة"],
  ["ملفات المعاينة", "ملفات الموسوعة"],
  ["بيانات المعاينة", "بيانات الموسوعة"],
  ["في هذه المعاينة", "على هذا الجهاز"],
  ["علامات محفوظة محليًا على جهازك في هذه المعاينة.", "علامات محفوظة محليًا على جهازك."],
  ["المسارات الستة الحالية تمثل محتوى الدروس المؤلف في نسخة المعاينة.", "المسارات الستة الحالية تمثل محتوى الدروس المؤلف في الموسوعة."],
  ["كل علاقة هنا مستخرجة من معرّفات موجودة في ملفات المعاينة.", "كل علاقة هنا مستخرجة من معرّفات موجودة في ملفات الموسوعة."],
  ["مكتبة دروس أصلية قابلة للمراجعة والتطوير ضمن نسخة معاينة موسوعة الشطرنج.", "مكتبة دروس أصلية قابلة للمراجعة والتطوير ضمن موسوعة الشطرنج."],
  ["أداة دراسة مستقلة ضمن نسخة المعاينة", "أداة دراسة مستقلة ضمن الموسوعة"],
  ["مادة تعليمية أصلية ضمن نسخة المعاينة المستقلة", "مادة تعليمية أصلية ضمن الموسوعة"],
  ["أُعدّ المحتوى للمعاينة المستقلة", "أُعدّ المحتوى التعليمي للموسوعة"],
  ["لا يغيّر الموقع المنشور ولا يرسل بيانات المتعلّم إلى خادم.", "لا يغيّر ملفات الموسوعة ولا يرسل بيانات المتعلّم إلى خادم."],
  ["لا يغيّر الموقع المنشور", "لا يغيّر ملفات الموسوعة"],
  ["لا يغير الموقع المنشور", "لا يغيّر ملفات الموسوعة"],
  ["لا تعدّل الموقع المنشور", "لا تعدّل ملفات الموسوعة"],
  ["لا تنشر أو تعدّل الموقع الأساسي", "لا تنشر تغييرات تلقائيًا على ملفات الموسوعة"],
  ["مركز قيادة تجريبي", "مركز القيادة"],
  ["مركز تجريبي محلي", "مركز محلي"],
  ["أطلس معرفي تجريبي مستقل", "أطلس معرفي مستقل"],
  ["نسخة مستقلة للمراجعة", "وحدة مستقلة للمراجعة"],
  ["SHAT-PRV-001", "موسوعة الشطرنج"],
  ["PREVIEW", "LIVE MODULE"]
];

function decodeEntities(value) {
  return String(value || "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#(\d+);/g, (_, n) => {
      const code = Number(n);
      return code >= 0 && code <= 0x10ffff ? String.fromCodePoint(code) : " ";
    })
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => {
      const code = parseInt(n, 16);
      return code >= 0 && code <= 0x10ffff ? String.fromCodePoint(code) : " ";
    });
}

function stripMarkup(value) {
  return decodeEntities(String(value || "")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<(script|style|noscript|template|svg)\b[\s\S]*?<\/\1\s*>/gi, " ")
    .replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

function cleanLabels(html) {
  for (const [from, to] of replacements) html = html.split(from).join(to);
  return html
    .replace(/<meta\b[^>]*name=["']preview-id["'][^>]*>\s*/gi, "")
    .replace(/<meta\b[^>]*name=["']robots["'][^>]*>\s*/gi, "");
}

function ensureNoindex(html) {
  html = html.replace(/<meta\b[^>]*name=["']robots["'][^>]*>\s*/gi, "");
  return html.replace(/<head\b[^>]*>/i, match =>
    match + '\n<meta name="robots" content="noindex,nofollow">');
}

function attributes(tag) {
  const out = {};
  for (const match of tag.matchAll(/([a-zA-Z:-]+)\s*=\s*["']([^"']*)["']/g)) {
    out[match[1].toLowerCase()] = decodeEntities(match[2]);
  }
  return out;
}

function metaDescription(html) {
  for (const match of html.matchAll(/<meta\b[^>]*>/gi)) {
    const attrs = attributes(match[0]);
    if (attrs.name?.toLowerCase() === "description") return attrs.content || "";
  }
  return "";
}

const indexPath = path.join(root, "search-index.js");
if (!fs.existsSync(indexPath)) throw new Error("search-index.js is missing from build output.");
const indexSource = fs.readFileSync(indexPath, "utf8");
const match = indexSource.match(/window\.SEARCH_INDEX\s*=\s*(\[[\s\S]*\])\s*;?\s*$/);
if (!match) throw new Error("Could not parse window.SEARCH_INDEX in search-index.js.");
let index = JSON.parse(match[1]);
const existing = new Set(index.map(item => item.u));
let added = 0;

for (const slug of promoted) {
  const file = path.join(root, slug + ".html");
  if (!fs.existsSync(file)) throw new Error("Promoted page missing: " + slug + ".html");
  let html = cleanLabels(fs.readFileSync(file, "utf8"));
  html = html.replace(/<meta\b[^>]*name=["']robots["'][^>]*>\s*/gi, "");
  fs.writeFileSync(file, html, "utf8");

  const url = "/shatranj/" + slug;
  if (existing.has(url)) continue;
  const titleMatch = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  const h1Match = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
  const title = stripMarkup(titleMatch?.[1]) || slug.replace(/-/g, " ");
  const heading = stripMarkup(h1Match?.[1]) || title;
  const mainMatch = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  const bodyMatch = html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i);
  const visible = stripMarkup(mainMatch?.[1] || bodyMatch?.[1] || html);
  const description = stripMarkup(metaDescription(html));
  const snippet = [description, visible].filter(Boolean).join(" ").slice(0, 1800);
  index.push({ u: url, t: title, h: heading, x: snippet });
  existing.add(url);
  added++;
}

for (const slug of labSlugs) {
  const file = path.join(root, slug + ".html");
  if (!fs.existsSync(file)) continue;
  const html = ensureNoindex(cleanLabels(fs.readFileSync(file, "utf8")));
  fs.writeFileSync(file, html, "utf8");
  index = index.filter(item => item.u !== "/" + slug && item.u !== "/shatranj/" + slug);
}

const sitemapPath = path.join(root, "sitemap.xml");
if (!fs.existsSync(sitemapPath)) throw new Error("sitemap.xml is missing from build output.");
let sitemap = fs.readFileSync(sitemapPath, "utf8");
const blocks = [...sitemap.matchAll(/<url\b[^>]*>[\s\S]*?<\/url>/g)];
const excludedPaths = new Set(labSlugs.map(slug => "/shatranj/" + slug));
const keptBlocks = blocks.filter(block => {
  const loc = block[0].match(/<loc>([^<]+)<\/loc>/i)?.[1];
  if (!loc) return true;
  try {
    const pathname = new URL(loc).pathname.replace(/\/$/, "");
    return !excludedPaths.has(pathname);
  } catch {
    return true;
  }
});
if (blocks.length && keptBlocks.length !== blocks.length) {
  const first = blocks[0].index;
  const last = blocks[blocks.length - 1];
  const end = last.index + last[0].length;
  sitemap = sitemap.slice(0, first) + keptBlocks.map(block => block[0]).join("\n") + sitemap.slice(end);
  fs.writeFileSync(sitemapPath, sitemap, "utf8");
}

const sitemapPaths = new Set(
  [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(item => {
    try { return new URL(item[1]).pathname.replace(/\/$/, ""); } catch { return ""; }
  })
);
for (const slug of promoted) {
  if (!sitemapPaths.has("/shatranj/" + slug)) {
    throw new Error("Promoted page is missing from sitemap.xml: " + slug);
  }
}

fs.writeFileSync(indexPath, "window.SEARCH_INDEX=" + JSON.stringify(index) + ";\n", "utf8");
console.log(JSON.stringify({
  promotedPages: promoted.length,
  searchEntriesAdded: added,
  searchIndexEntries: index.length,
  labPagesNoindex: labSlugs.filter(slug => fs.existsSync(path.join(root, slug + ".html"))).length,
  sitemapEntriesBefore: blocks.length,
  sitemapEntriesAfter: keptBlocks.length
}, null, 2));

#!/usr/bin/env node
// Full Art Hunter Reviews — static site generator.
// Usage: node build.mjs   (writes ./dist)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import { SITE, CATEGORIES } from './src/site.mjs';
import * as R from './src/render.mjs';
import { guides as rawGuides } from './src/content/index.mjs';
import { news } from './src/news.mjs';
import { pages } from './src/pages.mjs';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(ROOT, 'dist');
const SRC_ASSETS = path.join(ROOT, 'src/assets');

function rmrf(p) { fs.rmSync(p, { recursive: true, force: true }); }
function mkdirp(p) { fs.mkdirSync(p, { recursive: true }); }
function write(rel, content) {
  const p = path.join(DIST, rel);
  mkdirp(path.dirname(p));
  fs.writeFileSync(p, content);
  return p;
}

rmrf(DIST);
mkdirp(DIST);

// ---- affiliate config ------------------------------------------------------
const cfgPath = path.join(ROOT, 'affiliate.config.json');
let cfg = { amazon_tag: '', ebay_campid: '', tcgplayer_pid: '', tcgplayer_link_template: '', topps_impact_id: '', topps_url_template: '' };
if (fs.existsSync(cfgPath)) {
  cfg = { ...cfg, ...JSON.parse(fs.readFileSync(cfgPath, 'utf8')) };
} else {
  fs.writeFileSync(cfgPath, JSON.stringify(cfg, null, 2) + '\n');
}

// ---- assemble guides -------------------------------------------------------
const guides = rawGuides.map((g) => ({ ...g, _cfg: cfg })).sort((a, b) => (a.order || 99) - (b.order || 99));

// sanity: unique slugs
const seen = new Set();
for (const g of guides) {
  if (seen.has(g.slug)) throw new Error('Duplicate slug: ' + g.slug);
  seen.add(g.slug);
}

// ---- OG images (Python/PIL) ------------------------------------------------
const ogDir = path.join(SRC_ASSETS, 'img/og');
mkdirp(ogDir);
const manifestPath = path.join(ROOT, '.og-manifest.json');
const manifest = [
  { file: 'home.png', kicker: 'REVIEWS & GUIDES · DEC 2026', title: 'The right sleeve, binder and holder for your best pulls.', sub: 'Independent trading card supply guides for TCG and sports cards · specs compared, prices checked' },
  { file: 'guides.png', kicker: 'ALL BUYING GUIDES', title: 'Every guide, sorted by category.', sub: `${guides.length} in-depth guides · TCG and sports card supplies — sleeves, binders, holders, storage, grading, play` },
  { file: 'news.png', kicker: 'NEWS DESK', title: 'Card news, dated and sourced.', sub: `${news.length} recent stories · grading data, industry announcements and market numbers` },
  ...news.map((n) => ({ file: `news-${n.slug}.png`, kicker: `NEWS · ${(n.category || 'News').toUpperCase()}`, title: n.ogTitle || n.titleShort, sub: n.ogSub || n.dek })),
  ...guides.map((g) => ({ file: `${g.slug}.png`, kicker: (CATEGORIES.find((c) => c.key === g.category) || {}).label?.toUpperCase() || 'GUIDE', title: g.titleShort, sub: g.ogSub || g.dek })),
];
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
try {
  // Vercel's build image does not ship Pillow: skip here; the generated PNGs in src/assets/img/og are committed.
  if (process.env.VERCEL === '1' || process.argv.includes('--no-og')) {
    console.log('OG image generation skipped (VERCEL=1 or --no-og) — using committed PNGs in src/assets/img/og');
  } else {
    execFileSync('python3', [path.join(ROOT, 'scripts/og_images.py'), manifestPath, ogDir], { stdio: 'inherit' });
  }
} catch (e) {
  console.warn('OG image generation skipped/failed (using existing PNGs):', e.message);
} finally {
  rmrf(manifestPath);
}

// ---- copy assets -----------------------------------------------------------
function copyDir(src, dst) {
  mkdirp(dst);
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name), d = path.join(dst, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}
copyDir(path.join(SRC_ASSETS, 'fonts'), path.join(DIST, 'assets/fonts'));
copyDir(path.join(SRC_ASSETS, 'img'), path.join(DIST, 'assets/img'));
const missingOg = [];
for (const g of guides) {
  const og = path.join(SRC_ASSETS, 'img/og', `${g.slug}.png`);
  if (!fs.existsSync(og)) missingOg.push(`Missing OG image for ${g.slug}: ${og}`);
}
for (const n of news) {
  const og = path.join(SRC_ASSETS, 'img/og', `news-${n.slug}.png`);
  if (!fs.existsSync(og)) missingOg.push(`Missing OG image for news/${n.slug}: ${og}`);
}
if (!fs.existsSync(path.join(SRC_ASSETS, 'img/og/news.png'))) missingOg.push('Missing OG image for news hub: news.png');
mkdirp(path.join(DIST, 'assets/css'));
mkdirp(path.join(DIST, 'assets/js'));
fs.copyFileSync(path.join(ROOT, 'src/styles.css'), path.join(DIST, 'assets/css/site.css'));
fs.copyFileSync(path.join(ROOT, 'src/site.js'), path.join(DIST, 'assets/js/site.js'));

// ---- pages -----------------------------------------------------------------
write('index.html', R.homePage(guides, news));
write('guides/index.html', R.guidesHub(guides));
for (const g of guides) write(`guides/${g.slug}/index.html`, R.articlePage(g, guides));
write('news/index.html', R.newsHub(news, guides));
for (const n of news) write(`news/${n.slug}/index.html`, R.newsArticle(n, news, guides));

for (const pg of pages) {
  write(`${pg.slug}/index.html`, R.prosePage(pg));
}
write('404.html', R.notFoundPage());
write('sitemap.xml', R.sitemapXml(guides, news));
write('robots.txt', R.robotsTxt());
write('feed.xml', R.feedXml(guides, news));

// ---- validation ------------------------------------------------------------
const problems = [...missingOg];
const korean = /[\uAC00-\uD7A3\u1100-\u11FF\u3130-\u318F]/;
const personal = [/지노/, /yunitop/i, /DESIGNGAGE/i, /designgage/i, /jino96/i, /010-?8931/i, /yunitop30/i, /yunitop@gmail/i, /Goodpick8/i];
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
const files = walk(DIST).filter((f) => /\.(html|xml|txt|css|js|json)$/.test(f));
for (const f of files) {
  const txt = fs.readFileSync(f, 'utf8');
  const rel = path.relative(DIST, f);
  if (rel.endsWith('.html') || rel.endsWith('.xml')) {
    if (korean.test(txt)) problems.push(`Hangul found in ${rel}`);
    for (const re of personal) if (re.test(txt)) problems.push(`Personal-info pattern ${re} in ${rel}`);
    if (!rel.endsWith('.html') || rel === '404.html') continue;
    if (!txt.includes('rel="canonical"')) problems.push(`No canonical in ${rel}`);
  }
  if (rel.endsWith('.html')) {
    // JSON-LD parse
    const m = [...txt.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
    for (const x of m) { try { JSON.parse(x[1]); } catch (e) { problems.push(`Bad JSON-LD in ${rel}: ${e.message}`); } }
  }
}

console.log(`\nBuilt ${files.length} files into dist/`);
console.log('\nGuides:');
let totalWords = 0;
for (const g of guides) {
  const w = R.guideWords(g);
  totalWords += w;
  const flag = w < 1350 ? '  <-- SHORT' : '';
  console.log(`  ${String(w).padStart(5)} w · ${R.readingTime(g)} min · ${g.slug}${flag}`);
}
console.log(`  total ${totalWords} words across ${guides.length} guides`);
console.log(`  affiliate config: amazon_tag=${cfg.amazon_tag ? 'set' : 'empty'} ebay_campid=${cfg.ebay_campid ? 'set' : 'empty'} tcgplayer_pid=${cfg.tcgplayer_pid ? 'set' : 'empty'} topps_impact_id=${cfg.topps_impact_id ? 'set' : 'empty'} topps_url_template=${cfg.topps_url_template ? 'set' : 'empty'}`);
if (problems.length) {
  console.log('\nPROBLEMS:');
  for (const p of problems) console.log('  - ' + p);
  process.exitCode = 1;
} else {
  console.log('\nValidation: OK (no Hangul, no personal-info patterns, canonical on every page, JSON-LD parses)');
}

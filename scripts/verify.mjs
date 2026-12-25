// Full Art Hunter Reviews — local/live verification with Playwright (headless Chromium).
// Usage:
//   node scripts/verify.mjs                      → serves ./dist locally and checks it
//   node scripts/verify.mjs --url https://...    → checks the live site
//   node scripts/verify.mjs --shots <dir>        → screenshot output directory
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire('/workspace/.tools/pw/package.json');
const { chromium } = require('playwright-core');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const EXE = '/workspace/.tools/pw-browsers/chromium_headless_shell-1260/chrome-headless-shell-linux64/chrome-headless-shell';
const argv = process.argv.slice(2);
const arg = (n) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : null; };
const LIVE = arg('--url');
const SHOTS = arg('--shots') || path.join(ROOT, '.shots');
fs.mkdirSync(SHOTS, { recursive: true });

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain' };

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let p = decodeURIComponent(req.url.split('?')[0]);
      // Vercel Web Analytics script is served by the Vercel edge in production; stub it locally so the page loads cleanly.
      if (p === '/_vercel/insights/script.js') {
        res.writeHead(200, { 'content-type': 'text/javascript; charset=utf-8' });
        res.end('/* local stub: Vercel Web Analytics script (served by Vercel in production) */\n');
        return;
      }
      let file = path.join(DIST, p);
      if (p.endsWith('/')) file = path.join(file, 'index.html');
      if (!fs.existsSync(file) && fs.existsSync(file + '/index.html')) file = path.join(file, 'index.html');
      if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
        res.writeHead(404, { 'content-type': 'text/html; charset=utf-8' });
        res.end(fs.existsSync(path.join(DIST, '404.html')) ? fs.readFileSync(path.join(DIST, '404.html')) : 'not found');
        return;
      }
      res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream' });
      fs.createReadStream(file).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, base: `http://127.0.0.1:${server.address().port}` }));
  });
}

const results = { checks: [], errors: [], pages: [], links: {} };
let pass = 0, fail = 0;
function check(name, cond, detail = '') {
  if (cond) { pass++; results.checks.push({ ok: true, name }); }
  else { fail++; results.errors.push({ name, detail }); results.checks.push({ ok: false, name, detail }); }
}

const local = LIVE ? null : await startServer();
const BASE = LIVE ? LIVE.replace(/\/$/, '') : local.base;

// Discover guide and news URLs from sitemap / local content
let guidePaths = [];
let newsPaths = [];
if (!LIVE) {
  const { guides } = await import(path.join(ROOT, 'src/content/index.mjs'));
  const { news } = await import(path.join(ROOT, 'src/news.mjs'));
  guidePaths = guides.map((g) => `/guides/${g.slug}/`);
  newsPaths = news.map((n) => `/news/${n.slug}/`);
} else {
  const sm = await (await fetch(BASE + '/sitemap.xml')).text();
  const paths = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  guidePaths = paths.filter((p) => p.startsWith('/guides/') && p !== '/guides/');
  newsPaths = paths.filter((p) => p.startsWith('/news/') && p !== '/news/');
}

const staticPaths = ['/', '/guides/', '/news/', '/how-we-research/', '/about/', '/affiliate-disclosure/', '/privacy/', '/404.html', '/sitemap.xml', '/robots.txt', '/feed.xml'];
const SITE_URL = 'https://fullarthunter-reviews.vercel.app';

// ---------- HTTP status checks ----------
for (const p of [...staticPaths, ...guidePaths, ...newsPaths]) {
  try {
    const r = await fetch(BASE + p, { redirect: 'follow' });
    check(`HTTP 200 ${p}`, r.status === 200, `got ${r.status}`);
  } catch (e) { check(`HTTP ${p}`, false, e.message); }
}
// unknown routes must return 404 using the 404 page
for (const nf of ['/this-page-does-not-exist-fah/', '/guides/nope/']) {
  try {
    const r = await fetch(BASE + nf, { redirect: 'manual' });
    const txt = await r.text();
    check(`unknown route 404 ${nf}`, r.status === 404, `got ${r.status}`);
    if (LIVE) check(`404 page content ${nf}`, txt.includes("That card isn't in this binder"), 'custom 404 missing');
  } catch (e) { check(`unknown route ${nf}`, false, e.message); }
}

const browser = await chromium.launch({
  executablePath: EXE, headless: true, args: ['--no-sandbox', '--font-render-hinting=none'],
  env: { ...process.env, LD_LIBRARY_PATH: `/workspace/.tools/sysroot/usr/lib/x86_64-linux-gnu:${process.env.LD_LIBRARY_PATH || ''}` },
});
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const consoleErrors = [];
page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(`${page.url()} :: ${m.text()}`); });
page.on('pageerror', (e) => consoleErrors.push(`${page.url()} :: pageerror ${e.message}`));

const allPaths = [...staticPaths.filter((p) => p.endsWith('/') || p.endsWith('.html')), ...guidePaths, ...newsPaths];

// ---------- render checks ----------
const internalLinks = new Set();
for (const p of allPaths) {
  if (p === '/404.html') continue;
  consoleErrors.length = 0;
  const resp = await page.goto(BASE + p, { waitUntil: 'load' });
  const info = await page.evaluate(() => ({
    title: document.title,
    h1: document.querySelectorAll('h1').length,
    canonical: document.querySelector('link[rel=canonical]')?.href || '',
    robots: document.querySelector('meta[name=robots]')?.content || '',
    desc: document.querySelector('meta[name=description]')?.content || '',
    ogImage: document.querySelector('meta[property="og:image"]')?.content || '',
    jsonLd: [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => { try { return JSON.parse(s.textContent); } catch (e) { return null; } }),
    lang: document.documentElement.lang,
    text: document.body.innerText,
    scrollW: document.documentElement.scrollWidth,
    clientW: document.documentElement.clientWidth,
    links: [...document.querySelectorAll('a[href]')].map((a) => ({ href: a.href, rel: a.rel, target: a.target, inSources: !!a.closest('.sources') })),
    imgsNoAlt: [...document.querySelectorAll('img:not([alt])')].length,
  }));
  const isArticle = p.startsWith('/guides/') && p !== '/guides/';
  const isNews = p.startsWith('/news/') && p !== '/news/';
  check(`title present ${p}`, info.title && info.title.length <= 70, info.title);
  check(`h1 single ${p}`, info.h1 === 1, `h1=${info.h1}`);
  check(`canonical ${p}`, info.canonical === SITE_URL + p, `${info.canonical} !== ${SITE_URL + p}`);
  check(`robots index ${p}`, info.robots === 'index, follow', info.robots);
  check(`desc present ${p}`, info.desc.length > 50, `${info.desc.length} chars`);
  check(`json-ld parses ${p}`, info.jsonLd.length > 0 && info.jsonLd.every(Boolean));
  check(`lang=en ${p}`, info.lang === 'en');
  check(`no broken images alt ${p}`, info.imgsNoAlt === 0);
  check(`desktop no h-overflow ${p}`, info.scrollW <= info.clientW + 1, `${info.scrollW} > ${info.clientW}`);
  check(`console errors 0 ${p}`, consoleErrors.length === 0, consoleErrors.join(' | '));
  // honesty: no fabricated hands-on claims
  check(`no hands-on claim ${p}`, !/\b(we|i)(’|')?ve? (physically )?tested\b|\bwe tested\b|\bour (testing|hands-on)\b|\bi tested\b/i.test(info.text), 'found a testing claim');
  // Hangul check
  check(`no Hangul ${p}`, !/[\uAC00-\uD7A3]/.test(info.text));
  if (isArticle) {
    check(`article JSON-LD Article ${p}`, info.jsonLd.some((j) => j['@graph']?.some((x) => x['@type'] === 'Article')));
    check(`FAQPage JSON-LD ${p}`, info.jsonLd.some((j) => j['@graph']?.some((x) => x['@type'] === 'FAQPage')));
    check(`Breadcrumb JSON-LD ${p}`, info.jsonLd.some((j) => j['@graph']?.some((x) => x['@type'] === 'BreadcrumbList')));
    const aff = info.links.filter((l) => !l.inSources && /amazon\.com|ebay\.com|tcgplayer\.com|topps\.com/.test(l.href));
    check(`affiliate links present ${p}`, aff.length >= 8, `${aff.length} links`);
    check(`affiliate links rel=sponsored ... ${p}`, aff.length > 0 && aff.every((l) => /sponsored/.test(l.rel) && /nofollow/.test(l.rel) && /noopener/.test(l.rel) && l.target === '_blank'), aff.slice(0, 2).map((l) => l.rel).join('; '));
    check(`affiliate disclosure text ${p}`, info.text.includes('We earn a commission if you buy through links on this page, at no extra cost to you.'));
    check(`no tag on amazon links until configured ${p}`, aff.filter((l) => /amazon\.com/.test(l.href)).every((l) => !/[?&]tag=/.test(l.href)));
    check(`no topps tracking until configured ${p}`, aff.filter((l) => /topps\.com/.test(l.href)).every((l) => !/irclickid|sjv\.io|impact-ids|aff_id/i.test(l.href)));
    for (const k of ['Our picks at a glance', 'How we picked', 'What to look for', 'Frequently asked questions', 'Other good options', 'Sources', 'Why you can trust us', 'Specs compared']) {
      check(`section "${k}" ${p}`, info.text.includes(k));
    }
  }
  if (isNews) {
    check(`news NewsArticle JSON-LD ${p}`, info.jsonLd.some((j) => j['@graph']?.some((x) => x['@type'] === 'NewsArticle')));
    check(`news Breadcrumb JSON-LD ${p}`, info.jsonLd.some((j) => j['@graph']?.some((x) => x['@type'] === 'BreadcrumbList')));
    check(`news date shown ${p}`, /Published Dec \d+, 2026/.test(info.text), 'published date missing');
    check(`news sources section ${p}`, info.text.includes('Sources') && info.text.includes('Sources checked Dec 25, 2026'));
    const srcLinks = info.links.filter((l) => l.inSources && /^https?:/.test(l.href));
    check(`news source links >= 2 ${p}`, srcLinks.length >= 2, `${srcLinks.length} source links`);
    check(`news no affiliate links ${p}`, info.links.filter((l) => /amazon\.com|ebay\.com\/sch|tcgplayer\.com\/search|topps\.com\/catalogsearch/.test(l.href)).length === 0, 'affiliate link found on news page');
  }
  for (const l of info.links) {
    if (l.href.startsWith(BASE)) { const u = new URL(l.href); internalLinks.add(u.pathname); }
  }
  results.pages.push({ path: p, title: info.title, words: info.text.split(/\s+/).length });
}

// ---------- analytics (Vercel Web Analytics) checks ----------
if (LIVE) {
  try {
    const r = await fetch(BASE + '/_vercel/insights/script.js', { redirect: 'follow' });
    const body = await r.text();
    check('live analytics script 200', r.status === 200 && /javascript/.test(r.headers.get('content-type') || ''), `status ${r.status} type ${r.headers.get('content-type')}`);
    check('live analytics script is real (not our stub)', !body.includes('local stub') && body.length > 100, `${body.length} chars`);
  } catch (e) { check('live analytics script', false, e.message); }
}
{
  const html = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
  check('analytics snippet in layout', html.includes('/_vercel/insights/script.js') && html.includes('window.vaq'));
  const thirdParty = /google-analytics\.com|googletagmanager\.com|plausible\.io|umami\.is|matomo|clarity\.ms|hotjar\.com|facebook\.net\/tr|doubleclick\.net|segment\.(io|com)/i;
  const pagesWith = allPaths.filter((p) => !p.endsWith('.html') && !p.endsWith('/') ? false : !fs.readFileSync(path.join(DIST, p === '/' ? 'index.html' : p.endsWith('/') ? p + 'index.html' : p), 'utf8').includes('/_vercel/insights/script.js'));
  check('analytics on every page', pagesWith.length === 0, pagesWith.join(', '));
  const trackerHits = allPaths.filter((p) => thirdParty.test(fs.readFileSync(path.join(DIST, p === '/' ? 'index.html' : p.endsWith('/') ? p + 'index.html' : p), 'utf8')));
  check('no third-party tracker scripts', trackerHits.length === 0, trackerHits.join(', '));
  // policy text stays in sync with what the site loads
  const privacy = fs.readFileSync(path.join(DIST, 'privacy/index.html'), 'utf8');
  check('privacy mentions Vercel Web Analytics', /Vercel Web Analytics/.test(privacy));
  check('privacy does not claim "no analytics"', !/no analytics/i.test(privacy), 'stale "no analytics" claim');
}

// ---------- crawl internal links ----------
for (const lp of internalLinks) {
  if (lp.startsWith('/assets/')) continue;
  const r = await fetch(BASE + lp, { redirect: 'follow' });
  results.links[lp] = r.status;
  check(`internal link 200 ${lp}`, r.status === 200, `status ${r.status}`);
}

// ---------- mobile checks (390x844) ----------
const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const mp = await mctx.newPage();
const mErrors = [];
mp.on('console', (m) => { if (m.type() === 'error') mErrors.push(`${mp.url()} :: ${m.text()}`); });
for (const p of ['/', '/guides/', '/news/', ...guidePaths, ...newsPaths, '/how-we-research/']) {
  mErrors.length = 0;
  await mp.goto(BASE + p, { waitUntil: 'load' });
  const m = await mp.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, wide: [...document.querySelectorAll('body *')].filter((el) => el.getBoundingClientRect().right > document.documentElement.clientWidth + 1 && getComputedStyle(el).position !== 'fixed').slice(0, 5).map((el) => el.tagName + '.' + el.className) }));
  check(`mobile no h-overflow ${p}`, m.sw <= m.cw + 1, `${m.sw} > ${m.cw} :: ${JSON.stringify(m.wide)}`);
  check(`mobile console errors 0 ${p}`, mErrors.length === 0, mErrors.join(' | '));
  // tap target / theme toggle works (light is the default; dark is opt-in)
  if (p === '/') {
    const defaultLight = await mp.evaluate(() => document.documentElement.dataset.theme !== 'dark');
    check('mobile default theme is light', defaultLight);
    await mp.click('#themeToggle');
    const dark = await mp.evaluate(() => document.documentElement.dataset.theme === 'dark');
    check('mobile theme toggle switches to dark', dark);
    await mp.click('#themeToggle');
    const light = await mp.evaluate(() => document.documentElement.dataset.theme !== 'dark');
    check('mobile theme toggle switches back to light', light);
    const menuVisible = await mp.evaluate(() => getComputedStyle(document.querySelector('.nav-mobile')).display !== 'none');
    check('mobile menu control visible', menuVisible);
  }
}

// ---------- screenshots ----------
const shotList = arg('--shot-paths');
async function shot(name, urlPath, opts = {}) {
  const context = opts.mobile ? mctx : ctx;
  const pg = await context.newPage();
  await pg.goto(BASE + urlPath, { waitUntil: 'load' });
  await pg.evaluate(() => document.fonts && document.fonts.ready);
  await pg.waitForTimeout(250);
  const p = path.join(SHOTS, name);
  await pg.screenshot({ path: p, fullPage: opts.fullPage !== false });
  await pg.close();
  return p;
}
const shotTargets = shotList ? shotList.split(',') : ['home-desktop', 'home-mobile', 'hub-desktop', 'article-desktop', 'article-mobile'];
const firstGuide = guidePaths[0];
const sportsGuide = guidePaths.find((p) => p.includes('best-toploaders-for-sports-cards')) || guidePaths[guidePaths.length - 1];
const firstNews = newsPaths[0];
for (const t of shotTargets) {
  if (t === 'home-desktop') await shot('home-desktop.png', '/', {});
  if (t === 'home-mobile') await shot('home-mobile.png', '/', { mobile: true });
  if (t === 'hub-desktop') await shot('hub-desktop.png', '/guides/', {});
  if (t === 'article-desktop') await shot('article-desktop.png', firstGuide, {});
  if (t === 'article-mobile') await shot('article-mobile.png', firstGuide, { mobile: true });
  if (t === 'research-desktop') await shot('research-desktop.png', '/how-we-research/', {});
  if (t === 'about-desktop') await shot('about-desktop.png', '/about/', {});
  if (t === 'hub-mobile') await shot('hub-mobile.png', '/guides/', { mobile: true });
  if (t === 'sports-hub-desktop') await shot('sports-hub-desktop.png', '/guides/#sports', {});
  if (t === 'sports-article-desktop') await shot('sports-article-desktop.png', sportsGuide, {});
  if (t === 'sports-article-mobile') await shot('sports-article-mobile.png', sportsGuide, { mobile: true });
  if (t === 'news-hub-desktop') await shot('news-hub-desktop.png', '/news/', {});
  if (t === 'news-article-desktop') await shot('news-article-desktop.png', firstNews, {});
  if (t === 'news-article-mobile') await shot('news-article-mobile.png', firstNews, { mobile: true });
}

await browser.close();
if (local) local.server.close();

results.summary = { pass, fail };
fs.writeFileSync(path.join(SHOTS, 'report.json'), JSON.stringify(results, null, 2));
console.log(`\n${pass} passed, ${fail} failed · ${results.pages.length} pages checked · base=${BASE}`);
if (fail) {
  console.log('\nFailures:');
  for (const e of results.errors.slice(0, 60)) console.log(`  ✗ ${e.name}${e.detail ? ' — ' + e.detail : ''}`);
  process.exitCode = 1;
} else {
  console.log('All checks passed.');
}
console.log('Screenshots:', SHOTS);

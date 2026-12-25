// HTML rendering for Full Art Hunter Reviews — plain static HTML, no client framework.
import { SITE, CATEGORIES } from './site.mjs';
import { illustrations, hero } from './illustrations.mjs';

/* ------------------------------------------------------------------ utils */
export const esc = (s = '') =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const stripHtml = (s = '') =>
  String(s).replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, ' ').trim();

export const wordCount = (html = '') => {
  const t = stripHtml(html);
  return t ? t.split(/\s+/).length : 0;
};

const fmtDate = (iso) => {
  const d = new Date(iso + 'T12:00:00Z');
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(d);
};

export const readingTime = (guide) => {
  let words = wordCount(guide.intro) + wordCount(guide.howWePicked) + wordCount(guide.whatToLookFor);
  for (const p of guide.picks || []) words += wordCount(p.verdict) + (p.pros || []).join(' ').split(/\s+/).length + (p.cons || []).join(' ').split(/\s+/).length;
  for (const f of guide.faq || []) words += (f.q + ' ' + f.a).split(/\s+/).length;
  return Math.max(4, Math.round(words / 200));
};

export const guideWords = (guide) => {
  let words = wordCount(guide.intro) + wordCount(guide.howWePicked) + wordCount(guide.whatToLookFor) + wordCount(guide.dek);
  for (const p of guide.picks || []) words += wordCount(p.verdict);
  for (const f of guide.faq || []) words += (f.q + ' ' + f.a).split(/\s+/).length;
  for (const o of guide.others || []) words += (o.name + ' ' + o.why).split(/\s+/).length;
  return words;
};

/* --------------------------------------------------------------- affiliate */
export function partnerUrl(cfg, partner, q) {
  const query = encodeURIComponent(q);
  if (partner === 'amazon') {
    let u = `https://www.amazon.com/s?k=${query}`;
    if (cfg.amazon_tag) u += `&tag=${encodeURIComponent(cfg.amazon_tag)}`;
    return u;
  }
  if (partner === 'ebay') {
    let u = `https://www.ebay.com/sch/i.html?_nkw=${query}`;
    if (cfg.ebay_campid) u += `&campid=${encodeURIComponent(cfg.ebay_campid)}&mkcid=1&mkrid=711-53200-19255-0&toolid=10001&customid=fullarthunter-reviews`;
    return u;
  }
  if (partner === 'tcgplayer') {
    let u = `https://www.tcgplayer.com/search/all/product?q=${query}`;
    if (cfg.tcgplayer_pid) {
      if (cfg.tcgplayer_link_template) {
        u = cfg.tcgplayer_link_template
          .replaceAll('{pid}', encodeURIComponent(cfg.tcgplayer_pid))
          .replaceAll('{url}', encodeURIComponent(u))
          .replaceAll('{query}', query);
      } else {
        u += `&pid=${encodeURIComponent(cfg.tcgplayer_pid)}`;
      }
    }
    return u;
  }
  if (partner === 'topps') {
    const plain = `https://www.topps.com/catalogsearch/result/?q=${query}`;
    if (cfg.topps_impact_id && cfg.topps_url_template) {
      return cfg.topps_url_template
        .replaceAll('{id}', encodeURIComponent(cfg.topps_impact_id))
        .replaceAll('{url}', encodeURIComponent(plain))
        .replaceAll('{query}', query);
    }
    return plain;
  }
  return '#';
}

const AFF = 'rel="sponsored nofollow noopener" target="_blank"';

function buyRow(prod, cfg, guide) {
  const q = prod.query || prod.name;
  const sports = guide && guide.category === 'sports';
  return `
  <div class="buy-row">
    <a class="btn btn-sm" href="${esc(partnerUrl(cfg, 'amazon', q))}" ${AFF} data-aff="amazon">Check price on Amazon ${arrow()}</a>
    <a class="btn-link" href="${esc(partnerUrl(cfg, 'ebay', q))}" ${AFF} data-aff="ebay">eBay listings</a>
    ${sports ? '' : `<a class="btn-link" href="${esc(partnerUrl(cfg, 'tcgplayer', q))}" ${AFF} data-aff="tcgplayer">TCGplayer</a>`}
    <span class="price-note">Price ${esc(SITE.priceCheckedLabel)} · prices may change</span>
  </div>`;
}

const arrow = () => `<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8h9M8.5 4l4 4-4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const shieldIcon = () => `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3l7 3v5c0 4.4-2.9 8.2-7 10-4.1-1.8-7-5.6-7-10V6l7-3z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M8.8 12.2l2.2 2.2 4.2-4.4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const infoIcon = () => `<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="6.4" stroke="currentColor" stroke-width="1.5"/><path d="M8 7.2v4M8 4.9v.2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>`;

/* --------------------------------------------------------------- json-ld */
const ld = (obj) => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`;

const ORG = {
  '@type': 'Organization',
  '@id': `${SITE.url}/#organization`,
  name: SITE.name,
  url: `${SITE.url}/`,
  logo: { '@type': 'ImageObject', url: `${SITE.url}/assets/img/fa-symbol.png`, width: 106, height: 100 },
  sameAs: [SITE.links.youtube, SITE.links.tiktok],
  description: 'Full Art Hunter publishes research-first buying guides for trading card supplies — TCG and sports cards — alongside card tools and video content.',
};

const crumbLd = (items) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: it.name,
    item: SITE.url + it.path,
  })),
});

/* --------------------------------------------------------------- layout */
function header(active) {
  const cur = (k) => (active === k ? ' aria-current="page"' : '');
  return `
<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <div class="wrap header-inner">
    <a class="brand" href="/" aria-label="Full Art Hunter Reviews home">
      <img class="brand-symbol" src="/assets/img/fa-symbol.png" alt="" width="106" height="100">
      <span class="brand-text"><span class="brand-name">Full Art Hunter</span><span class="brand-sub">REVIEWS &amp; GUIDES</span></span>
    </a>
    <nav class="nav" aria-label="Primary">
      <a href="/guides/"${cur('guides')}>Guides</a>
      <a href="/news/"${cur('news')}>News</a>
      <a href="/guides/#sports">Sports cards</a>
      <a href="/how-we-research/"${cur('research')}>How we research</a>
      <a href="/about/"${cur('about')}>About</a>
    </nav>
    <div class="header-tools">
      <button class="theme-btn" type="button" id="themeToggle" aria-label="Switch between dark and light theme" title="Switch theme">
        <svg class="icon-sun" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="4.2" stroke="currentColor" stroke-width="1.7"/><path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>
        <svg class="icon-moon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20 14.4A8.2 8.2 0 019.6 4a8.4 8.4 0 1010.4 10.4z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>
      </button>
      <details class="nav-mobile">
        <summary>Menu</summary>
        <div class="nav-mobile-panel">
          <a href="/guides/">All guides</a>
          <a href="/news/">News</a>
          <a href="/guides/#sports">Sports cards</a>
          <a href="/how-we-research/">How we research</a>
          <a href="/about/">About</a>
          <a href="/affiliate-disclosure/">Affiliate disclosure</a>
        </div>
      </details>
    </div>
  </div>
</header>`;
}

function footer() {
  return `
<footer class="site-footer">
  <div class="wrap footer-grid">
    <div class="footer-brand">
      <a class="brand" href="/" aria-label="Full Art Hunter Reviews home">
        <img class="brand-symbol" src="/assets/img/fa-symbol.png" alt="" width="106" height="100">
        <span class="brand-text"><span class="brand-name">Full Art Hunter</span><span class="brand-sub">REVIEWS &amp; GUIDES</span></span>
      </a>
      <p>Plain-English buying guides for trading card supplies — sleeves, binders, holders, storage and grading gear — for every kind of card, from Pokémon and One Piece TCG to Topps Chrome, Bowman and Panini Prizm sports cards, researched from manufacturer specs, dated prices and collector reviews.</p>
      <p class="disc">We earn a commission if you buy through links on this page, at no extra cost to you. <a href="/affiliate-disclosure/">How our links work</a>.</p>
    </div>
    <div class="footer-col">
      <h4>Popular guides</h4>
      <ul>
        <li><a href="/guides/best-card-sleeves-pokemon/">Best card sleeves for Pokémon TCG</a></li>
        <li><a href="/guides/best-toploaders-for-sports-cards/">Best top loaders for sports cards</a></li>
        <li><a href="/guides/best-binders-trading-cards/">Best binders for trading cards</a></li>
        <li><a href="/guides/best-toploaders-and-one-touch-holders/">Best top loaders &amp; One-Touch holders</a></li>
        <li><a href="/guides/best-supplies-for-psa-grading/">Best supplies for PSA grading</a></li>
        <li><a href="/guides/best-deck-boxes/">Best deck boxes</a></li>
        <li><a href="/guides/">All guides →</a></li>
      </ul>
    </div>
    <div class="footer-col">
      <h4>Site</h4>
      <ul>
        <li><a href="/guides/">Buying guides</a></li>
        <li><a href="/news/">News desk</a></li>
        <li><a href="/how-we-research/">How we research</a></li>
        <li><a href="/about/">About Full Art Hunter</a></li>
        <li><a href="/affiliate-disclosure/">Affiliate disclosure</a></li>
        <li><a href="/privacy/">Privacy policy</a></li>
        <li><a href="/feed.xml">RSS feed</a></li>
      </ul>
    </div>
    <div class="footer-col">
      <h4>Full Art Hunter</h4>
      <ul>
        <li><a href="${SITE.links.youtube}" rel="noopener" target="_blank">YouTube — @Fullarthunter</a></li>
        <li><a href="${SITE.links.app}" rel="noopener" target="_blank">Full Art Hunter app</a></li>
        <li><a href="${SITE.links.setRoi}" rel="noopener" target="_blank">TCG Set ROI Ranking</a></li>
        <li><a href="${SITE.links.profitCalc}" rel="noopener" target="_blank">PSA 10 profit calculator</a></li>
        <li><a href="${SITE.links.gumroad}" rel="noopener" target="_blank">Digital tools on Gumroad</a></li>
      </ul>
    </div>
  </div>
  <div class="wrap footer-bottom">
    <span>© 2026 Full Art Hunter. All product names and trademarks belong to their respective owners; Full Art Hunter is not affiliated with them.</span>
    <span><a href="/affiliate-disclosure/">Affiliate disclosure</a> · <a href="/privacy/">Privacy</a> · <a href="/feed.xml">RSS</a></span>
  </div>
</footer>`;
}

export function layout(opts) {
  const {
    title, description, canonicalPath, active = null, body = '', jsonLd = [],
    ogImage = '/assets/img/og/home.png', ogType = 'website', noindex = false,
  } = opts;
  const canonical = SITE.url + canonicalPath;
  const ogAbs = SITE.url + ogImage;
  const robots = noindex ? 'noindex, nofollow' : 'index, follow';
  const graph = { '@context': 'https://schema.org', '@graph': jsonLd };
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="${robots}">
<link rel="canonical" href="${esc(canonical)}">
<meta name="theme-color" content="#0D0A1A">
<meta name="color-scheme" content="dark light">
<meta property="og:site_name" content="${esc(SITE.name)}">
<meta property="og:type" content="${esc(ogType)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:image" content="${esc(ogAbs)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="en_US">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${esc(ogAbs)}">
<link rel="icon" type="image/png" href="/assets/img/fa-symbol.png">
<link rel="apple-touch-icon" href="/assets/img/fa-symbol.png">
<link rel="alternate" type="application/rss+xml" title="Full Art Hunter Reviews" href="${SITE.url}/feed.xml">
<link rel="stylesheet" href="/assets/css/site.css">
<script>try{if(localStorage.getItem('fah-theme')==='light')document.documentElement.dataset.theme='light'}catch(e){}</script>
${jsonLd.length ? ld(graph) : ''}
</head>
<body>
${header(active)}
<main id="main">
${body}
</main>
${footer()}
<script src="/assets/js/site.js" defer></script>
<!-- Vercel Web Analytics: first-party, cookieless page-view counts (no cookies, no cross-site tracking). -->
<script>window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };</script>
<script defer src="/_vercel/insights/script.js" data-sdkn="@vercel/analytics" data-sdkv="html"></script>
</body>
</html>`;
}

/* ------------------------------------------------------------ components */
function postCard(g, { list = false } = {}) {
  const cat = CATEGORIES.find((c) => c.key === g.category);
  return `
<a class="post-card" href="/guides/${g.slug}/">
  <div class="post-card-art">${illustrations[g.illustration] || ''}</div>
  <div class="post-card-body">
    <span class="tag tag-purple">${esc(cat ? cat.label : g.category)}</span>
    <h3>${esc(g.titleShort)}</h3>
    <p>${esc(g.dek)}</p>
    <span class="post-meta">Updated ${fmtDate(g.updated)} · ${readingTime(g)} min read</span>
  </div>
</a>`;
}

function pickCard(g) {
  return `
<a class="pick-card" href="/guides/${g.slug}/">
  <div class="pick-card-art">${illustrations[g.illustration] || ''}</div>
  <div>
    <span class="tag">${esc(g.pickCard.tag)}</span>
    <h3>${esc(g.titleShort)}</h3>
    <p class="pick-name">${esc(g.pickCard.name)}</p>
    <p class="pick-why">${esc(g.pickCard.why)}</p>
    <div class="pick-foot"><span class="pick-price">${esc(g.pickCard.price)}</span><span class="pick-cta">Read guide ${arrow()}</span></div>
  </div>
</a>`;
}

const disclosureLine = (cls = '') => `
<div class="disclosure ${cls}">${infoIcon()}<span><strong>Affiliate disclosure:</strong> We earn a commission if you buy through links on this page, at no extra cost to you. Prices are ${esc(SITE.priceCheckedLabel)} and may change. <a href="/affiliate-disclosure/">Read the full policy</a>.</span></div>`;

const trustBox = () => `
<aside class="trust-box" aria-label="Why you can trust us">
  <div class="tb-icon">${shieldIcon()}</div>
  <div>
    <h3>Why you can trust us</h3>
    <p>Full Art Hunter is an independent trading-card content brand. Every pick on this page is built from manufacturer specification pages, dated retailer listings and published collector reviews — not from paid placements. We do not accept payment for a pick, and we say plainly when we have not handled a product ourselves. <a href="/how-we-research/">See how we research</a>.</p>
  </div>
</aside>`;

const breadcrumb = (items) =>
  `<nav class="breadcrumb" aria-label="Breadcrumb">${items.map((it, i) => (i === items.length - 1 ? `<span aria-current="page">${esc(it.name)}</span>` : `<a href="${it.path}">${esc(it.name)}</a>`)).join('<span class="sep">/</span>')}</nav>`;

/* ------------------------------------------------------------------ news */
export const newsMinutes = (n) => Math.max(1, Math.round(wordCount(n.body) / 200));

function newsCard(n) {
  return `
<a class="post-card" href="/news/${n.slug}/">
  <div class="post-card-art">${illustrations[n.illustration] || ''}</div>
  <div class="post-card-body">
    <span class="tag tag-purple">News · ${esc(n.category)}</span>
    <h3>${esc(n.titleShort)}</h3>
    <p>${esc(n.dek)}</p>
    <span class="post-meta">Published ${fmtDate(n.date)} · ${newsMinutes(n)} min read</span>
  </div>
</a>`;
}

export function newsHub(news, guides) {
  const sorted = news.slice().sort((a, b) => b.date.localeCompare(a.date));
  const jsonLd = [
    ORG,
    {
      '@type': 'CollectionPage',
      '@id': `${SITE.url}/news/#webpage`,
      url: `${SITE.url}/news/`,
      name: 'Card News — Trading Card Industry News',
      description: 'Short, sourced summaries of trading card industry news for TCG and sports cards.',
      isPartOf: { '@id': `${SITE.url}/#website` },
      breadcrumb: { '@id': `${SITE.url}/news/#breadcrumb` },
    },
    { ...crumbLd([{ name: 'Home', path: '/' }, { name: 'News', path: '/news/' }]), '@id': `${SITE.url}/news/#breadcrumb` },
    {
      '@type': 'ItemList',
      name: 'Card news',
      numberOfItems: sorted.length,
      itemListElement: sorted.map((n, i) => ({ '@type': 'ListItem', position: i + 1, name: n.titleShort, url: `${SITE.url}/news/${n.slug}/` })),
    },
  ];
  const body = `
<section class="page-head">
  <div class="wrap page-head-inner">
    ${breadcrumb([{ name: 'Home', path: '/' }, { name: 'News' }])}
    <p class="kicker">News desk · ${sorted.length} recent stories</p>
    <h1 class="display">Card news, <em>dated and sourced</em>.</h1>
    <p class="lede">Short, factual summaries of trading card industry news — grading data, manufacturer announcements, market numbers and events — for TCG and sports cards. Every post lists its sources and the date it was checked.</p>
  </div>
</section>
<div class="wrap">
  <div class="post-card-list" style="margin-top:36px">
    ${sorted.map(newsCard).join('')}
  </div>
  <div class="hub-cta">
    <p><strong>How the news desk works.</strong> We summarize only what a named source has published, link to it, and date it. We do not copy article text or guess at what has not been confirmed. For buying advice, see our <a href="/guides/">buying guides</a>.</p>
    <a class="btn btn-sm" href="/guides/">Browse all guides ${arrow()}</a>
  </div>
</div>`;
  return layout({
    title: 'Card News — Trading Card Industry News | Full Art Hunter',
    description: 'Short, sourced trading card industry news: PSA grading data, Topps and Panini announcements, card market sales data and events for TCG and sports cards. Every story dated with its sources.',
    canonicalPath: '/news/',
    active: 'news',
    body,
    jsonLd,
    ogImage: '/assets/img/og/news.png',
  });
}

export function newsArticle(item, allNews, guides) {
  const canonicalPath = `/news/${item.slug}/`;
  const canonical = SITE.url + canonicalPath;
  const mins = newsMinutes(item);
  const relatedG = (item.relatedGuides || []).map((slug) => guides.find((g) => g.slug === slug)).filter(Boolean);
  const moreNews = allNews.filter((n) => n.slug !== item.slug).sort((a, b) => b.date.localeCompare(a.date));
  const jsonLd = [
    ORG,
    {
      '@type': 'NewsArticle',
      '@id': `${canonical}#article`,
      headline: item.h1,
      name: item.titleShort,
      description: item.metaDescription,
      image: [`${SITE.url}/assets/img/og/news-${item.slug}.png`],
      datePublished: item.date,
      dateModified: item.date,
      inLanguage: 'en-US',
      author: { '@type': 'Organization', name: 'Full Art Hunter Editors', url: `${SITE.url}/about/` },
      publisher: { '@id': `${SITE.url}/#organization` },
      mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
      isAccessibleForFree: true,
      articleSection: 'News',
      about: [{ '@type': 'Thing', name: 'Trading card industry news' }],
      citation: (item.sources || []).map((s) => ({ '@type': 'CreativeWork', name: s.label, url: s.url })),
    },
    crumbLd([{ name: 'Home', path: '/' }, { name: 'News', path: '/news/' }, { name: item.titleShort, path: canonicalPath }]),
  ];
  const body = `
<article>
<header class="article-head">
  <div class="wrap article-head-inner">
    ${breadcrumb([{ name: 'Home', path: '/' }, { name: 'News', path: '/news/' }, { name: item.titleShort }])}
    <p class="kicker">News · ${esc(item.category)} <span>· Published ${fmtDate(item.date)}</span></p>
    <h1 class="display">${item.h1}</h1>
    <p class="article-dek">${esc(item.dek)}</p>
    <div class="article-meta">
      <span><strong>By Full Art Hunter Editors</strong></span>
      <span class="dot"></span><span>Published ${fmtDate(item.date)}</span>
      <span class="dot"></span><span>${mins} min read</span>
      <span class="dot"></span><span>Sources checked Dec 25, 2026</span>
    </div>
    <div class="article-hero-art">${illustrations[item.illustration] || ''}</div>
    <div class="disclosure">${infoIcon()}<span><strong>News desk:</strong> this post has no affiliate links. Our buying guides may include affiliate links — <a href="/affiliate-disclosure/">read the disclosure</a>.</span></div>
  </div>
</header>
<div class="article-wrap">
  <div class="article-body">
    ${item.body}

    <h2 id="sources">Sources</h2>
    <p class="small">Every fact in this post comes from the sources below. Source dates are the publication dates shown on the page when checked on December 25, 2026.</p>
    <ol class="sources">
      ${(item.sources || []).map((s) => `<li><a href="${esc(s.url)}" rel="noopener nofollow" target="_blank">${esc(s.label)}</a> <span class="checked">· ${esc(s.date)}</span></li>`).join('')}
    </ol>

    ${relatedG.length ? `<h2 id="related-guides">Related buying guides</h2>
    <div class="related">
      ${relatedG.map((r) => `<a href="/guides/${r.slug}/"><span class="r-cat">${esc((CATEGORIES.find((c) => c.key === r.category) || {}).label || 'Guide')}</span><span class="r-title">${esc(r.titleShort)}</span><span class="r-arrow">Read guide →</span></a>`).join('')}
    </div>` : ''}

    ${moreNews.length ? `<h2 id="more-news">More news</h2>
    <div class="related">
      ${moreNews.map((n) => `<a href="/news/${n.slug}/"><span class="r-cat">News · ${esc(n.category)}</span><span class="r-title">${esc(n.titleShort)}</span><span class="r-arrow">Read story →</span></a>`).join('')}
    </div>` : ''}
    <p class="small" style="margin-top:28px">How our links work: <a href="/affiliate-disclosure/">affiliate disclosure</a> · <a href="/how-we-research/">how we research</a>.</p>
  </div>
</div>
</article>`;
  return layout({
    title: item.titleTag,
    description: item.metaDescription,
    canonicalPath,
    active: 'news',
    body,
    jsonLd,
    ogImage: `/assets/img/og/news-${item.slug}.png`,
    ogType: 'article',
  });
}

/* ------------------------------------------------------------------ home */
export function homePage(guides, news = []) {
  const featured = guides.filter((g) => g.featured).slice(0, 4);
  const posts = guides.slice().sort((a, b) => (a.order || 99) - (b.order || 99));
  const sportsPosts = posts.filter((g) => g.category === 'sports');
  const [first, ...rest] = posts;
  const jsonLd = [
    ORG,
    {
      '@type': 'WebSite',
      '@id': `${SITE.url}/#website`,
      url: `${SITE.url}/`,
      name: `${SITE.name} Reviews`,
      description: SITE.tagline,
      publisher: { '@id': `${SITE.url}/#organization` },
      inLanguage: 'en-US',
    },
    {
      '@type': 'CollectionPage',
      '@id': `${SITE.url}/#webpage`,
      url: `${SITE.url}/`,
      name: 'Full Art Hunter — Trading Card Supply Reviews & Buying Guides',
      isPartOf: { '@id': `${SITE.url}/#website` },
      about: { '@type': 'Thing', name: 'Trading card supplies for TCG and sports cards' },
    },
    {
      '@type': 'ItemList',
      name: 'Top picks',
      itemListElement: featured.map((g, i) => ({
        '@type': 'ListItem', position: i + 1, name: `${g.titleShort} — ${g.pickCard.name}`, url: `${SITE.url}/guides/${g.slug}/`,
      })),
    },
  ];

  const body = `
<section class="hero">
  <div class="wrap hero-grid">
    <div class="hero-copy">
      <p class="kicker">Full Art Hunter · Reviews &amp; Buying Guides <span>· Dec 2026</span></p>
      <h1 class="display">The right sleeve, binder and holder for your <em>best pulls</em> — every trading card, TCG and sports.</h1>
      <p class="lede">Independent buying guides for trading card supplies — from Pokémon and One Piece deck sleeves to top loaders and One-Touch holders for Topps Chrome, Bowman and Panini Prizm cards. Built from manufacturer specs, dated prices and collector reviews. No hype, no paid picks.</p>
      <div class="hero-actions">
        <a class="btn" href="/guides/">Browse all guides ${arrow()}</a>
        <a class="btn btn-ghost" href="/how-we-research/">How we research</a>
      </div>
      <ul class="hero-stats">
        <li><b>${guides.length}</b><span>in-depth guides</span></li>
        <li><b>${guides.reduce((n, g) => n + (g.picks ? g.picks.length : 0), 0)}+</b><span>picks specified</span></li>
        <li><b>Dec 2026</b><span>prices checked</span></li>
      </ul>
    </div>
    <div class="hero-art">${hero}</div>
  </div>
</section>

<section class="section wrap" aria-labelledby="top-picks">
  <div class="section-head">
    <div>
      <p class="kicker">Our top picks</p>
      <h2 id="top-picks">Start with the gear that matters most</h2>
      <p>Four guides that cover the supplies almost every collector buys first.</p>
    </div>
    <a class="section-link" href="/guides/">All guides →</a>
  </div>
  <div class="picks-grid">
    ${featured.map(pickCard).join('')}
  </div>
</section>

${sportsPosts.length ? `<section class="section wrap" id="sports" aria-labelledby="sports-title">
  <div class="section-head">
    <div>
      <p class="kicker">New category · Sports cards</p>
      <h2 id="sports-title">Sports card supplies, from base rookies to patch autos</h2>
      <p>Top loaders by thickness, penny sleeves for Topps Chrome and Bowman, magnetic holders for patch cards, binder storage, and supplies for PSA or SGC submissions and selling on eBay.</p>
    </div>
    <a class="section-link" href="/guides/#sports">All sports card guides →</a>
  </div>
  <div class="post-card-list">
    ${sportsPosts.map((g) => postCard(g, { list: true })).join('')}
  </div>
</section>` : ''}

${news.length ? `<section class="section wrap" id="news" aria-labelledby="news-title">
  <div class="section-head">
    <div>
      <p class="kicker">News desk</p>
      <h2 id="news-title">Card news, dated and sourced</h2>
      <p>Short, factual summaries of grading data, manufacturer announcements and market numbers — each with its sources and dates.</p>
    </div>
    <a class="section-link" href="/news/">All news →</a>
  </div>
  <div class="post-card-list">
    ${news.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4).map(newsCard).join('')}
  </div>
</section>` : ''}

<section class="band" aria-labelledby="trust-title">
  <div class="wrap trust-grid">
    <div class="trust-item">
      <span class="num">01</span>
      <h3 id="trust-title">Specs, not vibes</h3>
      <p>Every pick is compared on the numbers the maker publishes — pocket sizes, thickness in microns and points, card capacity and closure type — not on marketing copy.</p>
    </div>
    <div class="trust-item">
      <span class="num">02</span>
      <h3>Sources you can check</h3>
      <p>Each guide lists its manufacturer pages and listings with the date they were checked. If a number isn't published, we say so instead of guessing.</p>
    </div>
    <div class="trust-item">
      <span class="num">03</span>
      <h3>No paid picks</h3>
      <p>Brands never see a pick before it is published. We earn a commission on some links, and that never changes what makes the list. <a href="/how-we-research/">Our method →</a></p>
    </div>
  </div>
</section>

<section class="section wrap" aria-labelledby="latest-title">
  <div class="section-head">
    <div>
      <p class="kicker">All guides</p>
      <h2 id="latest-title">The latest buying guides</h2>
      <p>Updated for December 2026. New guides are added as new supplies hit the market.</p>
    </div>
    <a class="section-link" href="/guides/">Browse by category →</a>
  </div>
  <div class="post-card-list">
    ${posts.map((g) => postCard(g, { list: true })).join('')}
  </div>
</section>

<section class="band brand-band" aria-labelledby="brand-title">
  <div class="wrap brand-band-inner">
    <div>
      <p class="kicker">Behind the site</p>
      <h2 id="brand-title">From the team behind <em class="display">@Fullarthunter</em></h2>
      <p>Full Art Hunter started as a place to open packs and hunt full-art cards. Reviews &amp; Guides is its editorial side: we do the reading, the spec comparison and the price checking so you can buy the right sleeve, binder or holder the first time. The same team also builds free TCG tools and posts daily card videos.</p>
      <div class="link-list">
        <a class="link-chip" href="${SITE.links.youtube}" rel="noopener" target="_blank">YouTube <span>@Fullarthunter</span></a>
        <a class="link-chip" href="${SITE.links.app}" rel="noopener" target="_blank">Full Art Hunter app</a>
        <a class="link-chip" href="${SITE.links.setRoi}" rel="noopener" target="_blank">TCG Set ROI <span>tool</span></a>
        <a class="link-chip" href="${SITE.links.profitCalc}" rel="noopener" target="_blank">PSA 10 profit calculator</a>
      </div>
    </div>
    <aside class="brand-card" aria-label="How this site is funded">
      <h3>How this site is funded</h3>
      <ul>
        <li><span>Affiliate commissions (Amazon, eBay, TCGplayer, Topps)</span><span>at no cost to you</span></li>
        <li><span>Paid placements or sponsored picks</span><span>none, ever</span></li>
        <li><span>Third-party ad or tracking scripts</span><span>none</span></li>
        <li><span>Prices re-checked</span><span>Dec 2026</span></li>
        <li><span>Editorial questions?</span><span>see <a href="/about/" style="color:var(--gold-text)">About</a></span></li>
      </ul>
    </aside>
  </div>
</section>`;

  return layout({
    title: 'Full Art Hunter — Trading Card Supply Reviews & Buying Guides',
    description: 'Independent buying guides for trading card supplies — sleeves, binders, top loaders, magnetic holders, storage, deck boxes, playmats and grading supplies — for TCG (Pokémon, One Piece) and sports cards (Topps Chrome, Bowman, Panini Prizm). Specs compared, prices checked Dec 2026.',
    canonicalPath: '/',
    active: null,
    body,
    jsonLd,
    ogImage: '/assets/img/og/home.png',
  });
}

/* ------------------------------------------------------------ guides hub */
export function guidesHub(guides) {
  const byCat = CATEGORIES.map((c) => ({ ...c, items: guides.filter((g) => g.category === c.key) })).filter((c) => c.items.length);
  const jsonLd = [
    ORG,
    {
      '@type': 'CollectionPage',
      '@id': `${SITE.url}/guides/#webpage`,
      url: `${SITE.url}/guides/`,
      name: 'Trading Card Supply Buying Guides',
      description: 'Every Full Art Hunter buying guide, grouped by category.',
      isPartOf: { '@id': `${SITE.url}/#website` },
      breadcrumb: { '@id': `${SITE.url}/guides/#breadcrumb` },
    },
    { ...crumbLd([{ name: 'Home', path: '/' }, { name: 'Guides', path: '/guides/' }]), '@id': `${SITE.url}/guides/#breadcrumb` },
    {
      '@type': 'ItemList',
      name: 'All buying guides',
      numberOfItems: guides.length,
      itemListElement: guides.map((g, i) => ({ '@type': 'ListItem', position: i + 1, name: g.titleShort, url: `${SITE.url}/guides/${g.slug}/` })),
    },
  ];

  const body = `
<section class="page-head">
  <div class="wrap page-head-inner">
    ${breadcrumb([{ name: 'Home', path: '/' }, { name: 'Guides' }])}
    <p class="kicker">Buying guides · ${guides.length} in-depth articles</p>
    <h1 class="display">Every guide, sorted by <em>category</em>.</h1>
    <p class="lede">Sleeves, binders, holders, storage, grading supplies and table gear — for every kind of trading card: Pokémon, One Piece and other TCGs, plus sports cards like Topps Chrome, Bowman and Panini Prizm. Each guide compares what the maker publishes, says what matters, and names a pick for each kind of collector.</p>
  </div>
</section>
<div class="wrap">
  ${byCat.map((c) => `
  <section class="hub-section" id="${c.key}" aria-labelledby="cat-${c.key}">
    <div class="hub-section-head">
      <h2 id="cat-${c.key}">${esc(c.label)}</h2>
      <span>${c.items.length} ${c.items.length === 1 ? 'guide' : 'guides'}</span>
    </div>
    <p style="margin:-8px 0 20px;color:var(--muted);font-size:14.5px;max-width:70ch">${esc(c.blurb)}</p>
    <div class="post-card-list">
      ${c.items.map((g) => postCard(g, { list: true })).join('')}
    </div>
  </section>`).join('')}

  <div class="hub-cta">
    <p><strong>How we choose.</strong> We read manufacturer spec sheets and official product pages, compare them side by side, and check retailer listings for price and availability on the date shown on each guide. We do not claim hands-on testing we have not done — our method page explains exactly what we do.</p>
    <a class="btn btn-sm" href="/how-we-research/">How we research ${arrow()}</a>
  </div>
</div>`;

  return layout({
    title: 'Trading Card Supply Buying Guides — All Guides | Full Art Hunter',
    description: 'All Full Art Hunter buying guides for every kind of trading card: best card sleeves, binders, top loaders, magnetic holders, storage boxes, deck boxes, playmats, display frames, PSA and SGC grading supplies, and sports card supplies for Topps Chrome, Bowman and Panini Prizm.',
    canonicalPath: '/guides/',
    active: 'guides',
    body,
    jsonLd,
    ogImage: '/assets/img/og/guides.png',
  });
}

/* ---------------------------------------------------------- article page */
export function articlePage(g, all) {
  const cat = CATEGORIES.find((c) => c.key === g.category);
  const canonicalPath = `/guides/${g.slug}/`;
  const canonical = SITE.url + canonicalPath;
  const picks = g.picks || [];
  const top = picks[0];
  const mins = readingTime(g);

  const pickAnchor = (p) => `pick-${p.slug}`;

  const summaryRows = picks.map((p, i) => `
    <tr${i === 0 ? ' class="top-row"' : ''}>
      <td><span class="mini-badge ${i === 0 ? '' : i === 1 ? 'alt' : 'soft'}">${esc(p.badge)}</span></td>
      <td class="name"><a href="#${pickAnchor(p)}" style="text-decoration:none;color:inherit">${esc(p.name)}</a><span class="sub">${esc(p.bestFor)}</span></td>
      <td class="num">${esc(p.price)}</td>
    </tr>`).join('');

  const tocItems = [
    ['picks-at-a-glance', 'Picks at a glance'],
    ...(picks.length ? [['picks', 'The picks in detail']] : []),
    ...(g.comparison ? [['compare', 'Specs compared']] : []),
    ['how-we-picked', 'How we picked'],
    ['what-to-look-for', 'What to look for'],
    ['faq', 'FAQ'],
    ...(g.others && g.others.length ? [['others', 'Other good options']] : []),
    ['sources', 'Sources'],
  ];

  const pickSections = picks.map((p, i) => `
  <section class="pick${i === 0 ? ' is-top' : ''}" id="${pickAnchor(p)}" aria-labelledby="${pickAnchor(p)}-h">
    <div class="pick-head">
      <span class="badge ${i === 0 ? '' : i === 1 ? 'badge-alt' : 'badge-soft'}">${esc(p.badge)}</span>
      <h2 id="${pickAnchor(p)}-h">${esc(p.name)}</h2>
      <p class="pick-sub">Best for: ${esc(p.bestFor)} · <span style="font-family:var(--mono);font-size:12px;color:var(--gold-text)">${esc(p.price)}</span></p>
    </div>
    <div class="pick-body">${p.verdict}</div>
    <div class="proscons">
      <div><h4>What we like</h4><ul>${(p.pros || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
      <div class="cons"><h4>Worth knowing</h4><ul>${(p.cons || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
    </div>
    <dl class="pick-specs">
      ${(p.specs || []).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}
    </dl>
    ${buyRow(p, g._cfg, g)}
  </section>`).join('');

  const compareTable = g.comparison ? `
  <h2 id="compare">Specs compared</h2>
  <div class="table-wrap">
    <table class="tbl">
      <caption>${esc(g.comparison.caption || 'Manufacturer specifications, as published')}</caption>
      <thead><tr>${g.comparison.columns.map((c) => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead>
      <tbody>
        ${picks.map((p, i) => `<tr${i === 0 ? ' class="top-row"' : ''}>${p.compare.map((c, j) => `<td${j === 0 ? ' class="name"' : ''}>${i === 0 && j === 0 ? `<span class="mini-badge">${esc(p.badge)}</span><br>` : ''}${esc(c)}</td>`).join('')}</tr>`).join('')}
      </tbody>
    </table>
  </div>
  ${g.comparison.note ? `<p class="small" style="margin-top:-12px">${g.comparison.note}</p>` : ''}` : '';

  const othersTable = g.others && g.others.length ? `
  <h2 id="others">Other good options</h2>
  <p>These did not make the main list, but they are solid choices for a specific job or budget.</p>
  <div class="table-wrap">
    <table class="tbl">
      <thead><tr><th scope="col">Option</th><th scope="col">Why it's worth a look</th><th scope="col">Price</th><th scope="col">Where</th></tr></thead>
      <tbody>
        ${g.others.map((o) => `<tr><td class="name">${esc(o.name)}</td><td>${esc(o.why)}</td><td class="num">${esc(o.price)}</td><td><a class="btn-link" href="${esc(partnerUrl(g._cfg, o.partner || 'amazon', o.query || o.name))}" ${AFF}>${esc(o.partner === 'ebay' ? 'eBay' : o.partner === 'tcgplayer' ? 'TCGplayer' : o.partner === 'topps' ? 'Topps' : 'Amazon')}</a></td></tr>`).join('')}
      </tbody>
    </table>
  </div>` : '';

  const toppsBlock = g.toppsQuery ? `
  <div class="callout">
    <h4>Shop the cards at Topps</h4>
    <p>These supplies are sized for standard 2½ × 3½ in cards such as Topps Chrome and Bowman. Restocking the cards themselves? <a href="${esc(partnerUrl(g._cfg, 'topps', g.toppsQuery))}" ${AFF}>Browse ${esc(g.toppsQuery)} at Topps.com</a>.</p>
  </div>` : '';

  const faqHtml = `
  <h2 id="faq">Frequently asked questions</h2>
  ${g.faq.map((f) => `<details class="faq-item"><summary>${esc(f.q)}</summary><div class="faq-a"><p>${esc(f.a)}</p></div></details>`).join('')}`;

  const related = (g.related && g.related.length ? g.related : all.filter((x) => x.slug !== g.slug).slice(0, 3))
    .map((slug) => all.find((x) => x.slug === slug)).filter(Boolean);

  const jsonLd = [
    ORG,
    {
      '@type': 'Article',
      '@id': `${canonical}#article`,
      headline: g.h1,
      name: g.titleShort,
      description: g.metaDescription,
      image: [`${SITE.url}/assets/img/og/${g.slug}.png`],
      datePublished: g.updated,
      dateModified: g.updated,
      inLanguage: 'en-US',
      author: { '@type': 'Organization', name: 'Full Art Hunter Editors', url: `${SITE.url}/about/` },
      publisher: { '@id': `${SITE.url}/#organization` },
      mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
      isAccessibleForFree: true,
      articleSection: cat ? cat.label : undefined,
      keywords: g.keyword,
      about: [{ '@type': 'Thing', name: g.about || 'Trading card supplies' }],
      citation: (g.sources || []).map((s) => ({ '@type': 'CreativeWork', name: s.label, url: s.url })),
    },
    { ...crumbLd([{ name: 'Home', path: '/' }, { name: 'Guides', path: '/guides/' }, { name: g.titleShort, path: canonicalPath }]) },
    {
      '@type': 'FAQPage',
      '@id': `${canonical}#faq`,
      mainEntity: g.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
    {
      '@type': 'ItemList',
      '@id': `${canonical}#picks`,
      name: `${g.titleShort}: our picks`,
      itemListElement: picks.map((p, i) => ({
        '@type': 'ListItem', position: i + 1, name: `${p.badge}: ${p.name}`, url: `${canonical}#${pickAnchor(p)}`,
      })),
    },
  ];

  const body = `
<article>
<header class="article-head">
  <div class="wrap article-head-inner">
    ${breadcrumb([{ name: 'Home', path: '/' }, { name: 'Guides', path: '/guides/' }, { name: g.titleShort }])}
    <p class="kicker">${esc(cat ? cat.label : 'Guide')} <span>· Updated ${fmtDate(g.updated)}</span></p>
    <h1 class="display">${g.h1}</h1>
    <p class="article-dek">${esc(g.dek)}</p>
    <div class="article-meta">
      <span><strong>By Full Art Hunter Editors</strong></span>
      <span class="dot"></span><span>Updated ${fmtDate(g.updated)}</span>
      <span class="dot"></span><span>${mins} min read</span>
      <span class="dot"></span><span>Prices ${esc(SITE.priceCheckedLabel)}</span>
    </div>
    <div class="article-hero-art">${illustrations[g.illustration] || ''}</div>
    ${disclosureLine()}
    ${top ? `
    <div class="top-pick">
      <div>
        <span class="badge">Our top pick</span>
        <h2>${esc(top.name)}</h2>
        <p>${esc(top.bestFor)}. ${esc(top.blurb || '')}</p>
        <span class="tp-price">${esc(top.price)} · checked Dec 2026</span>
        <div class="tp-actions">
          <a class="btn btn-sm" href="${esc(partnerUrl(g._cfg, 'amazon', top.query || top.name))}" ${AFF} data-aff="amazon">Check price on Amazon ${arrow()}</a>
          <a class="btn-link" href="#${pickAnchor(top)}">Read why →</a>
        </div>
      </div>
      <div class="top-pick-art">${illustrations[g.illustration] || ''}</div>
    </div>` : ''}
    ${trustBox()}
    <nav class="toc" aria-label="In this guide">
      <h3>In this guide</h3>
      <ol>${tocItems.map(([id, label]) => `<li><a href="#${id}">${esc(label)}</a></li>`).join('')}</ol>
    </nav>
  </div>
</header>

<div class="article-wrap">
  <div class="article-body">
    ${g.intro}

    <h2 id="picks-at-a-glance">Our picks at a glance</h2>
    <div class="table-wrap">
      <table class="tbl">
        <caption>The picks · price ${esc(SITE.priceCheckedLabel)}</caption>
        <thead><tr><th scope="col">Pick</th><th scope="col">Product &amp; best for</th><th scope="col">Price</th></tr></thead>
        <tbody>${summaryRows}</tbody>
      </table>
    </div>

    <h2 id="picks">The picks in detail</h2>
    ${pickSections}

    ${compareTable}

    <h2 id="how-we-picked">How we picked</h2>
    ${g.howWePicked}

    <h2 id="what-to-look-for">What to look for</h2>
    ${g.whatToLookFor}

    ${toppsBlock}
    ${faqHtml}
    ${othersTable}

    <h2 id="sources">Sources</h2>
    <p class="small">Manufacturer and retailer pages we checked for this guide. Prices and stock can change after the date shown.</p>
    <ol class="sources">
      ${(g.sources || []).map((s) => `<li><a href="${esc(s.url)}" rel="noopener nofollow" target="_blank">${esc(s.label)}</a> <span class="checked">· checked Dec 25, 2026</span></li>`).join('')}
    </ol>

    <h2 id="related">Related guides</h2>
    <div class="related">
      ${related.map((r) => `<a href="/guides/${r.slug}/"><span class="r-cat">${esc((CATEGORIES.find((c) => c.key === r.category) || {}).label || 'Guide')}</span><span class="r-title">${esc(r.titleShort)}</span><span class="r-arrow">Read guide →</span></a>`).join('')}
    </div>
    <div style="margin-top:28px">${disclosureLine()}</div>
  </div>
</div>
</article>`;

  return layout({
    title: g.titleTag,
    description: g.metaDescription,
    canonicalPath,
    active: 'guides',
    body,
    jsonLd,
    ogImage: `/assets/img/og/${g.slug}.png`,
    ogType: 'article',
  });
}

/* ------------------------------------------------------------ prose pages */
export function prosePage({ slug, title, description, h1, dek, kicker, bodyHtml, updated = SITE.updated, active = null, ldExtra = [] }) {
  const path = `/${slug}/`;
  const canonical = SITE.url + path;
  const jsonLd = [
    ORG,
    {
      '@type': 'WebPage',
      '@id': `${canonical}#webpage`,
      url: canonical,
      name: h1,
      description,
      isPartOf: { '@id': `${SITE.url}/#website` },
      dateModified: updated,
    },
    crumbLd([{ name: 'Home', path: '/' }, { name: title, path }]),
    ...ldExtra,
  ];
  const body = `
<section class="page-head">
  <div class="wrap page-head-inner">
    ${breadcrumb([{ name: 'Home', path: '/' }, { name: title }])}
    <p class="kicker">${esc(kicker)}</p>
    <h1 class="display">${h1}</h1>
    <p class="lede">${esc(dek)}</p>
    <div class="article-meta"><span>Updated ${fmtDate(updated)}</span></div>
  </div>
</section>
<div class="prose article-body" style="padding-top:28px">
${bodyHtml}
</div>`;
  return layout({ title, description, canonicalPath: path, active, body, jsonLd, ogImage: '/assets/img/og/home.png' });
}

export function notFoundPage() {
  const body = `
<div class="nf">
  <p class="code">404</p>
  <h1>That card isn't in this binder.</h1>
  <p>The page you asked for doesn't exist or has moved. Try the guides hub, or head back to the home page.</p>
  <div class="hero-actions" style="justify-content:center">
    <a class="btn" href="/guides/">Browse all guides</a>
    <a class="btn btn-ghost" href="/">Home</a>
  </div>
</div>`;
  return layout({
    title: 'Page not found | Full Art Hunter',
    description: 'Page not found.',
    canonicalPath: '/404.html',
    body,
    noindex: true,
  });
}

/* -------------------------------------------------------- sitemap / feed */
export function sitemapXml(guides, news = []) {
  const staticPages = [
    ['/', SITE.updated], ['/guides/', SITE.updated], ['/news/', SITE.updated], ['/how-we-research/', SITE.updated],
    ['/about/', SITE.updated], ['/affiliate-disclosure/', SITE.updated], ['/privacy/', SITE.updated],
  ];
  const urls = [
    ...staticPages.map(([p, d]) => `  <url><loc>${SITE.url}${p}</loc><lastmod>${d}</lastmod></url>`),
    ...guides.map((g) => `  <url><loc>${SITE.url}/guides/${g.slug}/</loc><lastmod>${g.updated}</lastmod></url>`),
    ...news.map((n) => `  <url><loc>${SITE.url}/news/${n.slug}/</loc><lastmod>${n.date}</lastmod></url>`),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}

export function robotsTxt() {
  return `User-agent: *\nAllow: /\n\nSitemap: ${SITE.url}/sitemap.xml\n`;
}

export function feedXml(guides, news = []) {
  const guideItems = guides.map((g) => `    <item>
      <title>${esc(g.titleShort)}</title>
      <link>${SITE.url}/guides/${g.slug}/</link>
      <guid isPermaLink="true">${SITE.url}/guides/${g.slug}/</guid>
      <pubDate>${new Date(g.updated + 'T12:00:00Z').toUTCString()}</pubDate>
      <description>${esc(g.dek)}</description>
    </item>`).join('\n');
  const newsItems = news.slice().sort((a, b) => b.date.localeCompare(a.date)).map((n) => `    <item>
      <title>${esc(n.titleShort)}</title>
      <link>${SITE.url}/news/${n.slug}/</link>
      <guid isPermaLink="true">${SITE.url}/news/${n.slug}/</guid>
      <pubDate>${new Date(n.date + 'T12:00:00Z').toUTCString()}</pubDate>
      <category>News</category>
      <description>${esc(n.dek)}</description>
    </item>`).join('\n');
  const items = [newsItems, guideItems].filter(Boolean).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Full Art Hunter Reviews &amp; Guides</title>
    <link>${SITE.url}/</link>
    <atom:link href="${SITE.url}/feed.xml" rel="self" type="application/rss+xml"/>
    <description>Independent buying guides and card news for trading card supplies — TCG and sports cards.</description>
    <language>en-us</language>
    <lastBuildDate>${new Date(SITE.updated + 'T12:00:00Z').toUTCString()}</lastBuildDate>
${items}
  </channel>
</rss>
`;
}

export { fmtDate };

// Prose pages: how-we-research, about, affiliate-disclosure, privacy.
import { SITE } from './site.mjs';

const YT = SITE.links.youtube;

export const pages = [
  {
    slug: 'how-we-research',
    title: 'How We Research | Full Art Hunter',
    kicker: 'Our method',
    h1: 'How we <em>research</em>',
    dek: 'We are a research-first review site. Here is exactly what we do before a product becomes a pick — and what we deliberately do not claim.',
    description: 'How Full Art Hunter Reviews chooses trading card supply picks: manufacturer specification pages, dated retailer listings, published collector reviews, and a clear policy on hands-on testing and affiliate links.',
    active: 'research',
    updated: SITE.updated,
    bodyHtml: `
<p>Full Art Hunter Reviews exists to answer one question well: <em>which trading card supply should I buy, and why that one?</em> We answer it with the information a careful buyer could check themselves — written up so you don't have to open twenty tabs.</p>

<div class="value-grid">
  <div class="value-card"><span class="num">01 · SHORTLIST</span><h3>Products people can actually buy</h3><p>We pick products sold widely in the US, EU and Asia, restocked regularly, with a manufacturer page that states real specifications.</p></div>
  <div class="value-card"><span class="num">02 · COMPARE</span><h3>Published specs, side by side</h3><p>Card fit, outside dimensions, thickness, capacity, closure type, material and count per pack — taken from the maker's own page wherever it exists.</p></div>
  <div class="value-card"><span class="num">03 · PRICE</span><h3>Dated prices, labelled as such</h3><p>We check the maker's store and major retail listings on the date printed on each guide and label the price "checked Dec 2026".</p></div>
  <div class="value-card"><span class="num">04 · CONTEXT</span><h3>What owners report over time</h3><p>Shuffle feel, seam splits, corner wear, dust in a binder, magnets that loosen. We read published collector reviews and say that is where it comes from.</p></div>
</div>

<h2>What we do</h2>
<ol>
  <li><strong>Define the job.</strong> Each guide starts with a specific use — a 60-card Pokémon deck, a 700-card Topps set, a PSA or SGC submission, a master set in a zip binder — so a product wins for a reason, not in the abstract.</li>
  <li><strong>Read the manufacturer page first.</strong> Dimensions, thickness in microns or points, capacity, material, closure. If the maker does not publish a number, our table says <em>"not published"</em> rather than borrowing a figure from a shop listing. Where we do quote a retailer's number, we name it as a retailer listing.</li>
  <li><strong>Read the community.</strong> We read reviews on retailer listings, collector forums and specialist fit-check sites to learn what breaks and what annoys owners. That context shapes <em>Worth knowing</em> notes and the FAQ.</li>
  <li><strong>Check prices on one date.</strong> Prices come from the maker's store or major US retail listings on the date shown. We round and mark estimates with "≈". Prices change; the checked date tells you how fresh the number is.</li>
  <li><strong>Pick, then say what would change the pick.</strong> Every guide names a top pick, a runner-up and alternatives for a specific need or budget. The "What to look for" section is written so you can disagree with us and still buy well.</li>
</ol>

<h2>What we do not do</h2>
<div class="callout warn">
  <h4>We do not claim hands-on testing we have not done.</h4>
  <p>Full Art Hunter's editors have not physically tested every product in every guide. You will not find claims of months-long hands-on trials on this site unless a future guide genuinely reports one, with its method. Today our guides are <strong>specification-led reviews</strong>: manufacturer data, dated prices and published reviews, clearly labelled as such. That honesty is the point — a made-up test is worse than no test.</p>
</div>
<ul>
  <li><strong>No paid placements or sponsored picks.</strong> A brand cannot pay to be in a guide, to move up a list, or to change a verdict. No one sees a pick before publication.</li>
  <li><strong>No invented ratings.</strong> We do not run star scores or numerical ratings that would suggest measurements we didn't take.</li>
  <li><strong>No made-up specs.</strong> If we can't source a number, it isn't in the table.</li>
  <li><strong>No third-party trackers.</strong> The site loads no advertising pixels or third-party analytics. Visit counts come from Vercel Web Analytics, served from this site's own domain and without cookies. Fonts are self-hosted.</li>
</ul>

<h2>What our labels mean</h2>
<ul>
  <li><strong>Our top pick</strong> — the product we would point most buyers to first, based on its published specs, price and consistency of owner reports.</li>
  <li><strong>Runner-up</strong> — a close alternative that wins if one priority (glare, thickness, opacity, capacity) matters more to you.</li>
  <li><strong>Also great</strong> — a specialist choice: better for a particular job, type of card or setup.</li>
  <li><strong>Best budget</strong> — the pick that gives up the least when the price is the first constraint.</li>
  <li><strong>Other good options</strong> — worth buying for a narrow need, but not the best all-round answer.</li>
</ul>

<h2>Prices, dates and "checked Dec 2026"</h2>
<p>A guide marked <strong>Updated Dec 25, 2026</strong> has prices checked on that date. "≈" marks a price that is an approximate retail range rather than one store's listed price. "MSRP" means the manufacturer's suggested retail price. Retail prices, stock and pack sizes can change after the checked date, and platforms like Amazon and eBay show many sellers at different prices — the number in our tables is context, not a quote.</p>

<h2>Affiliate links</h2>
<p>Some links on this site go to Amazon, eBay, TCGplayer or Topps with an affiliate identifier. If you buy through them, we may earn a commission at no extra cost to you. That money pays for the site. Affiliate status has no effect on which products are picked or how they are described. Our <a href="/affiliate-disclosure/">affiliate disclosure</a> explains the details.</p>

<h2>Corrections</h2>
<p>Found a spec we got wrong, or a price that has clearly moved since the checked date? Tell us in a comment on our <a href="${YT}" rel="noopener" target="_blank">YouTube channel</a> and we will look at the source again. When we correct a guide we update the date on the page.</p>
`,
  },
  {
    slug: 'about',
    title: 'About Full Art Hunter | Full Art Hunter',
    kicker: 'About',
    h1: 'About <em>Full Art Hunter</em>',
    dek: 'Full Art Hunter is an independent trading-card content brand: daily card videos, free card tools, and now Reviews & Guides — a research-first buying-guide site for the supplies around the hobby, from Pokémon and One Piece to Topps Chrome, Bowman and Panini Prizm.',
    description: 'Full Art Hunter is an independent trading card content brand behind @Fullarthunter, the Full Art Hunter app and free card tools. Reviews & Guides is its editorial site for trading card supplies, covering TCG and sports cards.',
    active: 'about',
    updated: SITE.updated,
    bodyHtml: `
<p>Full Art Hunter started with a simple habit: hunting for that one full-art pull, pack after pack. That habit grew into content — pack openings and card comparisons on YouTube — and then into tools that collectors actually use every day.</p>

<h2>What Full Art Hunter makes</h2>
<ul>
  <li><strong>@Fullarthunter on YouTube</strong> — daily short-form card videos: pack openings, card comparisons and TCG value breakdowns.</li>
  <li><strong>The Full Art Hunter app</strong> — a collector's companion web app with set tracking and a Pokédex-style binder.</li>
  <li><strong>Free TCG tools</strong> — TCG Set ROI Ranking and a PSA 10 profit calculator, both free and in your browser.</li>
  <li><strong>Digital templates on Gumroad</strong> — checklists, trackers and guides for collectors and sellers.</li>
  <li><strong>Full Art Hunter Reviews &amp; Guides</strong> — this site: buying guides for sleeves, binders, holders, storage, deck boxes and grading supplies, for every kind of trading card — TCG and sports cards.</li>
</ul>

<div class="link-list">
  <a class="link-chip" href="${SITE.links.youtube}" rel="noopener" target="_blank">YouTube <span>@Fullarthunter</span></a>
  <a class="link-chip" href="${SITE.links.app}" rel="noopener" target="_blank">Full Art Hunter app</a>
  <a class="link-chip" href="${SITE.links.setRoi}" rel="noopener" target="_blank">TCG Set ROI Ranking</a>
  <a class="link-chip" href="${SITE.links.profitCalc}" rel="noopener" target="_blank">PSA 10 profit calculator</a>
  <a class="link-chip" href="${SITE.links.gumroad}" rel="noopener" target="_blank">Gumroad</a>
</div>

<h2>Why a supply review site?</h2>
<p>After enough packs, the next question is always the same: <em>how do I keep this card safe?</em> A full-art hit or a rookie card needs a sleeve, then a holder, a binder or a graded slab. The supply market is crowded, the labels are confusing (Japanese size vs standard size, points vs microns, Card Saver vs top loader) and a lot of advice online is really just an affiliate link with a paragraph attached.</p>
<p>We thought a collector could do better: a clear guide for each type of supply, built from what the manufacturers actually publish, with dated prices and a plain statement of what matters. That is this site.</p>

<h2>Editorial independence</h2>
<p>Full Art Hunter Reviews is editorially independent. Brands cannot pay for a pick, see a pick early or influence a verdict. We earn a commission on some retailer links at no extra cost to you; that is how the site is funded. We do not claim hands-on testing we have not done. Our full method is on the <a href="/how-we-research/">How we research</a> page.</p>

<h2>Questions and corrections</h2>
<p>We don't publish a contact email on the site. The fastest way to reach the editors is through our <a href="${YT}" rel="noopener" target="_blank">YouTube channel</a> — leave a comment on the latest video with the guide name and what you spotted.</p>

<div class="callout">
  <h4>Trademarks</h4>
  <p>Pokémon, One Piece, Magic: The Gathering and other game names are trademarks of their respective owners. Topps, Bowman, Panini, Prizm, PSA, SGC, Beckett and eBay are trademarks of their respective owners, and their logos and card images are not used on this site. Product names such as Dragon Shield, Ultra PRO, Ultimate Guard, Gamegenic, Vault X, BCW, Cardboard Gold, Pro-Mold, SLABBED and Dragon Shield are the property of their manufacturers. Full Art Hunter is not affiliated with, endorsed by or sponsored by any of them.</p>
</div>
`,
  },
  {
    slug: 'affiliate-disclosure',
    title: 'Affiliate Disclosure | Full Art Hunter',
    kicker: 'Policy',
    h1: 'Affiliate <em>disclosure</em>',
    dek: 'How Full Art Hunter Reviews makes money, which links are affiliate links, and why that never decides what we pick.',
    description: 'Full Art Hunter Reviews affiliate disclosure: we earn a commission if you buy through links on this site, at no extra cost to you. How affiliate links work and how they are kept separate from our picks.',
    updated: SITE.updated,
    bodyHtml: `
<div class="callout">
  <p><strong>The short version:</strong> We earn a commission if you buy through links on this page, at no extra cost to you.</p>
</div>

<h2>How the links work</h2>
<p>Full Art Hunter Reviews is reader-supported. Some outbound links on this site — for example "Check price on Amazon", "eBay listings", "TCGplayer" and "Topps.com" — go to a retailer or marketplace and include an affiliate identifier. If you click one of those links and then make a purchase, the retailer may pay us a commission. The price you pay is the same as it would be without our link.</p>
<p>Affiliate links always open in a new tab and are marked with <code>rel="sponsored nofollow noopener"</code> in the page source. Today, "Check price on Amazon" links are plain Amazon search links with no tracking tag, and Topps links are plain Topps.com search links; when a partner program approves our site, the same links will carry that program's identifier and may earn a commission.</p>

<h2>Programs</h2>
<p>We have applied (or intend to apply) to the following partner programs for approval of this site. Acceptance is not guaranteed and we will update this page when status changes:</p>
<ul>
  <li><strong>Amazon Associates</strong> — Amazon.com. As an Amazon Associate, Full Art Hunter earns from qualifying purchases once accepted into the program.</li>
  <li><strong>eBay Partner Network</strong> — eBay.com.</li>
  <li><strong>TCGplayer Affiliate Program</strong> — TCGplayer.com.</li>
  <li><strong>Topps affiliate program (Impact)</strong> — Topps.com, via the Impact affiliate network. We intend to apply; Topps links stay plain, untagged search links until then.</li>
</ul>

<h2>What commissions do not change</h2>
<ul>
  <li>Brands and retailers cannot pay to be included in a guide, moved up a list or given a better verdict.</li>
  <li>No one sees a pick before a guide is published.</li>
  <li>Every guide includes products chosen on published specifications and price. We include non-affiliate links where they help (for example a manufacturer's own specification page).</li>
  <li>We do not claim hands-on testing we have not done. Read the <a href="/how-we-research/">research method</a> for the full detail.</li>
</ul>

<h2>Cookies and your privacy</h2>
<p>This site sets no tracking cookies and loads no advertising or third-party analytics scripts. It counts visits with Vercel Web Analytics on its own domain, without cookies and without storing personal information. When you click through to a retailer, that retailer may set its own cookies to attribute the sale; those are governed by the retailer's privacy policy, not ours. Our <a href="/privacy/">privacy policy</a> explains what little data this site touches.</p>

<h2>Sponsored content</h2>
<p>We do not currently publish sponsored content. If that ever changes, the sponsored article will be labelled clearly at the top and will not be counted as an editorial pick.</p>

<h2>Questions</h2>
<p>Questions about how this site is funded can go through our <a href="${YT}" rel="noopener" target="_blank">YouTube channel</a>. This page was last updated on December 25, 2026.</p>
`,
  },
  {
    slug: 'privacy',
    title: 'Privacy Policy | Full Art Hunter',
    kicker: 'Policy',
    h1: 'Privacy <em>policy</em>',
    dek: 'The short version: this site has no accounts, no comments, no advertising and no third-party trackers. It counts visits with cookieless, first-party Vercel Web Analytics. Here is what is and is not collected.',
    description: 'Full Art Hunter Reviews privacy policy: no accounts, no comments, no advertising, no third-party trackers. Cookieless Vercel Web Analytics, self-hosted fonts, a local theme setting, and standard server logs from the host.',
    updated: SITE.updated,
    bodyHtml: `
<p><strong>Effective date:</strong> December 25, 2026</p>

<h2>Who we are</h2>
<p>Full Art Hunter Reviews (the "site") is an editorial website published by Full Art Hunter at fullarthunter-reviews.vercel.app. This policy explains what information the site handles when you visit.</p>

<h2>What the site does not collect</h2>
<ul>
  <li>No user accounts, sign-ups or newsletters.</li>
  <li>No comments or contact forms on the site.</li>
  <li>No advertising pixels, social-media tracking scripts or third-party analytics.</li>
  <li>No third-party embeds; fonts, styles and the visit-counting script are served from this site itself.</li>
</ul>

<h2>What the site does handle</h2>
<ul>
  <li><strong>Theme preference.</strong> If you toggle between dark and light mode, your choice is stored in your own browser's <code>localStorage</code> (key <code>fah-theme</code>). It never leaves your device and is not visible to us.</li>
  <li><strong>Aggregate visit counts.</strong> The site uses Vercel Web Analytics to count page views and tell us which pages are read and where visitors arrive from. It works without cookies, does not fingerprint browsers, does not track you across other sites, and does not store personal information. Vercel records the page path, the referring site, the country, the device type and the browser as aggregate counts. See <a href="https://vercel.com/docs/analytics/privacy-policy" rel="noopener nofollow" target="_blank">Vercel Web Analytics and privacy</a>.</li>
  <li><strong>Server logs.</strong> The site is hosted on Vercel. Like any web host, Vercel processes standard request data — such as IP address, browser user agent, requested path and timestamp — to deliver pages, keep the service secure and prevent abuse. We do not use these logs to identify individual visitors, and we do not combine them with other data. See <a href="https://vercel.com/legal/privacy-policy" rel="noopener nofollow" target="_blank">Vercel's privacy policy</a>.</li>
</ul>

<h2>Affiliate and outbound links</h2>
<p>Links to retailers (Amazon, eBay, TCGplayer, Topps) and to our other tools (YouTube, the Full Art Hunter app, Gumroad) take you to other websites. Those sites have their own privacy policies and may set cookies once you arrive. We do not control them. When you click an affiliate link, the destination retailer may record that the visit came from this site; our <a href="/affiliate-disclosure/">affiliate disclosure</a> explains how those links work.</p>

<h2>Your choices</h2>
<ul>
  <li>You can clear the stored theme choice at any time from your browser's site-data settings.</li>
  <li>Blocking outbound links or using a content blocker does not affect the text of any guide.</li>
</ul>

<h2>Children</h2>
<p>The site is general-audience editorial content about trading card supplies. It is not directed to children under 13, and we do not knowingly collect personal information from anyone.</p>

<h2>Changes</h2>
<p>If the site adds ads, accounts, custom event tracking or any other data collection, this policy will be updated before that change goes live, with a new effective date. The current version is dated December 25, 2026.</p>

<h2>Questions</h2>
<p>Privacy questions can go through our <a href="${YT}" rel="noopener" target="_blank">YouTube channel</a>.</p>
`,
  },
];

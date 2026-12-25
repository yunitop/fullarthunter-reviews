// Original vector illustrations for Full Art Hunter Reviews.
// Every graphic is drawn here as inline SVG — no licensed card art, no photos.

const GOLD = '#FFB800';
const GOLD2 = '#FFE27A';
const PURPLE = '#6A4FE0';
const PURPLE2 = '#9A86FF';
const MINT = '#6DFFC2';
const INK = '#1A1436';

const spark = (x, y, s = 1, color = GOLD2, op = 0.95) =>
  `<path d="M${x} ${y - 7 * s}L${x + 1.7 * s} ${y - 1.7 * s}L${x + 7 * s} ${y}L${x + 1.7 * s} ${y + 1.7 * s}L${x} ${y + 7 * s}L${x - 1.7 * s} ${y + 1.7 * s}L${x - 7 * s} ${y}L${x - 1.7 * s} ${y - 1.7 * s}Z" fill="${color}" opacity="${op}"/>`;

/** Abstract "full art" card face (no real card art): sun, horizon, holo band. */
function cardFace(x, y, w, h, gid, r = 6) {
  return `
  <g transform="translate(${x} ${y})">
    <rect width="${w}" height="${h}" rx="${r}" fill="url(#${gid})"/>
    <rect x="3" y="3" width="${w - 6}" height="${h - 6}" rx="${r - 2}" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="1"/>
    <circle cx="${w * 0.62}" cy="${h * 0.34}" r="${w * 0.17}" fill="${GOLD2}" opacity=".95"/>
    <path d="M0 ${h * 0.72} L${w * 0.26} ${h * 0.5} L${w * 0.46} ${h * 0.66} L${w * 0.7} ${h * 0.42} L${w} ${h * 0.68} L${w} ${h} L0 ${h} Z" fill="rgba(13,10,26,.55)"/>
    <path d="M0 ${h * 0.58} L${w * 0.2} ${h * 0.64} L${w * 0.5} ${h * 0.54} L${w * 0.8} ${h * 0.68} L${w} ${h * 0.6} L${w} ${h} L0 ${h} Z" fill="rgba(109,255,194,.18)"/>
    <path d="M${w * 0.1} ${h * 0.86} q${w * 0.16} -${h * 0.08} ${w * 0.32} 0 t${w * 0.32} 0" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.4"/>
  </g>`;
}

function defs(...grads) {
  return `<defs>${grads.join('')}</defs>`;
}

const purity = (id, a, b, c) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;

const svg = (vb, inner, cls = '') =>
  `<svg class="ill ${cls}" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true" focusable="false">${inner}</svg>`;

/* ------------------------------------------------------------------ hero */
export const heroArt = svg('0 0 520 440', `
${defs(
  purity('hero-card', '#3B2A8C', PURPLE, '#1B1340'),
  purity('hero-binder', '#2A1F63', '#4B36B8', '#17112E'),
  '<linearGradient id="hero-sheen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".48" stop-color="#fff" stop-opacity=".38"/><stop offset=".52" stop-color="#FFE27A" stop-opacity=".45"/><stop offset=".62" stop-color="#fff" stop-opacity="0"/></linearGradient>',
  '<radialGradient id="hero-glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#9A86FF" stop-opacity=".55"/><stop offset="1" stop-color="#9A86FF" stop-opacity="0"/></radialGradient>'
)}
<ellipse cx="262" cy="226" rx="238" ry="206" fill="url(#hero-glow)"/>
<g opacity=".55" stroke="rgba(255,255,255,.14)" stroke-width="1">
  <path d="M40 360 H480"/><path d="M60 392 H460"/><path d="M90 420 H430"/>
</g>

<!-- binder behind -->
<g transform="rotate(-9 250 230)">
  <rect x="126" y="70" width="262" height="318" rx="22" fill="url(#hero-binder)" stroke="rgba(255,255,255,.18)" stroke-width="2"/>
  <rect x="142" y="88" width="230" height="282" rx="14" fill="rgba(13,10,26,.42)" stroke="rgba(255,255,255,.12)"/>
  <g fill="rgba(255,255,255,.08)" stroke="rgba(255,255,255,.14)">
    ${[0, 1, 2].map((r) => [0, 1, 2].map((c) => `<rect x="${158 + c * 72}" y="${104 + r * 86}" width="62" height="78" rx="6"/>`).join('')).join('')}
  </g>
  <rect x="262" y="40" width="30" height="36" rx="8" fill="${GOLD}" opacity=".9"/>
</g>

<!-- toploader behind the card -->
<g transform="rotate(7 300 240)">
  <rect x="186" y="34" width="184" height="296" rx="14" fill="rgba(154,134,255,.10)" stroke="rgba(255,255,255,.4)" stroke-width="3"/>
  <rect x="196" y="54" width="164" height="256" rx="8" fill="url(#hero-card)" stroke="rgba(255,255,255,.25)"/>
  ${cardFace(204, 62, 148, 240, 'hero-card', 6)}
  <path d="M196 54 L360 54 L360 310 L196 310 Z" fill="url(#hero-sheen)"/>
</g>

<!-- front card, slightly tilted -->
<g transform="rotate(-5 240 262)">
  <rect x="118" y="138" width="170" height="248" rx="16" fill="#0D0A1A" opacity=".5" transform="translate(8 12)"/>
  <rect x="118" y="138" width="170" height="248" rx="16" fill="rgba(255,255,255,.06)" stroke="rgba(255,255,255,.45)" stroke-width="3"/>
  ${cardFace(128, 148, 150, 228, 'hero-card', 8)}
  <path d="M128 148 L278 148 L278 376 L128 376 Z" fill="url(#hero-sheen)" opacity=".8"/>
</g>

<!-- sleeve edge in front -->
<g transform="rotate(11 380 300)">
  <rect x="330" y="206" width="118" height="168" rx="10" fill="rgba(255,184,0,.10)" stroke="${GOLD2}" stroke-width="2.5"/>
  <path d="M338 216 H440" stroke="${GOLD2}" stroke-width="4" stroke-linecap="round" opacity=".85"/>
  <path d="M344 240 H434" stroke="rgba(255,255,255,.45)" stroke-width="2" stroke-linecap="round"/>
  <path d="M344 252 H412" stroke="rgba(255,255,255,.25)" stroke-width="2" stroke-linecap="round"/>
</g>

${spark(108, 92, 3.2)}${spark(452, 130, 2.2, '#fff', 0.8)}${spark(430, 392, 2.6, MINT, 0.85)}${spark(82, 318, 1.8, PURPLE2)}
`);

/* ---------------------------------------------------------------- sleeves */
export const illSleeves = svg('0 0 220 170', `
${defs(purity('ill-sl', '#3B2A8C', PURPLE, '#1B1340'))}
<g transform="rotate(-14 86 96)">
  <rect x="34" y="28" width="78" height="112" rx="10" fill="rgba(154,134,255,.28)" stroke="rgba(255,255,255,.35)" stroke-width="2"/>
</g>
<g transform="rotate(-5 102 92)">
  <rect x="54" y="26" width="78" height="112" rx="10" fill="url(#ill-sl)" stroke="rgba(255,255,255,.55)" stroke-width="2"/>
  <path d="M62 36 H124" stroke="${GOLD2}" stroke-width="3" stroke-linecap="round"/>
</g>
<g transform="rotate(6 126 88)">
  <rect x="86" y="22" width="80" height="114" rx="10" fill="rgba(109,255,194,.14)" stroke="${MINT}" stroke-width="2"/>
  <path d="M94 34 H158" stroke="${MINT}" stroke-width="3" stroke-linecap="round" opacity=".8"/>
</g>
${spark(176, 44, 1.8)}${spark(40, 140, 1.4, PURPLE2)}
`);

/* ------------------------------------------------------------------ penny */
export const illPenny = svg('0 0 220 170', `
${defs(purity('ill-pn', '#2B2166', PURPLE, '#151030'))}
<rect x="52" y="20" width="118" height="132" rx="10" fill="rgba(255,255,255,.05)" stroke="rgba(255,255,255,.42)" stroke-width="2.5"/>
<rect x="64" y="34" width="94" height="114" rx="7" fill="url(#ill-pn)" stroke="rgba(255,255,255,.3)" transform="rotate(-4 111 91)"/>
<circle cx="128" cy="66" r="18" fill="${GOLD2}" opacity=".9"/>
<path d="M64 122 L92 98 L112 112 L138 86 L158 106 L158 148 L64 148 Z" fill="rgba(13,10,26,.5)"/>
<path d="M52 20 H170" stroke="${GOLD2}" stroke-width="3" stroke-linecap="round"/>
<g stroke="rgba(255,255,255,.22)" stroke-width="1.6"><path d="M178 40 V140"/><path d="M186 52 V128"/></g>
${spark(36, 46, 1.8)}${spark(186, 30, 1.5, MINT)}
`);

/* ----------------------------------------------------------------- binder */
export const illBinder = svg('0 0 220 170', `
${defs(purity('ill-bd', '#33258A', PURPLE, '#17112E'))}
<rect x="34" y="16" width="152" height="140" rx="14" fill="url(#ill-bd)" stroke="rgba(255,255,255,.28)" stroke-width="2"/>
<rect x="48" y="30" width="124" height="114" rx="8" fill="rgba(13,10,26,.4)" stroke="rgba(255,255,255,.16)"/>
${[0, 1, 2].map((r) => [0, 1, 2].map((c) => {
  const x = 56 + c * 39, y = 37 + r * 36;
  const isCard = (r === 1 && c === 1) || (r === 0 && c === 2);
  return isCard
    ? `<rect x="${x}" y="${y}" width="31" height="31" rx="4" fill="${GOLD}" opacity=".9"/><circle cx="${x + 19}" cy="${y + 11}" r="5" fill="${GOLD2}"/>`
    : `<rect x="${x}" y="${y}" width="31" height="31" rx="4" fill="rgba(255,255,255,.09)" stroke="rgba(255,255,255,.2)"/>`;
}).join('')).join('')}
<rect x="174" y="26" width="14" height="26" rx="4" fill="${GOLD2}"/>
${spark(190, 132, 1.7)}${spark(22, 120, 1.4, PURPLE2)}
`);

/* -------------------------------------------------------------- toploader */
export const illToploader = svg('0 0 220 170', `
${defs(purity('ill-tl', '#3B2A8C', PURPLE, '#1B1340'))}
<rect x="62" y="14" width="98" height="146" rx="12" fill="rgba(154,134,255,.10)" stroke="rgba(255,255,255,.5)" stroke-width="4"/>
<rect x="73" y="28" width="76" height="118" rx="6" fill="url(#ill-tl)" stroke="rgba(255,255,255,.25)"/>
<circle cx="118" cy="62" r="15" fill="${GOLD2}"/>
<path d="M73 112 L98 90 L116 104 L138 82 L149 94 L149 146 L73 146 Z" fill="rgba(13,10,26,.5)"/>
<path d="M62 14 H160" stroke="${GOLD2}" stroke-width="4" stroke-linecap="round"/>
<g transform="rotate(10 170 96)"><rect x="148" y="56" width="46" height="80" rx="8" fill="rgba(109,255,194,.14)" stroke="${MINT}" stroke-width="2"/><circle cx="171" cy="72" r="4" fill="${MINT}"/></g>
${spark(36, 44, 1.8)}${spark(190, 150, 1.4, PURPLE2)}
`);

/* ---------------------------------------------------------------- storage */
export const illStorage = svg('0 0 220 170', `
<rect x="20" y="42" width="180" height="96" rx="10" fill="#2A2058" stroke="rgba(255,255,255,.3)" stroke-width="2"/>
<rect x="20" y="42" width="180" height="22" rx="10" fill="${PURPLE}"/>
<rect x="86" y="58" width="48" height="16" rx="4" fill="${GOLD2}"/>
${Array.from({ length: 15 }, (_, i) => `<rect x="${32 + i * 11}" y="78" width="7" height="50" rx="2" fill="${i % 4 === 1 ? GOLD : 'rgba(255,255,255,.32)'}" opacity="${0.5 + (i % 3) * 0.2}"/>`).join('')}
<path d="M20 128 H200" stroke="rgba(255,255,255,.25)"/>
${spark(196, 34, 1.8)}${spark(30, 154, 1.4, MINT)}
`);

/* ---------------------------------------------------------------- grading */
export const illGrading = svg('0 0 220 170', `
${defs(purity('ill-gr', '#3B2A8C', PURPLE, '#1B1340'))}
<g transform="rotate(-5 110 86)">
  <rect x="54" y="12" width="108" height="150" rx="8" fill="rgba(255,255,255,.07)" stroke="rgba(255,255,255,.45)" stroke-width="2.4"/>
  <path d="M54 30 H162" stroke="${GOLD2}" stroke-width="5"/>
  <rect x="68" y="38" width="80" height="112" rx="5" fill="url(#ill-gr)" stroke="rgba(255,255,255,.22)"/>
  <circle cx="118" cy="70" r="14" fill="${GOLD2}"/>
  <path d="M68 116 L92 96 L110 108 L132 88 L148 102 L148 150 L68 150 Z" fill="rgba(13,10,26,.5)"/>
</g>
<g transform="rotate(12 176 110)"><rect x="156" y="66" width="40" height="86" rx="7" fill="rgba(255,184,0,.14)" stroke="${GOLD}" stroke-width="2"/></g>
${spark(36, 48, 1.8)}${spark(196, 34, 1.5, MINT)}
`);

/* ---------------------------------------------------------------- deck box */
export const illDeckbox = svg('0 0 220 170', `
<rect x="52" y="56" width="116" height="98" rx="14" fill="${PURPLE}" stroke="rgba(255,255,255,.3)" stroke-width="2"/>
<rect x="52" y="56" width="116" height="20" rx="10" fill="rgba(13,10,26,.4)"/>
<rect x="66" y="34" width="88" height="40" rx="8" fill="#221A4A" stroke="rgba(255,255,255,.3)"/>
<rect x="78" y="42" width="64" height="10" rx="3" fill="${GOLD2}" opacity=".9"/>
<rect x="66" y="78" width="88" height="62" rx="8" fill="rgba(13,10,26,.35)"/>
<path d="M80 132 L80 96 L94 96 L94 132 Z M100 132 L100 86 L114 86 L114 132 Z M120 132 L120 92 L134 92 L134 132 Z" fill="rgba(255,255,255,.35)"/>
<circle cx="186" cy="126" r="14" fill="${MINT}" opacity=".9"/><circle cx="180" cy="124" r="2.4" fill="#0D0A1A"/><circle cx="190" cy="121" r="2.4" fill="#0D0A1A"/><circle cx="187" cy="131" r="2.4" fill="#0D0A1A"/>
${spark(32, 40, 1.8)}${spark(190, 50, 1.4, GOLD2)}
`);

/* ---------------------------------------------------------------- playmat */
export const illPlaymat = svg('0 0 220 170', `
<rect x="24" y="38" width="150" height="104" rx="10" fill="#2B2166" stroke="${PURPLE2}" stroke-width="2.4"/>
<g fill="none" stroke="rgba(255,255,255,.3)" stroke-width="1.4" stroke-dasharray="5 4">
  <rect x="38" y="54" width="46" height="30" rx="4"/><rect x="92" y="54" width="46" height="30" rx="4"/><rect x="38" y="94" width="100" height="32" rx="4"/>
</g>
<circle cx="146" cy="108" r="12" fill="${GOLD2}" opacity=".9"/>
<g transform="rotate(16 186 80)"><rect x="172" y="28" width="30" height="104" rx="14" fill="${GOLD}" opacity=".9"/><rect x="172" y="28" width="30" height="18" rx="9" fill="${GOLD2}"/></g>
${spark(48, 28, 1.8)}${spark(190, 146, 1.5, MINT)}
`);

/* --------------------------------------------------------------- one piece */
export const illOnePiece = svg('0 0 220 170', `
${defs(purity('ill-op', '#33258A', PURPLE, '#17112E'))}
<rect x="30" y="16" width="160" height="140" rx="14" fill="url(#ill-op)" stroke="rgba(255,255,255,.28)" stroke-width="2"/>
<g>${[0, 1].map((r) => [0, 1, 2].map((c) => {
  const x = 44 + c * 46, y = 30 + r * 58;
  return `<g><rect x="${x}" y="${y}" width="38" height="50" rx="5" fill="${GOLD}" opacity=".92"/><circle cx="${x + 19}" cy="${y + 16}" r="7" fill="${GOLD2}"/><path d="M${x + 5} ${y + 44} L${x + 14} ${y + 30} L${x + 22} ${y + 38} L${x + 33} ${y + 28} L${x + 33} ${y + 44} Z" fill="rgba(13,10,26,.5)"/></g>`;
}).join('')).join('')}</g>
<rect x="164" y="24" width="12" height="24" rx="4" fill="${MINT}"/>
${spark(190, 150, 1.5)}${spark(20, 60, 1.4, GOLD2)}
`);

/* ---------------------------------------------------------------- display */
export const illDisplay = svg('0 0 220 170', `
<rect x="40" y="14" width="140" height="140" rx="10" fill="rgba(255,255,255,.05)" stroke="${GOLD2}" stroke-width="4"/>
<rect x="58" y="30" width="104" height="110" rx="6" fill="#241B52" stroke="rgba(255,255,255,.25)"/>
<rect x="72" y="42" width="76" height="86" rx="5" fill="${PURPLE}"/>
<circle cx="120" cy="70" r="14" fill="${GOLD2}"/>
<path d="M72 104 L96 84 L114 96 L134 78 L148 92 L148 128 L72 128 Z" fill="rgba(13,10,26,.5)"/>
<rect x="58" y="132" width="104" height="12" rx="3" fill="rgba(255,184,0,.3)"/>
<path d="M40 14 L54 14 M40 14 L40 28" stroke="${GOLD}" stroke-width="5"/>
<path d="M180 14 L166 14 M180 14 L180 28" stroke="${GOLD}" stroke-width="5"/>
${spark(26, 44, 1.8)}${spark(192, 120, 1.5, MINT)}
`);

/* ---------------------------------------------------------------- shipping */
export const illShipping = svg('0 0 220 170', `
<rect x="28" y="46" width="164" height="94" rx="8" fill="#2A2058" stroke="rgba(255,255,255,.3)" stroke-width="2"/>
<path d="M28 46 L112 86 L196 46" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="2"/>
<g transform="rotate(-8 108 84)">
  <rect x="68" y="26" width="82" height="116" rx="10" fill="rgba(154,134,255,.12)" stroke="rgba(255,255,255,.5)" stroke-width="3"/>
  <rect x="78" y="40" width="62" height="88" rx="5" fill="${PURPLE}"/>
  <circle cx="116" cy="66" r="12" fill="${GOLD2}"/>
  <path d="M78 108 L98 90 L112 102 L132 84 L140 92 L140 128 L78 128 Z" fill="rgba(13,10,26,.5)"/>
</g>
<rect x="140" y="96" width="44" height="24" rx="6" fill="${GOLD}" transform="rotate(-8 162 108)"/>
${spark(36, 36, 1.8)}${spark(190, 150, 1.5, MINT)}
`);

/* ------------------------------------------------------------- sports card */
export const illSports = svg('0 0 220 170', `
${defs(purity('ill-sp', '#2F4B8C', '#4E6FD1', '#141B3A'))}
<rect x="52" y="10" width="116" height="150" rx="12" fill="rgba(154,134,255,.10)" stroke="rgba(255,255,255,.5)" stroke-width="4"/>
<rect x="63" y="24" width="94" height="122" rx="6" fill="url(#ill-sp)" stroke="rgba(255,255,255,.25)"/>
<path d="M63 24 H157" stroke="${GOLD2}" stroke-width="4"/>
<circle cx="110" cy="70" r="19" fill="none" stroke="rgba(255,255,255,.75)" stroke-width="2"/>
<path d="M95 62 q8 8 0 16 M125 62 q-8 8 0 16" fill="none" stroke="${GOLD2}" stroke-width="2" stroke-linecap="round"/>
<path d="M100 78 q10 4 20 0" fill="none" stroke="${GOLD2}" stroke-width="2" stroke-linecap="round"/>
<path d="M63 112 L86 96 L102 106 L122 90 L145 106 L157 98 L157 146 L63 146 Z" fill="rgba(13,10,26,.5)"/>
<path d="M72 44 l6 -10 l6 10 z" fill="${MINT}" opacity=".9"/>
<g transform="rotate(11 176 104)"><rect x="156" y="58" width="42" height="92" rx="8" fill="rgba(255,184,0,.14)" stroke="${GOLD}" stroke-width="2"/><rect x="164" y="70" width="26" height="40" rx="4" fill="rgba(255,255,255,.22)"/></g>
${spark(34, 42, 1.8)}${spark(190, 34, 1.5, MINT)}${spark(30, 144, 1.4, PURPLE2)}
`);

/* ------------------------------------------------------ thick magnetic card */
export const illThickCard = svg('0 0 220 170', `
${defs(purity('ill-tc', '#3B2A8C', PURPLE, '#1B1340'))}
<g transform="rotate(-4 110 86)">
  <rect x="54" y="12" width="112" height="148" rx="14" fill="rgba(255,255,255,.07)" stroke="${GOLD2}" stroke-width="4"/>
  <rect x="60" y="18" width="100" height="136" rx="11" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="1.4"/>
  <rect x="70" y="30" width="80" height="112" rx="6" fill="url(#ill-tc)" stroke="rgba(255,255,255,.22)"/>
  <rect x="80" y="62" width="30" height="38" rx="4" fill="${GOLD}" opacity=".92"/>
  <path d="M80 62 L110 100 M110 62 L80 100" stroke="rgba(13,10,26,.35)" stroke-width="1.6"/>
  <path d="M118 48 l5 -8 l5 8 z" fill="${MINT}"/>
  <path d="M118 96 h24 M118 106 h18 M118 116 h24" stroke="rgba(255,255,255,.55)" stroke-width="2.4" stroke-linecap="round"/>
  <circle cx="160" cy="28" r="5" fill="${GOLD2}"/><circle cx="160" cy="144" r="5" fill="${GOLD2}"/>
</g>
<g transform="rotate(14 182 90)"><rect x="166" y="42" width="30" height="96" rx="8" fill="rgba(109,255,194,.14)" stroke="${MINT}" stroke-width="2"/></g>
${spark(30, 40, 1.8)}${spark(24, 132, 1.4, PURPLE2)}${spark(190, 152, 1.4, GOLD2)}
`);

/* ------------------------------------------------------------ authenticity */
export const illAuthenticity = svg('0 0 220 170', `
${defs(purity('ill-au', '#3B2A8C', PURPLE, '#1B1340'))}
<polygon points="150,28 120,58 84,140 160,140" fill="${PURPLE2}" opacity=".22"/>
<polygon points="150,34 130,60 104,128 148,128" fill="${MINT}" opacity=".18"/>
<g transform="rotate(-6 74 88)">
  <rect x="28" y="24" width="92" height="128" rx="9" fill="url(#ill-au)" stroke="rgba(255,255,255,.55)" stroke-width="2.4"/>
  <path d="M28 44 H120" stroke="${GOLD2}" stroke-width="5"/>
  <circle cx="86" cy="74" r="15" fill="${GOLD2}"/>
  <path d="M40 58 h34 M40 66 h24" stroke="rgba(255,255,255,.6)" stroke-width="3" stroke-linecap="round"/>
  <path d="M34 140 L58 114 L76 126 L96 104 L114 120 L120 114 L120 148 L34 148 Z" fill="rgba(13,10,26,.55)"/>
</g>
<g transform="rotate(38 168 46)">
  <rect x="156" y="16" width="24" height="58" rx="8" fill="${GOLD}"/>
  <rect x="156" y="16" width="24" height="14" rx="7" fill="${GOLD2}"/>
  <rect x="160" y="74" width="16" height="10" rx="3" fill="${INK}"/>
  <rect x="163" y="34" width="10" height="16" rx="3" fill="${INK}" opacity=".45"/>
</g>
<circle cx="130" cy="104" r="27" fill="rgba(255,255,255,.16)" stroke="${GOLD2}" stroke-width="5"/>
<circle cx="130" cy="104" r="19" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.4"/>
<g fill="${MINT}"><circle cx="122" cy="98" r="2.2"/><circle cx="130" cy="94" r="2.2"/><circle cx="138" cy="98" r="2.2"/></g>
<g fill="${GOLD}"><circle cx="126" cy="106" r="2.2"/><circle cx="134" cy="106" r="2.2"/></g>
<g fill="${PURPLE2}"><circle cx="122" cy="114" r="2.2"/><circle cx="130" cy="110" r="2.2"/><circle cx="138" cy="114" r="2.2"/></g>
<path d="M150 124 L178 152" stroke="${GOLD}" stroke-width="9" stroke-linecap="round"/>
${spark(30, 20, 1.8)}${spark(196, 20, 1.5)}${spark(24, 148, 1.4, MINT)}
`);

export const illustrations = {
  sleeves: illSleeves,
  penny: illPenny,
  binder: illBinder,
  toploader: illToploader,
  storage: illStorage,
  grading: illGrading,
  deckbox: illDeckbox,
  playmat: illPlaymat,
  onepiece: illOnePiece,
  display: illDisplay,
  shipping: illShipping,
  sportscard: illSports,
  thickcard: illThickCard,
  authenticity: illAuthenticity,
};

export const hero = heroArt;
export { GOLD, GOLD2, PURPLE, PURPLE2, MINT, INK };

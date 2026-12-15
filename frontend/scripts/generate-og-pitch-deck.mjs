// Generate public/og-pitch-deck.png (1200x630) for the /pitch-deck link.
// WhatsApp-safe: all core content sits inside the central 596x594 square
// (x 302..898, y 18..612). Side wings fill the 1.91:1 rect view.
// Bengali text comes from src/data/bnStrings.ts (generated, never hand-typed).
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';

const scriptDir = dirname(fileURLToPath(import.meta.url));
const frontendDir = resolve(scriptDir, '..');

// --- BN strings from the generated TS module (plain JSON-ish pairs) ---
const bnTs = readFileSync(resolve(frontendDir, 'src/data/bnStrings.ts'), 'utf8');
const pairRe = /"([a-z0-9_]+)":\s*"((?:[^"\\]|\\.)*)"/g;
const BN = {};
let mm;
while ((mm = pairRe.exec(bnTs))) BN[mm[1]] = JSON.parse('"' + mm[2] + '"');
const bn = (k) => BN[k] || k;

// --- fonts as base64 data URIs ---
const font = (p) =>
  'data:font/woff2;base64,' + readFileSync(resolve(frontendDir, 'node_modules/@fontsource', p)).toString('base64');
const FACES = `
@font-face { font-family:'NotoBN'; src:url('${font('noto-sans-bengali/files/noto-sans-bengali-bengali-400-normal.woff2')}') format('woff2'); font-weight:400; }
@font-face { font-family:'NotoBN'; src:url('${font('noto-sans-bengali/files/noto-sans-bengali-bengali-700-normal.woff2')}') format('woff2'); font-weight:700; }
@font-face { font-family:'Inter'; src:url('${font('inter/files/inter-latin-400-normal.woff2')}') format('woff2'); font-weight:400; }
@font-face { font-family:'Inter'; src:url('${font('inter/files/inter-latin-600-normal.woff2')}') format('woff2'); font-weight:600; }
@font-face { font-family:'Inter'; src:url('${font('inter/files/inter-latin-700-normal.woff2')}') format('woff2'); font-weight:700; }
`;

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// wing stat block
const wingStat = (x, y, big, small) => `
  <text x="${x}" y="${y}" font-family="Inter" font-weight="700" font-size="26" fill="#34D399">${esc(big)}</text>
  <text x="${x}" y="${y + 22}" font-family="Inter" font-weight="400" font-size="13" fill="#94A3B8">${esc(small)}</text>`;

const W = 1200, H = 630;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<style>${FACES}
text { dominant-baseline: auto; }
</style>
<rect width="${W}" height="${H}" fill="#070B14"/>
${Array.from({ length: 19 }, (_, i) => `<line x1="${(i + 1) * 63}" y1="0" x2="${(i + 1) * 63}" y2="${H}" stroke="#0F1B2E" stroke-width="1"/>`).join('\n')}
${Array.from({ length: 9 }, (_, i) => `<line x1="0" y1="${(i + 1) * 70}" x2="${W}" y2="${(i + 1) * 70}" stroke="#0F1B2E" stroke-width="1"/>`).join('\n')}

<!-- LEFT WING: market, sourced -->
<rect x="36" y="60" width="232" height="510" rx="20" fill="#0D1420" stroke="#1E293B" stroke-width="1.5"/>
<text x="60" y="104" font-family="Inter" font-weight="700" font-size="14" letter-spacing="2" fill="#64748B">MARKET, SOURCED</text>
${wingStat(60, 160, '$48.00B', 'BD goods exports FY2025-26 (EPB)')}
${wingStat(60, 236, '7.8M', 'CMSMEs in Bangladesh (BBS census)')}
${wingStat(60, 312, '88 / 139', 'LPI 2023 rank (World Bank)')}
${wingStat(60, 388, '$231.74B', 'Global SaaS 2025 (Straits)')}
${wingStat(60, 464, '$23.5M/yr', 'BD SOM at $49/factory/mo (est.)')}
<text x="60" y="540" font-family="Inter" font-size="11" fill="#475569">Sources cited with year in deck</text>

<!-- RIGHT WING: live product -->
<rect x="932" y="60" width="232" height="510" rx="20" fill="#0D1420" stroke="#1E293B" stroke-width="1.5"/>
<text x="956" y="104" font-family="Inter" font-weight="700" font-size="14" letter-spacing="2" fill="#64748B">LIVE PRODUCT</text>
${wingStat(956, 160, '71', 'accounts on the platform')}
${wingStat(956, 236, '39 / 88', 'factories / products')}
${wingStat(956, 312, '28 RFQs', '116 routes, 107 OpenAPI paths')}
${wingStat(956, 388, '62 / 97', 'supply graph nodes / edges')}
${wingStat(956, 464, '43 / 43', 'deploy route checks healthy')}
<text x="956" y="540" font-family="Inter" font-size="11" fill="#475569">exportpilot.equisaas-bd.com</text>

<!-- CENTRAL WHATSAPP-SAFE SQUARE: x 302..898, y 18..612 -->
<rect x="302" y="18" width="596" height="594" rx="28" fill="#0D1420" stroke="#10B981" stroke-width="2.5"/>

<!-- logo mark -->
<g transform="translate(568,44) scale(0.64)">
  <rect x="0" y="0" width="100" height="100" rx="24" fill="#10B981"/>
  <path d="M28 62 L50 36 L72 62" stroke="#070B14" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="50" cy="70" r="7" fill="#070B14"/>
</g>

<!-- badge -->
<rect x="428" y="128" width="344" height="34" rx="17" fill="#052E22" stroke="#10B981" stroke-width="1"/>
<text x="600" y="150" text-anchor="middle" font-family="Inter" font-weight="600" font-size="15" fill="#34D399">AIBC 2026 | IndustrySphere AI</text>

<!-- BN headline + latin brand -->
<text x="600" y="238" text-anchor="middle" font-family="NotoBN" font-weight="700" font-size="62" fill="#F8FAFC" textLength="540" lengthAdjust="spacingAndGlyphs">${esc(bn('deck_s1_title_bn'))}</text>
<text x="600" y="292" text-anchor="middle" font-family="Inter" font-weight="700" font-size="38" fill="#34D399">ExportPilot AI</text>
<text x="600" y="336" text-anchor="middle" font-family="NotoBN" font-weight="400" font-size="24" fill="#CBD5E1" textLength="540" lengthAdjust="spacingAndGlyphs">${esc(bn('deck_hairline_label_bn'))}</text>

<!-- three pillar cards, inside the square -->
${[['Forecasting', 'dwell + congestion'], ['Optimization', 'graph + routing'], ['Agents', 'news + CV + pipeline']].map(([t, s], i) => {
  const x = 330 + i * 185;
  return `<rect x="${x}" y="372" width="169" height="96" rx="14" fill="#111C30" stroke="#1E293B" stroke-width="1.2"/>
  <circle cx="${x + 26}" cy="${372 + 30}" r="7" fill="#10B981"/>
  <text x="${x + 42}" y="${372 + 36}" font-family="Inter" font-weight="700" font-size="15" fill="#E2E8F0">${t}</text>
  <text x="${x + 20}" y="${372 + 66}" font-family="Inter" font-weight="400" font-size="12.5" fill="#94A3B8">${s}</text>`;
}).join('\n')}

<!-- presenter -->
<text x="600" y="516" text-anchor="middle" font-family="NotoBN" font-weight="400" font-size="23" fill="#E2E8F0" textLength="520" lengthAdjust="spacingAndGlyphs">${esc(bn('cover_presenter_bn'))}</text>
<text x="600" y="546" text-anchor="middle" font-family="Inter" font-weight="600" font-size="17" fill="#94A3B8">Presenter: Kholipha Ahmmad Al-Amin</text>

<!-- url -->
<text x="600" y="588" text-anchor="middle" font-family="Inter" font-weight="700" font-size="21" fill="#34D399">exportpilot.equisaas-bd.com/pitch-deck</text>
</svg>`;

const resvg = new Resvg(svg, { fitTo: { mode: 'width', value: W }, font: { loadSystemFonts: false } });
const png = resvg.render().asPng();
writeFileSync(resolve(frontendDir, 'public/og-pitch-deck.png'), png);
console.log('wrote public/og-pitch-deck.png', png.length, 'bytes');

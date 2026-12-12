import { readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = resolve(root, 'public');
const logoSvg = await readFile(resolve(publicDir, 'brand/logo.svg'));
const logoText = logoSvg.toString().replace(/^\uFEFF/, '');

const render = (svg, width) => new Resvg(svg, {
  fitTo: { mode: 'width', value: width },
  font: { loadSystemFonts: true, defaultFontFamily: 'Segoe UI' },
}).render().asPng();

const master = await sharp(render(logoText, 1024)).png().toBuffer();
const pngAt = async (size) => sharp(master).resize(size, size).png().toBuffer();

const squareFiles = [
  ['master-logo-1024.png', 1024],
  ['icon-512x512.png', 512],
  ['icon-192x192.png', 192],
  ['android-chrome-512x512.png', 512],
  ['android-chrome-192x192.png', 192],
  ['pwa-512x512.png', 512],
  ['pwa-192x192.png', 192],
  ['apple-touch-icon.png', 180],
  ['favicon-48x48.png', 48],
  ['favicon-32x32.png', 32],
  ['favicon-16x16.png', 16],
];

for (const [name, size] of squareFiles) {
  await writeFile(resolve(publicDir, name), await pngAt(size));
}

const icoFromPngs = (pngs) => {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngs.length, 4);
  let offset = 6 + pngs.length * 16;
  const entries = pngs.map((png) => {
    const entry = Buffer.alloc(16);
    const dim = png.size >= 256 ? 0 : png.size;
    entry.writeUInt8(dim, 0);
    entry.writeUInt8(dim, 1);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(png.buffer.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += png.buffer.length;
    return entry;
  });
  return Buffer.concat([header, ...entries, ...pngs.map((png) => png.buffer)]);
};

const icoPngs = [];
for (const size of [16, 32, 48]) {
  icoPngs.push({ size, buffer: await pngAt(size) });
}
await writeFile(resolve(publicDir, 'favicon.ico'), icoFromPngs(icoPngs));

const inner = logoText.replace(/^<\?xml[^>]*>\s*/, '').replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
const markInner = inner.replace('<rect width="512" height="512" fill="#F4F0E6" />', '');

function launchSvg() {
  let svg = logoText;
  svg = svg.replace(
    '<g id="bangladesh-map" filter="url(#soft-shadow)">',
    '<g id="bangladesh-map" filter="url(#soft-shadow)" opacity="0"><animate attributeName="opacity" from="0" to="1" dur="0.7s" begin="0.05s" fill="freeze"/>',
  );
  svg = svg.replace(
    '<path d="M 244 234 Q 298 150 364 98" fill="none" stroke="url(#air-route-grad)" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="1.5 8.5" />',
    '<path d="M 244 234 Q 298 150 364 98" fill="none" stroke="url(#air-route-grad)" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="1.5 8.5" stroke-dashoffset="36"><animate attributeName="stroke-dashoffset" from="36" to="0" dur="1.15s" begin="0.35s" fill="freeze"/></path>',
  );
  svg = svg.replace(
    '<g id="export-airplane" transform="translate(392, 74) rotate(-39) scale(1.06)">',
    '<g id="export-airplane"><animateTransform attributeName="transform" type="translate" from="248 228" to="392 74" dur="1.45s" begin="0.4s" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines="0.16 0.84 0.2 1"/><g transform="rotate(-39) scale(1.06)" opacity="0"><animate attributeName="opacity" from="0" to="1" dur="0.22s" begin="0.4s" fill="freeze"/>',
  );
  svg = svg.replace(
    '</g>\n\n  \n  <g id="sea-export-route">',
    '</g></g>\n\n  \n  <g id="sea-export-route">',
  );
  svg = svg.replace(
    '<path d="M 358 345 C 352 388, 330 426, 298 446" fill="none" stroke="#F42A41" stroke-width="3.0" stroke-linecap="round" stroke-dasharray="1.5 8" />',
    '<path d="M 358 345 C 352 388, 330 426, 298 446" fill="none" stroke="#F42A41" stroke-width="3.0" stroke-linecap="round" stroke-dasharray="1.5 8" stroke-dashoffset="36"><animate attributeName="stroke-dashoffset" from="36" to="0" dur="1.2s" begin="0.55s" fill="freeze"/></path>',
  );
  svg = svg.replace(
    '<g id="export-cargo-ship" transform="translate(182, 418)">',
    '<g id="export-cargo-ship"><animateTransform attributeName="transform" type="translate" from="318 348" to="182 418" dur="1.55s" begin="0.55s" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines="0.16 0.84 0.2 1"/><g opacity="0"><animate attributeName="opacity" from="0" to="1" dur="0.24s" begin="0.55s" fill="freeze"/>',
  );
  svg = svg.replace(/<\/g>\s*<\/svg>\s*$/, '</g></g>\n</svg>\n');
  return svg;
}

const launched = launchSvg();
if ((launched.match(/animateTransform/g) || []).length !== 2) {
  throw new Error('Launch SVG did not wire the plane and the ship');
}
await writeFile(resolve(publicDir, 'brand/logo-launch.svg'), launched);

const veil = (width, height, side) => render(`<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="side" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#06110E" stop-opacity="${side ? 0.62 : 0.28}"/>
      <stop offset="0.38" stop-color="#06110E" stop-opacity="${side ? 0.28 : 0.16}"/>
      <stop offset="0.62" stop-color="#06110E" stop-opacity="${side ? 0.05 : 0.08}"/>
      <stop offset="1" stop-color="#06110E" stop-opacity="0.16"/>
    </linearGradient>
    <linearGradient id="fall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#06110E" stop-opacity="${side ? 0.18 : 0.22}"/>
      <stop offset="0.55" stop-color="#06110E" stop-opacity="0"/>
      <stop offset="1" stop-color="#06110E" stop-opacity="${side ? 0.22 : 0.34}"/>
    </linearGradient>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#side)"/>
  <rect width="${width}" height="${height}" fill="url(#fall)"/>
</svg>`, width);

const caption = (width, height, kicker, x, y, anchor, titleSize) => render(`<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <filter id="ink" x="-20%" y="-40%" width="140%" height="180%">
      <feDropShadow dx="0" dy="1" stdDeviation="1.6" flood-color="#06110E" flood-opacity="0.55"/>
    </filter>
  </defs>
  <text x="${x}" y="${y}" text-anchor="${anchor}" font-family="Segoe UI" font-size="${titleSize}" font-weight="700" fill="#F4F0E6" filter="url(#ink)">ExportPilot AI</text>
  <text x="${x}" y="${y + Math.round(titleSize * 0.72)}" text-anchor="${anchor}" font-family="Segoe UI" font-size="${Math.round(titleSize * 0.42)}" font-weight="500" fill="#F42A41" filter="url(#ink)">${kicker}</text>
</svg>`, width);

const markPng = render(`<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="640" height="640" viewBox="0 0 512 512">${markInner}</svg>`, 640);

const cards = [
  { name: 'og-image.png', width: 1200, height: 630, kicker: 'Direct export workspace', photo: 'og-sea-wide.jpg', side: true },
  { name: 'og-pitch-deck.png', width: 1200, height: 630, kicker: 'Pitch deck', photo: 'og-sea-wide.jpg', side: true },
  { name: 'og-square.png', width: 1200, height: 1200, kicker: 'Direct export workspace', photo: 'og-sea-square.jpg', side: false },
];

for (const card of cards) {
  const { name, width, height, kicker, photo, side } = card;
  const bg = await sharp(resolve(publicDir, 'brand', photo))
    .resize(width, height, { fit: 'cover', position: side ? 'right' : 'centre' })
    .png()
    .toBuffer();
  const markSize = side ? 292 : 400;
  const mark = await sharp(markPng).resize(markSize, markSize).png().toBuffer();
  const left = side ? 48 : Math.round((width - markSize) / 2);
  const top = side ? 54 : 36;
  const titleSize = side ? 46 : 54;
  const textX = side ? 64 : Math.round(width / 2);
  const textY = top + markSize + Math.round(titleSize * 0.82);
  await sharp(bg)
    .composite([
      { input: veil(width, height, side) },
      { input: mark, left, top },
      { input: caption(width, height, kicker, textX, textY, side ? 'start' : 'middle', titleSize) },
    ])
    .png()
    .toFile(resolve(publicDir, name));
}

await writeFile(resolve(publicDir, 'icon.svg'), logoText);
await writeFile(resolve(publicDir, 'logo-mark.svg'), logoText);
await writeFile(resolve(publicDir, 'brand/master-mark.svg'), logoText);

const lockup = (ink, muted) => `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 72">
  <g transform="translate(4 4) scale(0.125)">
    ${inner}
  </g>
  <text x="84" y="32" font-family="Segoe UI, system-ui, sans-serif" font-size="22" font-weight="700" fill="${ink}">ExportPilot AI</text>
  <text x="84" y="52" font-family="Segoe UI, system-ui, sans-serif" font-size="12" font-weight="500" fill="${muted}">Direct export workspace</text>
</svg>`;

await writeFile(resolve(publicDir, 'logo-light.svg'), lockup('#006A4E', '#00563F'));
await writeFile(resolve(publicDir, 'logo-dark.svg'), lockup('#F4F0E6', '#F42A41'));

console.log('Brand assets rendered from logo.svg.');

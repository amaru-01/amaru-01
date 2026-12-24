// Draws the favicon mark (a dot-matrix "A" with one red dot, matching the
// site's Doto headings and red accent) and renders the raster sizes browsers
// and phones ask for. Run from portfolio/: node scripts/make-icons.mjs
import sharp from 'sharp';
import { writeFileSync } from 'node:fs';

// Colours are the tokens in src/styles/global.css (see DESIGN.md).
const LIGHT = { tile: '#f5f5f7', glyph: '#1d1d1f' };
const DARK = { tile: '#16161a', glyph: '#f2f2f4' };
const ACCENT = '#d71921';

const ROWS = ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'];
const PITCH = 3.6, R = 1.6;
const x0 = 16 - (4 * PITCH) / 2, y0 = 16 - (6 * PITCH) / 2;
const dots = [];
ROWS.forEach((row, j) => [...row].forEach((c, i) => {
  if (c === '#') dots.push({ x: +(x0 + i * PITCH).toFixed(2), y: +(y0 + j * PITCH).toFixed(2), accent: i === 2 && j === 0 });
}));

// Raster mark, light scheme (rasters can't switch scheme). `inset` pads icons
// that the OS crops or rounds itself (Apple touch, Android maskable).
const mark = (size, { rounded = true, inset = 0 } = {}) => {
  const scale = (32 - inset * 2) / 32;
  const circles = dots.map((d) => `<circle cx="${d.x}" cy="${d.y}" r="${R}" fill="${d.accent ? ACCENT : LIGHT.glyph}"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 32 32">
  <rect width="32" height="32" rx="${rounded ? 7 : 0}" fill="${LIGHT.tile}"/>
  <g transform="translate(${inset} ${inset}) scale(${scale})">${circles}</g>
</svg>`;
};

const out = 'public';

// favicon.svg adapts to the browser's colour scheme.
writeFileSync(`${out}/favicon.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <!-- Amaru mark: a dot-matrix "A" (the site's Doto voice) with one red dot, on the page surface colour. Follows the browser's colour scheme. -->
  <style>
    .tile { fill: ${LIGHT.tile} }
    .glyph { fill: ${LIGHT.glyph} }
    .accent { fill: ${ACCENT} }
    @media (prefers-color-scheme: dark) {
      .tile { fill: ${DARK.tile} }
      .glyph { fill: ${DARK.glyph} }
    }
  </style>
  <rect class="tile" width="32" height="32" rx="7" />
  <g class="glyph">
${dots.map((d) => `    <circle cx="${d.x}" cy="${d.y}" r="${R}"${d.accent ? ' class="accent"' : ''} />`).join('\n')}
  </g>
</svg>
`);

const png = (svg, file) => sharp(Buffer.from(svg), { density: 600 }).png({ palette: true, colours: 48, compressionLevel: 9, effort: 10 }).toFile(`${out}/${file}`);

await png(mark(180, { rounded: false, inset: 3 }), 'apple-touch-icon.png');
await png(mark(192), 'icon-192.png');
await png(mark(512), 'icon-512.png');
await png(mark(512, { rounded: false, inset: 5 }), 'icon-maskable-512.png');
// 256px source for favicon.ico: pack it with Pillow, e.g.
// python -c "from PIL import Image; Image.open('public/ico-source.png').save('public/favicon.ico', sizes=[(16,16),(32,32),(48,48)])"
await png(mark(256), 'ico-source.png');

writeFileSync(`${out}/site.webmanifest`, JSON.stringify({
  name: 'Paul Kimaru (Amaru)',
  short_name: 'Amaru',
  icons: [
    { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
  theme_color: LIGHT.tile,
  background_color: LIGHT.tile,
  display: 'browser',
}, null, 2) + '\n');
console.log('icons written');

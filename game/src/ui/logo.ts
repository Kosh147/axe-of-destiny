// The game's logo, drawn as SVG: a round shield-medallion with a bearded axe over the
// northern lights, Odin's two ravens beside it and a braided gold ring, above the name in
// carved gold letters and the same name written in runes. Our own design.

/** The name in the elder futhark: AXE · OF · DESTINY. */
export const RUNE_NAME = 'ᚨᚲᛊ · ᛟᚠ · ᛞᛖᛊᛏᛁᚾᛁ';

import { lang } from '../i18n/i18n';

const f = (n: number) => n.toFixed(1);

/** A braid of two strands winding around a circle: the medallion's ring. */
function braid(cx: number, cy: number, r: number, amp: number, twists: number, phase: number): string {
  const pts: string[] = [];
  const n = 360;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rr = r + Math.sin(a * twists + phase) * amp;
    pts.push(`${i ? 'L' : 'M'}${f(cx + Math.cos(a) * rr)} ${f(cy + Math.sin(a) * rr)}`);
  }
  return pts.join('') + 'Z';
}

/** A raven in flight, facing right (dir 1) or left (dir −1), centred on (x, y). */
function raven(x: number, y: number, s: number, dir: number): string {
  const P = (px: number, py: number) => `${f(x + px * s * dir)} ${f(y + py * s)}`;
  return `M${P(-14, 2)} Q${P(-8, -10)} ${P(-1, -3)} Q${P(4, -14)} ${P(16, -12)} Q${P(8, -6)} ${P(6, -1)}
    L${P(12, 0)} L${P(18, -2)} L${P(13, 2)} Q${P(4, 5)} ${P(-3, 3)} Q${P(-8, 8)} ${P(-16, 9)} Q${P(-11, 5)} ${P(-14, 2)}Z`;
}

function defs(id: string): string {
  return `<defs>
    <linearGradient id="${id}gold" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff3c4"/><stop offset="0.38" stop-color="#f0c35a"/>
      <stop offset="0.62" stop-color="#c58a22"/><stop offset="1" stop-color="#7a4c10"/>
    </linearGradient>
    <linearGradient id="${id}goldside" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#8a5a14"/><stop offset="0.5" stop-color="#f6d27a"/><stop offset="1" stop-color="#8a5a14"/>
    </linearGradient>
    <linearGradient id="${id}steel" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffffff"/><stop offset="0.35" stop-color="#d4dae1"/>
      <stop offset="0.7" stop-color="#8d96a1"/><stop offset="1" stop-color="#4f5760"/>
    </linearGradient>
    <linearGradient id="${id}wood" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#4a2c14"/><stop offset="0.45" stop-color="#9a6a3a"/><stop offset="1" stop-color="#3a220e"/>
    </linearGradient>
    <radialGradient id="${id}night" cx="0.5" cy="0.35" r="0.75">
      <stop offset="0" stop-color="#22385e"/><stop offset="0.6" stop-color="#111c33"/><stop offset="1" stop-color="#070b16"/>
    </radialGradient>
    <linearGradient id="${id}aurora" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#3fe0a8" stop-opacity="0"/><stop offset="0.3" stop-color="#3fe0a8" stop-opacity="0.55"/>
      <stop offset="0.65" stop-color="#5ab8e8" stop-opacity="0.45"/><stop offset="1" stop-color="#a070e0" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="${id}glow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#ffe9a8" stop-opacity="0.55"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="${id}clip"><circle cx="0" cy="0" r="86"/></clipPath>
  </defs>`;
}

/** The medallion alone, centred on (0, 0), radius about 100. */
function medallion(id: string): string {
  const stars = [[-52, -40], [-30, -62], [44, -55], [60, -22], [-64, 4], [22, -70], [-12, -44], [70, 18]]
    .map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 1.1 : 1.7}" fill="#fff" opacity="${i % 2 ? 0.6 : 0.9}"/>`).join('');
  // The blade: a bearded axe head, its edge a long curve, the beard sweeping back to the haft.
  const blade = 'M6 -62 L14 -66 Q40 -76 58 -70 Q50 -44 54 -8 Q58 12 46 22 Q30 8 14 -20 L6 -22 Z';
  return `
  <g>
    <circle r="100" fill="#2a1a0c"/>
    <circle r="96" fill="url(#${id}goldside)"/>
    <circle r="88" fill="#1a1108"/>
    <g clip-path="url(#${id}clip)">
      <circle r="86" fill="url(#${id}night)"/>
      <path d="M-100 -20 Q-50 -70 0 -40 T100 -58 L100 -30 Q50 -46 0 -14 T-100 6 Z" fill="url(#${id}aurora)"/>
      <path d="M-100 -46 Q-40 -84 10 -62 T100 -80 L100 -66 Q50 -70 6 -50 T-100 -32 Z" fill="url(#${id}aurora)" opacity="0.6"/>
      ${stars}
      <circle cy="-10" r="60" fill="url(#${id}glow)"/>
      <path d="M-86 60 L-60 30 L-40 48 L-14 18 L10 44 L34 22 L60 50 L86 34 L86 90 L-86 90 Z" fill="#0b1020"/>
      <path d="M-86 72 Q-40 62 0 70 T86 66 L86 90 L-86 90 Z" fill="#162640"/>
      <path d="${raven(-50, -14, 1.25, 1)}" fill="#05070c"/>
      <path d="${raven(-60, 14, 0.8, 1)}" fill="#05070c"/>
    </g>
    <!-- The braided ring. -->
    <path d="${braid(0, 0, 92, 3.2, 24, 0)}" fill="none" stroke="#2a1a0c" stroke-width="6"/>
    <path d="${braid(0, 0, 92, 3.2, 24, 0)}" fill="none" stroke="url(#${id}gold)" stroke-width="3.2"/>
    <path d="${braid(0, 0, 92, 3.2, 24, Math.PI)}" fill="none" stroke="#2a1a0c" stroke-width="6"/>
    <path d="${braid(0, 0, 92, 3.2, 24, Math.PI)}" fill="none" stroke="url(#${id}gold)" stroke-width="3.2"/>
    ${[0, 90, 180, 270].map((a) => `<g transform="rotate(${a})"><circle cy="-97" r="5" fill="url(#${id}gold)" stroke="#2a1a0c" stroke-width="1.5"/><circle cy="-97" r="1.8" fill="#fff6d8"/></g>`).join('')}
    <!-- The axe, tilted a little, haft wound with leather. -->
    <g transform="rotate(-14) translate(-6 6)">
      <rect x="-5" y="-70" width="10" height="150" rx="4" fill="url(#${id}wood)" stroke="#1e1208" stroke-width="2"/>
      ${[38, 48, 58, 68].map((y) => `<path d="M-5.5 ${y} L5.5 ${y - 5}" stroke="#2a1a0c" stroke-width="3"/><path d="M-5.5 ${y} L5.5 ${y - 5}" stroke="#7a4a22" stroke-width="1.6"/>`).join('')}
      <circle cy="84" r="7" fill="url(#${id}gold)" stroke="#2a1a0c" stroke-width="2"/>
      <path d="${blade}" fill="url(#${id}steel)" stroke="#1e1208" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M17 -63 Q41 -72 55 -67 Q47 -42 51 -8 Q54 10 46 18" fill="none" stroke="#ffffff" stroke-width="1.8" opacity="0.9"/>
      <path d="M32 -44 V-18 M32 -44 L25 -36 M32 -44 L39 -36" stroke="#4a525c" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.8"/>
      <path d="M-4 -60 L-16 -52 L-4 -46 Z" fill="url(#${id}steel)" stroke="#1e1208" stroke-width="2" stroke-linejoin="round"/>
      <rect x="-7" y="-68" width="14" height="50" rx="3" fill="url(#${id}gold)" stroke="#2a1a0c" stroke-width="2"/>
      <path d="M-7 -56 H7 M-7 -30 H7" stroke="#7a4c10" stroke-width="1.6"/>
      <circle cy="-43" r="2.4" fill="#c0392b" stroke="#2a1a0c" stroke-width="1"/>
    </g>
  </g>`;
}

/** The full logo: medallion over the wordmark and the runic line. Width:height is 600:380. */
export function logoSvg(id = 'logo', cls = 'logo'): string {
  const title = (dy: number, fill: string, stroke = 'none', sw = 0) =>
    `<text x="300" y="${304 + dy}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-weight="bold"
      font-size="58" letter-spacing="7" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round">${lang === 'ru'
      ? '<tspan font-size="50" letter-spacing="5">ТОПОР СУДЬБЫ</tspan>'
      : 'AXE <tspan font-size="34" letter-spacing="4" dy="-4">OF</tspan><tspan dy="4"> DESTINY</tspan>'}</text>`;
  return `<svg data-raw class="${cls}" viewBox="0 0 600 380" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${lang === 'ru' ? 'Топор Судьбы' : 'Axe of Destiny'}">
  ${defs(id)}
  <g transform="translate(300 128)">${medallion(id)}</g>
  <!-- Wings of the banner beside the medallion. -->
  <g fill="none" stroke="url(#${id}gold)" stroke-width="2.2" stroke-linecap="round">
    <path d="M190 140 Q120 136 60 160"/><path d="M190 152 Q130 152 84 172"/>
    <path d="M410 140 Q480 136 540 160"/><path d="M410 152 Q470 152 516 172"/>
  </g>
  <g fill="url(#${id}gold)" stroke="#2a1a0c" stroke-width="1.2">
    <path d="M60 160 l-9 -3 l5 8 z"/><path d="M540 160 l9 -3 l-5 8 z"/>
  </g>
  <!-- The name: a dark carved bed, a bevel of light, then the gold. -->
  ${title(3, '#140c05', '#140c05', 10)}
  ${title(0, '#fff3c4', '#2a1a0c', 5)}
  ${title(1.4, `url(#${id}gold)`)}
  <g stroke="#d4a347" stroke-width="2"><path d="M90 328 H262"/><path d="M338 328 H510"/></g>
  <g fill="url(#${id}gold)" stroke="#2a1a0c" stroke-width="1"><path d="M300 320 l8 8 l-8 8 l-8 -8 z"/><path d="M86 328 l4 -4 l4 4 l-4 4 z"/><path d="M506 328 l4 -4 l4 4 l-4 4 z"/></g>
  <text x="300" y="362" text-anchor="middle" font-family="'Segoe UI Historic', 'Noto Sans Runic', Georgia, serif" font-size="20" letter-spacing="5" fill="#a07a36">${RUNE_NAME}</text>
</svg>`;
}

/** The medallion alone, for the tab icon and the top bar. */
export function emblemSvg(id = 'emb', cls = 'emblem'): string {
  return `<svg class="${cls}" viewBox="-104 -104 208 208" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Axe of Destiny">${defs(id)}${medallion(id)}</svg>`;
}

/** A bold, simple medallion for tiny sizes (the browser tab): night, a gold ring, the axe. */
export function iconSvg(id = 'ico'): string {
  return `<svg viewBox="-104 -104 208 208" xmlns="http://www.w3.org/2000/svg">${defs(id)}
  <circle r="100" fill="#2a1a0c"/><circle r="94" fill="url(#${id}goldside)"/><circle r="80" fill="url(#${id}night)"/>
  <path d="M-80 -10 Q-40 -60 0 -30 T80 -48 L80 -16 Q40 -34 0 -2 T-80 18 Z" fill="url(#${id}aurora)"/>
  <g transform="rotate(-14) translate(-8 8) scale(1.15)">
    <rect x="-7" y="-66" width="14" height="140" rx="5" fill="#9a6a3a" stroke="#1e1208" stroke-width="4"/>
    <path d="M6 -62 L14 -66 Q40 -76 58 -70 Q50 -44 54 -8 Q58 12 46 22 Q30 8 14 -20 L6 -22 Z" fill="url(#${id}steel)" stroke="#1e1208" stroke-width="5" stroke-linejoin="round"/>
    <rect x="-9" y="-68" width="18" height="50" rx="3" fill="url(#${id}gold)" stroke="#1e1208" stroke-width="4"/>
  </g></svg>`;
}

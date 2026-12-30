// The headpieces of the book: a small ink drawing for each new land, never twice the same.

import type { LandKind } from '../content/lands';
import { tileHash } from '../core/rng';

const W = 480, H = 150;

export function landPicture(kind: LandKind, seed: number): string {
  const h = (k: number) => tileHash(seed + 1, k, 907), n = (v: number) => v.toFixed(1);
  const ink = '#3b2716', out: string[] = [];
  const hatch = (x: number, y: number, len: number, lean: number) => `M${n(x)} ${n(y)}l${n(lean)} ${n(len)}`;
  // Sky: a sun or a moon, and birds.
  const sx = 70 + h(1) * 340, moon = kind === 'moor' || h(2) < 0.35;
  out.push(`<circle cx="${n(sx)}" cy="34" r="15" fill="${moon ? '#f6ecd0' : '#c9603a'}" stroke="${ink}" stroke-width="1.2"/>`);
  if (moon) out.push(`<path d="M${n(sx + 4)} 22a13 13 0 0 1 0 24a16 16 0 0 0 0 -24" fill="${ink}" opacity=".55"/>`);
  for (let k = 0; k < 4; k++) { const x = 40 + h(10 + k) * 400, y = 18 + h(20 + k) * 36; out.push(`<path d="M${n(x)} ${n(y)}q4 -5 7 0q4 -5 7 0" fill="none" stroke="${ink}" stroke-width="1.2"/>`); }
  const peak = (x: number, w: number, top: number, base: number, k: number, tone: string) => {
    const l = x - w, r = x + w * (0.8 + h(k) * 0.4), side = x + (r - x) * 0.35;
    let lines = '';
    for (let q = 1; q < 9; q++) { const t = q / 9; lines += hatch(x + (r - x) * t * 0.9, top + (base - top) * t, (base - top) * (1 - t) * 0.55 + 3, 3 + t * 5); }
    out.push(`<path d="M${n(l)} ${base}L${n(x - w * 0.45)} ${n(top + (base - top) * 0.5)}L${n(x)} ${n(top)}L${n(side)} ${n(top + (base - top) * 0.36)}L${n(r)} ${base}Z" fill="${tone}" stroke="${ink}" stroke-width="1.5" stroke-linejoin="round"/>`,
      `<path d="M${n(x)} ${n(top)}l${n(-w * 0.17)} ${n((base - top) * 0.22)}l6 -4l5 8l6 -7l6 6Z" fill="#fbf4e0"/>`, `<path d="${lines}" stroke="${ink}" stroke-width=".9" opacity=".7" fill="none"/>`);
  };
  const tree = (x: number, base: number, size: number, k: number) => {
    out.push(`<path d="M${n(x)} ${n(base)}v${n(-size * 0.3)}" stroke="${ink}" stroke-width="2.4"/>`);
    if (h(k) < 0.65) for (let q = 0; q < 3; q++) { const y = base - size * (0.18 + q * 0.24), w = size * (0.3 - q * 0.07); out.push(`<path d="M${n(x - w)} ${n(y)}Q${n(x)} ${n(y - 3)} ${n(x + w)} ${n(y)}L${n(x)} ${n(y - size * 0.42)}Z" fill="#77805a" stroke="${ink}" stroke-width="1.1"/>`); }
    else out.push(`<path d="M${n(x)} ${n(base - size * 0.25)}c${n(-size * 0.4)} 0 ${n(-size * 0.4)} ${n(-size * 0.35)} ${n(-size * 0.18)} ${n(-size * 0.4)}c0 ${n(-size * 0.25)} ${n(size * 0.38)} ${n(-size * 0.25)} ${n(size * 0.38)} 0c${n(size * 0.25)} ${n(size * 0.05)} ${n(size * 0.2)} ${n(size * 0.4)} ${n(-size * 0.2)} ${n(size * 0.4)}Z" fill="#949063" stroke="${ink}" stroke-width="1.1"/>`);
  };
  const hill = (x: number, w: number, top: number, base: number, k: number, tone: string) => {
    let lines = '';
    for (let q = 0; q < 6; q++) lines += hatch(x + w * (0.2 + q * 0.12), base - (base - top) * (0.8 - q * 0.13), 8 + h(k + q) * 6, 3);
    out.push(`<path d="M${n(x - w)} ${base}Q${n(x - w * 0.5)} ${n(top)} ${n(x)} ${n(top)}Q${n(x + w * 0.6)} ${n(top)} ${n(x + w)} ${base}Z" fill="${tone}" stroke="${ink}" stroke-width="1.4"/>`, `<path d="${lines}" stroke="${ink}" stroke-width=".9" opacity=".65" fill="none"/>`);
  };
  if (kind === 'mountains') {
    for (let k = 0; k < 5; k++) peak(30 + k * 105 + h(30 + k) * 30, 62, 38 + h(40 + k) * 26, 128, 50 + k, '#d8c79c');
    for (let k = 0; k < 4; k++) peak(80 + k * 110 + h(60 + k) * 40, 46, 70 + h(70 + k) * 22, 138, 80 + k, '#c6b184');
    for (let k = 0; k < 7; k++) tree(20 + k * 70 + h(90 + k) * 30, 142, 20 + h(100 + k) * 8, 105 + k);
  } else if (kind === 'forest') {
    for (let k = 0; k < 17; k++) tree(12 + k * 28.5 + h(30 + k) * 10, 116, 42 + h(50 + k) * 22, 70 + k);
    for (let k = 0; k < 11; k++) if (Math.abs(k - 5) > 0.5) tree(18 + k * 45 + h(90 + k) * 14, 144, 62 + h(110 + k) * 26, 130 + k);
    out.push(`<path d="M226 150Q250 130 238 112" fill="none" stroke="#efe0b8" stroke-width="9"/>`);
  } else if (kind === 'hills') {
    for (let k = 0; k < 5; k++) hill(40 + k * 105 + h(30 + k) * 30, 84, 62 + h(40 + k) * 22, 124, 50 + k * 7, '#d3c79a');
    for (let k = 0; k < 3; k++) hill(90 + k * 160 + h(90 + k) * 40, 110, 92 + h(95 + k) * 14, 146, 100 + k * 7, '#beb380');
    for (let k = 0; k < 5; k++) tree(40 + k * 95 + h(130 + k) * 50, 140, 20 + h(140 + k) * 10, 150 + k);
  } else {
    out.push(`<path d="M0 104Q120 96 240 102T480 98V150H0Z" fill="#e6dfc9" stroke="${ink}" stroke-width="1.2"/>`);
    for (let k = 0; k < 9; k++) { const x = h(30 + k) * 460, y = 108 + h(50 + k) * 34; out.push(`<path d="M${n(x)} ${n(y)}q14 -3 30 0t26 0" fill="none" stroke="${ink}" stroke-width=".9" opacity=".6"/>`); }
    for (let k = 0; k < 4; k++) { const x = 40 + k * 110 + h(70 + k) * 60, y = 112 + h(80 + k) * 24; out.push(`<path d="M${n(x)} ${n(y)}l3 -${n(16 + h(85 + k) * 14)}l9 -3l5 ${n(18 + h(88 + k) * 12)}Z" fill="#b7ab8d" stroke="${ink}" stroke-width="1.3"/>`); }
    out.push(`<path d="M${n(120 + h(99) * 220)} 122v-26m0 6l-8 -9m8 14l9 -11m-9 4l-3 -12" fill="none" stroke="${ink}" stroke-width="1.8" stroke-linecap="round"/>`);
  }
  return `<svg class="landpic" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="${W}" height="${H}" fill="#efe0b8"/>${out.join('')}</svg>`;
}

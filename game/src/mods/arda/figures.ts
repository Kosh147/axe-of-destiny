// The warriors, beasts and boats of the Tale of Arna, drawn like those of the Northern saga (render/figures.ts).

import type { Graphics } from 'pixi.js';
import type { UnitType } from '../../core/types';
import {
  CREAM, GOLD, INK, IRON, knight, LEATHER, mix, shade, smooth, STEEL, warrior, WOOD, wyrm,
  type HelmetPainter, type Painter,
} from '../../render/figures';
import { elemental, stone } from '../../render/giftFigures';

/** Pens for a beast: points in design units, turned the way it faces. */
function pens(r: number, dir: number) {
  const u = r / 18;
  const P = (x: number, y: number): [number, number] => [x * u * dir, y * u];
  const flat = (pts: [number, number][]) => pts.flatMap(([x, y]) => P(x, y));
  const blob = (pts: [number, number][], n = 2) => flat(smooth(pts, n));
  return { u, P, flat, blob, ink: { width: u, color: INK, alpha: 0.85, join: 'round' as const } };
}
type Pt = [number, number];

// ─── Headgear ──────────────────────────────────────────────────────────────

/** Tower guards: a tall white helm with two small wings and a mail curtain. */
const tower: HelmetPainter = (g, P, poly, ink, u) => {
  const white = 0xe4e8ec;
  g.poly(poly([[-5.8, -10.4], [1.4, -10.4], [0.6, -4], [-6.8, -3.4]])).fill(IRON).stroke(ink(0.7));
  g.poly(poly([[-5.4, -10], [-5, -15.4], [-1, -19.4], [0.8, -23], [2.4, -19.4], [6, -15.4], [6.6, -10]])).fill(white).stroke(ink(0.9));
  g.moveTo(...P(0.8, -22)).lineTo(...P(0.9, -10.6)).stroke({ width: 0.9 * u, color: IRON });
  g.poly(poly([[-3, -12.4], [-9, -15], [-8.2, -16.6], [-10.6, -18.6], [-7.6, -19], [-8.4, -21.6], [-3.4, -17.4], [-1.8, -14]])).fill(0xffffff).stroke(ink(0.6));
  g.moveTo(...P(-5.4, -10.4)).lineTo(...P(6.6, -10.4)).stroke({ width: 1.6 * u, color: GOLD });
  g.poly(poly([[4.7, -10.6], [5.9, -10.6], [5.8, -6.6], [4.9, -6.8]])).fill(white).stroke(ink(0.6));
};

/** Horse-lords: a round helm with cheek-plates and a long tail of horsehair. */
const horsetail: HelmetPainter = (g, P, poly, ink, u, _k, color) => {
  g.poly(poly(smooth([[0, -19], [-6, -20], [-11, -15], [-13, -7], [-11, -1], [-10.4, -7], [-7.6, -12], [-2, -16]], 1))).fill(0xf0e4c0).stroke(ink(0.7));
  g.beginPath();
  for (const d of [0, 1.6]) g.moveTo(...P(-3, -18 + d)).quadraticCurveTo(...P(-9.6 + d, -15), ...P(-11.4 + d, -5));
  g.stroke({ width: 0.5 * u, color: 0xb89a5a });
  g.poly(poly([[-5.4, -9.8], [-4.8, -14.8], [0.6, -17.2], [5.8, -14.6], [6.6, -9.8]])).fill(STEEL).stroke(ink(0.9));
  g.moveTo(...P(-3, -12)).quadraticCurveTo(...P(-2, -15.4), ...P(0.4, -16.4)).stroke({ width: 1.1 * u, color: 0xffffff, alpha: 0.65 });
  g.poly(poly([[-1.6, -17], [0.6, -20], [2.6, -17.2]])).fill(color).stroke(ink(0.6));
  g.moveTo(...P(-5.4, -10.2)).lineTo(...P(6.6, -10.2)).stroke({ width: 1.7 * u, color: GOLD });
  g.poly(poly([[-1.4, -9.8], [1.8, -9.8], [1.8, -5.4], [-0.2, -4.6]])).fill(STEEL).stroke(ink(0.6));
};

/** Orcs: whatever was lying about, hammered until it fitted, with a spike on top. */
const orcpot: HelmetPainter = (g, P, poly, ink, u) => {
  const rust = 0x6a5648;
  g.poly(poly([[-6, -7.4], [-6.2, -13], [-2.6, -16.4], [3, -16.8], [6.6, -13.4], [7.2, -9.4], [3, -11.4], [-2, -10.4]])).fill(rust).stroke(ink(0.9));
  g.poly(poly([[0, -16.4], [2.6, -22.6], [3.2, -16.4]])).fill(IRON).stroke(ink(0.7));
  g.poly(poly([[-6, -12.4], [-11, -16.6], [-5.4, -15]])).fill(IRON).stroke(ink(0.6));
  g.poly(poly([[-6, -9], [-1.4, -10.4], [-1.8, -5], [-5, -3.4]])).fill(shade(rust, -0.2)).stroke(ink(0.6));
  g.moveTo(...P(-5.4, -13.4)).lineTo(...P(0.4, -12)).moveTo(...P(3.4, -15.6)).lineTo(...P(5, -11.8)).stroke({ width: 0.7 * u, color: shade(rust, -0.5) });
  for (const [x, y] of [[-3.6, -14], [1, -14.6], [5, -13]]) g.circle(...P(x, y), 0.5 * u).fill(0xc9a45a);
  g.poly(poly([[-4, -16], [-1.6, -15], [-3, -13.4]])).fill(0xa8522a);
};

/** Star-elves: a slim silver band with one bright star. */
const star: HelmetPainter = (g, P, poly, ink, u, k) => {
  g.poly(poly([[-5.2, -10.6], [-4.6, -14.8], [0.6, -17], [5.2, -14.8], [6, -11.6], [2.6, -13], [-1, -12]])).fill(k.hair ?? 0xe8e2d0).stroke(ink(0.7));
  g.moveTo(...P(-5, -11.8)).lineTo(...P(6, -12.4)).stroke({ width: 1.5 * u, color: 0xdfe8f0 });
  g.circle(...P(4.6, -13.4), 3.6 * u).fill({ color: 0xffffff, alpha: 0.35 });
  g.star(...P(4.6, -13.4), 4, 3 * u, 0.9 * u).fill(0xffffff).stroke(ink(0.35));
};

/** A Black Númendorean: a closed black helm with a crown of iron thorns, and embers behind the bars. */
const ashcrown: HelmetPainter = (g, P, poly, ink, u) => {
  const iron = 0x34343c;
  g.poly(poly([[-6, -4], [-6, -14], [0.6, -17.6], [6.8, -14], [7.4, -9], [6, -3.6], [0, -2.6]])).fill(iron).stroke(ink(0.9));
  g.poly(poly([[-6, -12.6], [-9, -21], [-4.6, -16.6], [-3.6, -24], [-0.6, -17], [2, -25], [3.8, -17], [8, -22.6], [6.9, -12.6]])).fill(0x4c4c57).stroke(ink(0.8));
  g.poly(poly([[1, -10.8], [7, -10], [6.6, -7.8], [1.6, -8.4]])).fill(0xff7a1f);
  g.circle(...P(4.4, -9.4), 3.4 * u).fill({ color: 0xff7a1f, alpha: 0.3 });
  for (const x of [2.8, 4.8]) g.moveTo(...P(x, -11)).lineTo(...P(x + 0.2, -3.6)).stroke({ width: 0.9 * u, color: iron });
};

export const HELMETS = { tower, horsetail, orcpot, star, ashcrown };

// ─── Beasts and warriors ───────────────────────────────────────────────────

/** An elk at a walk, with a crown of antlers; `saddle` in the rider's colour. */
export function elk(g: Graphics, r: number, dir: number, color: number): void {
  const { u, P, flat, blob, ink } = pens(r, dir);
  const COAT = 0x8a6a48, PALE = 0xcdb491;
  const leg = (pts: Pt[], c: number) => {
    g.poly(flat(pts)).fill(c).stroke(ink);
    const [a, b] = [pts[2], pts[3]];
    g.poly(flat([[a[0] + 0.3, a[1] - 1.6], [a[0] + 0.7, a[1] + 0.4], [b[0] - 0.3, b[1] + 0.4], [b[0], b[1] - 1.6]])).fill(INK);
  };
  leg([[-6, 6], [-5.4, 11], [-6.6, 17], [-9, 17], [-8.4, 11], [-10, 6]], shade(COAT, -0.35));
  leg([[9, 5], [8.6, 11], [8.8, 17], [6.4, 17], [6.2, 11], [5.4, 5]], shade(COAT, -0.35));
  g.poly(blob([[-13, 0], [-15.4, 1], [-15, 4.6], [-12.4, 4]], 1)).fill(PALE).stroke(ink);
  g.poly(blob([[-14, 5], [-13, -1.6], [-7, -4], [0, -2.6], [6, -5], [10, -9.6], [13.4, -14.4], [17, -13.6], [22, -9.6], [22.4, -7], [18, -7], [15, -5], [13, 1], [11, 7], [4, 8.6], [-4, 8.6], [-9, 9]])).fill(COAT).stroke(ink);
  // The shaggy chest, a pale rump.
  g.poly(blob([[9, -7], [14, -6], [14, 1], [11, 7], [8, 9.6], [7.4, 5], [5.8, 6.4], [6.4, 0]])).fill(shade(COAT, -0.28)).stroke({ ...ink, width: 0.6 * u });
  g.poly(blob([[-13.6, 4.6], [-12.6, -0.6], [-9, -1], [-9.6, 5]])).fill({ color: PALE, alpha: 0.75 });
  leg([[-8.6, 5], [-9.4, 11], [-10.4, 17], [-13, 17], [-12.8, 10.6], [-14, 4.6]], COAT);
  leg([[13, 3.6], [16.2, 7.4], [15, 13], [12.8, 12.4], [13.2, 8.6], [8.4, 6]], COAT);
  // Ear, eye, nose.
  g.poly(flat([[12.6, -14], [8.6, -16.6], [11, -11.8]])).fill(shade(COAT, -0.2)).stroke({ ...ink, width: 0.7 * u });
  g.circle(...P(16.4, -11.4), 0.9 * u).fill(INK);
  g.circle(...P(16.7, -11.7), 0.3 * u).fill(0xffffff);
  g.poly(blob([[20, -9.8], [22.4, -9], [22, -7.4], [20, -7.8]], 1)).fill(0x3a2a20);
  g.moveTo(...P(21, -7.3)).lineTo(...P(17.6, -7.8)).stroke({ width: 0.6 * u, color: 0x3a2a20 });
  // Antlers: a beam swept back, tines standing up.
  const rack = (w: number, c: number, ox: number) => {
    g.beginPath();
    g.moveTo(...P(14.4 + ox, -14)).quadraticCurveTo(...P(11 + ox, -20), ...P(13 + ox, -27));
    for (const [x, y, X, Y] of [[12.6, -18, 18, -21.4], [12, -21, 17, -25.6], [12.2, -23.6, 8, -26.6], [12.4, -19, 7.4, -21]]) g.moveTo(...P(x + ox, y)).quadraticCurveTo(...P((x + X) / 2 + ox, y - 0.6), ...P(X + ox, Y));
    g.stroke({ width: w * u, color: c, cap: 'round', join: 'round' });
  };
  rack(2.6, INK, -3); rack(1.5, 0xb49a70, -3);
  rack(2.8, INK, 0); rack(1.7, 0xe6d6b0, 0);
  // Saddle-cloth and a garland round the neck.
  g.poly(flat([[-7, -3.6], [4, -3.4], [4.6, 5.4], [2, 7.6], [-0.6, 5.4], [-3.4, 7.6], [-6, 5.4], [-8, 6.6]])).fill(color).stroke(ink);
  g.moveTo(...P(-7.4, 4)).lineTo(...P(4.4, 3.8)).stroke({ width: 1.1 * u, color: GOLD });
  for (let i = 0; i < 5; i++) g.ellipse(...P(8.4 + i * 1.5, -7.4 + i * 1.5), 1.5 * u, u).fill(i % 2 ? 0xf4e6a0 : 0x6fa04a).stroke({ ...ink, width: 0.4 * u });
}

/** One of the great eagles, wings up for the stroke; the rider sits between them. */
function eagle(g: Graphics, r: number, dir: number, part: 'under' | 'over'): void {
  const { u, P, flat, blob, ink } = pens(r, dir);
  const BROWN = 0x6e4a2a, GOLDEN = 0xc99a4a;
  const wing = (ox: number, oy: number, c: number) => {
    for (let i = 6; i >= 0; i--) {
      const a = -1.32 - i * 0.24, l = 30 - Math.abs(i - 2) * 2.4, x = ox + Math.cos(a) * l, y = oy + Math.sin(a) * l * 0.86;
      const nx = -Math.sin(a) * 2.5, ny = Math.cos(a) * 2.5, mx = ox + (x - ox) * 0.62, my = oy + (y - oy) * 0.62;
      g.moveTo(...P(ox, oy)).lineTo(...P(mx + nx, my + ny)).quadraticCurveTo(...P(x + nx, y + ny), ...P(x, y)).quadraticCurveTo(...P(x - nx * 0.6, y - ny * 0.6), ...P(mx - nx, my - ny)).closePath()
        .fill(shade(c, i % 2 ? -0.14 : 0.04)).stroke({ ...ink, width: 0.7 * u });
    }
    g.poly(blob([[ox + 3, oy + 1], [ox + 4, oy - 10], [ox - 1, oy - 15], [ox - 9, oy - 11], [ox - 10, oy - 3], [ox - 4, oy + 2]])).fill(shade(c, 0.2)).stroke({ ...ink, width: 0.7 * u });
    for (const [x, y] of [[-1, -10], [-4, -7], [1, -6], [-6, -3], [-2, -3]]) g.moveTo(...P(ox + x - 1.4, oy + y)).quadraticCurveTo(...P(ox + x, oy + y + 2), ...P(ox + x + 1.4, oy + y)).stroke({ width: 0.6 * u, color: shade(c, -0.3) });
  };
  if (part === 'over') { wing(-3, 3, BROWN); return; }
  wing(4, 1, shade(BROWN, -0.3));
  // Tail, body, breast.
  for (const [i, x] of [-26, -25, -22].entries()) g.poly(flat([[-9, 4 + i], [x, 5 + i * 4], [x + 1.6, 8.4 + i * 3.4], [-8, 8 + i]])).fill(i % 2 ? CREAM : BROWN).stroke({ ...ink, width: 0.7 * u });
  g.poly(blob([[-11, 6], [-8, 1], [0, -1], [7, -4], [11, -9], [16, -10], [19, -6], [15, -1], [12, 6], [5, 11], [-5, 11]])).fill(BROWN).stroke(ink);
  g.poly(blob([[8, 0], [13, -4], [12, 5], [5, 10], [-1, 9.6], [4, 5]])).fill(shade(BROWN, 0.22));
  for (const [x, y] of [[9, 1], [6, 4], [9, 5], [3, 7], [6, 8]]) g.moveTo(...P(x - 1.2, y)).quadraticCurveTo(...P(x, y + 1.8), ...P(x + 1.2, y)).stroke({ width: 0.6 * u, color: shade(BROWN, -0.3) });
  // Talons.
  for (const x of [-1, 4]) {
    g.poly(flat([[x - 2, 9], [x + 3, 9], [x + 2, 13], [x, 13]])).fill(shade(BROWN, -0.15)).stroke({ ...ink, width: 0.7 * u });
    for (const t of [-1.6, 0.8, 3]) g.moveTo(...P(x + 1, 13)).quadraticCurveTo(...P(x + t + 1.4, 13.6), ...P(x + t + 1, 16.6)).stroke({ width: 1.5 * u, color: 0xe0a92a, cap: 'round' }).circle(...P(x + t + 1, 16.8), 0.6 * u).fill(INK);
  }
  // Head: golden, with a hooked beak and a hard eye.
  g.poly(blob([[11, -6], [10, -12], [14, -16.4], [19, -16], [22, -12.6], [20, -8], [16, -5]])).fill(GOLDEN).stroke(ink);
  g.poly(flat([[10.6, -11], [7.6, -13], [11.4, -13.6], [9.6, -16.4], [14, -16]])).fill(GOLDEN).stroke({ ...ink, width: 0.6 * u });
  g.poly(blob([[20.6, -14], [25, -13], [27, -9.4], [25.6, -7.4], [24.4, -9.8], [20.8, -9.6]], 1)).fill(0xf0c040).stroke(ink);
  g.circle(...P(18.6, -12.6), 1.4 * u).fill(0xffe27a).stroke({ ...ink, width: 0.5 * u });
  g.circle(...P(19, -12.6), 0.7 * u).fill(INK);
  g.moveTo(...P(16.6, -14.8)).lineTo(...P(20.8, -13.6)).stroke({ width: 1.1 * u, color: INK });
}

/** An oak that has pulled up its roots: a face in the bark, two boughs for arms, a crown of leaves. */
function walkingOak(g: Graphics, r: number, dir: number, leafy = 0x5c8f3a, bark = 0x6e5236): void {
  const { u, P, flat, blob, ink } = pens(r * 1.2, dir);
  const limb = (pts: Pt[], w: number, c: number) => { g.moveTo(...P(...pts[0])); for (let i = 1; i < pts.length; i += 2) g.quadraticCurveTo(...P(...pts[i]), ...P(...pts[i + 1])); g.stroke({ width: w * u, color: c, cap: 'round', join: 'round' }); };
  const both = (pts: Pt[], w: number, c = bark) => { limb(pts, w + 1.6, INK); limb(pts, w, c); };
  // Crown, the far leaves first.
  const tuft = (x: number, y: number, k: number, c: number) => {
    g.poly(blob([[x - 6 * k, y + 2 * k], [x - 5 * k, y - 4 * k], [x, y - 6.4 * k], [x + 5.4 * k, y - 4 * k], [x + 6.4 * k, y + 1.6 * k], [x + 2 * k, y + 5 * k], [x - 3 * k, y + 4.4 * k]])).fill(c).stroke(ink);
    for (const [a, b] of [[-3, -1], [0, -3.4], [3, -1], [0.6, 1.4], [-2, 2]]) g.moveTo(...P(x + (a - 1.2) * k, y + b * k)).quadraticCurveTo(...P(x + a * k, y + (b - 1.8) * k), ...P(x + (a + 1.2) * k, y + b * k)).stroke({ width: 0.7 * u, color: shade(c, 0.4), alpha: 0.8 });
  };
  both([[-4, -3], [-11, -4], [-14, 4], [-15.4, 7], [-13.4, 9]], 3, shade(bark, -0.25));
  tuft(-9, -15, 1.1, shade(leafy, -0.3)); tuft(9, -16, 1, shade(leafy, -0.25)); tuft(0, -21, 1.15, shade(leafy, -0.12));
  // Legs that end in roots.
  for (const [x, s] of [[-4, -1], [4, 1]] as const) {
    g.poly(blob([[x - 3.6, 4], [x + 3.6, 4], [x + 3 + s, 11], [x + 6 + s, 16.4], [x + 1.4, 14.8], [x, 17], [x - 1.6, 14.8], [x - 6 + s, 16.4], [x - 3 + s, 10]])).fill(shade(bark, s < 0 ? -0.2 : 0)).stroke(ink);
  }
  // Trunk.
  g.poly(blob([[-7, 7], [-6.4, -4], [-8, -12], [-3, -10], [1, -14], [4, -10], [8.4, -13], [7, -3], [7.4, 7], [0, 9]])).fill(bark).stroke(ink);
  g.poly(blob([[-7, 7], [-6.4, -4], [-7, -10], [-3.6, -8], [-3.6, 7.4]])).fill({ color: 0x000000, alpha: 0.18 });
  g.beginPath();
  for (const [x, a, b] of [[-4.6, -6, 5], [-2, 1, 7], [5.4, -7, -3], [6, 1, 6], [1, 4, 8]]) g.moveTo(...P(x, a)).quadraticCurveTo(...P(x + 0.9, (a + b) / 2), ...P(x - 0.2, b));
  g.stroke({ width: 0.8 * u, color: shade(bark, -0.45) });
  // The face: brows of bark, two deep eyes, a long mouth and a beard of moss.
  for (const x of [0.2, 4.8]) { g.ellipse(...P(x, -4.4), 1.5 * u, 1.7 * u).fill(0x20160c); g.circle(...P(x + 0.4, -4.4), 0.8 * u).fill(0xd8f07a); }
  g.moveTo(...P(-2, -6.4)).lineTo(...P(1.8, -7)).moveTo(...P(3.4, -7)).lineTo(...P(6.8, -6.2)).stroke({ width: 1.5 * u, color: shade(bark, -0.35), cap: 'round' });
  g.poly(flat([[2, -4], [4, -0.6], [1.8, -0.4]])).fill(shade(bark, 0.15)).stroke({ ...ink, width: 0.6 * u });
  g.poly(flat([[-1.6, 1.2], [6, 1], [5.6, 4], [4.2, 3], [3.4, 6.4], [2, 3.4], [0.6, 5.6], [-0.4, 3.2]])).fill(shade(leafy, 0.2)).stroke({ ...ink, width: 0.6 * u });
  g.moveTo(...P(0, 1)).quadraticCurveTo(...P(2.4, 2), ...P(5, 0.9)).stroke({ width: 0.9 * u, color: 0x20160c });
  // The near arm, raised, with twigs for fingers.
  both([[5, -3], [13, -2], [14, -9], [14.4, -12], [13, -14]], 3.6);
  for (const [x, y] of [[10, -18.4], [14, -20], [17.6, -17]]) both([[13.2, -13.4], [(x + 13.4) / 2, y + 2], [x, y]], 1.3);
  for (const [x, y] of [[10, -18.4], [17.6, -17], [14, -20]]) g.ellipse(...P(x, y), 1.9 * u, 1.2 * u).fill(shade(leafy, 0.15)).stroke({ ...ink, width: 0.5 * u });
  tuft(-5, -16, 0.95, leafy); tuft(4, -18, 0.9, shade(leafy, 0.1));
  for (const [x, y] of [[-3, -13], [6, -15], [-8, -11]]) g.ellipse(...P(x, y), 0.9 * u, 1.3 * u).fill(0xb8863a).stroke({ ...ink, width: 0.4 * u });
}

/** A rider with nobody in the hood, on a black horse. */
const wraith: Painter = (g, r, dir) => {
  const u = r / 18, black = 0x22222b;
  g.circle(0, -4 * u, 17 * u).fill({ color: 0x8a9ad8, alpha: 0.1 });
  warrior(g, r * 1.04, dir, black, { helmet: 'none', tunic: 0x2c2c37, robe: true, weapon: 'sword', cloak: 0x15151c, ragged: true, skin: 0x5a6474, hair: 0x15151c, trim: 0x565a70 }, 'man');
  const { P, flat, blob, ink } = pens(r * 1.04, dir);
  // The hood, and the dark inside it.
  g.poly(blob([[-8, 0], [-9.4, -8], [-7, -15.4], [0, -19.4], [6, -17], [8.6, -11], [6.4, -5], [3, -2.4], [-2, -1]])).fill(0x23232d).stroke(ink);
  g.poly(blob([[0, -4.4], [-1.6, -10], [1.4, -14.4], [6, -13.4], [7.2, -9.6], [5, -5.2]])).fill(0x07070b);
  g.poly(flat([[-8.6, -1], [-11, 5], [-7, 3], [-6, 7], [-3, 2]])).fill(0x1b1b24).stroke({ ...ink, width: 0.7 * u });
  g.moveTo(...P(-5, -14)).quadraticCurveTo(...P(-8, -8), ...P(-6.6, -2)).stroke({ width: 0.8 * u, color: 0x5a5e78, alpha: 0.8 });
  for (const x of [2.6, 5.4]) { g.circle(...P(x, -9.8), 2 * u).fill({ color: 0xaecbff, alpha: 0.35 }); g.circle(...P(x, -9.8), 0.8 * u).fill(0xe4efff); }
};

/** A shape of flame and smoke, with a broken chain at the wrist and a whip of fire. */
const fireDemon: Painter = (g, r, dir) => {
  const { u, P, flat, blob } = pens(r * 1.22, dir), ink = { width: u, color: 0x1a0806, alpha: 0.9, join: 'round' as const };
  for (const [R, a] of [[22, 0.08], [16, 0.13], [11, 0.18]]) g.circle(0, -4 * u, R * u).fill({ color: 0xff7a1f, alpha: a });
  // Wings of smoke.
  for (const s of [-1, 1]) g.poly(blob([[s * 3, -4], [s * 12, -18], [s * 20, -20], [s * 18, -13], [s * 22, -9], [s * 17, -6], [s * 18, 0], [s * 10, -1]])).fill({ color: 0x3a2420, alpha: 0.9 }).stroke(ink);
  // Legs, body, arms.
  for (const [x, c] of [[-5, 0x4a1c10], [4, 0x6a2814]] as const) g.poly(blob([[x - 3, 5], [x + 3.4, 5], [x + 2.6, 11], [x + 5, 16.6], [x - 3, 16.6], [x - 2.4, 11]], 1)).fill(c).stroke(ink);
  g.poly(blob([[-8, -7], [0, -9.6], [8, -7], [9, 0], [5.6, 8], [-5.6, 8], [-9, 0]])).fill(0x6a2814).stroke(ink);
  g.beginPath();
  g.moveTo(...P(-4, -5)).lineTo(...P(-1, 0)).lineTo(...P(-3, 5)).moveTo(...P(5, -5)).lineTo(...P(2, -1)).lineTo(...P(4.4, 5)).moveTo(...P(-1, 0)).lineTo(...P(2, -1));
  g.stroke({ width: 1.5 * u, color: 0xffb03a, cap: 'round', join: 'round' });
  const arm = (pts: Pt[]) => { for (const [w, c] of [[6, 0x1a0806], [4.4, 0x6a2814]]) g.moveTo(...P(...pts[0])).quadraticCurveTo(...P(...pts[1]), ...P(...pts[2])).stroke({ width: w * u, color: c, cap: 'round' }); };
  arm([[-7, -5], [-13, -1], [-11.6, 5]]); arm([[7, -5], [13, -4], [13.6, -10]]);
  for (const [x, y] of [[-12, 7.4], [-13.4, 10], [-12, 12.6]]) g.ellipse(...P(x, y), 1.3 * u, 1.7 * u).stroke({ width: 1.1 * u, color: IRON });
  // The whip.
  for (const [w, c, a] of [[5, 0xff5a10, 0.35], [2.4, 0xff8a1f, 1], [1, 0xffeaa0, 1]]) g.moveTo(...P(14, -11)).bezierCurveTo(...P(14, -26), ...P(27, -24), ...P(24, -12)).quadraticCurveTo(...P(22, -4), ...P(28, -2)).stroke({ width: w * u, color: c, alpha: a, cap: 'round' });
  // The head: horned, a mane of fire.
  g.poly(blob([[-7, -8], [-10, -16], [-6, -15], [-7, -23], [-1.6, -18.4], [1, -26], [4, -18], [8.6, -22], [7.4, -13], [5, -8]])).fill(0xff7a1f).stroke(ink);
  g.poly(blob([[-4, -9], [-5, -15], [-1, -16], [0.6, -21], [3, -15.6], [6, -16], [5, -9]])).fill(0xffd050);
  g.poly(blob([[-4, -8], [-4.6, -13], [0.6, -16], [6, -13.4], [7, -9], [3, -5.6], [-1.4, -6]])).fill(0x4a1c10).stroke(ink);
  for (const s of [-1, 1]) g.poly(blob([[1 + s * 4, -13], [1 + s * 9, -14.4], [1 + s * 11, -21], [1 + s * 6.6, -17], [1 + s * 2.6, -15.6]], 1)).fill(0x2a2020).stroke(ink);
  for (const x of [1, 4.6]) g.poly(flat([[x - 1.2, -11.4], [x + 1.4, -10.6], [x + 0.6, -9.4]])).fill(0xffeaa0);
  g.moveTo(...P(0.4, -7.6)).lineTo(...P(5.2, -7.8)).stroke({ width: 1.2 * u, color: 0xffb03a });
};

const orc = (color: number) => mix(color, 0x3a2f26, 0.45);
const GREEN = 0x7d8a58;

export const FIGURES: Partial<Record<UnitType, Painter>> = {
  hero: (g, r, dir, color) => warrior(g, r * 1.04, dir, color, { helmet: 'circlet', plate: STEEL, tunic: color, shield: true, drop: true, weapon: 'sword', beard: 0x6a4a2a, hair: 0x5a3c22, longHair: true, bulk: 1.12, mail: true, cloak: shade(color, -0.45), trim: GOLD, scabbard: true }, 'man'),
  elfLord: (g, r, dir, color) => {
    g.circle(0, -4 * (r / 18), 17 * (r / 18)).fill({ color: 0xdfeaff, alpha: 0.13 });
    warrior(g, r * 1.08, dir, color, { helmet: 'star', plate: 0xe6edf2, tunic: mix(color, 0xeef2f6, 0.4), weapon: 'elfbow', aiming: true, quiver: true, hair: 0x3a2c22, longHair: true, cloak: mix(color, 0x9fb4c8, 0.5), mail: true, trim: 0xe6edf2 }, 'elf');
  },
  jotun: (g, r, dir, color) => {
    g.circle(0, -4 * (r / 18), 17 * (r / 18)).fill({ color: 0xff7a1f, alpha: 0.1 });
    warrior(g, r * 1.12, dir, color, { helmet: 'ashcrown', tunic: shade(color, -0.45), weapon: 'maul', bulk: 1.2, mail: true, plate: 0x3e3e48, cloak: 0x18161a, ragged: true, trim: 0xb8402a, skin: 0x4a4a55 }, 'man');
  },
  thane: (g, r, dir, color) => warrior(g, r * 1.02, dir, color, { helmet: 'crown', tunic: color, shield: true, weapon: 'hammer', beard: 0xd9803a, bulk: 1.2, mail: true, plate: GOLD, cloak: shade(color, -0.4), trim: GOLD, mantle: 'fur', mantleColor: 0x6a5038 }, 'dwarf'),
  berserker: (g, r, dir, color, race) => warrior(g, r, dir, color, { helmet: 'hood', tunic: 0x4f5a3c, weapon: 'sword', quiver: true, jerkin: true, beard: 0x4a3524, hair: 0x4a3524, cloak: 0x3d4a34, mantle: 'cape', mantleColor: 0x3d4a34, trim: color, scabbard: true }, race === 'giant' ? 'man' : race),
  elfArcher: (g, r, dir, color) => warrior(g, r, dir, color, { helmet: 'star', tunic: mix(color, 0xc8d4cc, 0.55), weapon: 'elfbow', aiming: true, quiver: true, longHair: true, hair: 0xe8dcb0, cloak: 0x7f9a86, mantle: 'leaves', mantleColor: 0xa8bca8, trim: 0xe6edf2 }, 'elf'),
  dwarf: (g, r, dir, color) => warrior(g, r, dir, color, { helmet: 'nasal', tunic: color, weapon: 'bigaxe', beard: 0xb8602a, bulk: 1.22, mail: true, plate: 0x8a919b, trim: GOLD }, 'dwarf'),
  troll: (g, r, dir, color) => {
    warrior(g, r * 1.14, dir, color, { helmet: 'none', tunic: 0x5a4a3a, bare: true, weapon: 'club', skin: 0x7f8a86, hair: 0x4a4f4a, beard: undefined, bulk: 1.5 }, 'giant');
    const { u, P } = pens(r * 1.14, dir);
    for (const [x, y, k] of [[-4, 0, 1.6], [3, 3, 1.3], [-6, 5, 1.2], [5, -1, 1]]) g.circle(...P(x, y), k * u).fill(0x6b756f).stroke({ width: 0.4 * u, color: INK, alpha: 0.5 }); // warts of stone
  },
  ogre: (g, r, dir, color) => {
    warrior(g, r * 1.12, dir, color, { helmet: 'orcpot', tunic: orc(color), weapon: 'bigaxe', plate: 0x5a5048, skin: 0x5f6e4c, bulk: 1.42, ragged: true, trim: 0x9a3a24 }, 'giant');
  },
  swordsman: (g, r, dir, color, race) => race === 'giant'
    ? warrior(g, r, dir, color, { helmet: 'orcpot', tunic: orc(color), shield: true, weapon: 'sword', ragged: true, skin: GREEN, trim: 0x9a3a24 }, race)
    : warrior(g, r, dir, color, { helmet: race === 'elf' ? 'leaf' : 'nasal', tunic: color, shield: true, drop: race !== 'dwarf', weapon: race === 'dwarf' ? 'axe' : 'sword', beard: race === 'dwarf' ? 0xc8a070 : 0x8a5a2b, longHair: race === 'elf' }, race),
  housecarl: (g, r, dir, color, race) => race === 'giant'
    ? warrior(g, r * 1.03, dir, color, { helmet: 'orcpot', tunic: orc(color), shield: true, weapon: 'spear', mail: true, plate: 0x4c443e, skin: GREEN, bulk: 1.15, trim: 0x9a3a24, cloak: 0x2a2420, ragged: true }, race)
    : warrior(g, r, dir, color, { helmet: race === 'elf' ? 'leaf' : 'tower', tunic: color, shield: true, drop: true, weapon: 'spear', beard: 0x6b4a2b, mail: true, plate: race === 'elf' ? 0xe6edf2 : STEEL, cloak: shade(color, -0.4), trim: 0xffffff }, race),
  archer: (g, r, dir, color, race) => warrior(g, r, dir, color, { helmet: race === 'giant' ? 'orcpot' : 'hood', tunic: race === 'giant' ? orc(color) : mix(color, 0x8a7a58, 0.4), weapon: 'bow', quiver: true, jerkin: true, beard: race === 'man' ? 0x9a6a3a : undefined, skin: race === 'giant' ? GREEN : undefined, ragged: race === 'giant', trim: color }, race),
  farmer: (g, r, dir, color, race) => race === 'elf'
    // The halflings turn out for the elves: small, barefoot in spirit, and very cross.
    ? warrior(g, r * 0.86, dir, color, { helmet: 'none', tunic: mix(color, 0xe0c070, 0.4), weapon: 'fork', hair: 0x7a4a24, skin: 0xe8b890, bulk: 1.15, jerkin: true, trim: 0xf0d060 }, 'dwarf')
    : warrior(g, r, dir, color, { helmet: race === 'giant' ? 'none' : 'straw', tunic: race === 'giant' ? orc(color) : mix(color, 0xc8b080, 0.4), weapon: 'fork', beard: 0x8a5a2b, skin: race === 'giant' ? GREEN : undefined, ragged: race === 'giant' }, race),
  slinger: (g, r, dir, color, race) => warrior(g, r, dir, color, { helmet: race === 'giant' ? 'hood' : 'none', tunic: race === 'giant' ? orc(color) : mix(color, 0xc8b080, 0.35), weapon: 'sling', hair: 0x9a6a3a, skin: race === 'giant' ? GREEN : undefined, trim: color }, race),
  knight: (g, r, dir, color, race) => knight(g, r, dir, color, race, race === 'man' ? { helmet: 'horsetail', drop: true } : race === 'giant' ? { helmet: 'orcpot', skin: GREEN } : {}),
  draugr: wraith,
  fireGiant: fireDemon,
  frostGiant: (g, r, dir) => walkingOak(g, r, dir),
  valkyrie: (g, r, dir, color) => {
    eagle(g, r * 1.12, dir, 'under');
    g.save();
    g.translateTransform(1 * (r / 18) * dir, -10 * (r / 18));
    warrior(g, r * 0.62, dir, color, { helmet: 'tower', tunic: color, weapon: 'spear', cloak: shade(color, -0.3), mail: true, trim: GOLD, mounted: true }, 'man');
    g.restore();
    eagle(g, r * 1.12, dir, 'over');
  },
  boarRider: (g, r, dir, color) => {
    elk(g, r * 1.05, dir, color);
    g.save();
    g.translateTransform(-1.6 * (r / 18) * dir, -10.4 * (r / 18));
    warrior(g, r * 0.68, dir, color, { helmet: 'star', tunic: mix(color, 0xdfe8e0, 0.3), weapon: 'lance', longHair: true, hair: 0xe8dcb0, cloak: 0x6f8f76, mantle: 'leaves', mantleColor: 0xa8bca8, trim: 0xe6edf2, mounted: true }, 'elf');
    g.restore();
  },
  stoneGuard: (g, r, dir, color) => stone(g, r, dir, color, { helmet: 'crown' }),
  wyrm: (g, r, dir) => wyrm(g, r, dir),
  necromancer: (g, r, dir, color, race) => elemental(g, r, dir, color, race, 'death', { helmet: 'hood', mantle: 'cape', mantleColor: 0x2a2a34 }),
};

/** Orcs: lean, green and bow-legged, not the giants of the North. */
export const LOOKS = { giant: { skin: GREEN, wx: 1.02, hy: 0.96, tusks: true, hair: 0x2a2620 }, elf: { hair: 0xe8dcb0 } };

// ─── The ship ──────────────────────────────────────────────────────────────

/** A swan-prowed boat with a lamp at the stern and a star on its sail. */
export function lampship(g: Graphics, cx: number, cy: number, color: number, scale = 1, dir = 1): void {
  g.save();
  g.translateTransform(cx, cy);
  const X = (x: number) => x * scale * dir, Y = (y: number) => y * scale;
  const ink = { width: scale, color: 0x2b1a0c, join: 'round' as const };
  g.moveTo(X(-22), Y(7)).quadraticCurveTo(X(-30), Y(9), X(-38), Y(7)).moveTo(X(-20), Y(9)).quadraticCurveTo(X(-28), Y(12), X(-34), Y(11)).stroke({ width: 1.2 * scale, color: 0xffffff, alpha: 0.45 });
  // The hull, high at both ends.
  g.moveTo(X(-24), Y(-10)).quadraticCurveTo(X(-19), Y(-2), X(-10), Y(-2)).lineTo(X(12), Y(-2)).quadraticCurveTo(X(19), Y(-3), X(21), Y(-9)).lineTo(X(24), Y(-9)).quadraticCurveTo(X(22), Y(7), X(9), Y(8)).lineTo(X(-11), Y(8)).quadraticCurveTo(X(-22), Y(6), X(-24), Y(-10)).fill(shade(WOOD, 0.18)).stroke(ink);
  g.moveTo(X(-21), Y(-3)).quadraticCurveTo(X(-16), Y(2), X(-9), Y(2)).lineTo(X(12), Y(2)).quadraticCurveTo(X(19), Y(1), X(22), Y(-4)).stroke({ width: 2 * scale, color });
  g.moveTo(X(-17), Y(4.6)).lineTo(X(17), Y(4.4)).stroke({ width: 0.7 * scale, color: shade(WOOD, -0.3) });
  // The swan.
  const neck = (w: number, c: number) => g.moveTo(X(22), Y(-6)).bezierCurveTo(X(19), Y(-14), X(29), Y(-15), X(26), Y(-21)).stroke({ width: w * scale, color: c, cap: 'round' });
  neck(4.8, 0x2b1a0c); neck(3.2, 0xf4f1e8);
  g.ellipse(X(27), Y(-21.6), 2.8 * scale, 2.1 * scale).fill(0xf4f1e8).stroke({ ...ink, width: 0.7 * scale });
  g.poly([[29, -22.6], [33.4, -20.4], [29, -20.2]].flatMap(([x, y]) => [X(x), Y(y)])).fill(0xe08a2a).stroke({ ...ink, width: 0.5 * scale });
  g.circle(X(27.8), Y(-22), 0.5 * scale).fill(INK);
  // The lamp at the stern.
  g.moveTo(X(-24), Y(-9)).quadraticCurveTo(X(-26), Y(-18), X(-21), Y(-18)).stroke({ width: 1.4 * scale, color: LEATHER });
  g.circle(X(-21), Y(-14.6), 5 * scale).fill({ color: 0xffd060, alpha: 0.3 });
  g.poly([[-22.6, -17], [-19.4, -17], [-18.8, -13], [-23.2, -13]].flatMap(([x, y]) => [X(x), Y(y)])).fill(0xffe28a).stroke({ ...ink, width: 0.7 * scale });
  // Mast, sail and star.
  g.moveTo(X(0), Y(-26)).lineTo(X(0), Y(-2)).stroke({ width: 1.3 * scale, color: 0x3a2a1a });
  g.moveTo(X(-9), Y(-23)).lineTo(X(9), Y(-23)).quadraticCurveTo(X(15), Y(-13), X(11), Y(-4.6)).lineTo(X(-10), Y(-4.6)).quadraticCurveTo(X(-5), Y(-13), X(-9), Y(-23)).fill(color).stroke({ ...ink, width: 0.8 * scale });
  g.moveTo(X(-9.6), Y(-23)).lineTo(X(9.6), Y(-23)).stroke({ width: 1.4 * scale, color: 0x3a2a1a });
  g.star(X(2.4), Y(-13.6), 8, 5.4 * scale, 1.9 * scale).fill(CREAM);
  g.restore();
}

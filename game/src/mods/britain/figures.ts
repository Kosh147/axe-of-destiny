// The warriors, beasts and boats of the Matter of Britain, drawn like those of the Northern saga (render/figures.ts).

import type { Graphics } from 'pixi.js';
import type { UnitType } from '../../core/types';
import { GOLD, INK, IRON, knight, LEATHER, mix, shade, smooth, STEEL, warrior, WOOD, wyrm, type HelmetPainter, type Painter } from '../../render/figures';
import { elemental, skeleton } from '../../render/giftFigures';
import { elk } from '../arda/figures';

type Pt = [number, number];
/** Pens for a beast: points in design units, turned the way it faces. */
function pens(r: number, dir: number) {
  const u = r / 18;
  const P = (x: number, y: number): Pt => [x * u * dir, y * u];
  const flat = (pts: Pt[]) => pts.flatMap(([x, y]) => P(x, y));
  const blob = (pts: Pt[], n = 2) => flat(smooth(pts, n));
  return { u, P, flat, blob, ink: { width: u, color: INK, alpha: 0.85, join: 'round' as const } };
}

const WOAD = 0x2f62a8, SAFFRON = 0xd9a441, STONE = 0x9a9c92, WICKER = 0xb08a4a;

// ─── Headgear ──────────────────────────────────────────────────────────────

/** Britons: a late Roman ridge helm, handed down, with cheek-guards and a brush of horsehair. */
const crest: HelmetPainter = (g, P, poly, ink, u, _k, color) => {
  g.poly(poly(smooth([[-6.4, -13], [-6.8, -18.6], [-1, -23], [5.6, -21], [6.6, -16.8], [3, -18], [-2, -17]], 1))).fill(mix(color, 0xc02a1a, 0.5)).stroke(ink(0.8));
  for (const x of [-4, -1, 2, 4.6]) g.moveTo(...P(x, -20.4 + Math.abs(x - 0.4) * 0.3)).lineTo(...P(x + 0.4, -17)).stroke({ width: 0.6 * u, color: 0x4a0f0a, alpha: 0.7 });
  g.poly(poly([[-5.6, -9.8], [-5, -14.8], [0.6, -17.6], [5.8, -14.8], [6.6, -9.8]])).fill(STEEL).stroke(ink(0.9));
  g.moveTo(...P(-5.4, -10.4)).lineTo(...P(6.6, -10.4)).stroke({ width: 1.8 * u, color: GOLD });
  g.moveTo(...P(-3, -12)).quadraticCurveTo(...P(-2, -15.4), ...P(0.4, -16.4)).stroke({ width: u, color: 0xffffff, alpha: 0.6 });
  g.poly(poly([[-3.4, -9.6], [0.8, -9.6], [0.6, -5], [-1.6, -3]])).fill(STEEL).stroke(ink(0.7));
};

/** Saxons: a helm with a boar on the ridge and a mask before the face, garnets in the brows. */
const boarhelm: HelmetPainter = (g, P, poly, ink, u) => {
  g.poly(poly([[-6, -9], [-5.4, -14.6], [0.6, -17.6], [6, -14.6], [7, -9], [6.6, -3.6], [2.4, -2.2], [1.6, -8], [-2, -8], [-2.6, -3.4], [-5.8, -3.6]])).fill(0x8c8f96).stroke(ink(0.9));
  g.poly(poly([[2, -9.6], [7.2, -9.2], [6.8, -3.4], [4.6, -2], [2.6, -3]])).fill(0xa9adb4).stroke(ink(0.7));
  g.poly(poly([[2.6, -8], [6.4, -7.8], [6, -6.6], [3, -6.6]])).fill(INK);
  g.moveTo(...P(1.8, -8.8)).quadraticCurveTo(...P(4.6, -10.6), ...P(7.2, -8.6)).stroke({ width: 1.3 * u, color: GOLD });
  for (const x of [3, 4.6, 6.2]) g.circle(...P(x, -9.3), 0.45 * u).fill(0xb01f2a);
  // The boar.
  g.poly(poly(smooth([[-5, -16.8], [-4, -19.8], [0, -21], [4, -19.8], [7, -18.6], [5, -17], [3.4, -16.4], [-3, -15.8]], 1))).fill(GOLD).stroke(ink(0.7));
  for (const x of [-2, 0, 2]) g.moveTo(...P(x, -20.6)).lineTo(...P(x - 0.8, -22.4)).stroke({ width: 0.8 * u, color: 0x8a6a1a });
  g.circle(...P(4.4, -18.7), 0.45 * u).fill(0xb01f2a);
};

/** The people under the hill: a slim silver band with a crescent on the brow. */
const crescent: HelmetPainter = (g, P, poly, ink, u, k) => {
  g.poly(poly([[-5.2, -10.6], [-4.6, -14.8], [0.6, -17], [5.2, -14.8], [6, -11.6], [2.6, -13], [-1, -12]])).fill(k.hair ?? 0xf0e4c8).stroke(ink(0.7));
  g.moveTo(...P(-5, -11.8)).lineTo(...P(6, -12.4)).stroke({ width: 1.5 * u, color: 0xe6eef4 });
  g.circle(...P(2.6, -17.6), 5.4 * u).fill({ color: 0xffffff, alpha: 0.22 });
  g.poly(poly(smooth([[-1.6, -20.6], [-0.4, -15.6], [2.8, -14], [6, -15.8], [6.8, -20.6], [4.8, -17.4], [2.6, -16.6], [0.4, -17.4]], 1))).fill(0xffffff).stroke(ink(0.5));
};

/** Picts, as their stones show them: a hood with a point, sewn to a cape. */
const pointhood: HelmetPainter = (g, P, poly, ink, u, _k, color) => {
  const c = mix(color, 0x3a3a34, 0.45);
  g.poly(poly(smooth([[-6.4, -3], [-7, -11], [-9.6, -19], [-2.6, -17.2], [4, -15.6], [7, -11.4], [4, -12.4], [0, -11], [-1.6, -6.4], [-2.4, -2.4]], 1))).fill(c).stroke(ink(0.9));
  g.moveTo(...P(6.4, -11.8)).quadraticCurveTo(...P(-0.6, -13), ...P(-2, -3)).stroke({ width: u, color: SAFFRON });
  g.moveTo(...P(-4.4, -14)).quadraticCurveTo(...P(-5.6, -9), ...P(-5, -4.6)).stroke({ width: 0.7 * u, color: shade(c, -0.35) });
};

export const HELMETS = { crest, boarhelm, crescent, pointhood };

// ─── Marks ─────────────────────────────────────────────────────────────────

/** A twisted ring of gold about the neck, open at the throat. */
function torc(g: Graphics, r: number, dir: number): void {
  const { u, P } = pens(r, dir);
  for (const [w, c] of [[3, INK], [1.9, GOLD]]) g.moveTo(...P(-3.6, -3.4)).quadraticCurveTo(...P(1, 0.6), ...P(5.4, -3.2)).stroke({ width: w * u, color: c, cap: 'round' });
  for (const [x, y] of [[-3.6, -3.4], [5.4, -3.2]]) g.circle(...P(x, y), 1.3 * u).fill(GOLD).stroke({ width: 0.5 * u, color: INK });
}
/** Spirals and a crescent of woad, on a bare chest. */
function woad(g: Graphics, r: number, dir: number): void {
  const { u, P } = pens(r, dir);
  g.moveTo(...P(-4, 1)).quadraticCurveTo(...P(-4.6, -2.4), ...P(-1.4, -1.8)).quadraticCurveTo(...P(0.4, -0.6), ...P(-1.6, 0.6))
    .moveTo(...P(4.6, 5)).quadraticCurveTo(...P(1, 6.4), ...P(1.4, 3)).quadraticCurveTo(...P(2.6, 1.4), ...P(3.6, 3))
    .moveTo(...P(-4.4, 4.6)).quadraticCurveTo(...P(-2.4, 7), ...P(-0.4, 4.6)).stroke({ width: 1.1 * u, color: WOAD, cap: 'round', join: 'round' });
}

// ─── Beasts and giants ─────────────────────────────────────────────────────

/** A raven as tall as a man, wings half up, with a look in its eye. */
const raven: Painter = (g, r0, dir, color) => {
  const r = r0 * 1.12, { u, P, flat, blob, ink } = pens(r, dir);
  const BLACK = 0x23242e, SHEEN = 0x4a5a86;
  const wing = (ox: number, oy: number, c: number, turn: number) => {
    for (let i = 6; i >= 0; i--) {
      const a = turn - i * 0.25, l = 25 - Math.abs(i - 2) * 2, x = ox + Math.cos(a) * l, y = oy + Math.sin(a) * l * 0.85;
      const nx = -Math.sin(a) * 2.2, ny = Math.cos(a) * 2.2, mx = ox + (x - ox) * 0.6, my = oy + (y - oy) * 0.6;
      g.poly(flat([[ox, oy], [mx + nx, my + ny], [x, y], [mx - nx, my - ny]])).fill(shade(c, i % 2 ? 0.05 : 0.14)).stroke({ ...ink, width: 0.7 * u });
    }
    g.poly(blob([[ox + 3, oy + 1], [ox + 2, oy - 8], [ox - 4, oy - 12], [ox - 10, oy - 7], [ox - 8, oy]])).fill(shade(c, 0.1)).stroke({ ...ink, width: 0.7 * u });
    for (const [x, y] of [[-1, -5], [-4, -7], [-6, -3]]) g.moveTo(...P(ox + x - 1.6, oy + y)).quadraticCurveTo(...P(ox + x, oy + y + 2), ...P(ox + x + 1.6, oy + y)).stroke({ width: 0.7 * u, color: SHEEN });
  };
  wing(5, -2, shade(BLACK, -0.2), -1.0);
  for (const [i, x] of [-22, -21, -18].entries()) g.poly(flat([[-7, 4 + i], [x, 7 + i * 3.4], [x + 2, 10 + i * 3], [-6, 8 + i]])).fill(shade(BLACK, i % 2 ? 0.1 : 0)).stroke({ ...ink, width: 0.7 * u });
  g.poly(blob([[-9, 7], [-7, 0], [0, -4], [6, -9], [10, -9], [12, -3], [10, 5], [4, 11], [-4, 11]])).fill(BLACK).stroke(ink);
  for (const [x, y] of [[4, 0], [7, -1], [5, 4], [2, 6], [8, 3]]) g.moveTo(...P(x - 1.4, y)).quadraticCurveTo(...P(x, y + 2), ...P(x + 1.4, y)).stroke({ width: 0.7 * u, color: SHEEN });
  for (const x of [-1, 4]) {
    g.moveTo(...P(x, 10)).lineTo(...P(x + 0.6, 15)).stroke({ width: 1.8 * u, color: 0x4a4650, cap: 'round' });
    for (const t of [-2.4, 0.8, 3.4]) g.moveTo(...P(x + 0.6, 14.6)).lineTo(...P(x + 0.6 + t, 16.8)).stroke({ width: 1.3 * u, color: 0x4a4650, cap: 'round' });
  }
  // The head: a shaggy throat and a beak like a pair of shears.
  g.poly(blob([[5, -7], [4, -14], [8, -18.6], [13.6, -18], [16, -14], [14, -9], [11, -5]])).fill(BLACK).stroke(ink);
  g.poly(flat([[8, -7], [9.6, -2.4], [11, -6], [12.6, -3.4], [13, -8.4]])).fill(shade(BLACK, 0.12)).stroke({ ...ink, width: 0.6 * u });
  g.poly(blob([[14.4, -17], [20, -16.4], [25, -12], [20, -12.6], [14.8, -12.4]], 1)).fill(0x4a4a56).stroke(ink);
  g.poly(flat([[14.8, -12.4], [20.4, -12.2], [22.6, -10.4], [15, -10.8]])).fill(0x3a3a44).stroke({ ...ink, width: 0.7 * u });
  g.circle(...P(11.8, -14.8), 1.7 * u).fill(0xffd24a).stroke({ ...ink, width: 0.5 * u });
  g.circle(...P(12.2, -14.8), 0.8 * u).fill(INK);
  wing(-1, 1, BLACK, -1.35);
  // A ribbon in the owner's colour, about the leg.
  g.poly(flat([[2.6, 11.6], [6.6, 11.6], [6.4, 13.4], [2.8, 13.4]])).fill(color).stroke({ ...ink, width: 0.6 * u });
  g.poly(flat([[2.8, 12], [-1.6, 15.4], [0.8, 15], [1.2, 17], [3.6, 13.4]])).fill(color).stroke({ ...ink, width: 0.6 * u });
};

/** A giant of woven willow that has been set alight and walks. */
const wickerGiant: Painter = (g, r, dir) => {
  const { u, P, flat, blob, ink } = pens(r * 1.26, dir);
  for (const [R, a] of [[21, 0.08], [15, 0.13]]) g.circle(0, -4 * u, R * u).fill({ color: 0xff8a2a, alpha: a });
  /** A limb of basketwork: fire within, rods across. */
  const basket = (pts: Pt[], c = WICKER) => {
    g.poly(flat(pts)).fill(0xffa02a).stroke({ ...ink, width: 1.2 * u });
    const [x0, x1] = [Math.min(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[0]))], [y0, y1] = [Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[1]))];
    // Each row of rods as wide as the limb is there.
    const at = (y: number): Pt | null => {
      const xs: number[] = [];
      pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; if ((p[1] <= y) !== (q[1] <= y)) xs.push(p[0] + ((q[0] - p[0]) * (y - p[1])) / (q[1] - p[1])); });
      return xs.length < 2 ? null : [Math.min(...xs), Math.max(...xs)];
    };
    g.beginPath();
    for (let y = y0 + 0.8, i = 0; y < y1; y += 1.7, i++) { const s = at(y); if (s) g.moveTo(...P(s[0], y)).quadraticCurveTo(...P((s[0] + s[1]) / 2, y + (i % 2 ? 1 : -0.6)), ...P(s[1], y)); }
    g.stroke({ width: 1.05 * u, color: c });
    g.beginPath();
    for (let x = Math.ceil(x0) + 0.8; x < x1; x += 2.6) {
      let a: number | null = null, b = 0;
      for (let y = y0; y <= y1; y += 0.4) { const s = at(y); if (s && s[0] <= x && s[1] >= x) { a ??= y; b = y; } }
      if (a !== null && b - a > 1.6) g.moveTo(...P(x, a)).lineTo(...P(x, b));
    }
    g.stroke({ width: 0.8 * u, color: shade(c, -0.35) });
    g.poly(flat(pts)).stroke({ ...ink, width: 0.9 * u });
  };
  basket([[-13, -7], [-7, -8], [-8, 1], [-9.4, 7], [-13.4, 6.4], [-12.6, 0]], shade(WICKER, -0.18));
  basket([[-7.4, 6], [-1.4, 6], [-2, 16.6], [-8, 16.6]], shade(WICKER, -0.12));
  basket([[1.2, 6], [7.4, 6], [8.8, 16.6], [2.4, 16.6]]);
  basket([[-8.4, -8.6], [8.4, -8.6], [8, -1], [7.4, 7.4], [-7.4, 7.4], [-8, -1]]);
  basket([[7, -8], [13, -8.4], [15, -13.6], [18.4, -12], [16, -4.4], [8.4, -1.6]]);
  basket([[-4.6, -9], [-5, -15.4], [-1, -19], [4, -18.6], [6.8, -14.6], [6, -9]]);
  // Eyes and mouth are where the willow has burned through.
  for (const x of [1, 4.6]) g.poly(flat([[x - 1.3, -15], [x + 1.3, -14.4], [x + 0.6, -12.8], [x - 1, -13]])).fill(0xfff2b0).stroke({ ...ink, width: 0.6 * u });
  g.poly(flat([[-0.4, -11.4], [5.6, -11.6], [4.6, -10], [0.8, -9.8]])).fill(0x5a1a08);
  const flame = (x: number, y: number, k: number) => {
    g.poly(blob([[x - 2.6 * k, y], [x - 3 * k, y - 3 * k], [x - 1 * k, y - 4 * k], [x - 0.6 * k, y - 8 * k], [x + 1.6 * k, y - 5 * k], [x + 3 * k, y - 5.6 * k], [x + 2.8 * k, y]])).fill(0xff7a1f).stroke({ width: 0.6 * u, color: 0x7a2208 });
    g.poly(blob([[x - 1.4 * k, y], [x - 1.4 * k, y - 2 * k], [x, y - 4.6 * k], [x + 1.4 * k, y - 2 * k], [x + 1.4 * k, y]])).fill(0xffe07a);
  };
  flame(-1, -18, 1); flame(3.6, -18, 0.8); flame(-10, -7, 0.8); flame(17, -12, 0.9); flame(-6, -8, 0.6);
};

/** One of the first people of the island: a head taller than a house, with turf on the shoulders. */
const albion = (g: Graphics, r: number, dir: number, color: number | null): void => {
  const R = r * 1.26, { u, P, blob, ink } = pens(R, dir);
  warrior(g, R, dir, color ?? 0x6a7a4a, { helmet: 'none', tunic: color ?? 0x7a6a4a, bare: true, weapon: 'club', skin: 0xd6bd98, hair: 0x8a6a3a, longHair: true, beard: 0x9a7440, bulk: 1.62, ragged: true, trim: 0x5f7a3a }, 'man');
  // Turf, with a daisy.
  g.poly(blob([[-12, -2], [-11, -6.4], [-6, -7.6], [-3.4, -5], [-6, -3], [-8, 0]])).fill(0x6f9a44).stroke({ ...ink, width: 0.8 * u });
  for (const [x, y] of [[-9, -6.8], [-7, -7.6], [-5, -7]]) g.moveTo(...P(x, y)).lineTo(...P(x - 0.6, y - 2.2)).stroke({ width: 0.8 * u, color: 0x4f7a34 });
  g.circle(...P(-6.6, -5.4), 1.1 * u).fill(0xffffff).circle(...P(-6.6, -5.4), 0.45 * u).fill(0xf0c040);
};

/** The fachan: one leg, one arm out of the middle of the chest, one eye, and a mane like a cock's comb. */
const fachan: Painter = (g, r, dir, color) => {
  const { u, P, flat, blob, ink } = pens(r * 1.16, dir), HIDE = 0x6a5644, FLESH = 0xa88a6a;
  // The leg.
  g.poly(blob([[-4, 4], [4.6, 4], [3.6, 10], [4, 13.4], [9, 16.6], [-3.6, 16.8], [-2.6, 11]], 1)).fill(FLESH).stroke(ink);
  for (const x of [4, 6.2]) g.moveTo(...P(x, 16.4)).lineTo(...P(x + 0.4, 14.6)).stroke({ width: 0.7 * u, color: INK, alpha: 0.7 });
  // The body, all feathers and fur, with a belt in its master's colour.
  g.poly(blob([[-8, 6], [-9.6, -2], [-7, -9], [0, -11], [7, -9], [8.6, -2], [7, 6], [4, 8.4], [2, 6.4], [0, 9], [-2.4, 6.6], [-4.6, 8.6]])).fill(HIDE).stroke(ink);
  for (const [x, y] of [[-6, -4], [-3, -6.4], [-6, 1], [-2.6, 0], [5, 2], [6, -4], [-1, 5]]) g.moveTo(...P(x - 1.2, y)).lineTo(...P(x, y + 2.4)).lineTo(...P(x + 1.2, y)).stroke({ width: 0.8 * u, color: shade(HIDE, -0.35) });
  g.poly(flat([[-8.6, 2.4], [8, 2.4], [7.6, 5], [-8, 5]])).fill(color).stroke({ ...ink, width: 0.7 * u });
  // The head.
  for (const [x, y, X, Y] of [[-6, -12, -13, -15], [-5, -16, -11, -22], [-1, -19, -4, -27], [3, -19, 4, -26]]) g.poly(flat([[x - 2, y + 2], [X, Y], [x + 2.6, y - 0.6]])).fill(0x2c4a7a).stroke({ ...ink, width: 0.7 * u });
  g.poly(blob([[-6, -8], [-6.6, -14], [-3, -19], [3, -19.4], [7.4, -15.6], [8, -10], [4, -6.6], [-2, -6.4]])).fill(FLESH).stroke(ink);
  g.circle(...P(3.4, -13.4), 3 * u).fill(0xf6ecd0).stroke(ink);
  g.circle(...P(4.3, -13.2), 1.6 * u).fill(0x8a2a1a);
  g.circle(...P(4.6, -13.2), 0.7 * u).fill(INK);
  g.moveTo(...P(-0.2, -16.6)).quadraticCurveTo(...P(3, -18), ...P(6.6, -15.8)).stroke({ width: 1.5 * u, color: 0x3a2c20, cap: 'round' });
  g.moveTo(...P(0, -8.8)).quadraticCurveTo(...P(3.4, -7.6), ...P(7, -9.4)).stroke({ width: u, color: INK });
  g.poly(flat([[4, -8.6], [4.8, -10.6], [5.8, -9]])).fill(0xf6ecd0).stroke({ ...ink, width: 0.5 * u });
  // The arm, and in it a flail with apples of iron.
  for (const [w, c] of [[5.6, INK], [4, FLESH]]) g.moveTo(...P(1, -3)).quadraticCurveTo(...P(9, 0), ...P(13, -5)).stroke({ width: w * u, color: c, cap: 'round' });
  for (const [w, c] of [[2.8, INK], [1.6, WOOD]]) g.moveTo(...P(12, 1)).lineTo(...P(15, -17)).stroke({ width: w * u, color: c, cap: 'round' });
  for (const [x, y] of [[21, -10], [23, -15], [19.6, -20]]) {
    g.moveTo(...P(15, -17)).lineTo(...P(x, y)).stroke({ width: u, color: IRON });
    g.circle(...P(x, y), 2.2 * u).fill(IRON).stroke(ink);
  }
  g.circle(...P(13, -4.6), 2.5 * u).fill(FLESH).stroke(ink);
};

/** A standing stone that has come down off its hill, carved with a crescent, a mirror and a beast without a name. */
const standingStone: Painter = (g, r, dir, color) => {
  const { u, P, flat, blob, ink } = pens(r * 1.14, dir);
  for (const [x, c] of [[-4.6, -0.2], [4, -0.05]] as const) g.poly(flat([[x - 3.4, 8], [x + 3.4, 7.6], [x + 4.2, 16.6], [x - 3.8, 16.8]])).fill(shade(STONE, c)).stroke(ink);
  g.poly(flat([[-9, -6], [-13.4, -3], [-14.6, 5], [-11, 6.4], [-9, 2]])).fill(shade(STONE, -0.2)).stroke(ink);
  g.poly(blob([[-9.4, 10], [-10, -4], [-8.6, -17], [-3, -21.6], [4, -20.6], [8.6, -15], [9.6, -2], [9, 10]], 1)).fill(STONE).stroke(ink);
  g.poly(blob([[-9.4, 10], [-10, -4], [-8.6, -17], [-5, -20], [-6, -6], [-5.4, 10]], 1)).fill({ color: 0x000000, alpha: 0.16 });
  // Two holes that look at you.
  for (const x of [0.4, 5.4]) { g.ellipse(...P(x, -13.6), 1.6 * u, 1.3 * u).fill(0x2a2a26); g.circle(...P(x + 0.4, -13.6), 0.6 * u).fill(0xbfe6ff); }
  const cut = { width: 1.1 * u, color: color, cap: 'round' as const, join: 'round' as const };
  g.moveTo(...P(-4, -5.6)).quadraticCurveTo(...P(1, -12), ...P(6.6, -5.6)).quadraticCurveTo(...P(1.2, -8.4), ...P(-4, -5.6)).moveTo(...P(-3.4, -9.6)).lineTo(...P(1.4, -4)).lineTo(...P(6.4, -9.8)).stroke(cut);
  g.circle(...P(-2.4, 0), 2 * u).stroke(cut);
  g.moveTo(...P(-2.4, 2)).lineTo(...P(-2.4, 5)).stroke(cut);
  g.moveTo(...P(7.6, -1.4)).quadraticCurveTo(...P(5.4, -3.6), ...P(3.4, -1)).quadraticCurveTo(...P(1.6, 1.4), ...P(2.4, 5)).quadraticCurveTo(...P(4, 7), ...P(4.4, 4.6)).moveTo(...P(3.6, 0.6)).quadraticCurveTo(...P(6.6, 1.6), ...P(6.4, 5)).stroke(cut);
  // Moss and lichen.
  g.poly(blob([[-9, -14], [-6.6, -19.6], [-1, -21.8], [3, -20.8], [0, -19], [-4, -17.6], [-6.4, -13]])).fill(0x7a9a4a).stroke({ ...ink, width: 0.6 * u });
  for (const [x, y, k] of [[7, -9, 1.2], [-7, 5, 1.5], [6.6, 8, 1]]) g.circle(...P(x, y), k * u).fill({ color: 0xd8b84a, alpha: 0.7 });
  g.poly(flat([[8.6, -5], [13, -6.4], [15.4, 1], [12.4, 5], [9, 2]])).fill(shade(STONE, 0.06)).stroke(ink);
};

/** Half goat, half man, dripping, and in need of company. */
const urisk: Painter = (g, r, dir, color) => {
  const R = r * 1.12, { u, P, flat, blob, ink } = pens(R, dir), FUR = 0x7a5c3e;
  warrior(g, R, dir, color, { helmet: 'none', tunic: FUR, bare: true, weapon: 'club', skin: 0xb0906c, hair: 0x5a4028, longHair: true, beard: 0x5a4028, bulk: 1.34, mantle: 'fur', mantleColor: FUR, ragged: true, trim: color }, 'man');
  for (const [x, s] of [[-6, 1], [5, 1]] as const) {
    g.poly(blob([[x - 3.4, 7], [x + 3.6, 7], [x + 3, 11], [x + 4.2, 14.4], [x - 2.8, 14.4], [x - 3.8, 11]], 1)).fill(FUR).stroke(ink);
    for (const d of [-1.6, 0.6, 2.4]) g.moveTo(...P(x + d, 8.6)).lineTo(...P(x + d - 0.4 * s, 11.4)).stroke({ width: 0.7 * u, color: shade(FUR, -0.35) });
    g.poly(flat([[x - 2.8, 14.2], [x + 4.2, 14.2], [x + 5, 17], [x + 1, 17], [x + 0.7, 15.6], [x + 0.2, 17], [x - 3.2, 17]])).fill(0x2e2620).stroke({ ...ink, width: 0.7 * u });
  }
  for (const x of [-2.6, 3.6]) g.poly(blob([[x - 1.4, -15], [x - 2.4, -19], [x - 5.6, -22], [x - 0.6, -20.6], [x + 1.6, -15.4]], 1)).fill(0xd8c8a0).stroke({ ...ink, width: 0.8 * u });
};

/** A white-robed druid with an oak staff and a golden sickle. */
const druid: Painter = (g, r, dir, color, race) => {
  warrior(g, r, dir, color, { helmet: 'hood', tunic: 0xece6d6, robe: true, weapon: 'staff', beard: 0xe8e4da, hair: 0xe8e4da, mantle: 'leaves', mantleColor: 0x6f8f4a, trim: color, cloak: 0xd8d0bc }, race);
  const { u, P } = pens(r, dir);
  for (const [w, c] of [[2.2, INK], [1.2, GOLD]]) g.moveTo(...P(-5, 8)).lineTo(...P(-5, 5.6)).quadraticCurveTo(...P(-10, 4), ...P(-7.4, 0.6)).stroke({ width: w * u, color: c, cap: 'round', join: 'round' });
};

/** The rank and file, each people in its own manner: painted, cloaked, helmed or hooded. */
const RED = 0xb8582a, FAIR = 0xd8b060, DARK = 0x3a2a20;

export const FIGURES: Partial<Record<UnitType, Painter>> = {
  hero: (g, r, dir, color) => warrior(g, r * 1.05, dir, color, { helmet: 'crest', plate: STEEL, tunic: color, shield: true, drop: true, weapon: 'sword', beard: 0x6a4a2a, hair: 0x5a3c22, longHair: true, bulk: 1.12, mail: true, cloak: shade(color, -0.4), trim: GOLD, scabbard: true }, 'man'),
  elfLord: (g, r, dir, color) => {
    g.circle(0, -4 * (r / 18), 17 * (r / 18)).fill({ color: 0xd8ffe4, alpha: 0.16 });
    warrior(g, r * 1.08, dir, color, { helmet: 'crescent', plate: 0xe6edf2, tunic: mix(color, 0xf2f6f0, 0.45), weapon: 'elfbow', aiming: true, quiver: true, hair: 0xf2e2b0, longHair: true, skin: 0xf4e6dc, cloak: mix(color, 0x7a4a9a, 0.4), mail: true, trim: GOLD, bulk: 0.94 }, 'man');
  },
  jotun: (g, r, dir, color) => {
    warrior(g, r * 1.1, dir, color, { helmet: 'none', tunic: color, bare: true, weapon: 'bigaxe', hair: 0x7a3a1c, longHair: true, beard: 0x7a3a1c, bulk: 1.24, cloak: mix(color, 0x3a4a34, 0.5), mantle: 'fur', mantleColor: 0x5a4a3a, trim: SAFFRON }, 'giant');
    woad(g, r * 1.1, dir); torc(g, r * 1.1, dir);
  },
  thane: (g, r, dir, color) => warrior(g, r * 1.05, dir, color, { helmet: 'boarhelm', tunic: color, shield: true, weapon: 'sword', beard: FAIR, hair: FAIR, bulk: 1.16, mail: true, plate: GOLD, cloak: shade(color, -0.45), trim: GOLD, mantle: 'fur', mantleColor: 0x6a5038, scabbard: true }, 'man'),
  berserker: (g, r, dir, color) => {
    warrior(g, r, dir, color, { helmet: 'none', tunic: color, shield: true, weapon: 'spear', hair: 0x8a5a2c, longHair: true, beard: 0x8a5a2c, bulk: 1.06, cloak: mix(color, 0x3a5a34, 0.5), trim: GOLD, scabbard: true }, 'man');
    torc(g, r, dir);
  },
  elfArcher: (g, r, dir, color) => {
    g.circle(0, -4 * (r / 18), 15 * (r / 18)).fill({ color: 0xd8ffe4, alpha: 0.12 });
    warrior(g, r, dir, color, { helmet: 'crescent', tunic: mix(color, 0xe6f0e0, 0.5), weapon: 'elfbow', aiming: true, quiver: true, longHair: true, hair: 0xf0dca0, skin: 0xf4e6dc, cloak: 0x6f9a7a, mantle: 'leaves', mantleColor: 0x8fb878, trim: 0xe6edf2, bulk: 0.9 }, 'man');
  },
  dwarf: (g, r, dir, color) => warrior(g, r, dir, color, { helmet: 'nasal', tunic: color, weapon: 'bigaxe', beard: FAIR, hair: FAIR, bulk: 1.14, mail: true, plate: 0x8a919b, trim: GOLD, mantle: 'fur', mantleColor: 0x7a5a3a }, 'man'),
  wizard: druid,
  troll: urisk,
  ogre: fachan,
  swordsman: (g, r, dir, color, race) => {
    if (race === 'giant') { warrior(g, r, dir, color, { helmet: 'none', tunic: color, bare: true, shield: true, weapon: 'sword', hair: DARK, longHair: true, beard: DARK, trim: SAFFRON }, race); woad(g, r, dir); return; }
    if (race === 'elf') { warrior(g, r, dir, color, { helmet: 'none', tunic: mix(color, SAFFRON, 0.35), shield: true, weapon: 'sword', hair: RED, longHair: true, beard: RED, cloak: shade(color, -0.35), trim: SAFFRON }, race); return; }
    warrior(g, r, dir, color, race === 'dwarf' ? { helmet: 'nasal', tunic: color, shield: true, weapon: 'axe', beard: FAIR, hair: FAIR } : { helmet: 'nasal', tunic: color, shield: true, drop: true, weapon: 'sword', beard: 0x8a5a2b }, race);
  },
  housecarl: (g, r, dir, color, race) => {
    if (race === 'giant') { warrior(g, r * 1.03, dir, color, { helmet: 'pointhood', tunic: mix(color, 0x5a5a4a, 0.3), shield: true, weapon: 'spear', beard: DARK, bulk: 1.1, cloak: 0x4a4a3a, trim: SAFFRON }, race); return; }
    if (race === 'elf') { warrior(g, r, dir, color, { helmet: 'circlet', tunic: mix(color, SAFFRON, 0.25), shield: true, weapon: 'spear', hair: RED, longHair: true, beard: RED, mail: true, cloak: shade(color, -0.4), trim: GOLD }, race); return; }
    warrior(g, r, dir, color, { helmet: race === 'dwarf' ? 'boarhelm' : 'crest', tunic: color, shield: true, drop: race !== 'dwarf', weapon: 'spear', beard: race === 'dwarf' ? FAIR : 0x6b4a2b, mail: true, plate: STEEL, cloak: shade(color, -0.4), trim: GOLD }, race);
  },
  archer: (g, r, dir, color, race) => warrior(g, r, dir, color, { helmet: race === 'giant' ? 'pointhood' : race === 'elf' ? 'none' : 'hood', tunic: mix(color, race === 'elf' ? SAFFRON : 0x8a7a58, 0.4), weapon: 'bow', quiver: true, jerkin: true, hair: race === 'elf' ? RED : DARK, longHair: race === 'elf', beard: race === 'dwarf' ? FAIR : race === 'giant' ? DARK : race === 'elf' ? RED : 0x9a6a3a, trim: color }, race),
  farmer: (g, r, dir, color, race) => warrior(g, r, dir, color, { helmet: race === 'giant' ? 'none' : 'straw', tunic: mix(color, 0xc8b080, 0.4), weapon: 'fork', beard: race === 'elf' ? RED : race === 'dwarf' ? FAIR : race === 'giant' ? DARK : 0x8a5a2b, hair: race === 'giant' ? DARK : undefined }, race),
  slinger: (g, r, dir, color, race) => warrior(g, r, dir, color, { helmet: 'none', tunic: mix(color, 0xc8b080, 0.35), weapon: 'sling', hair: race === 'elf' ? RED : race === 'dwarf' ? FAIR : race === 'giant' ? DARK : 0x9a6a3a, trim: color }, race),
  knight: (g, r, dir, color, race) => knight(g, r, dir, color, race, race === 'man' ? { helmet: 'crest', drop: true } : race === 'dwarf' ? { helmet: 'boarhelm' } : race === 'giant' ? { helmet: 'pointhood' } : { helmet: 'circlet', hair: RED }),
  skeleton: (g, r, dir, color, race) => {
    skeleton(g, r, dir, color, race);
    const { u, P, flat, blob, ink } = pens(r, dir), BRONZE = 0xa88a4a;
    // The helmet has kept better than the man.
    g.poly(blob([[-6, -16], [-6.6, -21], [0, -25], [6, -22.4], [6.8, -17.6], [2, -19.6], [-2, -18.8]], 1)).fill(0x8a2a22).stroke({ ...ink, width: 0.8 * u });
    g.poly(flat([[-6, -12], [-5.4, -16.4], [0.6, -19.4], [5.8, -16.4], [7, -12.4], [4, -13.4], [-2, -12.6]])).fill(BRONZE).stroke({ ...ink, width: 0.9 * u });
    g.moveTo(...P(-5.6, -13)).lineTo(...P(6.6, -13.2)).stroke({ width: 0.9 * u, color: shade(BRONZE, 0.35) });
  },
  fireGiant: wickerGiant,
  frostGiant: (g, r, dir, color) => albion(g, r, dir, color),
  giant: (g, r, dir) => albion(g, r, dir, null),
  valkyrie: raven,
  boarRider: (g, r, dir, color) => {
    elk(g, r * 1.05, dir, color);
    g.save();
    g.translateTransform(-1.6 * (r / 18) * dir, -10.4 * (r / 18));
    warrior(g, r * 0.68, dir, color, { helmet: 'crescent', tunic: mix(color, 0xf0f4e0, 0.35), weapon: 'lance', longHair: true, hair: 0xf0dca0, skin: 0xf4e6dc, cloak: 0x5f8f66, mantle: 'leaves', mantleColor: 0x8fb878, trim: GOLD, mounted: true }, 'man');
    g.restore();
  },
  stoneGuard: standingStone,
  draugr: (g, r, dir) => {
    g.circle(0, -4 * (r / 18), 16 * (r / 18)).fill({ color: 0x8affc0, alpha: 0.12 });
    warrior(g, r * 1.05, dir, 0x4a5a5a, { helmet: 'crown', tunic: 0x4a4a4a, weapon: 'sword', shield: true, cloak: 0x2f3438, ragged: true, skin: 0x8a9a8a, hair: 0xc8ccc0, longHair: true, beard: 0xc8ccc0, mail: true, plate: IRON, trim: GOLD }, 'man');
  },
  wyrm: (g, r, dir) => wyrm(g, r, dir),
  necromancer: (g, r, dir, color, race) => elemental(g, r, dir, color, race, 'death', { helmet: 'hood', mantle: 'fur', mantleColor: 0x3a342e }),
};

/** All four peoples are people: what sets them apart is hair, paint and dress. */
export const LOOKS = {
  elf: { skin: 0xf0c8a8, wx: 0.98, hy: 1.02, ears: undefined, noBeard: undefined, hair: RED },
  giant: { skin: 0xe0b896, wx: 1.04, hy: 1, tusks: undefined, hair: DARK },
  dwarf: { skin: 0xe8bc98, wx: 1.06, hy: 1.01, beardLong: undefined, hair: FAIR },
};
export const HORSES = { elf: { coat: 0xa8a49a, mane: 0x4a443c }, giant: { coat: 0x6a4a34, mane: 0x2a1c14, sock: 0xd8c8b0, eye: 0x17100a }, dwarf: { coat: 0xe8e2d2, mane: 0xffffff, sock: 0xd8d0bc } };

// ─── The boat ──────────────────────────────────────────────────────────────

/** A currach: ox-hides over a frame of ribs, a mast, and a sail with three turning arms on it. */
export function currach(g: Graphics, cx: number, cy: number, color: number, scale = 1, dir = 1): void {
  g.save();
  g.translateTransform(cx, cy);
  const X = (x: number) => x * scale * dir, Y = (y: number) => y * scale;
  const ink = { width: scale, color: 0x2b1a0c, join: 'round' as const };
  const HIDE = 0x6a4a30;
  g.moveTo(X(-22), Y(7)).quadraticCurveTo(X(-30), Y(9), X(-38), Y(7)).moveTo(X(-20), Y(9)).quadraticCurveTo(X(-28), Y(12), X(-34), Y(11)).stroke({ width: 1.2 * scale, color: 0xffffff, alpha: 0.45 });
  g.moveTo(X(-25), Y(-6)).lineTo(X(14), Y(-4)).quadraticCurveTo(X(23), Y(-6), X(30), Y(-15)).quadraticCurveTo(X(30), Y(3), X(12), Y(8)).lineTo(X(-15), Y(8)).quadraticCurveTo(X(-25), Y(6), X(-25), Y(-6)).fill(HIDE).stroke(ink);
  // Ribs show through the hide; the seams are tarred and stitched.
  g.beginPath();
  for (const x of [-20, -14, -8, -2, 4, 10, 16, 22]) g.moveTo(X(x), Y(x > 12 ? -5 - (x - 12) * 0.35 : -4.6)).quadraticCurveTo(X(x + 1.4), Y(2), X(x - (x > 14 ? 4 : 0)), Y(x > 14 ? 5 : 7.4));
  g.stroke({ width: 0.9 * scale, color: shade(HIDE, -0.35) });
  g.moveTo(X(-25), Y(1.4)).quadraticCurveTo(X(4), Y(4), X(27), Y(-3)).stroke({ width: 0.8 * scale, color: shade(HIDE, 0.35) });
  g.moveTo(X(-25), Y(-6)).lineTo(X(14), Y(-4)).quadraticCurveTo(X(23), Y(-6), X(30), Y(-15)).stroke({ width: 2.2 * scale, color });
  for (const x of [-18, -11, 9]) g.moveTo(X(x), Y(-3)).lineTo(X(x - 6), Y(11)).stroke({ width: 1.4 * scale, color: LEATHER, cap: 'round' });
  g.moveTo(X(-1), Y(-27)).lineTo(X(-1), Y(-3)).stroke({ width: 1.4 * scale, color: 0x3a2a1a });
  g.moveTo(X(-12), Y(-25)).lineTo(X(11), Y(-25)).quadraticCurveTo(X(16), Y(-15), X(12), Y(-7)).lineTo(X(-12), Y(-7)).quadraticCurveTo(X(-7), Y(-16), X(-12), Y(-25)).fill(color).stroke({ ...ink, width: 0.8 * scale });
  g.moveTo(X(-13), Y(-25)).lineTo(X(12), Y(-25)).stroke({ width: 1.5 * scale, color: 0x3a2a1a });
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3 - 0.5, x = 2 + Math.cos(a) * 3.4, y = -16 + Math.sin(a) * 3.4;
    g.moveTo(X(2), Y(-16)).quadraticCurveTo(X(2 + Math.cos(a + 0.9) * 4), Y(-16 + Math.sin(a + 0.9) * 4), X(x + Math.cos(a) * 1.6), Y(y + Math.sin(a) * 1.6)).stroke({ width: 1.3 * scale, color: 0xf4ead0, cap: 'round' });
    g.circle(X(x + Math.cos(a + 0.6) * 1.2), Y(y + Math.sin(a + 0.6) * 1.2), 1.5 * scale).stroke({ width: scale, color: 0xf4ead0 });
  }
  g.restore();
}

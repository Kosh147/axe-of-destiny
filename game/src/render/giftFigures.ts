// The gods' own gifts, who cannot be hired: a young drake, bone warriors, an ogre, giants of fire and
// frost, and the wizards of the elements. Drawn with the same pens as the rest (render/figures.ts).

import type { Graphics } from 'pixi.js';
import { CREAM, GOLD, INK, LEATHER, mix, shade, smooth, warrior, type Kit, type Painter, type Race } from './figures';

function pens(r: number, dir: number) {
  const u = r / 18;
  const P = (x: number, y: number): [number, number] => [x * u * dir, y * u];
  const flat = (pts: [number, number][]) => pts.flatMap(([x, y]) => P(x, y));
  const blob = (pts: [number, number][], n = 2) => flat(smooth(pts, n));
  return { u, P, flat, blob, ink: { width: u, color: INK, alpha: 0.85, join: 'round' as const } };
}

/** A drake: a wyrm's child, all wings and feet, with a collar in its lord's colour. */
export const drake: Painter = (g, r, dir, color) => {
  const { u, P, flat, blob, ink } = pens(r, dir);
  const hide = 0x4f8a5c, dark = shade(hide, -0.35), belly = 0xe3cf86, skin = 0xc9743a;
  const wing = (ox: number, c: number) => {
    g.poly(flat([[-2 + ox, -4], [-6 + ox, -18], [-19 + ox, -23], [-17.6 + ox, -16], [-23 + ox, -12], [-17.4 + ox, -8.4], [-19 + ox, -3], [-11 + ox, -3.6], [-6 + ox, 1]])).fill(c).stroke(ink);
    g.beginPath();
    for (const [x, y] of [[-19, -23], [-23, -12], [-19, -3]]) g.moveTo(...P(-6 + ox, -18)).lineTo(...P(x + ox, y));
    g.stroke({ width: 0.8 * u, color: INK, alpha: 0.6 });
    for (const [w, k] of [[2.8, INK], [1.6, hide]]) g.moveTo(...P(-2 + ox, -4)).lineTo(...P(-6 + ox, -18)).stroke({ width: w * u, color: k, cap: 'round' });
  };
  wing(7, shade(skin, -0.45));
  // Tail with a barb, haunches, a round young belly.
  for (const [w, c] of [[5.6, INK], [4.2, dark]]) g.moveTo(...P(-6, 8)).quadraticCurveTo(...P(-16, 14), ...P(-22, 6)).stroke({ width: w * u, color: c, cap: 'round' });
  g.poly(flat([[-20.6, 7.6], [-26, 5], [-21, 0], [-19, 4]])).fill(skin).stroke(ink);
  for (const [x, c] of [[-6, dark], [4, hide]]) {
    g.poly(blob([[x - 2, 6], [x + 5, 5], [x + 5, 11], [x + 7.6, 16], [x - 1, 16], [x, 11]], 1)).fill(c).stroke(ink);
    for (const k of [1.6, 3.8, 6]) g.poly(flat([[x + k - 0.8, 14.6], [x + k + 1.4, 17], [x + k + 1.2, 14.4]])).fill(CREAM).stroke({ ...ink, width: 0.4 * u });
  }
  g.poly(blob([[-10, 6], [-8, -3], [0, -7], [8, -5], [9, 3], [5, 10], [-5, 11]])).fill(hide).stroke(ink);
  g.poly(blob([[1, -3], [8, -3], [8.6, 4], [4, 9.6], [0, 6]])).fill(belly);
  g.beginPath();
  for (const y of [-0.6, 2, 4.6, 7]) g.moveTo(...P(1.4, y)).lineTo(...P(7.6, y - 0.6));
  g.stroke({ width: 0.6 * u, color: shade(belly, -0.35) });
  wing(-1, skin);
  // The collar, a neck, a big head with short horns and a wisp of smoke.
  for (const [w, c] of [[7.6, INK], [6, hide]]) g.moveTo(...P(4, -4)).quadraticCurveTo(...P(9, -8), ...P(8, -13)).stroke({ width: w * u, color: c, cap: 'round' });
  for (const [w, c] of [[4.2, INK], [2.8, color]]) g.moveTo(...P(3.8, -8.4)).lineTo(...P(11, -6.6)).stroke({ width: w * u, color: c, cap: 'round' });
  g.circle(...P(8.4, -5), 1.5 * u).fill(GOLD).stroke({ ...ink, width: 0.5 * u });
  g.poly(flat([[5, -18], [0, -24], [7, -20.6]])).fill(CREAM).stroke({ ...ink, width: 0.7 * u });
  g.poly(blob([[3, -13], [5, -20], [12, -21.4], [16, -17.6], [22.6, -15.6], [22, -12], [15, -10.4], [8, -9.6]])).fill(hide).stroke(ink);
  g.poly(blob([[10, -12], [21.8, -13.6], [22, -12], [15, -10.4], [9, -10]], 1)).fill(belly);
  g.poly(flat([[8, -19.6], [4.6, -26], [11.4, -21]])).fill(CREAM).stroke({ ...ink, width: 0.7 * u });
  g.circle(...P(12.6, -16.4), 2.4 * u).fill(0xffe27a).stroke({ ...ink, width: 0.6 * u });
  g.ellipse(...P(13, -16.4), 0.7 * u, 1.9 * u).fill(INK);
  g.circle(...P(21, -15), 0.6 * u).fill(INK);
  for (const x of [15.4, 18.4]) g.poly(flat([[x, -12.4], [x + 0.7, -9.8], [x + 1.6, -12.7]])).fill(0xffffff);
  g.moveTo(...P(23, -16)).quadraticCurveTo(...P(27, -18), ...P(24.6, -21)).quadraticCurveTo(...P(23, -24), ...P(27, -26)).stroke({ width: 1.4 * u, color: 0xd9d4cc, alpha: 0.75, cap: 'round' });
};

/** Bones held together by nothing but an order, with the shield they were buried with. */
export const skeleton: Painter = (g, r, dir, color) => {
  const { u, P, flat, blob, ink } = pens(r, dir);
  const bone = 0xe6dfc8, dim = shade(bone, -0.28);
  const limb = (pts: [number, number][], c = bone, w = 2.2) => {
    for (const [k, col] of [[w + 1.5, INK], [w, c]]) { g.moveTo(...P(...pts[0])); for (const p of pts.slice(1)) g.lineTo(...P(...p)); g.stroke({ width: k * u, color: col, cap: 'round', join: 'round' }); }
    for (const p of pts) g.circle(...P(...p), w * 0.72 * u).fill(c).stroke({ ...ink, width: 0.5 * u });
  };
  g.circle(0, -4 * u, 15 * u).fill({ color, alpha: 0.1 });
  // Rags of a cloak in the lord's colour.
  g.poly(flat([[-6, -8], [2, -9], [3, 5], [0.6, 2.6], [-1.6, 8], [-4, 4], [-7, 9.6], [-8.6, 4], [-11, 6]])).fill(shade(color, -0.25)).stroke(ink);
  limb([[-2, 5], [-5, 10], [-5.6, 15.4]], dim); limb([[2, 5], [5, 10], [5, 15.4]]);
  for (const x of [-5.6, 5]) g.poly(flat([[x - 1, 14.6], [x + 4, 15.2], [x + 4, 16.6], [x - 1, 16.6]])).fill(bone).stroke({ ...ink, width: 0.6 * u });
  // Spine, pelvis and ribs.
  limb([[0, -9], [0.4, 4]], dim, 1.8);
  g.poly(blob([[-4, 3], [4.6, 3], [3.4, 7], [0.4, 5.6], [-3, 7]], 1)).fill(bone).stroke(ink);
  for (let k = 0; k < 4; k++) for (const [w, c] of [[2.6, INK], [1.5, bone]])
    g.moveTo(...P(-5 + k * 0.5, -7.6 + k * 2.6)).quadraticCurveTo(...P(0.6, -5 + k * 2.6), ...P(6 - k * 0.6, -7.8 + k * 2.6)).stroke({ width: w * u, color: c, cap: 'round' });
  // A round shield split across, and a sword gone brown.
  limb([[-5, -8], [-9, -3], [-9.6, 1]], dim, 1.8);
  g.circle(...P(-10, 1), 6.4 * u).fill(shade(color, -0.1)).stroke(ink);
  g.circle(...P(-10, 1), 6.4 * u).stroke({ width: 1.1 * u, color: 0x6f747b });
  g.poly(flat([[-12, -5.6], [-8.6, -1.6], [-11, 1.4], [-7, 6.4], [-6.4, 4], [-9, 1], [-6.6, -2], [-10, -5.8]])).fill(0x1c1712);
  g.circle(...P(-10.6, 1), 1.8 * u).fill(0x8d8a80).stroke({ ...ink, width: 0.6 * u });
  g.poly(flat([[11.4, 2], [13.6, 1.4], [18.4, -15.6], [15.4, -14.6]])).fill(0xa08a6c).stroke(ink);
  g.poly(flat([[13.4, -8], [15, -9.4], [14.6, -6.6]])).fill(0x4a3a28);
  g.moveTo(...P(9.4, 1)).lineTo(...P(15.6, 3)).stroke({ width: 1.8 * u, color: 0x6b5a3e, cap: 'round' });
  limb([[5.6, -8], [10, -3.6], [12, 3]]);
  // The skull, in what is left of a helmet.
  g.poly(blob([[-5, -14], [-3.4, -20.6], [3, -21.6], [7.4, -17], [6.6, -12.6], [5.6, -9.6], [0, -9.4], [-1, -11.8]])).fill(bone).stroke(ink);
  g.ellipse(...P(3.2, -15), 1.7 * u, 2 * u).fill(INK); g.ellipse(...P(-1, -15), 1.3 * u, 1.8 * u).fill(INK);
  g.circle(...P(3.4, -15), 0.8 * u).fill(0x9ff0c8); g.circle(...P(-0.9, -15), 0.7 * u).fill(0x9ff0c8);
  g.poly(flat([[5.2, -13.4], [6.2, -11.8], [4.6, -12]])).fill(INK);
  g.beginPath();
  for (const x of [1, 2.6, 4.2]) g.moveTo(...P(x, -11)).lineTo(...P(x, -9.4));
  g.stroke({ width: 0.6 * u, color: INK });
  g.poly(blob([[-5.6, -15.6], [-4, -22], [3, -23], [7.4, -17.6], [1, -18]], 1)).fill(0x7b6a52).stroke(ink);
  g.poly(flat([[-1, -22.6], [1.4, -19.6], [2.4, -23]])).fill(0x1c1712);
};

const big = (g: Graphics, r: number, dir: number, color: number, k: Partial<Kit>, scale: number) =>
  warrior(g, r * scale, dir, color, { tunic: shade(color, -0.15), bulk: 1.35, ...k } as Kit, 'giant');

/** An ogre: a belly, a club, and no plan. */
export const ogre: Painter = (g, r, dir, color) => {
  big(g, r, dir, color, { helmet: 'none', bare: true, weapon: 'club', skin: 0xb08a5e, hair: 0x3a2a1c, beard: 0x3a2a1c, mantle: 'fur', mantleColor: 0x6e4f30, bulk: 1.5 }, 1.12);
};

/** Out of Muspelheim: soot-black, with a beard of flames. */
export const fireGiant: Painter = (g, r, dir, color) => {
  const { u, P, flat } = pens(r * 1.16, dir);
  g.circle(...P(0, -6), 17 * u).fill({ color: 0xff7a1f, alpha: 0.13 });
  big(g, r, dir, color, { helmet: 'horns', weapon: 'bigaxe', skin: 0x6e2a1c, hair: 0xff8a2a, beard: 0xff8a2a, mail: true, plate: 0x3a3230, cloak: 0x2a1512, trim: GOLD }, 1.16);
  // Flames licking from the shoulders, and embers in the air.
  for (const [x, y, k] of [[-8, -10, 1], [-4, -12.6, 0.8], [8, -10.4, 0.9]] as [number, number, number][]) {
    g.poly(flat([[x - 2.6 * k, y], [x - 2 * k, y - 4.6 * k], [x - 0.6 * k, y - 3 * k], [x + 0.4 * k, y - 8 * k], [x + 1.6 * k, y - 3.4 * k], [x + 3 * k, y - 4.4 * k], [x + 2.6 * k, y]])).fill({ color: 0xff7a1f, alpha: 0.95 });
    g.poly(flat([[x - 1.2 * k, y], [x - 0.6 * k, y - 2.4 * k], [x + 0.4 * k, y - 4.6 * k], [x + 1.4 * k, y]])).fill(0xffe27a);
  }
  for (const [x, y] of [[-12, -20], [12, -22], [-15, -12], [6, -25]]) g.circle(...P(x, y), 0.8 * u).fill(0xffc04a);
};

/** A giant of the rime: blue-skinned, with icicles in his beard. */
export const frostGiant: Painter = (g, r, dir, color) => {
  const { u, P, flat, ink } = pens(r * 1.16, dir);
  g.circle(...P(0, -6), 17 * u).fill({ color: 0xbfe8ff, alpha: 0.12 });
  big(g, r, dir, color, { helmet: 'none', weapon: 'maul', skin: 0x8fb8cf, hair: 0xeaf6fc, beard: 0xeaf6fc, bare: false, mantle: 'fur', mantleColor: 0xe4eef2, cloak: 0x587a92, trim: 0xd8f2ff }, 1.16);
  for (const [x, y, l] of [[-9, -6, 6], [-6.4, -5.4, 4.4], [7, -6, 5], [9.4, -5.6, 3.6]]) g.poly(flat([[x - 1.1, y], [x, y + l], [x + 1.1, y]])).fill(0xd8f2ff).stroke({ ...ink, width: 0.5 * u });
  for (const [x, y] of [[-13, -18], [13, -20], [-16, -6], [2, -26]]) g.star(...P(x, y), 6, 1.5 * u, 0.5 * u).fill({ color: 0xffffff, alpha: 0.9 });
};

export type Element = 'sea' | 'wind' | 'fire' | 'death';
const ELEMENTS: Record<Element, { robe: number; trim: number; beard: number; light: number; skin?: number }> = {
  sea: { robe: 0x1f6f7f, trim: 0xa8e6e0, beard: 0x8fc9c4, light: 0x5fe0e6 },
  wind: { robe: 0xc9dcea, trim: 0xffffff, beard: 0xf6f8fa, light: 0xffffff },
  fire: { robe: 0x8a2418, trim: 0xffb03a, beard: 0xd8602a, light: 0xffa030 },
  death: { robe: 0x24222c, trim: 0x7d8a80, beard: 0xb4c0c0, light: 0x9ff0c8, skin: 0xa3b0a4 },
};

/** A wizard of one element: its colours on him, his lord's on his shoulders, and the thing itself at the head of his staff. */
export function elemental(g: Graphics, r: number, dir: number, color: number, race: Race, el: Element, kit: Partial<Kit> = {}): void {
  const { u, P, flat, blob, ink } = pens(r, dir);
  const e = ELEMENTS[el];
  if (el === 'wind') for (const [y, w] of [[8, 17], [12, 13]]) g.ellipse(...P(0, y), w * u, 2.6 * u).stroke({ width: 1.1 * u, color: 0xffffff, alpha: 0.6 });
  if (el === 'sea') g.poly(blob([[-17, 15], [-10, 12], [-3, 14.6], [4, 12], [11, 14.6], [18, 12.6], [17, 17.6], [-16, 17.6]])).fill({ color: 0x2f8f9f, alpha: 0.75 });
  warrior(g, r, dir, color, { helmet: el === 'death' ? 'hood' : 'wizhat', tunic: e.robe, weapon: 'staff', beard: race === 'elf' ? undefined : e.beard, hair: e.beard, longHair: true, robe: true, trim: e.trim, cloak: el === 'death' ? 0x15131a : shade(e.robe, -0.3), skin: e.skin, mantle: 'cape', mantleColor: color, ...kit }, race);
  // The head of the staff.
  const x = 9.4, y = -19.4;
  g.circle(...P(x, y), 5.4 * u).fill({ color: e.light, alpha: 0.35 });
  if (el === 'fire') {
    g.poly(flat([[x - 3, y + 2.6], [x - 3.6, y - 2], [x - 1.4, y - 1], [x - 0.4, y - 7], [x + 1.8, y - 2], [x + 3.4, y - 3.4], [x + 3, y + 2.6]])).fill(0xff7a1f).stroke({ ...ink, width: 0.5 * u });
    g.poly(flat([[x - 1.4, y + 2.4], [x - 0.6, y - 1], [x, y - 3], [x + 1.6, y + 2.4]])).fill(0xffe27a);
  } else if (el === 'sea') {
    g.poly(blob([[x, y - 5], [x + 3, y], [x + 1.8, y + 3], [x - 1.8, y + 3], [x - 3, y]])).fill(0x48c6d0).stroke({ ...ink, width: 0.6 * u });
    g.circle(...P(x - 1, y + 0.6), 0.9 * u).fill(0xffffff);
  } else if (el === 'wind') {
    for (const [w, c] of [[2.6, 0x7f9db4], [1.4, 0xffffff]]) g.moveTo(...P(x - 4, y + 2)).quadraticCurveTo(...P(x + 6, y + 2), ...P(x + 3, y - 3)).quadraticCurveTo(...P(x, y - 5), ...P(x - 0.6, y - 1.4)).stroke({ width: w * u, color: c, cap: 'round' });
  } else {
    g.circle(...P(x, y - 0.6), 3.2 * u).fill(CREAM).stroke({ ...ink, width: 0.7 * u });
    g.rect(...P(x + (dir < 0 ? 1.6 : -1.6), y + 1.6), 3.2 * u, 2 * u).fill(CREAM).stroke({ ...ink, width: 0.5 * u });
    for (const k of [-1.1, 1.3]) g.circle(...P(x + k, y - 0.6), 0.9 * u).fill(INK);
    // Finger bones on a string at the belt.
    for (const k of [-3, 0, 3]) g.poly(flat([[k - 0.5, 4], [k + 0.5, 4], [k + 0.7, 7.4], [k - 0.7, 7.4]])).fill(CREAM).stroke({ ...ink, width: 0.4 * u });
    g.moveTo(...P(-5, 4)).lineTo(...P(5, 4)).stroke({ width: 0.8 * u, color: LEATHER });
  }
  g.circle(...P(x, y), 1 * u).fill({ color: mix(e.light, 0xffffff, 0.6), alpha: 0.7 });
}

/** Two great wings behind the shoulders, the far one darker. */
export function wings(g: Graphics, r: number, dir: number, light: number, spread = 1): void {
  const { u, P, blob, ink } = pens(r, dir);
  for (const [side, c] of [[1, shade(light, -0.28)], [-1, light]] as const) {
    const X = (x: number) => (side > 0 ? 3 + x * 0.8 : -3 - x) , tips: [number, number][] = [[9, -25], [15, -21], [19, -15], [20, -8], [17, -2], [12, 3]];
    g.poly(blob([[X(0), -8], [X(4), -17], ...tips.map(([x, y]): [number, number] => [X(x * spread), y]), [X(5), 1]], 1)).fill(c).stroke(ink);
    g.beginPath();
    for (const [x, y] of tips) g.moveTo(...P(X(4), -10)).lineTo(...P(X(x * spread * 0.94), y * 0.96));
    g.stroke({ width: 0.7 * u, color: INK, alpha: 0.45 });
    g.moveTo(...P(X(1), -9)).quadraticCurveTo(...P(X(5), -17), ...P(X(9 * spread), -23)).stroke({ width: 1.6 * u, color: 0xffffff, alpha: 0.5, cap: 'round' });
  }
}

/** A chooser of the slain, come down to choose for you: swan wings, a winged helmet, a spear. */
export const valkyrie: Painter = (g, r, dir, color) => {
  wings(g, r, dir, 0xf4efe2);
  warrior(g, r * 0.98, dir, color, { helmet: 'winged', tunic: color, shield: true, weapon: 'spear', mail: true, plate: 0xd8dde3, longHair: true, hair: 0xe8b75a, trim: GOLD, bulk: 0.94 }, 'man');
};

/** A golden-bristled boar of Freyr's breed, and an elf who has learned to hold on. */
export const boarRider: Painter = (g, r, dir, color) => {
  const { u, P, flat, blob, ink } = pens(r, dir);
  const hide = 0x7a5530, dark = shade(hide, -0.35), gold = 0xe8bd52;
  for (const x of [-8, 9]) g.poly(flat([[x - 2.4, 8], [x + 2.4, 8], [x + 1.8, 16.6], [x - 1.6, 16.6]])).fill(dark).stroke(ink);
  g.moveTo(...P(-15, 2)).quadraticCurveTo(...P(-21, -1), ...P(-19, 4)).stroke({ width: 1.5 * u, color: dark, cap: 'round' });
  g.poly(blob([[-15, 1], [-11, -5], [-2, -6], [7, -6.6], [13, -4], [18, 0], [23.6, 4], [23.4, 7.6], [17, 8.6], [12, 10.4], [2, 12], [-10, 11.4], [-15, 7.4]])).fill(hide).stroke(ink);
  // The bristles that shine in the dark.
  const ridge: [number, number][] = [[-14, 0]];
  for (let k = 0; k <= 9; k++) ridge.push([-13 + k * 2.9, -6 - (k % 2 ? 0 : 4.4) - (k > 6 ? -1 : 0)]);
  g.poly(flat([...ridge, [14, -2.4], [4, -3.6], [-8, -2.6]])).fill(gold).stroke({ ...ink, width: 0.7 * u });
  for (const x of [-11, 5]) g.poly(flat([[x - 2.6, 8], [x + 2.6, 8], [x + 2, 17], [x - 1.4, 17]])).fill(hide).stroke(ink);
  g.poly(flat([[10, -4], [8.6, -9.6], [14, -5]])).fill(dark).stroke(ink);
  g.ellipse(...P(23, 5.8), 1.6 * u, 2.4 * u).fill(0xc98f7a).stroke({ ...ink, width: 0.7 * u });
  g.circle(...P(16, 0.6), 1.2 * u).fill(0xffe27a).stroke({ ...ink, width: 0.5 * u });
  g.moveTo(...P(19, 8)).quadraticCurveTo(...P(24.6, 6.6), ...P(23.4, 0.6)).stroke({ width: 2.2 * u, color: INK, cap: 'round' });
  g.moveTo(...P(19, 8)).quadraticCurveTo(...P(24.4, 6.6), ...P(23.4, 1)).stroke({ width: 1.4 * u, color: CREAM, cap: 'round' });
  // Saddle-cloth in the lord's colour, and the rider's leg over it.
  g.poly(blob([[-6, -5.6], [5, -6], [6, 5], [0, 7], [-6.4, 5]], 1)).fill(color).stroke(ink);
  for (const [w, c] of [[4.4, INK], [3.2, LEATHER]]) g.moveTo(...P(0, -3)).lineTo(...P(4, 2)).lineTo(...P(2, 8)).stroke({ width: w * u, color: c, cap: 'round', join: 'round' });
  g.save();
  g.translateTransform(...P(-0.6, -9));
  warrior(g, r * 0.74, dir, color, { helmet: 'antlers', tunic: color, weapon: 'lance', mail: true, plate: 0xcfe0b0, longHair: true, hair: 0xf0dc9c, cloak: 0x3f7a3c, trim: GOLD, mounted: true }, 'elf');
  g.restore();
};

/** Hewn from the living rock, with runes that glow where a heart should be. */
export const stoneGuard: Painter = (g, r, dir, color) => {
  stone(g, r, dir, color, { helmet: 'nasal' });
};
export function stone(g: Graphics, r: number, dir: number, color: number, kit: Partial<Kit>): void {
  const k = 1.12, { u, P, flat } = pens(r * k, dir), rock = 0x9a9890;
  warrior(g, r * k, dir, color, { helmet: 'nasal', tunic: 0x7c7a74, weapon: 'maul', skin: rock, beard: 0x86847c, hair: 0x86847c, bulk: 1.45, plate: 0xa9a79e, trim: color, ...kit } as Kit, 'dwarf');
  // Cracks, moss, and the runes.
  g.moveTo(...P(-6, -4)).lineTo(...P(-3.4, -1)).lineTo(...P(-5, 3)).moveTo(...P(6, 2)).lineTo(...P(4, 5)).lineTo(...P(5.4, 8)).stroke({ width: 0.9 * u, color: 0x2e2c28, alpha: 0.8 });
  for (const [x, y, w] of [[-8, -7.4, 3], [6.6, -6.6, 2.4], [-3, 9, 2.2]]) g.ellipse(...P(x, y), w * u, 1.1 * u).fill({ color: 0x6f8f4a, alpha: 0.85 });
  for (const [w, c, a] of [[3, 0x7fe0ff, 0.3], [1.1, 0xd8f8ff, 1]]) {
    g.moveTo(...P(0.4, -3)).lineTo(...P(0.4, 4)).moveTo(...P(0.4, -2.6)).lineTo(...P(3, -0.4)).lineTo(...P(0.4, 1.4)).stroke({ width: w * u, color: c, alpha: a, cap: 'round' });
  }
  g.poly(flat([[-12, 15.6], [-9, 13.4], [-7, 16.4]])).fill(rock).stroke({ width: 0.6 * u, color: INK });
}

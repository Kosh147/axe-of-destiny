// The warriors, beasts and boats of the Slavic tale, drawn like those of the Northern saga (render/figures.ts).

import type { Graphics } from 'pixi.js';
import type { UnitType } from '../../core/types';
import {
  bear, CREAM, GOLD, INK, IRON, knight, LEATHER, mix, shade, smooth, STEEL, warrior, WOOD,
  type HelmetPainter, type Painter, type Race,
} from '../../render/figures';

import { elemental, stone, wings } from '../../render/giftFigures';

const FUR = 0x6a4a30;

/** Pens for a beast: points in design units, turned the way it faces. */
function pens(r: number, dir: number) {
  const u = r / 18;
  const P = (x: number, y: number): [number, number] => [x * u * dir, y * u];
  const flat = (pts: [number, number][]) => pts.flatMap(([x, y]) => P(x, y));
  const blob = (pts: [number, number][], n = 2) => flat(smooth(pts, n));
  return { u, P, flat, blob, ink: { width: u, color: INK, alpha: 0.85, join: 'round' as const } };
}

// ─── Headgear ──────────────────────────────────────────────────────────────

/** The tall pointed helm of the druzhina, with a mail curtain and a red tassel. */
const shishak: HelmetPainter = (g, P, poly, ink, u, k, color) => {
  const steel = k.plate === GOLD ? GOLD : STEEL;
  g.poly(poly([[-5.6, -10.4], [2.4, -10.4], [1.6, -4], [-1.6, -2.6], [-6.4, -3.6]])).fill(IRON).stroke(ink(0.7));
  g.beginPath();
  for (let y = -9; y < -4; y += 1.5) g.moveTo(...P(-5.4, y)).lineTo(...P(1.6, y));
  g.stroke({ width: 0.5 * u, color: 0xa9b1bb, alpha: 0.8 });
  g.moveTo(...P(-5.6, -10)).quadraticCurveTo(...P(-5.6, -15.4), ...P(-0.6, -17.4)).lineTo(...P(0.8, -22.6)).lineTo(...P(2, -17.4))
    .quadraticCurveTo(...P(6.6, -15.4), ...P(6.6, -10)).closePath().fill(steel).stroke(ink(0.9));
  g.moveTo(...P(-3.6, -11.4)).quadraticCurveTo(...P(-3, -15), ...P(0, -17)).stroke({ width: 1.2 * u, color: 0xffffff, alpha: 0.6 });
  g.moveTo(...P(-5.6, -10.4)).lineTo(...P(6.6, -10.4)).stroke({ width: 1.8 * u, color: GOLD });
  g.poly(poly([[4.6, -10.6], [5.8, -10.6], [5.8, -6.8], [4.8, -7]])).fill(steel).stroke(ink(0.6));
  g.poly(poly([[0.8, -22.6], [-4.6, -21.4], [-3, -19.8], [-5.4, -18.4], [0.4, -20.2]])).fill(color).stroke(ink(0.5));
};

/** A cloth cap with a rim of fur. */
const furcap: HelmetPainter = (g, P, poly, ink, u, _k, color) => {
  g.poly(poly(smooth([[-5, -10], [-4.8, -15.4], [0, -17.8], [5, -15.4], [6, -10]], 1))).fill(shade(color, -0.15)).stroke(ink(0.8));
  g.moveTo(...P(0.4, -17)).lineTo(...P(0.8, -11)).stroke({ width: 0.9 * u, color: GOLD });
  g.poly(poly(smooth([[-6.4, -11.8], [0, -13], [7, -11.8], [7.4, -9], [0, -9.8], [-6.6, -8.6]], 1))).fill(FUR).stroke(ink(0.8));
  g.beginPath();
  for (let x = -5; x < 7; x += 1.7) g.moveTo(...P(x, -12)).lineTo(...P(x + 0.5, -10));
  g.stroke({ width: 0.5 * u, color: shade(FUR, 0.6) });
};

/** Antlers of dry branches, with leaves on them. */
const branches: HelmetPainter = (g, P, poly, ink, u) => {
  for (const s of [-1, 1]) {
    const b = (w: number, c: number) => g.moveTo(...P(0.6 + s * 2, -13)).quadraticCurveTo(...P(0.6 + s * 4, -18), ...P(0.6 + s * 8.4, -22))
      .moveTo(...P(0.6 + s * 4.6, -18)).lineTo(...P(0.6 + s * 3.4, -23)).moveTo(...P(0.6 + s * 6, -19.8)).lineTo(...P(0.6 + s * 10, -18.6))
      .stroke({ width: w * u, color: c, cap: 'round' });
    b(2.6, INK); b(1.5, 0x7a5a38);
    for (const [x, y] of [[8.4, -22], [3.4, -23], [10, -18.6], [6, -20.4]]) g.ellipse(...P(0.6 + s * x, y), 1.6 * u, 1.1 * u).fill(0x74a84a).stroke(ink(0.4));
  }
  g.poly(poly([[-6, -8], [-6.4, -12.6], [-3.4, -12], [-2.4, -16], [0.2, -13.4], [2.2, -16.4], [3.6, -13], [6.6, -13], [6.2, -10], [0, -11]])).fill(0x5c8a3a).stroke(ink(0.7));
};

/** A wreath of meadow flowers. */
const wreath: HelmetPainter = (g, P, _poly, ink, u) => {
  g.moveTo(...P(-5, -11)).quadraticCurveTo(...P(0.6, -14), ...P(6.2, -11)).stroke({ width: 2 * u, color: 0x4f8f45 });
  [0xffffff, 0xf0c83a, 0xd8504a, 0x6f9ae0, 0xffffff].forEach((c, i) => {
    const x = -4.6 + i * 2.6, y = -11.4 - Math.sin((i / 4) * Math.PI) * 1.4;
    g.circle(...P(x, y), 1.5 * u).fill(c).stroke(ink(0.4));
    g.circle(...P(x, y), 0.5 * u).fill(0xb8762a);
  });
};

/** A black helm with a crown of iron teeth. */
const deathless: HelmetPainter = (g, P, poly, ink, u) => {
  g.poly(poly([[-5.4, -9], [-5, -14.6], [0.6, -17], [6, -14.6], [6.6, -9]])).fill(0x33363e).stroke(ink(0.9));
  g.poly(poly([[-5.6, -11.6], [-6.6, -18.6], [-3.4, -14.4], [-1.6, -20.6], [0.6, -15], [3, -20.8], [4.4, -14.4], [7.6, -18.4], [6.8, -11.6]])).fill(0x565b66).stroke(ink(0.8));
  g.moveTo(...P(-5.6, -11.4)).lineTo(...P(6.8, -11.4)).stroke({ width: 1.3 * u, color: 0x9fe8b8 });
  g.poly(poly([[4.4, -10], [6, -10], [5.8, -4.6], [4.6, -5]])).fill(0x33363e).stroke(ink(0.5));
};

/** The head and hide of a wolf, worn over one's own. */
const wolfhead: HelmetPainter = (g, P, poly, ink, u) => {
  const fur = 0x73777f;
  g.poly(poly(smooth([[-7.6, -4], [-8, -11], [-5, -16], [1, -17.4], [7, -15.4], [12.4, -12.4], [12.6, -10.4], [6.4, -10], [-1, -10], [-3, -3]], 1))).fill(fur).stroke(ink(0.9));
  for (const x of [-3.6, 0.4]) g.poly(poly([[x - 1.6, -15.6], [x - 1.4, -21], [x + 2.4, -16.6]])).fill(shade(fur, -0.25)).stroke(ink(0.8));
  for (const x of [6.6, 8.8, 11]) g.poly(poly([[x, -10.4], [x + 0.6, -8], [x + 1.4, -10.5]])).fill(0xffffff).stroke(ink(0.3));
  g.circle(...P(5.4, -13.6), 1.1 * u).fill(0xffd84b).stroke(ink(0.4));
  g.circle(...P(12.6, -12), 1.1 * u).fill(INK);
};

export const HELMETS = { wolfhead, shishak, furcap, branches, wreath, deathless };

// ─── Warriors ──────────────────────────────────────────────────────────────

/** What common warriors of each people wear on their heads. */
const helmOf = (race: Race) => (race === 'giant' ? 'nasal' : race === 'elf' ? 'leaf' : 'shishak');

/** Eyes that shine in the dark. */
function eyes(g: Graphics, u: number, dir: number, color: number, y = -9.4): void {
  g.circle(3.6 * u * dir, y * u, 2.8 * u).fill({ color, alpha: 0.3 });
  g.circle(3.6 * u * dir, y * u, 1.2 * u).fill(color);
}

const deathlessKnight: Painter = (g, r, dir, color) => {
  const u = (r * 1.1) / 18;
  g.circle(0, -4 * u, 16 * u).fill({ color: 0x9fe8b8, alpha: 0.1 });
  warrior(g, r * 1.1, dir, color, { helmet: 'deathless', tunic: shade(color, -0.35), weapon: 'maul', bulk: 1.15, mail: true, plate: 0x4a4e58, cloak: 0x15151c, ragged: true, skin: 0xc9cfc2, trim: 0x9fe8b8, mantle: 'fur', mantleColor: 0x2a2a32 }, 'man');
  eyes(g, u, dir, 0x9fffc0);
};

const navWalker: Painter = (g, r, dir) => {
  const u = r / 18;
  g.circle(0, -4 * u, 15 * u).fill({ color: 0xa9b8f0, alpha: 0.12 });
  warrior(g, r, dir, 0x565a78, { helmet: 'none', tunic: 0xcfd0c8, shield: true, drop: true, weapon: 'sword', beard: 0xd6dadc, hair: 0xb8bec4, longHair: true, cloak: 0x34384e, ragged: true, skin: 0x9aa8b4, trim: 0x8a4a48 }, 'man');
  eyes(g, u, dir, 0xb8c8ff);
};

/** An upyr in its burial shroud, with red cheeks from other people's blood. */
const upyr: Painter = (g, r, dir, color) => {
  const { u, P, flat, ink } = pens(r * 1.08, dir);
  g.circle(0, -4 * u, 15 * u).fill({ color: 0xc83a3a, alpha: 0.09 });
  warrior(g, r * 1.08, dir, color, { helmet: 'none', tunic: 0xd8d2c0, robe: true, bulk: 1.12, cloak: 0x3a2028, ragged: true, skin: 0xd9d4c4, hair: 0x2a2022, longHair: true, trim: color }, 'man');
  // Both hands reach for you, and they have claws.
  for (const y of [0, 5]) {
    for (const [w, c] of [[4.4, INK], [3, 0xd8d2c0]]) g.moveTo(...P(3, y - 2)).quadraticCurveTo(...P(9, y + 1), ...P(13, y - 3)).stroke({ width: w * u, color: c, cap: 'round' });
    g.circle(...P(13.6, y - 3.4), 2.1 * u).fill(0xd9d4c4).stroke(ink);
    for (const a of [-1.8, 0, 1.8]) g.poly(flat([[14.6, y - 4 + a], [19, y - 5 + a * 1.5], [14.8, y - 2.6 + a]])).fill(0x4a3a34);
  }
  eyes(g, u, dir, 0xff3a2a);
  for (const x of [4, 6]) g.poly(flat([[x, -6], [x + 0.6, -3], [x + 1.3, -6]])).fill(0xffffff).stroke({ ...ink, width: 0.3 * u });
  g.moveTo(...P(6, -3.4)).lineTo(...P(6.2, -0.6)).stroke({ width: 0.8 * u, color: 0xb01a1a, cap: 'round' });
};

/** The Zmey: the wyrm of the saga, with two more heads to argue with. */
const zmey: Painter = (g, r, dir) => {
  const { u, P, flat, blob } = pens(r * 1.1, dir);
  const HIDE = 0x3f7a3a, BELLY = 0xd9c060, DARK = 0x10200c;
  const ink = { width: u, color: DARK, alpha: 0.9, join: 'round' as const };
  const wing = (ox: number, c: number) => {
    const tips: [number, number][] = [[-16, -22], [-23, -14], [-23, -5], [-16, 2]];
    g.moveTo(...P(ox, 0)).lineTo(...P(ox - 6, -14)).lineTo(...P(tips[0][0] + ox, tips[0][1]));
    for (let i = 1; i < 4; i++) g.quadraticCurveTo(...P((tips[i - 1][0] + tips[i][0]) * 0.37 + ox, (tips[i - 1][1] + tips[i][1]) * 0.43), ...P(tips[i][0] + ox, tips[i][1]));
    g.closePath().fill(c).stroke(ink);
    for (const [x, y] of tips) g.moveTo(...P(ox - 6, -14)).lineTo(...P(x + ox, y));
    g.stroke({ width: 0.8 * u, color: DARK, alpha: 0.7 });
  };
  wing(3, shade(0xa8452a, -0.35));
  // Tail, body and legs.
  g.poly(blob([[-6, 6], [-14, 6], [-21, 10], [-25, 5], [-24, 13], [-17, 16.4], [-6, 14]])).fill(shade(HIDE, -0.15)).stroke(ink);
  g.poly(flat([[-24, 8], [-30, 2], [-22, 2.6]])).fill(0xa8452a).stroke(ink);
  g.poly(blob([[-12, 12], [-12, 1], [-4, -5], [6, -4], [10, 4], [7, 13], [-4, 15]])).fill(HIDE).stroke(ink);
  g.poly(blob([[2, -3], [8, -1], [9, 5], [6, 13], [-1, 13], [2, 5]])).fill(BELLY);
  for (const y of [1, 4, 7, 10]) g.moveTo(...P(1.6, y)).lineTo(...P(8, y + 0.6)).stroke({ width: 0.6 * u, color: shade(BELLY, -0.4) });
  for (const x of [-9, 3]) {
    g.poly(blob([[x, 8], [x + 6, 8], [x + 6, 13], [x + 9, 16.4], [x, 16.4], [x + 0.6, 12]], 1)).fill(shade(HIDE, 0.08)).stroke(ink);
    for (const t of [4, 6, 8]) g.poly(flat([[x + t, 14.6], [x + t + 1.8, 17], [x + t - 0.4, 16.6]])).fill(CREAM).stroke({ ...ink, width: 0.4 * u });
  }
  for (const [x, y] of [[-8, 4], [-5, 0], [-6, 9], [-1, 2], [-2, 8]]) g.circle(...P(x, y), u).fill({ color: shade(HIDE, 0.45), alpha: 0.7 });
  // Three necks, the farthest first.
  const head = (x: number, y: number, bx: number, tint: number, fire: boolean) => {
    const hide = shade(HIDE, tint), cx = (bx + x) / 2 - 7, cy = (y - 1) / 2 - 1;
    const neck = (w: number, c: number, a = 1) => g.moveTo(...P(bx, 1)).quadraticCurveTo(...P(cx, cy), ...P(x - 3, y)).stroke({ width: w * u, color: c, alpha: a, cap: 'round' });
    neck(7.4, DARK); neck(6, hide); neck(1.6, BELLY, 0.7);
    if (fire) {
      g.poly(flat([[x + 9, y], [x + 15, y - 4], [x + 14, y - 1], [x + 20, y], [x + 14, y + 2], [x + 15, y + 5]])).fill({ color: 0xff7a1f, alpha: 0.9 });
      g.poly(flat([[x + 9, y], [x + 13, y - 1.6], [x + 16, y + 0.4], [x + 12.6, y + 2]])).fill(0xffe27a);
    }
    g.poly(blob([[x - 1, y + 1], [x + 8, y + 1.6], [x + 9, y + 3.2], [x + 2, y + 4], [x - 3, y + 3]], 1)).fill(shade(hide, -0.2)).stroke(ink);
    g.poly(blob([[x - 5, y + 2], [x - 4, y - 4], [x + 1, y - 5.6], [x + 5, y - 3.4], [x + 10, y - 2.6], [x + 10.4, y], [x + 4, y + 1.4], [x - 1, y + 3]], 1)).fill(hide).stroke(ink);
    for (const t of [3.6, 5.8, 8]) g.poly(flat([[x + t, y + 0.8], [x + t + 0.6, y + 3], [x + t + 1.3, y + 0.6]])).fill(CREAM);
    for (const o of [-3, -0.4]) g.poly(flat([[x + o - 1, y - 4], [x + o - 5.6, y - 9], [x + o + 1.2, y - 5]])).fill(CREAM).stroke({ ...ink, width: 0.6 * u });
    g.circle(...P(x + 2.4, y - 2), 1.2 * u).fill(0xffd34d).stroke({ ...ink, width: 0.4 * u });
    g.ellipse(...P(x + 2.6, y - 2), 0.4 * u, u).fill(INK);
  };
  head(0, -22, -4, -0.25, false);
  head(12, -17, 1, -0.1, true);
  wing(-5, 0xa8452a);
  head(14, -5, 4, 0.06, false);
};

/** The Vodyanoy's catfish, coming up mouth first. */
const catfish: Painter = (g, r, dir) => {
  const { u, P, flat, blob } = pens(r * 1.2, dir);
  const SKIN = 0x4d5a4a, BELLY = 0xcfc8a4;
  const ink = { width: u, color: INK, alpha: 0.85, join: 'round' as const };
  g.poly(blob([[-14, 6], [-22, -3], [-26, -11], [-19, -9], [-17, -14], [-13, -4]])).fill(shade(SKIN, -0.2)).stroke(ink); // tail
  g.poly(blob([[-18, 11], [-14, -3], [-3, -13], [9, -13], [17, -6], [18, 3], [12, 12]])).fill(SKIN).stroke(ink);
  g.poly(flat([[-7, -9], [-3, -19], [3, -13]])).fill(shade(SKIN, -0.25)).stroke(ink);
  for (const [x, y] of [[-9, 0], [-4, -6], [-2, 1], [3, -9], [-11, 6]]) g.circle(...P(x, y), 1.4 * u).fill({ color: shade(SKIN, -0.35), alpha: 0.7 });
  // The mouth.
  g.poly(blob([[4, 0], [10, -7], [19, -8], [24, -2], [23, 6], [15, 10], [6, 8]])).fill(BELLY).stroke(ink);
  g.poly(blob([[8, 1], [12, -4], [19, -5], [21.6, -1], [20, 4], [14, 7], [9, 5]])).fill(0x5a1a1e).stroke({ ...ink, width: 0.7 * u });
  g.poly(blob([[11, 4], [16, 1], [19, 3], [14, 6.4]], 1)).fill(0xb8565a);
  for (let i = 0; i < 7; i++) g.poly(flat([[9 + i * 1.8, -3.6 - Math.sin(i / 2) * 1.2], [9.7 + i * 1.8, -0.8 - Math.sin(i / 2)], [10.6 + i * 1.8, -3.8 - Math.sin(i / 2) * 1.2]])).fill(CREAM);
  // Whiskers like ropes.
  const w = (width: number, color: number) => {
    g.moveTo(...P(9, -8)).quadraticCurveTo(...P(14, -21), ...P(27, -17));
    g.moveTo(...P(6, -7)).quadraticCurveTo(...P(4, -22), ...P(-8, -23));
    g.moveTo(...P(12, 9)).quadraticCurveTo(...P(20, 15), ...P(29, 9)).stroke({ width: width * u, color, cap: 'round' });
  };
  w(2.6, INK); w(1.5, shade(SKIN, 0.25));
  g.circle(...P(6, -8.6), 2 * u).fill(0xe8d060).stroke({ ...ink, width: 0.6 * u });
  g.circle(...P(6.6, -8.6), 0.9 * u).fill(INK);
  // The water it comes out of.
  g.poly(blob([[-25, 11], [-16, 8], [-6, 10], [4, 8], [15, 10], [26, 9], [24, 16], [-22, 16]])).fill({ color: 0x2f6f8f, alpha: 0.85 });
  g.moveTo(...P(-22, 11)).quadraticCurveTo(...P(-12, 8), ...P(-4, 11)).quadraticCurveTo(...P(8, 8), ...P(22, 11)).stroke({ width: 1.2 * u, color: 0xffffff, alpha: 0.6 });
};

/** No pointed hats among the volkhvy: a hood, and a pelt over the shoulders. */
const VOLKHV = { helmet: 'hood' as const, mantle: 'fur' as const, mantleColor: 0x7a7066 };

const homespun = (c: number) => mix(c, 0xd8c8a0, 0.5);

export const FIGURES: Partial<Record<UnitType, Painter>> = {
  hero: (g, r, dir, color, race) => warrior(g, r * 1.03, dir, color, { helmet: 'shishak', plate: GOLD, tunic: color, shield: true, drop: true, weapon: 'sword', beard: 0x8a5a2b, bulk: 1.18, mail: true, cloak: shade(color, -0.4), trim: GOLD, mantle: 'fur', mantleColor: FUR, scabbard: true }, race),
  elfLord: (g, r, dir, color) => {
    warrior(g, r * 1.12, dir, color, { helmet: 'branches', tunic: mix(color, 0x5c4a2a, 0.45), weapon: 'bow', bulk: 1.1, beard: 0x7fa35a, hair: 0x6a8f4a, longHair: true, cloak: 0x3f5a2c, ragged: true, skin: 0xa88a62, trim: 0x74a84a, mantle: 'leaves', mantleColor: 0x5c8a3a }, 'man');
    eyes(g, (r * 1.12) / 18, dir, 0xd8ff7a);
  },
  jotun: deathlessKnight,
  thane: (g, r, dir, color) => warrior(g, r, dir, color, { helmet: 'furcap', tunic: color, shield: true, weapon: 'hammer', beard: 0xe4dccc, bulk: 1.15, mail: true, cloak: shade(color, -0.4), trim: GOLD, mantle: 'fur', mantleColor: 0x4a3a30 }, 'dwarf'),
  wizard: (g, r, dir, color, race) => warrior(g, r, dir, color, { helmet: race === 'elf' ? 'wreath' : 'hood', tunic: 0xe8e2d0, weapon: 'staff', beard: 0xf0ece2, robe: true, trim: color, mantle: 'fur', mantleColor: 0x7a7066, skin: 0xe2b48c }, 'man'),
  berserker: (g, r, dir, color, race) => warrior(g, r, dir, color, { helmet: 'wolfhead', tunic: shade(color, -0.2), weapon: 'axe', twin: true, beard: 0x5a5a60, bulk: 1.15, bare: true, mantle: 'fur', mantleColor: 0x6a6e76 }, race === 'elf' ? 'man' : race),
  elfArcher: (g, r, dir, color) => warrior(g, r, dir, color, { helmet: 'wreath', tunic: mix(color, 0xf4f4ec, 0.72), robe: true, weapon: 'elfbow', aiming: true, quiver: true, longHair: true, hair: 0xf0dc9c, cloak: 0xdfeaf4, trim: color }, 'elf'),
  dwarf: (g, r, dir, color) => {
    warrior(g, r, dir, color, { helmet: 'cap', tunic: color, weapon: 'bigaxe', beard: 0xd8c49a, bulk: 1.2, jerkin: true, trim: GOLD }, 'dwarf');
    // A lamp on the brow.
    const u = r / 18;
    g.circle(5 * u * dir, -8.6 * u, 3.4 * u).fill({ color: 0xffe27a, alpha: 0.35 });
    g.circle(5 * u * dir, -8.6 * u, 1.4 * u).fill(0xfff0b0);
  },
  swordsman: (g, r, dir, color, race) => warrior(g, r, dir, color, { helmet: helmOf(race), tunic: color, shield: true, drop: race !== 'dwarf', weapon: race === 'dwarf' ? 'axe' : 'sword', beard: race === 'giant' ? 0x3a3e44 : 0x8a5a2b, mail: true, scabbard: race !== 'dwarf', ragged: race === 'giant' }, race),
  housecarl: (g, r, dir, color, race) => warrior(g, r, dir, color, { helmet: helmOf(race), tunic: color, shield: true, drop: race !== 'dwarf', weapon: 'spear', beard: 0x6b4a2b, mail: true, cloak: shade(color, -0.4), mantle: 'fur', mantleColor: FUR, trim: GOLD }, race),
  archer: (g, r, dir, color, race) => warrior(g, r, dir, color, { helmet: race === 'elf' ? 'hood' : 'furcap', tunic: homespun(color), weapon: 'bow', quiver: true, jerkin: true, beard: race === 'man' ? 0x9a6a3a : undefined, trim: color }, race),
  farmer: (g, r, dir, color, race) => warrior(g, r, dir, color, { helmet: race === 'giant' ? 'none' : 'straw', tunic: homespun(color), weapon: 'fork', beard: 0x8a5a2b, trim: 0xc8382e, ragged: race === 'giant' }, race),
  slinger: (g, r, dir, color, race) => warrior(g, r, dir, color, { helmet: 'none', tunic: homespun(color), weapon: 'sling', hair: 0x9a6a3a, trim: color }, race),
  knight: (g, r, dir, color, race) => knight(g, r, dir, color, race, { helmet: helmOf(race), drop: true }),
  draugr: navWalker,
  troll: upyr,
  wyrm: zmey,
  drake: (g, r, dir, color, race) => zmey(g, r * 0.78, dir, color, race),
  // A Div is a wild thing of the tree-tops, shaggy all over.
  ogre: (g, r, dir, color) => {
    warrior(g, r * 1.12, dir, color, { helmet: 'none', tunic: shade(color, -0.2), bare: true, weapon: 'club', skin: 0x7a6248, hair: 0x4a3320, beard: 0x4a3320, longHair: true, bulk: 1.45, mantle: 'fur', mantleColor: 0x5a4028 }, 'man');
    eyes(g, (r * 1.12) / 18, dir, 0xffb04a);
  },
  // Finist the Bright Falcon and his brothers: men in the feathers of birds.
  valkyrie: (g, r, dir, color) => {
    wings(g, r, dir, 0xa87c4a, 1.05);
    warrior(g, r * 0.98, dir, color, { helmet: 'shishak', plate: GOLD, tunic: color, weapon: 'sword', shield: true, drop: true, mail: true, hair: 0xe8c878, longHair: true, trim: GOLD, mantle: 'leaves', mantleColor: 0x8a5f34 }, 'man');
  },
  boarRider: (g, r, dir, color) => {
    bear(g, r * 1.08, dir);
    g.save();
    g.translateTransform(-1.5 * (r / 18) * dir, -10 * (r / 18));
    warrior(g, r * 0.7, dir, color, { helmet: 'wreath', tunic: color, weapon: 'lance', longHair: true, hair: 0x9a7a3a, cloak: 0x3f5a2c, mantle: 'leaves', mantleColor: 0x5c8a3a, trim: GOLD, mounted: true }, 'man');
    g.restore();
  },
  stoneGuard: (g, r, dir, color) => stone(g, r, dir, color, { helmet: 'shishak' }),
  seaWizard: (g, r, dir, color, race) => elemental(g, r, dir, color, race, 'sea', VOLKHV),
  windWizard: (g, r, dir, color, race) => elemental(g, r, dir, color, race, 'wind', VOLKHV),
  fireWizard: (g, r, dir, color, race) => elemental(g, r, dir, color, race, 'fire', VOLKHV),
  necromancer: (g, r, dir, color, race) => elemental(g, r, dir, color, race, 'death', { mantle: 'fur', mantleColor: 0x3a3632 }),
  kraken: catfish,
};

/** The Navi are the dead, not giants: lean and grey. */
export const LOOKS = { giant: { skin: 0xb3c0bf, wx: 0.94, hy: 1.03, tusks: false, hair: 0x33363c } };

// ─── The strug ─────────────────────────────────────────────────────────────

/** A river boat: a hull of boards sewn to a dugout, a horse's head at the prow, and the sun on the sail. */
export function strug(g: Graphics, cx: number, cy: number, color: number, scale = 1, dir = 1): void {
  g.save();
  g.translateTransform(cx, cy);
  const X = (x: number) => x * scale * dir, Y = (y: number) => y * scale;
  const ink = { width: scale, color: 0x2b1a0c, join: 'round' as const };
  g.moveTo(X(-22), Y(7)).quadraticCurveTo(X(-30), Y(9), X(-38), Y(7)).moveTo(X(-20), Y(9)).quadraticCurveTo(X(-28), Y(12), X(-34), Y(11))
    .stroke({ width: 1.2 * scale, color: 0xffffff, alpha: 0.45 });
  for (let k = -3; k <= 3; k++) g.moveTo(X(k * 4.5), Y(3)).lineTo(X(k * 4.5 - 3), Y(10));
  g.stroke({ width: scale, color: 0x4a3520 });
  g.moveTo(X(-20), Y(-3)).lineTo(X(20), Y(-3)).quadraticCurveTo(X(17), Y(8), X(9), Y(8)).lineTo(X(-11), Y(8)).quadraticCurveTo(X(-18), Y(7), X(-20), Y(-3)).fill(WOOD).stroke(ink);
  g.moveTo(X(-19), Y(1)).lineTo(X(19), Y(1)).moveTo(X(-17), Y(4.6)).lineTo(X(16), Y(4.6)).stroke({ width: 0.7 * scale, color: shade(WOOD, -0.35) });
  // A carved band, and a bundle of reeds along the side to keep it afloat.
  g.moveTo(X(-20), Y(-2)).lineTo(X(20), Y(-2)).stroke({ width: 2.4 * scale, color: 0xc9a45a });
  for (let x = -18; x < 19; x += 4) g.moveTo(X(x), Y(-3)).lineTo(X(x), Y(-1));
  g.stroke({ width: 0.7 * scale, color: LEATHER });
  // The horse's head, and the tail for a steering oar.
  g.poly([[18, -2], [20, -11], [23, -14], [24, -17], [25.4, -14], [30, -10.6], [28.6, -8.6], [25, -9.6], [23, -2]].flatMap(([x, y]) => [X(x), Y(y)])).fill(shade(WOOD, 0.2)).stroke(ink);
  g.poly([[19.4, -9], [16.6, -11], [20.4, -12], [18.6, -15], [23, -14.4]].flatMap(([x, y]) => [X(x), Y(y)])).fill(color).stroke({ ...ink, width: 0.6 * scale });
  g.circle(X(25), Y(-12), 0.8 * scale).fill(INK);
  g.moveTo(X(-19), Y(-7)).lineTo(X(-25), Y(9)).stroke({ width: 1.8 * scale, color: 0x4a3520, cap: 'round' });
  // Mast, sail and sun.
  g.moveTo(X(0), Y(-24)).lineTo(X(0), Y(-3)).stroke({ width: 1.3 * scale, color: 0x3a2a1a });
  g.moveTo(X(-10), Y(-21)).lineTo(X(10), Y(-21)).quadraticCurveTo(X(13), Y(-12), X(10), Y(-5)).lineTo(X(-10), Y(-5)).quadraticCurveTo(X(-7), Y(-12), X(-10), Y(-21)).fill(0xf4efe2).stroke({ ...ink, width: 0.8 * scale });
  g.moveTo(X(-10.6), Y(-21)).lineTo(X(10.6), Y(-21)).stroke({ width: 1.4 * scale, color: 0x3a2a1a });
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; g.moveTo(X(1.4 + Math.cos(a) * 3.6), Y(-13 + Math.sin(a) * 3.6)).lineTo(X(1.4 + Math.cos(a) * 6), Y(-13 + Math.sin(a) * 6)); }
  g.stroke({ width: 1.3 * scale, color, cap: 'round' });
  g.circle(X(1.4), Y(-13), 2.8 * scale).fill(color);
  g.restore();
}

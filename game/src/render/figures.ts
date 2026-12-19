// Unit figures drawn with vector shapes: a small warrior (or beast) per unit type, in the
// side's colours. `r` is the token radius; the figure fits in roughly a 2r × 2r box
// centred on (0, 0). `dir` is 1 when facing right, −1 when facing left.
//
// Warriors are drawn as little illustrated figures: an ink outline on every part, light from
// the front, mail under the tunic for the armoured, painted shields, and weapons with a glint.
// Each people has its own look: Men, Elves (slim, fair, long-haired), Giants (big, grey-green,
// tusked) and Dwarves (short, broad, beards to the belt).

import type { Graphics } from 'pixi.js';
import type { PathId, UnitType } from '../core/types';

export type Race = 'man' | 'elf' | 'giant' | 'dwarf';

/** The people of a Path: whose warriors fight under it. */
export const RACE_OF_PATH: Record<PathId, Race> = { aesir: 'man', vanir: 'elf', jotnar: 'giant', dvergar: 'dwarf' };

const INK = 0x1e140c;
const STEEL = 0xc3c8cf;
const IRON = 0x6f747b;
const WOOD = 0x7a5634;
const LEATHER = 0x5e3d22;
const GOLD = 0xd9b04a;
const CREAM = 0xefe4c8;

function shade(color: number, amt: number): number {
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(c * (1 + amt))));
  return (f((color >> 16) & 255) << 16) | (f((color >> 8) & 255) << 8) | f(color & 255);
}

/** Mix two colours: t = 0 gives a, t = 1 gives b. */
function mix(a: number, b: number, t: number): number {
  const m = (s: number) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
  return (m(16) << 16) | (m(8) << 8) | m(0);
}

type Helmet = 'nasal' | 'hood' | 'none' | 'horns' | 'cap' | 'crown' | 'bear' | 'leaf' | 'hide' | 'circlet' | 'wizhat';
type Weapon = 'sword' | 'axe' | 'bow' | 'spear' | 'club' | 'sling' | 'fork' | 'bigaxe' | 'staff';

interface Kit {
  helmet?: Helmet;
  beard?: number;
  hair?: number;
  tunic: number;
  shield?: boolean;
  weapon?: Weapon;
  bulk?: number;
  /** Mail shirt under the tunic. */
  mail?: boolean;
  cloak?: number;
  /** Bare-chested, painted with woad. */
  bare?: boolean;
  quiver?: boolean;
  trim?: number;
  /** A long robe to the feet instead of tunic and trousers. */
  robe?: boolean;
}

interface Look {
  skin: number;
  /** Width and height factors of the body. */
  wx: number;
  hy: number;
  ears?: 'elf';
  tusks?: boolean;
  beardLong?: boolean;
  noBeard?: boolean;
  hair?: number;
}

const LOOKS: Record<Race, Look> = {
  man: { skin: 0xe2b48c, wx: 1, hy: 1 },
  elf: { skin: 0xf2d6b8, wx: 0.86, hy: 1.08, ears: 'elf', noBeard: true, hair: 0xe8cf86 },
  giant: { skin: 0x9aa68a, wx: 1.14, hy: 1.06, tusks: true, hair: 0x3b3a30 },
  dwarf: { skin: 0xd9a582, wx: 1.22, hy: 0.84, beardLong: true },
};

function warrior(g: Graphics, r: number, dir: number, color: number, k: Kit, race: Race = 'man'): void {
  const look = LOOKS[race];
  const u = r / 18; // design units: the figure was drawn for r = 18
  // Bodies a little slimmer than broad: 0.84 of the old width (the figures read as squat otherwise).
  const b = (k.bulk ?? 1) * look.wx * 0.84;
  const FEET = 16;
  // Heights scale about the feet, so short and tall peoples stand on the same ground.
  const P = (x: number, y: number): [number, number] => [x * u * dir, (FEET + (y - FEET) * look.hy) * u];
  const poly = (pts: [number, number][]) => pts.flatMap(([x, y]) => P(x, y));
  const ink = (w = 1) => ({ width: w * u, color: INK, alpha: 0.85, join: 'round' as const });
  const skin = look.skin;
  const beard = look.noBeard ? undefined : k.beard ?? (race === 'giant' ? look.hair : undefined);
  const hair = k.hair ?? look.hair ?? beard ?? 0x6b4a2b;
  const trim = k.trim ?? shade(k.tunic, 0.55);

  // Cloak, behind everything.
  if (k.cloak !== undefined) {
    g.poly(poly([[-5 * b, -5], [4 * b, -5], [-1 * b, 13], [-12 * b, 14], [-10 * b, 3]])).fill(k.cloak).stroke(ink());
    g.poly(poly([[-5 * b, -5], [-2 * b, -5], [-7 * b, 13], [-12 * b, 14], [-10 * b, 3]])).fill({ color: 0x000000, alpha: 0.18 });
  }
  // Quiver on the back, arrows showing.
  if (k.quiver) {
    g.poly(poly([[-9 * b, -9], [-5.5 * b, -10], [-3 * b, 6], [-6 * b, 7]])).fill(LEATHER).stroke(ink(0.8));
    for (const [dx, c] of [[0, CREAM], [1.6, 0xc0392b], [3.2, CREAM]] as const)
      g.poly(poly([[-9 * b + dx, -10], [-8 * b + dx, -14], [-7.5 * b + dx, -10]])).fill(c);
  }
  // The far arm, behind the body, when no shield hides it.
  if (!k.shield) {
    const back = k.bare ? shade(skin, -0.18) : shade(k.tunic, -0.32);
    g.moveTo(...P(-4 * b, -3)).quadraticCurveTo(...P(-7.5 * b, 1), ...P(-6.2 * b, 6)).stroke({ width: 3.8 * u, color: INK, alpha: 0.85, cap: 'round' });
    g.moveTo(...P(-4 * b, -3)).quadraticCurveTo(...P(-7.5 * b, 1), ...P(-6.2 * b, 6)).stroke({ width: 2.5 * u, color: back, cap: 'round' });
    g.circle(...P(-6.2 * b, 6.6), 1.5 * u).fill(shade(skin, -0.15)).stroke(ink(0.5));
  }
  // Legs: trousers bound with leg-wraps, and leather shoes. One foot forward.
  const trousers = k.bare ? 0x5b4a3a : mix(k.tunic, 0x3a3128, 0.7);
  if (!k.robe) {
  g.poly(poly([[-4.2 * b, 8], [-0.5 * b, 8], [-1.4, 15], [-4.9, 15]])).fill(shade(trousers, -0.15)).stroke(ink(0.8));
  g.poly(poly([[0.5 * b, 8], [4.2 * b, 8], [5.4, 15], [1.9, 15]])).fill(trousers).stroke(ink(0.8));
  // Knee light on the forward leg.
  g.ellipse(...P(3.6, 10.6), 0.9 * u, 1.6 * u).fill({ color: 0xffffff, alpha: 0.12 });
  g.beginPath();
  for (const [x0, x1] of [[-4.6, -1.6], [2, 5.2]]) for (const y of [11, 12.6, 14.2]) g.moveTo(...P(x0, y)).lineTo(...P(x1, y + 0.8));
  g.stroke({ width: 0.6 * u, color: CREAM, alpha: 0.45 });
  g.poly(poly([[-5.8, 14.5], [-1.1, 14.5], [-1.1, 16.4], [-6.3, 16.4]])).fill(LEATHER).stroke(ink(0.7));
  g.poly(poly([[1.5, 14.5], [5.6, 14.5], [7.6, 16.4], [1.5, 16.4]])).fill(LEATHER).stroke(ink(0.7));
  // Toe caps catch the light; laces across the shoes.
  g.moveTo(...P(4.4, 15)).lineTo(...P(6.6, 15.8)).stroke({ width: 0.5 * u, color: 0xffffff, alpha: 0.3 });
  g.moveTo(...P(-5.4, 15.2)).lineTo(...P(-2, 15.2)).stroke({ width: 0.5 * u, color: shade(LEATHER, 0.5), alpha: 0.6 });
  }

  // Body: mail skirt, then the tunic, lit from the front.
  if (k.mail) {
    g.poly(poly([[-8.5 * b, 4], [8.5 * b, 4], [9.5 * b, 11.5], [-9.5 * b, 11.5]])).fill(IRON).stroke(ink(0.8));
    g.beginPath();
    for (let row = 0; row < 3; row++) for (let i = -4; i <= 4; i++) g.circle(...P((i * 2 + (row % 2)) * b, 7 + row * 1.6), 0.45 * u);
    g.fill({ color: 0xdfe3e8, alpha: 0.7 });
  }
  const top = k.bare ? -4 : -5;
  if (k.robe) {
    // A robe falling to the feet, its hem stitched with runes.
    g.poly(poly([[-6.5 * b, top], [6.5 * b, top], [10 * b, 16], [-10 * b, 16]])).fill(k.tunic).stroke(ink());
    g.poly(poly([[-6.5 * b, top], [-2.5 * b, top], [-4 * b, 16], [-10 * b, 16]])).fill({ color: 0x000000, alpha: 0.22 });
    g.poly(poly([[2.5 * b, top], [5.5 * b, top], [8 * b, 15.4], [4 * b, 15.4]])).fill({ color: 0xffffff, alpha: 0.12 });
    g.moveTo(...P(-9.8 * b, 15)).lineTo(...P(9.8 * b, 15)).stroke({ width: 1.4 * u, color: trim });
    g.beginPath();
    for (let i = -3; i <= 3; i++) g.moveTo(...P(i * 2.4 * b, 14.2)).lineTo(...P(i * 2.4 * b + 0.8, 15.8));
    g.stroke({ width: 0.6 * u, color: shade(trim, -0.4) });
    g.poly(poly([[-3, 16], [0.5, 16], [0.5, 16.8], [-3.5, 16.8]])).fill(LEATHER);
    g.poly(poly([[2, 16], [6, 16], [7, 16.8], [2, 16.8]])).fill(LEATHER);
  } else if (k.bare) {
    g.poly(poly([[-7 * b, top], [7 * b, top], [8 * b, 9], [-8 * b, 9]])).fill(skin).stroke(ink());
    // Woad: blue swirls on the chest.
    g.beginPath();
    g.moveTo(...P(1 * b, -2)).quadraticCurveTo(...P(5 * b, 0), ...P(2 * b, 3));
    g.moveTo(...P(-4 * b, -1)).quadraticCurveTo(...P(-1 * b, 2), ...P(-4 * b, 5));
    g.stroke({ width: 1 * u, color: 0x2f5aa8, alpha: 0.85 });
    g.poly(poly([[-8 * b, 5], [8 * b, 5], [9 * b, 10], [-9 * b, 10]])).fill(k.tunic).stroke(ink());
  } else {
    g.poly(poly([[-7 * b, top], [7 * b, top], [8.5 * b, 10], [-8.5 * b, 10]])).fill(k.tunic).stroke(ink());
    // Shadow down the back, a lit stripe down the front.
    g.poly(poly([[-7 * b, top], [-3 * b, top], [-4 * b, 10], [-8.5 * b, 10]])).fill({ color: 0x000000, alpha: 0.2 });
    g.poly(poly([[3 * b, top], [6 * b, top], [7 * b, 9], [4 * b, 9]])).fill({ color: 0xffffff, alpha: 0.14 });
    // Folds in the cloth below the belt, and a seam where the sleeve meets the shoulder.
    g.beginPath();
    for (const x of [-3.5, 0.5, 4]) g.moveTo(...P(x * b, 6)).lineTo(...P((x + 0.6) * b, 8.6));
    g.moveTo(...P(-1 * b, -1)).quadraticCurveTo(...P(0, 1), ...P(1.2 * b, 3));
    g.stroke({ width: 0.6 * u, color: 0x000000, alpha: 0.22 });
    g.moveTo(...P(3.8 * b, top + 0.6)).quadraticCurveTo(...P(5.6 * b, -1.5), ...P(5.2 * b, 1.5)).stroke({ width: 0.6 * u, color: 0x000000, alpha: 0.2 });
    // Hem and neckline trim, with a stitched pattern on the hem.
    g.moveTo(...P(-8.3 * b, 9)).lineTo(...P(8.3 * b, 9)).stroke({ width: 1.3 * u, color: trim });
    g.beginPath();
    for (let i = -3; i <= 3; i++) g.circle(...P(i * 2.3 * b, 9), 0.32 * u);
    g.fill({ color: shade(trim, -0.45), alpha: 0.8 });
    g.moveTo(...P(-3, top + 0.3)).quadraticCurveTo(...P(0, top + 3), ...P(3, top + 0.3)).stroke({ width: 1 * u, color: trim });
    if (k.mail) {
      // The mail shirt shows at the neck and over the shoulders.
      g.beginPath();
      for (let i = -2; i <= 2; i++) g.circle(...P(i * 1.3, top + 1.2 + Math.abs(i) * -0.15), 0.45 * u);
      g.fill({ color: 0xdfe3e8, alpha: 0.75 });
    }
  }
  // Belt and buckle.
  g.poly(poly([[-8.2 * b, 3.5], [8.2 * b, 3.5], [8.3 * b, 5.5], [-8.3 * b, 5.5]])).fill(LEATHER).stroke(ink(0.6));
  g.rect(...P(1.5 * b + (dir < 0 ? 2.2 : 0), 3.3), 2.2 * u, 2.4 * u).fill(GOLD).stroke(ink(0.5));
  if (!k.robe) {
    // A pouch at the back of the belt, and a seax slung across the front.
    g.roundRect(...P(-6.4 * b + (dir < 0 ? 2.6 : 0), 5.2), 2.6 * u, 2.8 * u, 0.8 * u).fill(shade(LEATHER, 0.2)).stroke(ink(0.5));
    g.poly(poly([[-1.6 * b, 5.4], [3.8 * b, 6.8], [3.6 * b, 7.8], [-1.8 * b, 6.4]])).fill(shade(LEATHER, -0.2)).stroke(ink(0.5));
    g.moveTo(...P(-2.6 * b, 5.2)).lineTo(...P(-1.4 * b, 5.6)).stroke({ width: 1 * u, color: GOLD, cap: 'round' });
  }

  // A cloak pinned at the shoulder with a ring brooch.
  if (k.cloak !== undefined) {
    g.moveTo(...P(-5 * b, -5)).quadraticCurveTo(...P(-2 * b, -3.6), ...P(1.5 * b, -4.6)).stroke({ width: 1.6 * u, color: k.cloak, cap: 'round' });
    g.circle(...P(2 * b, -4.2), 1.3 * u).stroke({ width: 0.8 * u, color: GOLD });
    g.circle(...P(2 * b, -4.2), 0.4 * u).fill(GOLD);
  }
  // Weapon in the forward hand, then the arm over its grip.
  const hx = 9 * b, hy = 1;
  weapon(g, P, poly, ink, u, k.weapon, hx, hy, color);
  const sleeve = k.bare ? skin : shade(k.tunic, -0.08);
  g.moveTo(...P(5 * b, -3)).quadraticCurveTo(...P(8.5 * b, -2), ...P(hx, hy)).stroke({ width: 4.2 * u, color: INK, alpha: 0.85, cap: 'round' });
  g.moveTo(...P(5 * b, -3)).quadraticCurveTo(...P(8.5 * b, -2), ...P(hx, hy)).stroke({ width: 2.8 * u, color: sleeve, cap: 'round' });
  if (!k.bare) g.circle(...P(hx - 1.2, hy - 1.4), 1.3 * u).fill(trim);
  g.circle(...P(hx, hy), 1.9 * u).fill(skin).stroke(ink(0.6));
  g.moveTo(...P(hx - 0.8, hy - 0.6)).lineTo(...P(hx + 0.9, hy - 0.4)).stroke({ width: 0.4 * u, color: shade(skin, -0.35) }); // knuckles

  // Head: neck, hair behind, face, ear, nose and eye.
  g.rect(...P(-1.6 + (dir < 0 ? 3.2 : 0), -6), 3.2 * u, 2 * u).fill(shade(skin, -0.12));
  g.ellipse(...P(-1.8, -8.6), 5.2 * u, (race === 'elf' ? 7.2 : 5.6) * u).fill(hair).stroke(ink(0.8));
  g.circle(...P(0.6, -9.4), 5.2 * u).fill(skin).stroke(ink(0.9));
  g.circle(...P(-2.4, -10.5), 1.8 * u).fill({ color: 0x000000, alpha: 0.12 }); // cheek shadow
  if (look.ears === 'elf') g.poly(poly([[-1.5, -10.5], [-4.5, -16], [-0.5, -8.5]])).fill(skin).stroke(ink(0.7));
  else g.ellipse(...P(-1.2, -9.4), 1.3 * u, 1.8 * u).fill(shade(skin, -0.1)).stroke(ink(0.6));
  g.poly(poly([[5.2, -10.5], [7.2, -8.4], [5.3, -7.9]])).fill(shade(skin, -0.05)).stroke(ink(0.6)); // nose
  g.ellipse(...P(3.4, -10.6), 1.15 * u, 0.85 * u).fill(0xf6f0e4);
  g.circle(...P(3.8, -10.6), 0.62 * u).fill(INK);
  g.moveTo(...P(2.2, -12)).lineTo(...P(4.8, -11.8)).stroke({ width: 0.7 * u, color: shade(hair, -0.3) }); // brow
  if (beard === undefined) g.moveTo(...P(3.6, -7.2)).quadraticCurveTo(...P(4.4, -6.8), ...P(5, -7.3)).stroke({ width: 0.5 * u, color: shade(skin, -0.45) }); // mouth
  if (race === 'giant') {
    g.moveTo(...P(1.8, -12.3)).lineTo(...P(5.4, -11.6)).stroke({ width: 1.4 * u, color: shade(skin, -0.4) }); // heavy brow
  }
  if (beard !== undefined) {
    const len = look.beardLong ? 6.5 : 0;
    g.poly(poly([[-0.5, -8.5], [5.8, -7.6], [5.6, -4.5 + len * 0.4], [3.2, -1 + len], [0.5, -3 + len * 0.6], [-1.2, -6]])).fill(beard).stroke(ink(0.7));
    g.beginPath();
    for (const [x0, x1] of [[1.2, 1.4], [2.2, 2.8], [3.4, 3.8]]) g.moveTo(...P(x0, -5.4)).lineTo(...P(x1, -2.4 + len * 0.85));
    g.stroke({ width: 0.5 * u, color: shade(beard, -0.35) });
    g.moveTo(...P(0.8, -7.8)).quadraticCurveTo(...P(3, -7), ...P(5.4, -7.4)).stroke({ width: 0.6 * u, color: shade(beard, 0.25), alpha: 0.7 }); // moustache light
    if (look.beardLong) for (const y of [0, 3]) g.circle(...P(2.7, y + len * 0.3), 0.8 * u).fill(GOLD); // braid rings
    g.moveTo(...P(3.4, -6.6)).lineTo(...P(5.6, -6.6)).stroke({ width: 0.7 * u, color: shade(beard, -0.45) }); // mouth
  }
  if (look.tusks) {
    g.poly(poly([[3.8, -6.4], [4.6, -9.4], [5.2, -6.2]])).fill(CREAM).stroke(ink(0.5));
  }
  helmet(g, P, poly, ink, u, k, color, race);

  // Shield on the near arm: wooden boards painted in the side's colours, an iron rim and boss.
  if (k.shield) shield(g, P, u * b, color, race, ink);
}

type PFn = (x: number, y: number) => [number, number];
type PolyFn = (pts: [number, number][]) => number[];
type InkFn = (w?: number) => { width: number; color: number; alpha: number; join: 'round' };

function helmet(g: Graphics, P: PFn, poly: PolyFn, ink: InkFn, u: number, k: Kit, color: number, race: Race): void {
  switch (k.helmet) {
    case 'nasal':
    case 'horns':
    case 'crown': {
      // A spangenhelm: a cone of plates on a brow band, with a nose guard.
      const cone: [number, number][] = race === 'dwarf'
        ? [[-5.6, -9.6], [-5.4, -13.8], [0.6, -16.4], [6.4, -13.8], [6.4, -9.6]]
        : [[-5.2, -10.2], [-4.2, -14.6], [0.8, -17.4], [5.6, -14.6], [6.4, -10.2]];
      g.poly(poly(cone)).fill(STEEL).stroke(ink(0.9));
      g.poly(poly([[-1.6, -16.4], [0.8, -17.4], [0.4, -10.4], [-2, -10.4]])).fill({ color: 0xffffff, alpha: 0.45 });
      g.moveTo(...P(-5.2, -10.4)).lineTo(...P(6.4, -10.4)).stroke({ width: 1.6 * u, color: k.helmet === 'crown' ? GOLD : IRON });
      // The seam between plates, and rivets on the brow band.
      g.moveTo(...P(0.8, -17)).quadraticCurveTo(...P(2.6, -14), ...P(2.4, -10.8)).stroke({ width: 0.5 * u, color: IRON, alpha: 0.8 });
      g.beginPath();
      for (const x of [-3.6, -0.8, 2, 4.8]) g.circle(...P(x, -10.4), 0.4 * u);
      g.fill(k.helmet === 'crown' ? 0x8a6a1a : 0xdfe3e8);
      g.poly(poly([[4.6, -10.6], [5.8, -10.6], [5.8, -6.6], [4.8, -6.8]])).fill(STEEL).stroke(ink(0.6));
      if (k.helmet === 'horns')
        for (const s of [-1, 1]) {
          g.moveTo(...P(0.6 + 4 * s, -14)).quadraticCurveTo(...P(0.6 + 10 * s, -14.5), ...P(0.6 + 9 * s, -21)).stroke({ width: 3 * u, color: INK, cap: 'round' });
          g.moveTo(...P(0.6 + 4 * s, -14)).quadraticCurveTo(...P(0.6 + 10 * s, -14.5), ...P(0.6 + 9 * s, -21)).stroke({ width: 1.8 * u, color: CREAM, cap: 'round' });
        }
      if (k.helmet === 'crown') {
        g.poly(poly([[-5, -15], [-4.4, -20], [-2, -16.6], [0.6, -21.6], [3.2, -16.6], [5.6, -20], [6.2, -15]])).fill(GOLD).stroke(ink(0.7));
        g.circle(...P(0.6, -17.4), 0.9 * u).fill(0xc0392b);
      }
      break;
    }
    case 'hood':
      g.poly(poly([[-6.6, -6], [-6.4, -13.6], [0.6, -17.2], [6.8, -13.2], [6.6, -10.8], [3.6, -13], [-1.8, -12.4], [-3.8, -6]])).fill(shade(k.tunic, -0.22)).stroke(ink(0.9));
      g.moveTo(...P(-4.4, -15)).quadraticCurveTo(...P(-7, -10), ...P(-5.5, -6)).stroke({ width: 0.8 * u, color: 0xffffff, alpha: 0.2 });
      break;
    case 'leaf':
      // An elven helm: a tall leaf of bright metal with a crest.
      g.poly(poly([[-5, -10], [-3.6, -15.5], [1.2, -20.5], [5.6, -15], [6.2, -10]])).fill(0xd8e0c8).stroke(ink(0.9));
      g.moveTo(...P(1.2, -20.5)).quadraticCurveTo(...P(-1, -15), ...P(0.4, -10.4)).stroke({ width: 0.8 * u, color: 0x7a9a5a });
      g.moveTo(...P(-5, -10.4)).lineTo(...P(6.2, -10.4)).stroke({ width: 1.4 * u, color: GOLD });
      break;
    case 'hide':
      // Giant-kin: a cap of hide and bone.
      g.poly(poly([[-6, -9.6], [-5, -14.6], [0.6, -16.4], [6.2, -14], [6.8, -9.6]])).fill(0x7a6a52).stroke(ink(0.9));
      for (const s of [-1, 1]) g.poly(poly([[0.6 + 4 * s, -14.6], [0.6 + 6.6 * s, -19.4], [0.6 + 5.6 * s, -14]])).fill(CREAM).stroke(ink(0.6));
      break;
    case 'bear': {
      // A bear's head worn as a hood, the pelt falling down the back.
      const fur = 0x5b3b22;
      g.poly(poly([[-7.4, -8], [-6, -15], [0, -17.6], [6, -15.4], [9.6, -12.4], [9.2, -10.6], [5.4, -11], [-3, -11], [-7, -2], [-9, 4]])).fill(fur).stroke(ink(0.9));
      g.circle(...P(-2.8, -16.2), 1.8 * u).fill(fur).stroke(ink(0.6));
      g.circle(...P(9.4, -11.6), 0.9 * u).fill(INK);
      g.circle(...P(5.2, -13.6), 0.7 * u).fill(0xf2c040);
      for (const x of [6.4, 8]) g.poly(poly([[x, -10.6], [x + 0.6, -9], [x + 1.2, -10.6]])).fill(CREAM);
      break;
    }
    case 'circlet':
      // A lord's circlet of gold, a gem on the brow.
      g.moveTo(...P(-5, -11.4)).lineTo(...P(6, -11.4)).stroke({ width: 1.5 * u, color: GOLD });
      g.circle(...P(5, -11.6), 1 * u).fill(0x4ad0c0).stroke(ink(0.4));
      break;
    case 'wizhat': {
      // A tall pointed hat with a wide brim, bent at the tip.
      const hat = shade(k.tunic, -0.3);
      g.poly(poly([[-8, -10], [9, -10.2], [7.6, -11.8], [-6.6, -11.6]])).fill(hat).stroke(ink(0.8));
      g.poly(poly([[-4.6, -11.6], [5.4, -11.8], [2.6, -19], [-1.8, -24.5], [-0.4, -19]])).fill(hat).stroke(ink(0.9));
      g.moveTo(...P(-4.2, -12.6)).lineTo(...P(5, -12.8)).stroke({ width: 1 * u, color: GOLD });
      g.star(...P(0.8, -16.4), 5, 1.4 * u, 0.6 * u).fill(GOLD);
      break;
    }
    case 'cap':
      g.poly(poly([[-5.8, -10.2], [-4.4, -14.8], [3, -15.6], [6.4, -11.8], [6.8, -10.2]])).fill(0x8a6a3a).stroke(ink(0.8));
      g.moveTo(...P(-5.8, -10.4)).lineTo(...P(6.8, -10.4)).stroke({ width: 1.2 * u, color: 0x5e4a2a });
      break;
    default:
      // Bare head: a shock of hair on top.
      g.poly(poly([[-4.8, -11], [-3, -15], [1.4, -15.6], [5.2, -13.6], [5.6, -11.6], [1, -13], [-2.4, -11.8]])).fill(k.hair ?? 0x8a5a2b).stroke(ink(0.7));
  }
  void color;
}

function shield(g: Graphics, P: PFn, s: number, color: number, race: Race, ink: InkFn): void {
  const [cx, cy] = P(-5.6, 2.2);
  const R = 7.4 * s;
  const light = race === 'elf' ? 0xf4f0d8 : CREAM;
  g.circle(cx, cy, R + 1.2 * s).fill(IRON).stroke(ink(0.9));
  g.circle(cx, cy, R).fill(color);
  // Painted design: halves for Men, a leaf for Elves, a jagged band for Giants, quarters for Dwarves.
  if (race === 'elf') {
    g.moveTo(cx, cy - R * 0.85).quadraticCurveTo(cx + R * 0.7, cy, cx, cy + R * 0.85).quadraticCurveTo(cx - R * 0.7, cy, cx, cy - R * 0.85).fill(light);
    g.moveTo(cx, cy - R * 0.8).lineTo(cx, cy + R * 0.8).stroke({ width: 0.7 * s, color: shade(color, -0.3) });
  } else if (race === 'giant') {
    const z: number[] = [];
    for (let i = 0; i <= 6; i++) z.push(cx - R * 0.95 + (i * R * 1.9) / 6, cy + (i % 2 ? -R * 0.3 : R * 0.3));
    g.moveTo(z[0], z[1]);
    for (let i = 2; i < z.length; i += 2) g.lineTo(z[i], z[i + 1]);
    g.stroke({ width: 2.4 * s, color: light });
  } else if (race === 'dwarf') {
    g.moveTo(cx, cy).arc(cx, cy, R, -Math.PI / 2, 0).lineTo(cx, cy).fill(light);
    g.moveTo(cx, cy).arc(cx, cy, R, Math.PI / 2, Math.PI).lineTo(cx, cy).fill(light);
  } else {
    g.moveTo(cx, cy).arc(cx, cy, R, -Math.PI / 2, Math.PI / 2).lineTo(cx, cy).fill({ color: light, alpha: 0.9 });
  }
  // Boards, a little shadow on the lower half, the boss with a glint.
  g.beginPath();
  for (const d of [-0.5, 0, 0.5]) g.moveTo(cx + d * R, cy - Math.sqrt(1 - d * d) * R).lineTo(cx + d * R, cy + Math.sqrt(1 - d * d) * R);
  g.stroke({ width: 0.4 * s, color: INK, alpha: 0.3 });
  g.moveTo(cx - R, cy).arc(cx, cy, R, Math.PI, 0, true).fill({ color: 0x000000, alpha: 0.13 });
  g.beginPath();
  for (let i = 0; i < 10; i++) g.circle(cx + Math.cos((i / 10) * Math.PI * 2) * (R + 0.6 * s), cy + Math.sin((i / 10) * Math.PI * 2) * (R + 0.6 * s), 0.35 * s);
  g.fill({ color: 0xdfe3e8, alpha: 0.85 });
  g.circle(cx, cy, 2.4 * s).fill(STEEL).stroke(ink(0.6));
  g.circle(cx - 0.7 * s, cy - 0.7 * s, 0.8 * s).fill({ color: 0xffffff, alpha: 0.8 });
}

function weapon(g: Graphics, P: PFn, poly: PolyFn, ink: InkFn, u: number, w: Weapon | undefined, wx: number, wy: number, color: number): void {
  switch (w) {
    case 'sword':
      g.poly(poly([[wx - 0.3, wy - 2], [wx + 1.8, wy - 2.2], [wx + 4.4, wy - 16.5], [wx + 3.4, wy - 18.4], [wx + 2.2, wy - 16.8]])).fill(STEEL).stroke(ink(0.7));
      g.moveTo(...P(wx + 1, wy - 3)).lineTo(...P(wx + 3.3, wy - 16.4)).stroke({ width: 0.6 * u, color: 0xffffff, alpha: 0.8 });
      g.moveTo(...P(wx - 3, wy - 1.4)).lineTo(...P(wx + 4, wy - 2.6)).stroke({ width: 1.8 * u, color: GOLD, cap: 'round' });
      g.circle(...P(wx - 0.6, wy + 2.6), 1.2 * u).fill(GOLD).stroke(ink(0.5));
      // A runic line etched down the fuller.
      g.beginPath();
      for (let t = 0.25; t < 0.85; t += 0.15) g.moveTo(...P(wx + 1 + 2.3 * t, wy - 3 - 13.4 * t)).lineTo(...P(wx + 1.5 + 2.3 * t, wy - 3.6 - 13.4 * t));
      g.stroke({ width: 0.4 * u, color: 0x6f747b, alpha: 0.8 });
      break;
    case 'axe':
      g.moveTo(...P(wx - 0.5, wy + 5)).lineTo(...P(wx + 2.2, wy - 13)).stroke({ width: 2.2 * u, color: INK, cap: 'round' });
      g.moveTo(...P(wx - 0.5, wy + 5)).lineTo(...P(wx + 2.2, wy - 13)).stroke({ width: 1.4 * u, color: WOOD, cap: 'round' });
      g.poly(poly([[wx + 1.6, wy - 12.6], [wx + 6.4, wy - 14.6], [wx + 8.6, wy - 10.4], [wx + 7, wy - 5.4], [wx + 2.6, wy - 9]])).fill(STEEL).stroke(ink(0.7));
      g.moveTo(...P(wx + 6.6, wy - 14)).quadraticCurveTo(...P(wx + 8.8, wy - 10), ...P(wx + 7.2, wy - 6)).stroke({ width: 0.8 * u, color: 0xffffff, alpha: 0.85 });
      break;
    case 'bigaxe':
      g.moveTo(...P(wx - 1, wy + 9)).lineTo(...P(wx + 2.2, wy - 17)).stroke({ width: 3 * u, color: INK, cap: 'round' });
      g.moveTo(...P(wx - 1, wy + 9)).lineTo(...P(wx + 2.2, wy - 17)).stroke({ width: 2 * u, color: WOOD, cap: 'round' });
      g.poly(poly([[wx + 1.4, wy - 16.6], [wx + 8, wy - 20], [wx + 11.6, wy - 13], [wx + 9.4, wy - 5.6], [wx + 2.4, wy - 9.6]])).fill(STEEL).stroke(ink(0.8));
      g.moveTo(...P(wx + 8.4, wy - 19.4)).quadraticCurveTo(...P(wx + 11.8, wy - 13), ...P(wx + 9.6, wy - 6.4)).stroke({ width: 1 * u, color: 0xffffff, alpha: 0.85 });
      g.poly(poly([[wx + 1.4, wy - 16], [wx - 4.6, wy - 18.4], [wx - 5.4, wy - 10.6], [wx + 1.8, wy - 10.4]])).fill(shade(STEEL, -0.12)).stroke(ink(0.8));
      break;
    case 'spear':
      g.moveTo(...P(wx - 0.6, wy + 11)).lineTo(...P(wx + 1.2, wy - 18)).stroke({ width: 2 * u, color: INK, cap: 'round' });
      g.moveTo(...P(wx - 0.6, wy + 11)).lineTo(...P(wx + 1.2, wy - 18)).stroke({ width: 1.3 * u, color: WOOD, cap: 'round' });
      g.poly(poly([[wx - 0.4, wy - 17.4], [wx + 1.4, wy - 25], [wx + 3, wy - 17.4], [wx + 1.2, wy - 15.6]])).fill(STEEL).stroke(ink(0.6));
      g.moveTo(...P(wx - 0.2, wy - 15.4)).lineTo(...P(wx + 3.4, wy - 14.6)).stroke({ width: 1 * u, color });
      break;
    case 'club':
      g.moveTo(...P(wx, wy + 4)).lineTo(...P(wx + 4, wy - 14)).stroke({ width: 6 * u, color: INK, cap: 'round' });
      g.moveTo(...P(wx, wy + 4)).lineTo(...P(wx + 4, wy - 14)).stroke({ width: 4.6 * u, color: 0x6b4c2c, cap: 'round' });
      g.circle(...P(wx + 4.5, wy - 14.5), 3.8 * u).fill(0x6b4c2c).stroke(ink(0.8));
      for (const [dx, dy] of [[2, -16], [6.5, -13], [5, -17.6]]) g.circle(...P(wx + dx, wy + dy), 0.7 * u).fill(IRON);
      break;
    case 'bow':
      // Bow held out in front, an arrow on the string.
      g.moveTo(...P(wx + 0.5, wy - 13.5)).quadraticCurveTo(...P(wx + 8.5, wy - 1), ...P(wx + 0.5, wy + 11.5)).stroke({ width: 2.8 * u, color: INK, cap: 'round' });
      g.moveTo(...P(wx + 0.5, wy - 13.5)).quadraticCurveTo(...P(wx + 8.5, wy - 1), ...P(wx + 0.5, wy + 11.5)).stroke({ width: 1.8 * u, color: 0x8a5a2b, cap: 'round' });
      g.moveTo(...P(wx + 0.5, wy - 13.5)).lineTo(...P(wx - 1.5, wy - 1)).lineTo(...P(wx + 0.5, wy + 11.5)).stroke({ width: 0.6 * u, color: CREAM });
      g.moveTo(...P(wx - 1.5, wy - 1)).lineTo(...P(wx + 9.5, wy - 1)).stroke({ width: 0.9 * u, color: 0x6b4423 });
      g.poly(poly([[wx + 9, wy - 2.4], [wx + 11.6, wy - 1], [wx + 9, wy + 0.4]])).fill(STEEL);
      g.poly(poly([[wx - 1.5, wy - 1], [wx - 3.2, wy - 2.8], [wx + 0.2, wy - 1.2]])).fill(color);
      break;
    case 'staff': {
      // A crooked staff with a glowing stone held in its head.
      g.moveTo(...P(wx - 0.6, wy + 15)).lineTo(...P(wx + 1.4, wy - 17)).stroke({ width: 2.4 * u, color: INK, cap: 'round' });
      g.moveTo(...P(wx - 0.6, wy + 15)).lineTo(...P(wx + 1.4, wy - 17)).stroke({ width: 1.5 * u, color: 0x6b4c2c, cap: 'round' });
      g.moveTo(...P(wx + 1.4, wy - 17)).quadraticCurveTo(...P(wx + 4.5, wy - 21), ...P(wx + 2.2, wy - 22.5)).stroke({ width: 1.4 * u, color: 0x6b4c2c });
      const glow = mix(color, 0xb07cff, 0.6);
      g.circle(...P(wx + 2, wy - 19.6), 4.2 * u).fill({ color: glow, alpha: 0.3 });
      g.circle(...P(wx + 2, wy - 19.6), 2 * u).fill(mix(glow, 0xffffff, 0.45)).stroke(ink(0.5));
      break;
    }
    case 'sling':
      g.moveTo(...P(wx, wy)).quadraticCurveTo(...P(wx + 3, wy - 6), ...P(wx + 5, wy - 9)).stroke({ width: 0.8 * u, color: 0xd8c3a0 });
      g.circle(...P(wx + 5, wy - 9.4), 2 * u).fill(0x8f8c86).stroke(ink(0.5));
      break;
    case 'fork':
      g.moveTo(...P(wx, wy + 10)).lineTo(...P(wx + 1, wy - 15)).stroke({ width: 2 * u, color: INK, cap: 'round' });
      g.moveTo(...P(wx, wy + 10)).lineTo(...P(wx + 1, wy - 15)).stroke({ width: 1.3 * u, color: WOOD, cap: 'round' });
      g.beginPath();
      for (const dx of [-2, 1, 4]) g.moveTo(...P(wx + dx * 0.6, wy - 15)).lineTo(...P(wx + dx * 0.6, wy - 20));
      g.moveTo(...P(wx - 1.5, wy - 15)).lineTo(...P(wx + 3.5, wy - 15));
      g.stroke({ width: 1 * u, color: IRON });
      break;
  }
}

function wolf(g: Graphics, r: number, dir: number): void {
  const u = r / 18;
  const P = (x: number, y: number): [number, number] => [x * u * dir, y * u];
  const ink = { width: u, color: INK, alpha: 0.85, join: 'round' as const };
  const fur = 0x70757d, dark = shade(fur, -0.3), pale = 0xb8bcc2;
  // Far legs, tail, body, near legs, then the head with its jaws open.
  for (const x of [-8, 5]) g.poly([...P(x, 4), ...P(x + 2.6, 4), ...P(x + 1.6, 14), ...P(x - 0.8, 14)]).fill(dark).stroke(ink);
  g.poly([...P(-12, 0), ...P(-19, -5), ...P(-17, 1), ...P(-11, 4)]).fill(fur).stroke(ink);
  g.poly([...P(-13, 1), ...P(-6, -4), ...P(6, -5), ...P(11, -1), ...P(9, 6), ...P(-4, 7), ...P(-12, 6)]).fill(fur).stroke(ink);
  g.poly([...P(-8, 5), ...P(6, 5), ...P(4, 7), ...P(-6, 7)]).fill(pale); // belly
  g.poly([...P(-4, -4.5), ...P(6, -5), ...P(9, -2), ...P(-2, -1.5)]).fill({ color: 0x000000, alpha: 0.18 }); // hackles
  for (const x of [-11, 7]) g.poly([...P(x, 4), ...P(x + 2.8, 4), ...P(x + 3.6, 15), ...P(x + 0.6, 15)]).fill(fur).stroke(ink);
  g.poly([...P(7, -4), ...P(13, -8), ...P(20, -5), ...P(21, -3), ...P(15, -2), ...P(19, 1), ...P(13, 3), ...P(8, 3)]).fill(fur).stroke(ink);
  g.poly([...P(15, -2), ...P(19, 1), ...P(17, -1.4)]).fill(0x8a1a1a);
  for (const x of [16, 18]) g.poly([...P(x, -2.6), ...P(x + 0.6, -1), ...P(x + 1.2, -2.6)]).fill(CREAM);
  g.poly([...P(10, -6.6), ...P(10.6, -12.4), ...P(13.6, -7.4)]).fill(dark).stroke(ink);
  g.circle(...P(15, -5.2), 1.1 * u).fill(0xf2d14b);
  g.circle(...P(21, -4.2), 0.8 * u).fill(INK);
}

function draugr(g: Graphics, r: number, dir: number): void {
  const u = r / 18;
  // A cold glow behind the dead man.
  g.circle(0, -4 * u, 15 * u).fill({ color: 0x8fe3d0, alpha: 0.1 });
  warrior(g, r, dir, 0x4c5a5e, { helmet: 'nasal', tunic: 0x56656a, shield: true, weapon: 'sword', beard: 0x9aa4a6, mail: true }, 'man');
  g.circle(3.4 * u * dir, -10.6 * u, 1.4 * u).fill(0x8fe3d0);
  g.circle(3.4 * u * dir, -10.6 * u, 3 * u).fill({ color: 0x8fe3d0, alpha: 0.3 });
}

function troll(g: Graphics, r: number, dir: number, color: number): void {
  const u = r / 18;
  const P = (x: number, y: number): [number, number] => [x * u * dir, y * u];
  const ink = { width: u, color: INK, alpha: 0.85, join: 'round' as const };
  const hide = 0x6f7a55, dark = shade(hide, -0.25);
  // Short bowed legs, a huge hunched body, long arms and a small head thrust forward.
  g.poly([...P(-8, 8), ...P(-3, 8), ...P(-3, 16), ...P(-9, 16)]).fill(dark).stroke(ink);
  g.poly([...P(2, 8), ...P(7, 8), ...P(8, 16), ...P(2, 16)]).fill(dark).stroke(ink);
  g.poly([...P(-12, 4), ...P(-11, -6), ...P(-4, -11), ...P(6, -10), ...P(11, -3), ...P(11, 8), ...P(-10, 10)]).fill(hide).stroke(ink);
  g.poly([...P(-11, -5), ...P(-4, -11), ...P(-1, -10), ...P(-7, 4), ...P(-12, 4)]).fill({ color: 0x000000, alpha: 0.18 });
  g.poly([...P(-4, -11), ...P(-2, -15), ...P(0, -11), ...P(2, -14), ...P(3, -10)]).fill(0x3b3a30); // a ridge of coarse hair
  g.poly([...P(-11, 4), ...P(11, 4), ...P(10, 10), ...P(-10, 10)]).fill(color).stroke(ink); // loincloth in side colour
  // Club arm.
  g.moveTo(...P(6, -6)).quadraticCurveTo(...P(12, -2), ...P(11, 3)).stroke({ width: 6 * u, color: INK, cap: 'round' });
  g.moveTo(...P(6, -6)).quadraticCurveTo(...P(12, -2), ...P(11, 3)).stroke({ width: 4.4 * u, color: hide, cap: 'round' });
  weapon(g, P, (pts) => pts.flatMap(([x, y]) => P(x, y)), () => ink, u, 'club', 11, 3, color);
  g.circle(...P(11, 3), 2.6 * u).fill(hide).stroke(ink);
  // Head: low brow, glowing eyes, a great nose and tusks.
  g.ellipse(...P(7, -10), 6.4 * u, 5.4 * u).fill(hide).stroke(ink);
  g.ellipse(...P(12.4, -8.4), 3.2 * u, 2.4 * u).fill(shade(hide, 0.12)).stroke(ink);
  g.moveTo(...P(4.6, -12.6)).lineTo(...P(10.4, -11.6)).stroke({ width: 1.6 * u, color: dark });
  g.circle(...P(8.6, -11), 1.1 * u).fill(0xff7a2f);
  for (const x of [7.4, 10]) g.poly([...P(x, -6.4), ...P(x + 0.7, -9.6), ...P(x + 1.4, -6.4)]).fill(CREAM).stroke({ ...ink, width: 0.5 * u });
}

function wyrm(g: Graphics, r: number, dir: number): void {
  const u = r / 18;
  const P = (x: number, y: number): [number, number] => [x * u * dir, y * u];
  const ink = { width: u, color: 0x2a0a06, alpha: 0.9, join: 'round' as const };
  const scale = 0x9c2a1f, belly = 0xd9a930;
  // Wing with ribs.
  g.poly([...P(-4, -4), ...P(-16, -22), ...P(-12, -12), ...P(-21, -14), ...P(-14, -6), ...P(-20, -3), ...P(-6, 2)]).fill(shade(scale, -0.3)).stroke(ink);
  g.beginPath();
  for (const [x, y] of [[-16, -22], [-21, -14], [-20, -3]]) g.moveTo(...P(-4, -4)).lineTo(...P(x * 0.85, y * 0.85));
  g.stroke({ width: 0.8 * u, color: 0x2a0a06, alpha: 0.6 });
  // Coiled body and tail, with a pale belly.
  const coil = () => g.moveTo(...P(-15, 13)).quadraticCurveTo(...P(-19, 1), ...P(-6, 4)).quadraticCurveTo(...P(5, 8), ...P(6, -4));
  coil().stroke({ width: 9.4 * u, color: 0x2a0a06, cap: 'round' });
  coil().stroke({ width: 8 * u, color: scale, cap: 'round' });
  coil().stroke({ width: 2.6 * u, color: belly, alpha: 0.75 });
  g.poly([...P(-15, 13), ...P(-21, 15), ...P(-16, 10)]).fill(scale).stroke(ink);
  // Spines along the back.
  for (const [x, y] of [[-17, 4], [-12, 1], [-6, 1], [0, 3]]) g.poly([...P(x, y), ...P(x + 1.5, y - 4), ...P(x + 3, y)]).fill(belly).stroke({ ...ink, width: 0.6 * u });
  // Head with horns, a burning eye and fire.
  g.poly([...P(3, -5), ...P(11, -13), ...P(20, -9), ...P(19, -6), ...P(12, -3)]).fill(scale).stroke(ink);
  g.poly([...P(13, -6), ...P(19, -6), ...P(12, -3)]).fill(shade(scale, -0.3));
  g.poly([...P(8, -11), ...P(6, -18), ...P(11, -12)]).fill(CREAM).stroke({ ...ink, width: 0.6 * u });
  g.circle(...P(13, -10), 1.3 * u).fill(0xffd34d);
  g.poly([...P(19.5, -8), ...P(27, -12), ...P(24, -7.4), ...P(28, -4), ...P(19.5, -6)]).fill({ color: 0xff9b2f, alpha: 0.9 });
  g.poly([...P(19.5, -7.6), ...P(24, -9), ...P(22.4, -7), ...P(19.5, -6.4)]).fill({ color: 0xffe27a, alpha: 0.95 });
}

/** A sea serpent: green coils breaking the water, a finned head with a gaping jaw. */
function serpent(g: Graphics, r: number, dir: number): void {
  const u = r / 18;
  const P = (x: number, y: number): [number, number] => [x * u * dir, y * u];
  const ink = { width: u, color: 0x0c2418, alpha: 0.9, join: 'round' as const };
  const scale = 0x2f6b4f, belly = 0x9cc79a;
  // Water around the coils.
  g.ellipse(...P(-2, 13), 20 * u, 4 * u).fill({ color: 0x2a5d86, alpha: 0.55 });
  for (const [x0, x1] of [[-20, -10], [-6, 2], [6, 14]]) {
    const coil = () => g.moveTo(...P(x0, 13)).quadraticCurveTo(...P((x0 + x1) / 2, 0), ...P(x1, 13));
    coil().stroke({ width: 6.4 * u, color: 0x0c2418, cap: 'round' });
    coil().stroke({ width: 5 * u, color: scale, cap: 'round' });
    coil().stroke({ width: 1.6 * u, color: belly, alpha: 0.7 });
    g.poly([...P((x0 + x1) / 2 - 2, 1.5), ...P((x0 + x1) / 2, -3), ...P((x0 + x1) / 2 + 2, 1.5)]).fill(belly).stroke({ ...ink, width: 0.6 * u });
  }
  // Neck rising from the last coil, and the head.
  const neck = () => g.moveTo(...P(12, 12)).quadraticCurveTo(...P(16, -2), ...P(10, -12));
  neck().stroke({ width: 6.4 * u, color: 0x0c2418, cap: 'round' });
  neck().stroke({ width: 5 * u, color: scale, cap: 'round' });
  g.poly([...P(6, -12), ...P(12, -18), ...P(22, -15), ...P(22, -11), ...P(14, -8)]).fill(scale).stroke(ink);
  g.poly([...P(14, -10), ...P(23, -9), ...P(15, -6)]).fill(shade(scale, -0.35)).stroke(ink); // jaw
  for (const x of [16, 18.5, 21]) g.poly([...P(x, -11), ...P(x + 0.7, -9.4), ...P(x + 1.4, -11)]).fill(CREAM);
  g.poly([...P(7, -14), ...P(4, -21), ...P(10, -16)]).fill(belly).stroke({ ...ink, width: 0.6 * u }); // fin
  g.circle(...P(15, -14.6), 1.2 * u).fill(0xffd34d);
  // Spray.
  for (const [x, y] of [[-16, 8], [-2, 7], [10, 6], [19, 9]]) g.circle(...P(x, y), 0.9 * u).fill({ color: 0xffffff, alpha: 0.7 });
}

/** Draw the figure for `type` in side colour `color`, centred on (x, y), as one of `race`. */
export function drawFigure(g: Graphics, type: UnitType, color: number, r: number, dir: number, x = 0, y = 0, race: Race = 'man'): void {
  g.save();
  g.translateTransform(x, y);
  figure(g, type, color, r, dir, race);
  g.restore();
}

function figure(g: Graphics, type: UnitType, color: number, r: number, dir: number, race: Race): void {
  const tunic = color;
  const helm: Helmet = race === 'elf' ? 'leaf' : race === 'giant' ? 'hide' : race === 'dwarf' ? 'horns' : 'nasal';
  const hood: Helmet = race === 'giant' ? 'hide' : 'hood';
  const cloak = shade(color, -0.4);
  const homespun = mix(color, 0x8a7050, 0.35);
  switch (type) {
    // The heroes of the four peoples: a jarl, an elf-lord, a jotun and a dwarf thane.
    case 'hero': return warrior(g, r, dir, color, { helmet: 'crown', tunic, shield: true, weapon: 'sword', beard: 0xb5651d, bulk: 1.1, mail: true, cloak, trim: GOLD }, race);
    case 'elfLord': return warrior(g, r * 1.04, dir, color, { helmet: 'circlet', tunic, weapon: 'sword', mail: true, quiver: true, cloak: 0x3c6a3a, trim: GOLD }, 'elf');
    case 'jotun': return warrior(g, r * 1.14, dir, color, { helmet: 'hide', tunic, weapon: 'club', bulk: 1.3, cloak: 0x5b4a36, trim: GOLD, mail: true }, 'giant');
    case 'thane': return warrior(g, r, dir, color, { helmet: 'crown', tunic, shield: true, weapon: 'bigaxe', beard: 0xc9c2b4, bulk: 1.15, mail: true, cloak, trim: GOLD }, 'dwarf');
    case 'wizard': return warrior(g, r, dir, color, { helmet: 'wizhat', tunic: shade(color, -0.15), weapon: 'staff', beard: race === 'elf' ? undefined : 0xe8e4da, robe: true, trim: GOLD }, race);
    case 'swordsman': return warrior(g, r, dir, color, { helmet: helm, tunic, shield: true, weapon: race === 'dwarf' ? 'axe' : 'sword', beard: 0x8a5a2b, mail: true }, race);
    case 'archer': return warrior(g, r, dir, color, { helmet: hood, tunic, weapon: 'bow', quiver: true, beard: race === 'man' ? 0x9a6a3a : undefined }, race);
    case 'berserker': return warrior(g, r, dir, color, { helmet: 'bear', tunic: shade(color, -0.2), weapon: 'bigaxe', beard: 0xc0392b, bulk: 1.15, bare: true }, race === 'elf' ? 'man' : race);
    case 'elfArcher': return warrior(g, r, dir, color, { helmet: 'hood', tunic, weapon: 'bow', quiver: true, cloak: 0x3c6a3a, trim: GOLD }, 'elf');
    case 'dwarf': return warrior(g, r, dir, color, { helmet: 'horns', tunic, shield: true, weapon: 'axe', beard: 0xd9a35a, bulk: 1.1, mail: true }, 'dwarf');
    case 'farmer': return warrior(g, r, dir, color, { helmet: 'cap', tunic: homespun, weapon: 'fork', beard: 0x8a5a2b }, race);
    case 'slinger': return warrior(g, r, dir, color, { helmet: 'none', tunic: homespun, weapon: 'sling', hair: 0x6b4a2b }, race);
    case 'housecarl': return warrior(g, r, dir, color, { helmet: helm, tunic, shield: true, weapon: 'spear', beard: 0x6b4a2b, mail: true, cloak }, race);
    case 'knight': return knight(g, r, dir, color, race);
    case 'troll': return troll(g, r, dir, color);
    case 'wolf': return wolf(g, r, dir);
    case 'draugr': return draugr(g, r, dir);
    case 'wyrm': return wyrm(g, r * 1.15, dir);
    case 'serpent': return serpent(g, r * 1.2, dir);
  }
}

/**
 * A longship seen from the side: curved clinker hull, a row of shields in the owner's
 * colour, a striped square sail, oars, a dragon prow and a curled stern.
 */
export function drawLongship(g: Graphics, cx: number, cy: number, color: number, scale = 1, dir = 1): void {
  g.save();
  g.translateTransform(cx, cy);
  const u = scale;
  const X = (x: number) => x * u * dir, Y = (y: number) => y * u;
  // Wake.
  g.beginPath();
  g.moveTo(X(-22), Y(7)).quadraticCurveTo(X(-30), Y(9), X(-38), Y(7));
  g.moveTo(X(-20), Y(9)).quadraticCurveTo(X(-28), Y(12), X(-34), Y(11));
  g.stroke({ width: 1.2 * u, color: 0xffffff, alpha: 0.45 });
  g.beginPath();
  // Oars.
  for (let k = -3; k <= 3; k++) g.moveTo(X(k * 4.5), Y(3)).lineTo(X(k * 4.5 - 3), Y(10));
  g.stroke({ width: 1 * u, color: 0x4a3520 });
  g.beginPath();
  // Hull: a crescent.
  g.moveTo(X(-19), Y(-1))
    .quadraticCurveTo(X(0), Y(13), X(19), Y(-1))
    .lineTo(X(17), Y(3))
    .quadraticCurveTo(X(0), Y(9), X(-17), Y(3))
    .closePath()
    .fill(0x7a4a24)
    .stroke({ width: 1 * u, color: 0x2b1a0c });
  g.moveTo(X(-18), Y(1)).quadraticCurveTo(X(0), Y(11), X(18), Y(1));
  g.stroke({ width: 0.8 * u, color: 0xb07a45, alpha: 0.8 });
  g.beginPath();
  // Dragon prow and curled stern.
  g.moveTo(X(19), Y(-1)).quadraticCurveTo(X(25), Y(-6), X(22), Y(-12)).quadraticCurveTo(X(26), Y(-13), X(27), Y(-10));
  g.stroke({ width: 2.4 * u, color: 0x7a4a24, cap: 'round' });
  g.circle(X(25.5), Y(-11.5), 0.9 * u).fill(0xffd34d);
  g.moveTo(X(-19), Y(-1)).quadraticCurveTo(X(-25), Y(-6), X(-22), Y(-10)).quadraticCurveTo(X(-19), Y(-11), X(-20), Y(-7));
  g.stroke({ width: 2.2 * u, color: 0x7a4a24, cap: 'round' });
  g.beginPath();
  // Shields along the rail.
  for (let k = -3; k <= 3; k++) {
    g.circle(X(k * 4.5), Y(2.2), 2.2 * u).fill(k % 2 ? color : 0xf4efe2).stroke({ width: 0.6 * u, color: 0x2b1a0c });
  }
  // Mast, yard and striped sail.
  g.rect(X(-0.6), Y(-22), 1.2 * u * dir, 23 * u).fill(0x3a2a1a);
  g.moveTo(X(-11), Y(-20)).lineTo(X(11), Y(-20));
  g.stroke({ width: 1.3 * u, color: 0x3a2a1a });
  g.beginPath();
  g.moveTo(X(-10), Y(-20)).lineTo(X(10), Y(-20)).quadraticCurveTo(X(12), Y(-11), X(9), Y(-3)).lineTo(X(-9), Y(-3)).quadraticCurveTo(X(-8), Y(-11), X(-10), Y(-20))
    .fill(0xf4efe2).stroke({ width: 0.8 * u, color: 0x2b1a0c });
  for (const sx of [-6, 1]) g.poly([X(sx), Y(-20), X(sx + 4), Y(-20), X(sx + 4.3), Y(-3), X(sx + 0.3), Y(-3)]).fill(color);
  g.restore();
}

/** A knight on his horse: the rider in mail with lance and shield above a horse in a caparison of his colours. */
function knight(g: Graphics, r: number, dir: number, color: number, race: Race): void {
  const ink = { width: 0.9, color: 0x1e1610, alpha: 0.9 };
  const X = (x: number) => x * r * dir, Y = (y: number) => y * r;
  const coat = 0x6b4a2b, dark = 0x3a2616;
  // Far legs, then the rider (drawn smaller and higher, so the horse hides his legs), then the horse.
  g.moveTo(X(-0.45), Y(0.45)).lineTo(X(-0.55), Y(0.98)).moveTo(X(0.42), Y(0.45)).lineTo(X(0.55), Y(0.98))
    .stroke({ width: r * 0.11, color: shade(coat, -0.25), cap: 'round' });
  g.save();
  g.translateTransform(X(-0.05), Y(-0.42));
  warrior(g, r * 0.78, dir, color, { helmet: race === 'elf' ? 'leaf' : race === 'giant' ? 'hide' : race === 'dwarf' ? 'horns' : 'nasal', tunic: color, shield: true, weapon: 'spear', mail: true, beard: 0x6b4a2b, cloak: shade(color, -0.4) }, race === 'giant' ? 'man' : race);
  g.restore();
  // Body, neck and head.
  g.ellipse(X(0), Y(0.38), r * 0.72, r * 0.27).fill(coat).stroke(ink);
  g.poly([X(0.45), Y(0.25), X(0.78), Y(-0.2), X(0.95), Y(-0.12), X(0.72), Y(0.38)]).fill(coat).stroke(ink);
  g.poly([X(0.76), Y(-0.22), X(1.12), Y(-0.06), X(1.08), Y(0.06), X(0.86), Y(0.0)]).fill(coat).stroke(ink);
  g.circle(X(0.9), Y(-0.12), r * 0.035).fill(0x111111);
  g.poly([X(0.74), Y(-0.24), X(0.5), Y(0.12), X(0.6), Y(0.18), X(0.82), Y(-0.16)]).fill(dark);
  // Tail.
  g.moveTo(X(-0.7), Y(0.28)).quadraticCurveTo(X(-0.95), Y(0.45), X(-0.88), Y(0.8)).stroke({ width: r * 0.12, color: dark, cap: 'round' });
  // Near legs with hooves.
  for (const lx of [-0.32, 0.5]) {
    g.moveTo(X(lx), Y(0.5)).lineTo(X(lx + 0.05), Y(1.0)).stroke({ width: r * 0.12, color: coat, cap: 'round' });
    g.rect(X(lx + 0.05) - r * 0.07, Y(0.98), r * 0.14, r * 0.06).fill(0x1e1610);
  }
  // The caparison in his colours, with a trim and a hem of points.
  const hem: number[] = [];
  for (let k = 0; k <= 6; k++) hem.push(X(0.62 - k * 0.22), Y(0.68 + (k % 2) * 0.06));
  g.poly([X(-0.68), Y(0.3), X(-0.3), Y(0.14), X(0.35), Y(0.14), X(0.66), Y(0.3), ...hem]).fill(color).stroke(ink);
  g.moveTo(X(-0.62), Y(0.62)).lineTo(X(0.6), Y(0.62)).stroke({ width: r * 0.05, color: GOLD });
  g.poly([X(0.66), Y(-0.06), X(0.95), Y(0.04), X(0.92), Y(-0.16)]).fill(shade(color, -0.2)).stroke(ink);
}

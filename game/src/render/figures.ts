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
import { moddable } from '../core/mods';
import { UNITS } from '../data/units';
import { boarRider, drake, elemental, fireGiant, frostGiant, ogre, skeleton, stoneGuard, valkyrie } from './giftFigures';

export type Race = 'man' | 'elf' | 'giant' | 'dwarf';

/** The people of a Path: whose warriors fight under it. */
export const RACE_OF_PATH: Record<PathId, Race> = { aesir: 'man', vanir: 'elf', jotnar: 'giant', dvergar: 'dwarf' };
moddable('races', RACE_OF_PATH);

/** Draws a warrior or a beast in a modification's own way. */
export type Painter = (g: Graphics, r: number, dir: number, color: number, race: Race) => void;
const PAINTERS: Partial<Record<UnitType, Painter>> = moddable('figures', {});
/** Headgear of a modification, by name, drawn in the design units of `warrior`. */
export type HelmetPainter = (g: Graphics, P: PFn, poly: PolyFn, ink: InkFn, u: number, k: Kit, color: number) => void;
const HELMETS: Record<string, HelmetPainter> = moddable('helmets', {});
/** The ship's own drawing, if the game has one. */
const SHIP: { draw: typeof longship | null } = moddable('ship', { draw: null as typeof longship | null });

export const INK = 0x1e140c;
export const STEEL = 0xc3c8cf;
export const IRON = 0x6f747b;
export const WOOD = 0x7a5634;
export const LEATHER = 0x5e3d22;
export const GOLD = 0xd9b04a;
export const CREAM = 0xefe4c8;

export function shade(color: number, amt: number): number {
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(c * (1 + amt))));
  return (f((color >> 16) & 255) << 16) | (f((color >> 8) & 255) << 8) | f(color & 255);
}

/** Mix two colours: t = 0 gives a, t = 1 gives b. */
export function mix(a: number, b: number, t: number): number {
  const m = (s: number) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
  return (m(16) << 16) | (m(8) << 8) | m(0);
}

/** Round off the corners of a closed outline (Chaikin), for hides, pelts and beasts. */
export function smooth(pts: [number, number][], n = 2): [number, number][] {
  for (; n > 0; n--)
    pts = pts.flatMap(([x, y], i) => {
      const [X, Y] = pts[(i + 1) % pts.length];
      return [[x * 0.75 + X * 0.25, y * 0.75 + Y * 0.25], [x * 0.25 + X * 0.75, y * 0.25 + Y * 0.75]] as [number, number][];
    });
  return pts;
}

type Helmet = 'nasal' | 'hood' | 'none' | 'horns' | 'cap' | 'crown' | 'bear' | 'leaf' | 'hide' | 'circlet' | 'wizhat' | 'antlers' | 'straw' | 'winged' | (string & {});
type Weapon = 'sword' | 'axe' | 'bow' | 'spear' | 'club' | 'sling' | 'fork' | 'bigaxe' | 'staff' | 'elfbow' | 'hammer' | 'maul' | 'lance';

export interface Kit {
  helmet?: Helmet;
  /** Shape of the shield: round boards, or a tall drop (a kite). */
  drop?: boolean;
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
  /** Over the shoulders: a pelt, the cape of a hood, or a mantle of leaves. */
  mantle?: 'fur' | 'cape' | 'leaves';
  mantleColor?: number;
  /** A leather jerkin over the tunic. */
  jerkin?: boolean;
  /** Plate over the shoulder and chest. */
  plate?: number;
  /** Long loose hair down the back. */
  longHair?: boolean;
  /** A second axe in the far hand. */
  twin?: boolean;
  /** Bow drawn to the cheek. */
  aiming?: boolean;
  /** A sword in its scabbard at the hip. */
  scabbard?: boolean;
  /** Rags and rust. */
  ragged?: boolean;
  /** In the saddle: his legs are drawn with the horse. */
  mounted?: boolean;
  skin?: number;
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

const LOOKS: Record<Race, Look> = moddable('looks', {
  man: { skin: 0xe2b48c, wx: 1, hy: 1 },
  elf: { skin: 0xf2d6b8, wx: 0.86, hy: 1.08, ears: 'elf', noBeard: true, hair: 0xe8cf86 },
  giant: { skin: 0x9aa68a, wx: 1.14, hy: 1.06, tusks: true, hair: 0x3b3a30 },
  dwarf: { skin: 0xd9a582, wx: 1.22, hy: 0.84, beardLong: true },
});

/** Set while a woman is drawn, so that the painters of every game serve for both. */
let LADY = false;
/** Headgear that leaves a face and hair to be seen; the closed helms of heroes give way to a circlet. */
const OPEN = new Set<Helmet>(['hood', 'none', 'circlet', 'antlers', 'winged', 'leaf', 'star', 'wreath', 'wizhat', 'kerchief', 'pointhood']);
/** A beard gone white says nothing about her hair. */
const white = (c: number) => (c >> 16) + ((c >> 8) & 255) + (c & 255) > 570;
/** What a woman wears in the place of this. */
const herKit = (k: Kit): Kit => ({
  ...k, beard: undefined, longHair: true, hair: k.hair ?? (k.beard !== undefined && !white(k.beard) ? k.beard : 0xa8582a), bulk: (k.bulk ?? 1) * 0.88,
  helmet: !k.helmet || !OPEN.has(k.helmet) ? 'circlet' : k.helmet,
});

export function warrior(g: Graphics, r: number, dir: number, color: number, kit: Kit, race: Race = 'man'): void {
  const lady = LADY, k = lady ? herKit(kit) : kit;
  const look = lady ? { ...LOOKS[race], tusks: false, beardLong: false } : LOOKS[race];
  const u = r / 18; // design units: the figure was drawn for r = 18
  // Bodies a little slimmer than broad: 0.84 of the old width (the figures read as squat otherwise).
  const b = (k.bulk ?? 1) * look.wx * 0.84;
  const FEET = 16;
  // Heights scale about the feet, so short and tall peoples stand on the same ground.
  const P = (x: number, y: number): [number, number] => [x * u * dir, (FEET + (y - FEET) * look.hy) * u];
  const poly = (pts: [number, number][]) => pts.flatMap(([x, y]) => P(x, y));
  const ink = (w = 1) => ({ width: w * u, color: INK, alpha: 0.85, join: 'round' as const });
  const skin = k.skin ?? look.skin;
  const beard = look.noBeard || lady ? undefined : k.beard ?? (race === 'giant' ? look.hair : undefined);
  const hair = k.hair ?? look.hair ?? beard ?? 0x6b4a2b;
  const trim = k.trim ?? shade(k.tunic, 0.55);

  // Cloak, behind everything.
  if (k.cloak !== undefined) {
    g.poly(poly([[-5 * b, -5], [4 * b, -5], [-1 * b, 13], [-12 * b, 14], [-10 * b, 3]])).fill(k.cloak).stroke(ink());
    g.poly(poly([[-5 * b, -5], [-2 * b, -5], [-7 * b, 13], [-12 * b, 14], [-10 * b, 3]])).fill({ color: 0x000000, alpha: 0.18 });
  }
  if (k.cloak !== undefined) {
    // Folds, and a hem of leaves or rags.
    g.beginPath();
    for (const [x0, x1] of [[-4, -4.5], [-5.6, -7.5], [-7, -10]]) g.moveTo(...P(x0 * b, 0)).lineTo(...P(x1 * b, 12.5));
    g.stroke({ width: 0.6 * u, color: 0x000000, alpha: 0.28 });
    if (k.mantle === 'leaves' || k.ragged)
      for (let i = 0; i < 5; i++) {
        const x = -12 + i * 2.4;
        g.poly(poly([[x * b, 12.6], [(x + 1.3) * b, k.ragged ? 14.6 + (i % 2) * 2 : 16.2], [(x + 2.7) * b, 12.4]])).fill(shade(k.cloak, i % 2 ? -0.1 : 0.12)).stroke(ink(0.5));
      }
  }
  // Long hair falling down the back.
  if (k.longHair) {
    g.poly(poly(smooth([[-1, -15], [-6, -13], [-8, -6], [-9.6, 0], [-9, 5], [-6, 3.4], [-4, 5], [-2, -2], [1, -7]]))).fill(shade(hair, -0.08)).stroke(ink(0.8));
    g.beginPath();
    for (const [x0, x1, y1] of [[-5.6, -7.8, 3], [-4, -5.6, 2.4], [-2.8, -4, 2.6]]) g.moveTo(...P(x0, -10)).quadraticCurveTo(...P(x0 - 1.4, -3), ...P(x1, y1));
    g.stroke({ width: 0.6 * u, color: shade(hair, -0.35), alpha: 0.7 });
  }
  // Quiver on the back, arrows showing.
  if (k.quiver) {
    g.poly(poly([[-9 * b, -9], [-5.5 * b, -10], [-3 * b, 6], [-6 * b, 7]])).fill(LEATHER).stroke(ink(0.8));
    for (const [dx, c] of [[0, CREAM], [1.6, 0xc0392b], [3.2, CREAM]] as const)
      g.poly(poly([[-9 * b + dx, -10], [-9.2 * b + dx, -14.4], [-7.9 * b + dx, -15.4], [-7 * b + dx, -13.6], [-7.5 * b + dx, -10]])).fill(k.aiming ? (c === CREAM ? 0xffffff : 0x9ad06a) : c).stroke(ink(0.4));
    g.moveTo(...P(-8.6 * b, -7)).lineTo(...P(-5 * b, -8)).stroke({ width: 1.1 * u, color: k.aiming ? GOLD : shade(LEATHER, 0.5) });
    g.moveTo(...P(-6.6 * b, 3)).lineTo(...P(-3.6 * b, 2.2)).stroke({ width: 0.9 * u, color: k.aiming ? GOLD : shade(LEATHER, 0.5) });
  }
  if (k.scabbard) {
    g.moveTo(...P(-1 * b, 5)).lineTo(...P(-11 * b, 12.4)).stroke({ width: 3 * u, color: INK, cap: 'round' });
    g.moveTo(...P(-1 * b, 5)).lineTo(...P(-11 * b, 12.4)).stroke({ width: 1.9 * u, color: shade(LEATHER, -0.1), cap: 'round' });
    g.moveTo(...P(-10 * b, 11.7)).lineTo(...P(-11.2 * b, 12.6)).stroke({ width: 2 * u, color: GOLD, cap: 'round' });
  }
  // The far arm, behind the body, when no shield hides it.
  if (k.twin) {
    // Raised behind him, with a second axe.
    const M: PFn = (x, y) => P(-x, y);
    weapon(g, M, (pts) => pts.flatMap(([x, y]) => M(x, y)), ink, u, 'axe', 9.5 * b, -2.5, color);
    for (const [w, c] of [[4.2, INK], [2.8, shade(skin, -0.18)]]) g.moveTo(...P(-4 * b, -2)).quadraticCurveTo(...P(-8 * b, 1), ...P(-9.5 * b, -2.5)).stroke({ width: w * u, color: c, cap: 'round' });
    g.circle(...P(-9.5 * b, -2.5), 1.8 * u).fill(shade(skin, -0.12)).stroke(ink(0.5));
  } else if (!k.shield && !k.aiming) {
    const back = k.bare ? shade(skin, -0.18) : shade(k.tunic, -0.32);
    g.moveTo(...P(-4 * b, -3)).quadraticCurveTo(...P(-7.5 * b, 1), ...P(-6.2 * b, 6)).stroke({ width: 3.8 * u, color: INK, alpha: 0.85, cap: 'round' });
    g.moveTo(...P(-4 * b, -3)).quadraticCurveTo(...P(-7.5 * b, 1), ...P(-6.2 * b, 6)).stroke({ width: 2.5 * u, color: back, cap: 'round' });
    g.circle(...P(-6.2 * b, 6.6), 1.5 * u).fill(shade(skin, -0.15)).stroke(ink(0.5));
  }
  // Legs: trousers bound with leg-wraps, and leather shoes. One foot forward.
  const trousers = k.bare ? 0x5b4a3a : mix(k.tunic, 0x3a3128, 0.7);
  if (!k.robe && !k.mounted) {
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
  if (lady) {
    // A skirt to the calf, slit for walking, with a stitched hem.
    g.poly(poly([[-7.6 * b, 5], [7.6 * b, 5], [9.4 * b, 13.6], [2.6 * b, 14.2], [1.2 * b, 9], [-0.6 * b, 14.4], [-9.8 * b, 13.6]])).fill(shade(k.tunic, -0.12)).stroke(ink(0.8));
    g.moveTo(...P(-9.6 * b, 12.9)).lineTo(...P(-0.4 * b, 13.6)).moveTo(...P(2.7 * b, 13.4)).lineTo(...P(9.2 * b, 12.9)).stroke({ width: 1 * u, color: trim });
  }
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
  if (k.jerkin) {
    // A laced leather jerkin, open at the front over the coloured tunic.
    const hide = 0x7d5a36;
    g.poly(poly([[-6.8 * b, top + 0.4], [0.4 * b, top + 0.4], [1.6 * b, 1], [1.4 * b, 7.4], [-8 * b, 7.6]])).fill(hide).stroke(ink(0.7));
    g.poly(poly([[4.4 * b, top + 0.4], [6.6 * b, top + 0.4], [7.9 * b, 7.4], [4.6 * b, 7.4]])).fill(shade(hide, 0.12)).stroke(ink(0.7));
    g.poly(poly([[-6.8 * b, top + 0.4], [-4 * b, top + 0.4], [-5 * b, 7.4], [-8 * b, 7.6]])).fill({ color: 0x000000, alpha: 0.2 });
    g.beginPath();
    for (const y of [-2, 0, 2]) g.moveTo(...P(1.2 * b, y)).lineTo(...P(4.6 * b, y + 0.8));
    g.stroke({ width: 0.6 * u, color: CREAM, alpha: 0.85 });
    g.moveTo(...P(-6 * b, -4)).lineTo(...P(5 * b, 4)).stroke({ width: 1.3 * u, color: shade(LEATHER, -0.2) }); // quiver strap
  }
  if (k.plate !== undefined) {
    // A breastplate with a bright ridge and engraved lines.
    g.poly(poly([[-5.4 * b, top + 0.6], [6.4 * b, top + 0.6], [7.4 * b, 0], [5 * b, 3.6], [-6.4 * b, 3.6]])).fill(k.plate).stroke(ink(0.8));
    g.poly(poly([[2 * b, top + 1], [5.6 * b, top + 1], [6.4 * b, 0], [3.4 * b, 3]])).fill({ color: 0xffffff, alpha: 0.35 });
    g.beginPath();
    g.moveTo(...P(-4 * b, -1)).quadraticCurveTo(...P(0, 2.4), ...P(1.6 * b, -3));
    g.moveTo(...P(-4.6 * b, 1.6)).quadraticCurveTo(...P(0, 4), ...P(4 * b, 0.6));
    g.stroke({ width: 0.6 * u, color: shade(k.plate, -0.45) });
  }
  if (k.ragged) {
    // Rents in the cloth, showing the dark beneath.
    for (const [x, y] of [[-5, 7], [-0.5, 8], [4.6, 7]]) g.poly(poly([[x * b, 10.4], [(x + 0.8) * b, y], [(x + 2) * b, 10.4]])).fill(0x1b2226);
    g.poly(poly([[0, -2], [2.6 * b, -1], [1 * b, 1.6]])).fill(0x1b2226);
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
  if (k.mantle) mantle(g, P, poly, ink, u, b, k.mantle, k.mantleColor ?? shade(k.tunic, -0.22));
  // Weapon in the forward hand, then the arm over its grip.
  const hx = k.aiming ? 13 * b : 9 * b, hy = k.aiming ? -4 : 1;
  weapon(g, P, poly, ink, u, k.weapon, hx, hy, color);
  const sleeve = k.bare ? skin : shade(k.tunic, -0.08);
  g.moveTo(...P(5 * b, -3)).quadraticCurveTo(...P(8.5 * b, -2), ...P(hx, hy)).stroke({ width: 4.2 * u, color: INK, alpha: 0.85, cap: 'round' });
  g.moveTo(...P(5 * b, -3)).quadraticCurveTo(...P(8.5 * b, -2), ...P(hx, hy)).stroke({ width: 2.8 * u, color: sleeve, cap: 'round' });
  if (k.bare) g.moveTo(...P(7.6 * b, -2)).lineTo(...P(8.8 * b, -0.6)).stroke({ width: 3 * u, color: GOLD }); // arm ring
  else g.circle(...P(hx - 1.2, hy - (k.aiming ? 0 : 1.4)), 1.3 * u).fill(trim);
  if (k.jerkin || k.aiming) {
    // A bracer against the bowstring.
    const [ax, ay] = k.aiming ? [hx - 3.4, hy + 0.5] : [hx - 0.9, hy - 1.6];
    g.moveTo(...P(ax - 0.5, ay - 0.3)).lineTo(...P(ax + 1, ay + 0.4)).stroke({ width: 3.2 * u, color: k.aiming ? 0x4f7a3f : LEATHER });
  }
  g.circle(...P(hx, hy), 1.9 * u).fill(skin).stroke(ink(0.6));
  g.moveTo(...P(hx - 0.8, hy - 0.6)).lineTo(...P(hx + 0.9, hy - 0.4)).stroke({ width: 0.4 * u, color: shade(skin, -0.35) }); // knuckles

  // Head: neck, hair behind, face, ear, nose and eye.
  g.rect(...P(-1.6 + (dir < 0 ? 3.2 : 0), -6), 3.2 * u, 2 * u).fill(shade(skin, -0.12));
  g.ellipse(...P(-1.8, -8.6), 5.2 * u, (race === 'elf' && !k.longHair ? 7.2 : 5.6) * u).fill(hair).stroke(ink(0.8));
  g.circle(...P(0.6, -9.4), 5.2 * u).fill(skin).stroke(ink(0.9));
  g.circle(...P(-2.4, -10.5), 1.8 * u).fill({ color: 0x000000, alpha: 0.12 }); // cheek shadow
  if (look.ears !== 'elf') g.ellipse(...P(-1.2, -9.4), 1.3 * u, 1.8 * u).fill(shade(skin, -0.1)).stroke(ink(0.6));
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
  if (lady) {
    // Lashes, a warm cheek and red lips.
    g.moveTo(...P(2, -10.9)).quadraticCurveTo(...P(3.4, -12), ...P(5, -11.2)).stroke({ width: 0.8 * u, color: INK, cap: 'round' });
    g.circle(...P(1.8, -8.2), 1.2 * u).fill({ color: 0xe0705a, alpha: 0.35 });
    g.ellipse(...P(4.3, -7), 1.1 * u, 0.6 * u).fill(0xc03a3a);
    if (k.helmet === 'circlet' || k.helmet === 'kerchief' || k.helmet === 'wreath') {
      // Hair combed back from the brow.
      g.poly(poly(smooth([[-5.4, -7.6], [-5.6, -12.4], [-2, -15.6], [2.4, -15.6], [5.6, -12.6], [2.6, -12.8], [-1, -11.6], [-2.6, -7.4]]))).fill(hair).stroke(ink(0.7));
      g.moveTo(...P(-4.4, -9)).quadraticCurveTo(...P(-3.8, -13), ...P(1.6, -14.6)).stroke({ width: 0.6 * u, color: shade(hair, 0.35), alpha: 0.8 });
    }
  }
  helmet(g, P, poly, ink, u, k, color, race);
  if (lady && !k.quiver) {
    // A plait over the shoulder.
    for (const [x, y] of [[-5.2, -6.2], [-5.9, -4], [-6.2, -1.7], [-6, 0.6]]) g.ellipse(...P(x, y), 1.5 * u, 1.7 * u).fill(hair).stroke(ink(0.5));
    g.circle(...P(-5.8, 2.2), 0.9 * u).fill(GOLD).stroke(ink(0.4));
  }

  if (look.ears === 'elf') {
    // The long pointed ear, over hair, hood or helm.
    g.poly(poly([[-0.2, -10.6], [-6.4, -14], [-3, -8.6], [-0.6, -7.8]])).fill(skin).stroke(ink(0.7));
    g.moveTo(...P(-1, -9.4)).lineTo(...P(-5, -12.6)).stroke({ width: 0.6 * u, color: shade(skin, -0.25) });
  }
  if (k.aiming) {
    // The near arm bent back, two fingers on the string at the cheek.
    for (const [w, c] of [[4, INK], [2.7, sleeve]]) g.moveTo(...P(-3.4 * b, -2.6)).quadraticCurveTo(...P(-9 * b, -0.5), ...P(-4 * b, -4)).lineTo(...P(2.4, -5)).stroke({ width: w * u, color: c, cap: 'round', join: 'round' });
    g.moveTo(...P(-1.6, -4.8)).lineTo(...P(0.4, -4.9)).stroke({ width: 2.9 * u, color: 0x4f7a3f });
    g.circle(...P(3.2, -5), 1.7 * u).fill(skin).stroke(ink(0.6));
  }

  // Shield on the near arm: wooden boards painted in the side's colours, an iron rim and boss.
  if (k.shield) (k.drop ? kite : shield)(g, P, u * b, color, race, ink);
  if (k.shield && k.ragged) {
    // Split boards and a bite out of the rim.
    const [cx, cy] = P(-5.6, 2.2), s = u * b;
    g.poly([cx - 8.8 * s, cy - 4.5 * s, cx - 4.6 * s, cy - 3 * s, cx - 6.4 * s, cy - 7 * s]).fill(0x1b2226).stroke(ink(0.6));
    g.moveTo(cx + 1 * s, cy + 2.6 * s).lineTo(cx + 2.4 * s, cy + 4.6 * s).lineTo(cx + 1.6 * s, cy + 7 * s).stroke({ width: 0.9 * s, color: 0x1b2226 });
  }
}

function mantle(g: Graphics, P: PFn, poly: PolyFn, ink: InkFn, u: number, b: number, kind: NonNullable<Kit['mantle']>, c: number): void {
  if (kind === 'fur') {
    // A pelt with a ragged edge of tufts.
    const edge: [number, number][] = [[-7.6, -6]];
    for (let i = 0; i <= 8; i++) edge.push([(-8.6 + i * 2) * b, (i % 2 ? 0.2 : -2.4) + Math.sin(i) * 0.4]);
    edge.push([7.4, -6]);
    g.poly(poly(edge)).fill(c).stroke(ink(0.8));
    g.beginPath();
    for (let i = 0; i < 7; i++) g.moveTo(...P((-6.8 + i * 2) * b, -4.8)).lineTo(...P((-7 + i * 2.05) * b, -2.6));
    g.stroke({ width: 0.7 * u, color: shade(c, 0.45), alpha: 0.8 });
  } else if (kind === 'cape') {
    // The short cape of a hood, its edge cut in scallops.
    g.moveTo(...P(-7.2 * b, -6)).lineTo(...P(-9 * b, 0));
    for (let i = 0; i < 4; i++) g.quadraticCurveTo(...P((-6.9 + i * 4.2) * b, 2.8), ...P((-4.8 + i * 4.2) * b, 0));
    g.lineTo(...P(6.4 * b, -6)).closePath().fill(c).stroke(ink(0.8));
    g.moveTo(...P(-8.4 * b, -1.4)).lineTo(...P(7.4 * b, -1.4)).stroke({ width: 0.7 * u, color: shade(c, 0.5), alpha: 0.8 });
  } else {
    // Two rows of leaves.
    for (const [row, n, y] of [[0, 5, -2.4], [1, 4, -4.4]])
      for (let i = 0; i < n; i++) {
        const x = (-7 + row * 1.4 + i * 3.2) * b;
        g.moveTo(...P(x - 1.7, y)).quadraticCurveTo(...P(x - 1.6, y + 3), ...P(x, y + 4.4)).quadraticCurveTo(...P(x + 1.6, y + 3), ...P(x + 1.7, y)).closePath()
          .fill(shade(c, (i + row) % 2 ? 0.22 : -0.02)).stroke(ink(0.5));
        g.moveTo(...P(x, y + 0.6)).lineTo(...P(x, y + 3.4)).stroke({ width: 0.4 * u, color: shade(c, -0.4) });
      }
    g.poly(poly([[-7 * b, -6], [6.6 * b, -6], [6.8 * b, -4], [-7.4 * b, -4]])).fill(shade(c, -0.15)).stroke(ink(0.5));
  }
}

export type PFn = (x: number, y: number) => [number, number];
export type PolyFn = (pts: [number, number][]) => number[];
export type InkFn = (w?: number) => { width: number; color: number; alpha: number; join: 'round' };

function helmet(g: Graphics, P: PFn, poly: PolyFn, ink: InkFn, u: number, k: Kit, color: number, race: Race): void {
  if (k.helmet && HELMETS[k.helmet]) return HELMETS[k.helmet](g, P, poly, ink, u, k, color);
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
    case 'winged':
    case 'antlers':
      // A slim crown on loose hair, with antlers for a lord or a leaf-gem and feathers for his archers.
      g.poly(poly([[-5.2, -10.6], [-4.4, -14.6], [0.6, -16.8], [5.2, -14.6], [6, -11.6], [2.6, -13], [-1, -12]])).fill(k.hair ?? 0xe8cf86).stroke(ink(0.7));
      if (k.helmet === 'antlers') {
        g.moveTo(...P(-5, -12)).lineTo(...P(6, -12.4)).stroke({ width: 1.8 * u, color: GOLD });
        for (const [w, c] of [[2.4, INK], [1.4, 0xf2e6c4]]) {
          g.beginPath();
          for (const q of [-1, 1]) {
            g.moveTo(...P(0.6 + 3 * q, -13)).quadraticCurveTo(...P(0.6 + 7 * q, -16), ...P(0.6 + 6 * q, -23.5));
            g.moveTo(...P(0.6 + 5.6 * q, -16.6)).lineTo(...P(0.6 + 9.4 * q, -20));
            g.moveTo(...P(0.6 + 6.2 * q, -19)).lineTo(...P(0.6 + 3.2 * q, -22));
          }
          g.stroke({ width: w * u, color: c, cap: 'round' });
        }
        g.circle(...P(5, -12.4), 1.2 * u).fill(0x4ad0c0).stroke(ink(0.4));
      } else {
        g.moveTo(...P(-4.8, -11.6)).lineTo(...P(5.9, -12)).stroke({ width: 1.3 * u, color: 0x6fa04a });
        for (const [x, y, c] of [[-8.4, -21, 0xffffff], [-4.6, -22.6, 0x9ad06a]] as const)
          g.poly(poly([[-3.4, -11.8], [x - 0.8, y + 4], [x, y], [x + 2.2, y + 4]])).fill(c).stroke(ink(0.6));
        g.poly(poly([[-4.8, -12.2], [-3, -13.8], [-1.4, -12], [-3, -10.4]])).fill(GOLD).stroke(ink(0.4));
      }
      break;
    case 'straw': {
      // A broad straw hat, frayed at the brim.
      const straw = 0xd8b458;
      g.poly(poly(smooth([[-4.8, -11], [-3.6, -16.4], [1, -17.4], [4.8, -16], [5.8, -11]], 1))).fill(straw).stroke(ink(0.8));
      g.poly(poly(smooth([[-10, -9.6], [-5, -12.4], [6, -12.6], [11, -10.4], [6, -10], [-5, -9.4]], 1))).fill(shade(straw, 0.1)).stroke(ink(0.8));
      g.moveTo(...P(-4.6, -12.6)).lineTo(...P(5.4, -13)).stroke({ width: 1.5 * u, color });
      g.beginPath();
      for (const x of [-7, -4, -1, 2, 5, 8]) g.moveTo(...P(x, -11.6)).lineTo(...P(x + (x > 0 ? 0.8 : -0.8), -10));
      g.stroke({ width: 0.5 * u, color: shade(straw, -0.35) });
      break;
    }
    case 'hood':
      // The hood's tail hangs behind.
      g.poly(poly([[-3, -16], [-9, -14], [-11.4, -6.6], [-9.4, -6.4], [-7, -11], [-5, -10]])).fill(shade(k.tunic, -0.35)).stroke(ink(0.7));
      g.poly(poly([[-6.6, -6], [-6.4, -13.6], [0.6, -17.2], [6.8, -13.2], [6.6, -10.8], [3.6, -13], [-1.8, -12.4], [-3.8, -6]])).fill(shade(k.tunic, -0.22)).stroke(ink(0.9));
      g.moveTo(...P(-4.4, -15)).quadraticCurveTo(...P(-7, -10), ...P(-5.5, -6)).stroke({ width: 0.8 * u, color: 0xffffff, alpha: 0.2 });
      g.moveTo(...P(-3.2, -6.4)).quadraticCurveTo(...P(-1.4, -12), ...P(3.6, -12.6)).lineTo(...P(6.5, -10.8)).stroke({ width: 0.9 * u, color: shade(k.tunic, 0.12) });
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
    case 'kerchief':
      // A linen kerchief with an embroidered edge, tied at the nape.
      g.poly(poly(smooth([[-6.4, -6.4], [-6.6, -12.4], [-2.4, -16.4], [2.8, -16], [5.4, -13], [1.4, -13.6], [-2.4, -11.6], [-3.6, -7]]))).fill(CREAM).stroke(ink(0.8));
      g.moveTo(...P(5, -13)).quadraticCurveTo(...P(0.6, -14.2), ...P(-2.8, -11.4)).stroke({ width: 0.9 * u, color });
      g.poly(poly([[-6, -7], [-9.6, -4.6], [-8, -3], [-5, -5.4]])).fill(CREAM).stroke(ink(0.6));
      break;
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

/** A tall almond shield, painted with a sun, an iron rim about it. */
function kite(g: Graphics, P: PFn, s: number, color: number, _race: Race, ink: InkFn): void {
  const [cx, cy] = P(-5.6, 2);
  const drop = (k: number) => g.moveTo(cx, cy + 12.4 * s * k).bezierCurveTo(cx - 4.2 * s * k, cy + 7 * s * k, cx - 7.4 * s * k, cy + 1 * s, cx - 6.8 * s * k, cy - 4 * s * k)
    .bezierCurveTo(cx - 6 * s * k, cy - 9 * s * k, cx + 6 * s * k, cy - 9 * s * k, cx + 6.8 * s * k, cy - 4 * s * k).bezierCurveTo(cx + 7.4 * s * k, cy + 1 * s, cx + 4.2 * s * k, cy + 7 * s * k, cx, cy + 12.4 * s * k).closePath();
  drop(1.1).fill(IRON).stroke(ink(0.9));
  drop(0.97).fill(color);
  g.beginPath();
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; g.moveTo(cx + Math.cos(a) * 2.6 * s, cy - 2 * s + Math.sin(a) * 2.6 * s).lineTo(cx + Math.cos(a) * 5 * s, cy - 2 * s + Math.sin(a) * 5 * s); }
  g.stroke({ width: 1.1 * s, color: CREAM, cap: 'round' });
  g.moveTo(cx, cy + 4 * s).lineTo(cx, cy + 10 * s).stroke({ width: 1.1 * s, color: CREAM, cap: 'round' });
  g.moveTo(cx - 5.6 * s, cy - 4 * s).quadraticCurveTo(cx - 5.4 * s, cy + 3 * s, cx - 1.6 * s, cy + 9 * s).stroke({ width: 1.2 * s, color: 0xffffff, alpha: 0.22 });
  g.circle(cx, cy - 2 * s, 2.3 * s).fill(STEEL).stroke(ink(0.6));
  g.circle(cx - 0.7 * s, cy - 2.7 * s, 0.8 * s).fill({ color: 0xffffff, alpha: 0.8 });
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
    case 'lance': {
      // Held upright, leaning forward, a swallow-tailed pennon streaming from under its head.
      const at = (t: number): [number, number] => [wx - 2.6 + 10.4 * t, wy + 8 - 28.5 * t];
      const [x1, y1] = at(0.92);
      g.poly(poly([at(0.9), [x1 - 5.4, y1 + 0.6], [x1 - 10.6, y1 - 0.8], [x1 - 8, y1 + 2.6], [x1 - 11.4, y1 + 5.4], [x1 - 6.4, y1 + 5.2], at(0.73)])).fill(color).stroke(ink(0.7));
      g.moveTo(...P(x1 - 1.4, y1 + 2.6)).quadraticCurveTo(...P(x1 - 4.6, y1 + 3.4), ...P(x1 - 7.6, y1 + 2.4)).stroke({ width: 1.1 * u, color: CREAM });
      g.moveTo(...P(...at(0))).lineTo(...P(...at(0.94))).stroke({ width: 2.5 * u, color: INK, cap: 'round' });
      g.moveTo(...P(...at(0))).lineTo(...P(...at(0.94))).stroke({ width: 1.5 * u, color: WOOD, cap: 'round' });
      g.moveTo(...P(...at(0.2))).lineTo(...P(...at(0.24))).stroke({ width: 2.6 * u, color: GOLD });
      g.poly(poly([[x1 - 1.2, y1 + 0.4], [x1 - 0.6, y1 - 3.4], [x1 + 2.6, y1 - 7.2], [x1 + 2.9, y1 - 2.2], [x1 + 1.1, y1 + 1]])).fill(STEEL).stroke(ink(0.7));
      g.moveTo(...P(x1 + 0.2, y1)).lineTo(...P(x1 + 2.2, y1 - 5.8)).stroke({ width: 0.6 * u, color: 0xffffff, alpha: 0.85 });
      break;
    }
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
    case 'elfbow': {
      // A tall pale bow with curled tips, drawn full; the arrow is tipped with light.
      const curve = () => g.moveTo(...P(wx - 1.5, wy - 18)).quadraticCurveTo(...P(wx - 4.6, wy - 16.4), ...P(wx - 1.2, wy - 11.6)).quadraticCurveTo(...P(wx + 2.6, wy - 5.5), ...P(wx + 0.6, wy))
        .quadraticCurveTo(...P(wx + 2.6, wy + 5.5), ...P(wx - 1.2, wy + 11.6)).quadraticCurveTo(...P(wx - 4.6, wy + 16.4), ...P(wx - 1.5, wy + 18));
      g.moveTo(...P(wx - 3, wy - 16)).lineTo(...P(3.6, wy - 1)).lineTo(...P(wx - 3, wy + 16)).stroke({ width: 0.6 * u, color: 0xffffff, alpha: 0.95 });
      curve().stroke({ width: 3.2 * u, color: INK, cap: 'round', join: 'round' });
      curve().stroke({ width: 2 * u, color: 0xf1e6c0, cap: 'round', join: 'round' });
      for (const d of [-9, 9]) g.circle(...P(wx + 0.3, wy + d), 1 * u).fill(GOLD);
      g.moveTo(...P(3.6, wy - 1)).lineTo(...P(wx + 7, wy - 1)).stroke({ width: 1.2 * u, color: 0x6b4423 });
      g.circle(...P(wx + 8, wy - 1), 2.8 * u).fill({ color: 0xc8ff9a, alpha: 0.35 });
      g.poly(poly([[wx + 6.4, wy - 2.8], [wx + 10.4, wy - 1], [wx + 6.4, wy + 0.8]])).fill(0xeaffd0).stroke(ink(0.4));
      break;
    }
    case 'hammer':
      // A rune-hammer, square-headed and bound with gold.
      g.moveTo(...P(wx - 1, wy + 8)).lineTo(...P(wx + 2, wy - 13)).stroke({ width: 3 * u, color: INK, cap: 'round' });
      g.moveTo(...P(wx - 1, wy + 8)).lineTo(...P(wx + 2, wy - 13)).stroke({ width: 1.9 * u, color: WOOD, cap: 'round' });
      g.poly(poly([[wx - 5, wy - 20], [wx + 9, wy - 18], [wx + 8, wy - 10], [wx - 6, wy - 12]])).fill(0x9aa2ad).stroke(ink(0.9));
      g.poly(poly([[wx - 5, wy - 20], [wx + 9, wy - 18], [wx + 8.7, wy - 16], [wx - 5.2, wy - 18]])).fill({ color: 0xffffff, alpha: 0.45 });
      for (const x of [-4.8, 6.6]) g.poly(poly([[wx + x, wy - 19.8 + (x > 0 ? 1.6 : 0)], [wx + x + 2, wy - 19.5 + (x > 0 ? 1.6 : 0)], [wx + x + 1, wy - 11.6 + (x > 0 ? 1.6 : 0)], [wx + x - 1, wy - 11.9 + (x > 0 ? 1.6 : 0)]])).fill(GOLD).stroke(ink(0.4));
      g.moveTo(...P(wx + 0.6, wy - 12.6)).lineTo(...P(wx + 1.4, wy - 17.6)).lineTo(...P(wx + 4, wy - 15.6)).lineTo(...P(wx + 1.2, wy - 14.6)).stroke({ width: 0.8 * u, color: 0x7fe0ff });
      break;
    case 'maul':
      // A boulder lashed to a tree trunk, rimed with ice.
      g.moveTo(...P(wx - 1, wy + 9)).lineTo(...P(wx + 2.6, wy - 13)).stroke({ width: 4.4 * u, color: INK, cap: 'round' });
      g.moveTo(...P(wx - 1, wy + 9)).lineTo(...P(wx + 2.6, wy - 13)).stroke({ width: 3 * u, color: 0x6b4c2c, cap: 'round' });
      g.poly(poly([[wx - 3.6, wy - 11], [wx - 4.2, wy - 17], [wx + 0.6, wy - 21], [wx + 6.6, wy - 20], [wx + 9, wy - 14.6], [wx + 6, wy - 9.6]])).fill(0x7d868c).stroke(ink(0.9));
      g.poly(poly([[wx - 4.2, wy - 17], [wx + 0.6, wy - 21], [wx + 6.6, wy - 20], [wx + 3, wy - 17]])).fill(0xd8f2ff);
      for (const x of [-1.6, 1.6, 5]) g.poly(poly([[wx + x, wy - 10.8], [wx + x + 0.9, wy - 6.6], [wx + x + 1.9, wy - 10.4]])).fill(0xbfe8ff).stroke(ink(0.4));
      g.moveTo(...P(wx - 1.4, wy - 10.6)).lineTo(...P(wx + 5.4, wy - 18)).moveTo(...P(wx + 5.4, wy - 10.4)).lineTo(...P(wx - 0.8, wy - 18)).stroke({ width: 0.9 * u, color: 0xb89a6a });
      break;
    case 'staff': {
      // A crooked staff with a glowing stone held in its head.
      g.moveTo(...P(wx - 0.6, wy + 15)).lineTo(...P(wx + 1.4, wy - 17)).stroke({ width: 2.4 * u, color: INK, cap: 'round' });
      g.moveTo(...P(wx - 0.6, wy + 15)).lineTo(...P(wx + 1.4, wy - 17)).stroke({ width: 1.5 * u, color: 0x6b4c2c, cap: 'round' });
      g.moveTo(...P(wx + 1.4, wy - 17)).quadraticCurveTo(...P(wx + 4.5, wy - 21), ...P(wx + 2.2, wy - 22.5)).stroke({ width: 1.4 * u, color: 0x6b4c2c });
      const glow = mix(color, 0xb07cff, 0.6);
      g.circle(...P(wx + 2, wy - 19.6), 4.2 * u).fill({ color: glow, alpha: 0.3 });
      g.circle(...P(wx + 2, wy - 19.6), 2.3 * u).fill(mix(glow, 0xffffff, 0.45)).stroke(ink(0.5));
      g.circle(...P(wx + 1.4, wy - 20.2), 0.7 * u).fill(0xffffff);
      for (const [dx, dy] of [[-3.6, -15], [6.4, -16], [5.2, -24]]) g.star(...P(wx + dx, wy + dy), 4, 1.3 * u, 0.4 * u).fill(mix(glow, 0xffffff, 0.6));
      // Feathers and a bone tied below the head.
      g.poly(poly([[wx + 0.8, wy - 12], [wx + 3.6, wy - 8.4], [wx + 2.4, wy - 7.4]])).fill(0x2a2a30).stroke(ink(0.4));
      g.poly(poly([[wx + 0.8, wy - 12], [wx + 1.6, wy - 7.4], [wx + 0.4, wy - 7]])).fill(CREAM).stroke(ink(0.4));
      break;
    }
    case 'sling':
      g.moveTo(...P(wx, wy)).quadraticCurveTo(...P(wx + 3, wy - 6), ...P(wx + 5, wy - 9)).stroke({ width: 0.8 * u, color: 0xd8c3a0 });
      g.ellipse(...P(wx + 1, wy - 11), 7.4 * u, 2.6 * u).stroke({ width: 0.6 * u, color: 0xffffff, alpha: 0.45 }); // whirling
      g.poly(poly([[wx + 2.6, wy - 9], [wx + 7.6, wy - 10.6], [wx + 6, wy - 7]])).fill(LEATHER).stroke(ink(0.5));
      g.circle(...P(wx + 5, wy - 9.8), 2 * u).fill(0x8f8c86).stroke(ink(0.5));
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
  const blob = (pts: [number, number][], n = 2) => smooth(pts, n).flatMap(([x, y]) => P(x, y));
  const flat = (pts: [number, number][]) => pts.flatMap(([x, y]) => P(x, y));
  const ink = { width: u, color: INK, alpha: 0.85, join: 'round' as const };
  const fur = 0x737983, dark = shade(fur, -0.38), pale = 0xc4c8ce;
  // Far legs in shadow.
  g.poly(blob([[-9, 1], [-3, 3], [-5, 8], [-7, 11], [-4, 15.5], [-8.6, 15.5], [-10, 10]], 1)).fill(dark).stroke(ink);
  g.poly(blob([[8, 2], [13, 0], [14, 8], [17, 14], [19, 15.5], [14, 15.5], [10.6, 9]], 1)).fill(dark).stroke(ink);
  // A brush of a tail with a pale tip.
  g.poly(blob([[-12, -4], [-18, -5], [-24, 1], [-25, 8], [-20, 7], [-16, 2], [-12, 2]])).fill(shade(fur, -0.15)).stroke(ink);
  g.poly(blob([[-22, 2], [-25, 8], [-20, 7], [-19, 4]])).fill(pale);
  // Lean body, deep chest.
  g.poly(blob([[-14, -3], [-8, -6], [1, -5], [8, -10], [14, -7], [13, 3], [7, 8], [0, 4], [-8, 5], [-14, 4]])).fill(fur).stroke(ink);
  g.poly(blob([[13, -3], [13, 3], [7, 8], [1, 4.6], [6, 2]])).fill(pale);
  // Hackles raised along the back.
  const ridge: [number, number][] = [[-12, -3]];
  for (let i = 0; i < 8; i++) ridge.push([-11.6 + i * 2.7, -7.2 - i * 0.62], [-9.6 + i * 2.7, -4.4 - i * 0.45]);
  g.poly(flat([...ridge, [10, -4], [-2, -2]])).fill(dark).stroke({ ...ink, width: 0.6 * u });
  g.beginPath();
  for (const [x, y] of [[-9, 0], [-5, 1.4], [-1, 0], [3, 1.6], [6, -1.4], [9, 1.6]]) g.moveTo(...P(x, y)).lineTo(...P(x - 2, y + 1.6));
  g.stroke({ width: 0.7 * u, color: dark, alpha: 0.7 });
  // Near legs with haunch, hock and paws.
  g.poly(blob([[-15, -1], [-8, -2], [-6, 4], [-10, 8], [-10.6, 11], [-7, 15.6], [-13.4, 15.6], [-14, 10], [-13, 7]], 1)).fill(fur).stroke(ink);
  g.poly(blob([[4, 1], [10, 0], [10, 8], [9.6, 12], [13, 15.6], [6.4, 15.6], [6, 9]], 1)).fill(fur).stroke(ink);
  g.beginPath();
  for (const x of [-10.4, -8.8, 9.4, 11]) g.moveTo(...P(x, 14.4)).lineTo(...P(x + 0.5, 15.6));
  g.stroke({ width: 0.6 * u, color: INK });
  // Head low, ears back, jaws open.
  g.poly(flat([[10, -10], [8, -17], [13.4, -12]])).fill(dark).stroke(ink);
  g.poly(blob([[12, -5], [20, -3.4], [20, -0.6], [14, 0], [10, -2]], 1)).fill(shade(fur, -0.15)).stroke(ink);
  g.poly(flat([[13, -5], [20.4, -4.6], [19, -2.4], [14, -2.4]])).fill(0x8a1a1a);
  g.poly(blob([[7, -10], [12, -14], [17, -11.6], [24, -8.6], [24.4, -5.6], [17, -5], [12, -3], [8, -4]], 1)).fill(fur).stroke(ink);
  g.poly(blob([[16, -7.4], [23.6, -6.6], [24, -5.4], [17, -5], [12, -3], [12, -5]], 1)).fill(pale);
  for (const x of [17, 19.4, 21.6]) g.poly(flat([[x, -5.2], [x + 0.6, -2.8], [x + 1.4, -5.3]])).fill(0xffffff);
  g.poly(flat([[13, -12], [13.6, -18.4], [16.6, -12]])).fill(fur).stroke(ink);
  g.poly(flat([[14, -12.6], [14.1, -16], [15.4, -12.4]])).fill(0x4a3a3e);
  g.moveTo(...P(15, -10.8)).lineTo(...P(18.4, -9.2)).stroke({ width: u, color: INK });
  g.circle(...P(17, -9), 1.1 * u).fill(0xffd84b);
  g.ellipse(...P(24.2, -7.6), 1.3 * u, u).fill(INK);
}

function draugr(g: Graphics, r: number, dir: number): void {
  const u = r / 18;
  // A cold glow behind the dead man.
  g.circle(0, -4 * u, 15 * u).fill({ color: 0x8fe3d0, alpha: 0.1 });
  warrior(g, r, dir, 0x4c5a5e, { helmet: 'nasal', tunic: 0x56656a, shield: true, weapon: 'sword', beard: 0xb4c0c0, hair: 0x9aa4a6, longHair: true, mail: true, cloak: 0x2c383c, ragged: true, skin: 0x86a3a0, trim: 0x7d8a80 }, 'man');
  g.circle(3.4 * u * dir, -10.6 * u, 1.4 * u).fill(0x8fe3d0);
  g.circle(3.4 * u * dir, -10.6 * u, 3 * u).fill({ color: 0x8fe3d0, alpha: 0.3 });
}

function troll(g: Graphics, r: number, dir: number, color: number): void {
  const u = r / 18;
  const P = (x: number, y: number): [number, number] => [x * u * dir, y * u];
  const ink = { width: u, color: INK, alpha: 0.85, join: 'round' as const };
  const hide = 0x6f7a55, dark = shade(hide, -0.25);
  const blob = (pts: [number, number][], n = 2) => smooth(pts, n).flatMap(([x, y]) => P(x, y));
  const flat = (pts: [number, number][]) => pts.flatMap(([x, y]) => P(x, y));
  const light = shade(hide, 0.22), moss = 0x5c8a3a, mane = 0x2f2a20;
  // A tufted cow's tail, then the far arm hanging to the ground.
  g.moveTo(...P(-9, 8)).quadraticCurveTo(...P(-18, 10), ...P(-18, 3)).stroke({ width: 2.4 * u, color: INK, cap: 'round' });
  g.moveTo(...P(-9, 8)).quadraticCurveTo(...P(-18, 10), ...P(-18, 3)).stroke({ width: 1.3 * u, color: dark, cap: 'round' });
  g.poly(blob([[-18, 4], [-20.6, 1], [-18.6, -3], [-16, 1]], 1)).fill(mane).stroke(ink);
  for (const [w, c] of [[6.4, INK], [4.8, dark]]) g.moveTo(...P(-9, -6)).quadraticCurveTo(...P(-15.5, 0), ...P(-13, 8)).stroke({ width: w * u, color: c, cap: 'round' });
  g.poly(blob([[-15.6, 7], [-10.6, 7], [-10, 11], [-12, 13], [-15.4, 12]], 1)).fill(dark).stroke(ink);
  // Short bowed legs with great toes.
  for (const [x, c] of [[-9, dark], [2, hide]]) {
    g.poly(blob([[x, 6], [x + 7, 6], [x + 6.6, 12], [x + 9, 16.4], [x - 1, 16.4], [x - 0.4, 11]], 1)).fill(c).stroke(ink);
    for (const t of [4.4, 6, 7.6]) g.circle(...P(x + t, 15.6), 1 * u).fill(CREAM).stroke({ ...ink, width: 0.4 * u });
  }
  // Hunched back and hanging belly.
  g.poly(blob([[-13, 6], [-14.6, -4], [-10, -13], [-1, -16], [7, -12], [12, -4], [12, 6], [6, 11.6], [-8, 11.6]])).fill(hide).stroke(ink);
  g.poly(blob([[-13, 6], [-14.6, -4], [-10, -13], [-4, -14.6], [-9, -4], [-8, 8]])).fill({ color: 0x000000, alpha: 0.2 });
  g.poly(blob([[-2, 0], [4, -5], [10, -2], [11, 5], [4, 9], [-2, 6]])).fill(light);
  // Moss on the shoulders, warts and scars.
  g.poly(blob([[-12, -8], [-9, -14], [-2, -16.4], [1, -13.4], [-3, -12.4], [-5, -9.6], [-8, -10], [-10, -6]], 1)).fill(moss).stroke({ ...ink, width: 0.5 * u });
  for (const [x, y] of [[-9, -11.4], [-5, -13.4], [-1.6, -14]]) g.circle(...P(x, y), 0.9 * u).fill(shade(moss, 0.4));
  for (const [x, y] of [[-8, -2], [-5, 1], [-10, 2], [0, -7]]) g.circle(...P(x, y), 0.9 * u).fill(dark);
  g.moveTo(...P(3, -1)).lineTo(...P(7, 2)).moveTo(...P(4.6, -1.4)).lineTo(...P(3.8, 0.8)).moveTo(...P(6.4, 0)).lineTo(...P(5.4, 2.2)).stroke({ width: 0.6 * u, color: dark });
  // A loincloth in the side's colour with a ragged hem and a belt hung with a skull.
  g.poly(flat([[-12, 5], [12, 5], [11.6, 10.4], [8.6, 9.4], [6, 12.6], [3, 10.2], [0, 13], [-3, 10.4], [-6, 12.6], [-9, 9.8], [-12, 11]])).fill(color).stroke(ink);
  g.poly(flat([[-12, 5], [-5, 5], [-6, 12.4], [-9, 9.8], [-12, 11]])).fill({ color: 0x000000, alpha: 0.2 });
  g.moveTo(...P(-12.4, 5)).lineTo(...P(12.2, 5)).stroke({ width: 2 * u, color: LEATHER });
  g.circle(...P(1, 6), 2.1 * u).fill(CREAM).stroke({ ...ink, width: 0.6 * u });
  g.rect(...P(1 + (dir < 0 ? 1 : -1), 7), 2 * u, 1.6 * u).fill(CREAM);
  for (const x of [0.2, 1.9]) g.circle(...P(x, 5.9), 0.55 * u).fill(INK);
  // Head thrust forward: ragged mane, a big ear, a long nose, a jaw of tusks.
  g.poly(flat([[1, -7], [-3, -12], [-1.4, -14], [-2.6, -19], [2, -17], [3.4, -22], [6.6, -18.4], [10, -21], [11, -16.6], [6, -12]])).fill(mane).stroke(ink);
  g.poly(blob([[2, -10], [3, -16], [9, -18], [14, -15.4], [15, -10], [14.6, -5], [8, -2.6], [3, -5]])).fill(hide).stroke(ink);
  g.poly(blob([[6, -6], [15, -6.4], [15, -3.4], [10, -1.6], [6, -3]], 1)).fill(shade(hide, 0.1)).stroke({ ...ink, width: 0.8 * u });
  for (const x of [9, 13]) g.poly(flat([[x, -5.4], [x + 0.5, -9.6], [x + 1.7, -5.4]])).fill(CREAM).stroke({ ...ink, width: 0.5 * u });
  g.poly(blob([[12, -13], [16, -13], [21, -9], [21, -6], [17, -6], [13, -8]])).fill(light).stroke(ink);
  g.circle(...P(18.6, -9.6), 0.8 * u).fill(dark);
  g.poly(blob([[5, -12], [-3.4, -14], [-1.4, -8.6], [4, -7.4]], 1)).fill(light).stroke(ink);
  g.moveTo(...P(3, -10)).lineTo(...P(-0.4, -11.6)).stroke({ width: 0.7 * u, color: dark });
  g.circle(...P(0.4, -8), 1.1 * u).stroke({ width: 0.7 * u, color: GOLD });
  g.circle(...P(10.6, -11.8), 1.8 * u).fill({ color: 0xff7a2f, alpha: 0.4 });
  g.circle(...P(10.6, -11.8), 1.1 * u).fill(0xffa040);
  g.moveTo(...P(7.6, -14)).lineTo(...P(13, -13)).stroke({ width: 1.8 * u, color: dark, cap: 'round' });
  // The club arm, in front of everything.
  weapon(g, P, flat, () => ink, u, 'club', 13, 4, color);
  for (const [w, c] of [[6.8, INK], [5.2, hide]]) g.moveTo(...P(4, -4)).quadraticCurveTo(...P(8, 5), ...P(13, 4)).stroke({ width: w * u, color: c, cap: 'round' });
  g.circle(...P(13.4, 4), 3 * u).fill(hide).stroke(ink);
  g.beginPath();
  for (const y of [2.6, 4, 5.4]) g.moveTo(...P(13.6, y)).lineTo(...P(16, y));
  g.stroke({ width: 0.7 * u, color: dark });
}

export function wyrm(g: Graphics, r: number, dir: number): void {
  const u = r / 18;
  const P = (x: number, y: number): [number, number] => [x * u * dir, y * u];
  const ink = { width: u, color: 0x2a0a06, alpha: 0.9, join: 'round' as const };
  const scale = 0x9c2a1f, belly = 0xd9a930;
  const flat = (pts: [number, number][]) => pts.flatMap(([x, y]) => P(x, y));
  const blob = (pts: [number, number][], n = 1) => smooth(pts, n).flatMap(([x, y]) => P(x, y));
  // Two wings: fingers of bone with skin hung between them.
  const wing = (ox: number, oy: number, c: number) => {
    const tips: [number, number][] = [[-15, -25], [-23, -17], [-24, -7], [-17, 0]];
    g.moveTo(...P(-1 + ox, -1 + oy)).lineTo(...P(-6 + ox, -17 + oy)).lineTo(...P(tips[0][0] + ox, tips[0][1] + oy));
    for (let i = 1; i < 4; i++) {
      const [x0, y0] = tips[i - 1], [x1, y1] = tips[i];
      g.quadraticCurveTo(...P((x0 + x1) / 2 * 0.74 + ox - 1, (y0 + y1) / 2 * 0.86 + oy), ...P(x1 + ox, y1 + oy));
    }
    g.quadraticCurveTo(...P(-8 + ox, -1 + oy), ...P(-1 + ox, -1 + oy)).fill(c).stroke(ink);
    g.beginPath();
    for (const [x, y] of tips) g.moveTo(...P(-6 + ox, -17 + oy)).lineTo(...P(x + ox, y + oy));
    g.stroke({ width: 0.9 * u, color: 0x2a0a06, alpha: 0.7 });
    for (const [w, k] of [[2.8, 0x2a0a06], [1.6, scale]]) g.moveTo(...P(-1 + ox, -1 + oy)).lineTo(...P(-6 + ox, -17 + oy)).stroke({ width: w * u, color: k, cap: 'round' });
    g.poly(flat([[-7 + ox, -16 + oy], [-5.6 + ox, -21 + oy], [-4.8 + ox, -16.4 + oy]])).fill(CREAM).stroke({ ...ink, width: 0.5 * u });
  };
  wing(5, 1, shade(scale, -0.5));
  // Coiled body and tail, with a pale belly.
  const coil = () => g.moveTo(...P(-15, 13)).quadraticCurveTo(...P(-19, 1), ...P(-6, 4)).quadraticCurveTo(...P(5, 8), ...P(6, -4));
  g.poly(flat([[-13, 10], [-6, 14.6], [4, 13.6], [9, 15.4], [4, 16.6], [-8, 17.6], [-17, 14]])).fill(shade(scale, -0.2)).stroke(ink); // tail under the coil
  g.poly(flat([[8, 13.6], [15, 13], [11, 18.4]])).fill(belly).stroke(ink);
  coil().stroke({ width: 10.4 * u, color: 0x2a0a06, cap: 'round' });
  coil().stroke({ width: 9 * u, color: scale, cap: 'round' });
  coil().stroke({ width: 3 * u, color: belly, alpha: 0.85 });
  // Belly plates across, scales along the back, a row of spines on the outer side.
  const at = (a: number[], c: number[], e: number[], t: number) => {
    const m = 1 - t;
    const x = m * m * a[0] + 2 * m * t * c[0] + t * t * e[0], y = m * m * a[1] + 2 * m * t * c[1] + t * t * e[1];
    const dx = m * (c[0] - a[0]) + t * (e[0] - c[0]), dy = m * (c[1] - a[1]) + t * (e[1] - c[1]), l = Math.hypot(dx, dy);
    return { x, y, nx: dy / l, ny: -dx / l, tx: dx / l, ty: dy / l };
  };
  const pts = [0.1, 0.3, 0.5, 0.7, 0.9].flatMap((t) => [at([-15, 13], [-19, 1], [-6, 4], t), at([-6, 4], [5, 8], [6, -4], t)]);
  for (const q of pts) {
    g.moveTo(...P(q.x - q.nx * 1.5, q.y - q.ny * 1.5)).lineTo(...P(q.x + q.nx * 1.5, q.y + q.ny * 1.5)).stroke({ width: 0.6 * u, color: shade(belly, -0.4) });
    for (const o of [-3, 3]) g.circle(...P(q.x + q.nx * o, q.y + q.ny * o), 0.8 * u).fill({ color: shade(scale, 0.4), alpha: 0.8 });
    g.poly(flat([[q.x + q.nx * 4 - q.tx * 1.5, q.y + q.ny * 4 - q.ty * 1.5], [q.x + q.nx * 8 - q.tx, q.y + q.ny * 8 - q.ty], [q.x + q.nx * 4 + q.tx * 1.5, q.y + q.ny * 4 + q.ty * 1.5]])).fill(belly).stroke({ ...ink, width: 0.6 * u });
  }
  wing(-2, 1, shade(scale, -0.25));
  // A clawed foreleg.
  for (const [w, c] of [[4.6, 0x2a0a06], [3.2, scale]]) g.moveTo(...P(3, 3)).lineTo(...P(9, 7)).lineTo(...P(10, 13)).stroke({ width: w * u, color: c, cap: 'round', join: 'round' });
  for (const x of [8.4, 10.4, 12.4]) g.poly(flat([[x - 0.6, 13], [x + 1.4, 17], [x + 1.4, 13]])).fill(CREAM).stroke({ ...ink, width: 0.5 * u });
  // Head: frill, horns, open jaws, a burning eye and fire.
  g.poly(flat([[19, -7], [25, -13], [25, -9.6], [31, -10], [27, -6.4], [30, -2], [24.4, -3.6], [18, -4]])).fill({ color: 0xff7a1f, alpha: 0.9 });
  g.poly(flat([[18.6, -6.6], [23.6, -9.4], [23.6, -7], [26.6, -6.2], [23, -4.8], [18, -4.8]])).fill({ color: 0xffe27a, alpha: 0.95 });
  g.poly(flat([[5, -6], [-1, -10], [4, -9.6], [1, -15], [6.6, -11.6]])).fill(shade(scale, -0.3)).stroke(ink);
  g.poly(blob([[8, -5], [18, -3.6], [18.4, -1.8], [11, -0.6], [5, -2]])).fill(shade(scale, -0.18)).stroke(ink);
  g.poly(blob([[2, -4], [3, -11], [9, -14.6], [14, -12], [20.6, -10.6], [21, -7.4], [15, -6], [9, -3]])).fill(scale).stroke(ink);
  for (const x of [12.4, 15, 17.6]) {
    g.poly(flat([[x, -6.6], [x + 0.8, -3.8], [x + 1.6, -6.8]])).fill(CREAM);
    g.poly(flat([[x - 0.4, -2.6], [x + 0.4, -4.8], [x + 1.2, -2.6]])).fill(CREAM);
  }
  for (const [x, y] of [[7, -13], [10, -14]]) {
    g.moveTo(...P(x - 1.4, y)).quadraticCurveTo(...P(x - 4, y - 5), ...P(x - 9, y - 6)).quadraticCurveTo(...P(x - 3, y - 7), ...P(x + 1.4, y)).fill(CREAM).stroke({ ...ink, width: 0.7 * u });
  }
  g.circle(...P(12, -10.4), 1.6 * u).fill(0xffd34d).stroke({ ...ink, width: 0.5 * u });
  g.ellipse(...P(12.2, -10.4), 0.5 * u, 1.3 * u).fill(INK);
  g.moveTo(...P(9.6, -12.6)).lineTo(...P(14.4, -11.6)).stroke({ width: 1.2 * u, color: shade(scale, -0.5) });
  g.circle(...P(19, -9.4), 0.7 * u).fill(0x2a0a06);
}

/** The helpers every beast is drawn with. */
function beast(r: number, dir: number) {
  const u = r / 18;
  const P = (x: number, y: number): [number, number] => [x * u * dir, y * u];
  return {
    u, P,
    blob: (pts: [number, number][], n = 2) => smooth(pts, n).flatMap(([x, y]) => P(x, y)),
    flat: (pts: [number, number][]) => pts.flatMap(([x, y]) => P(x, y)),
    ink: { width: u, color: INK, alpha: 0.85, join: 'round' as const },
  };
}

/** A spider as big as a calf: eight arched legs, a banded belly, a cluster of red eyes. */
function spider(g: Graphics, r: number, dir: number): void {
  const { u, P, blob, flat, ink } = beast(r, dir);
  const hide = 0x5d4c42, dark = shade(hide, -0.45), band = 0xe09a4a;
  // Legs: the far four in shadow, then the near four, fanned out thin about the body.
  const legs = (tone: number, far: boolean) => {
    const o = far ? -3 : 0;
    for (const [hx, kx, ky, fx, fy] of [[-1, -17, -13, -25, 13], [1, -9, -19, -14, 15.6], [6, 15, -18, 15, 15.6], [8, 21, -10, 26, 13]] as const) {
      const leg = () => g.moveTo(...P(hx, 0)).lineTo(...P(kx + (far ? 3 : 0), ky + o)).lineTo(...P(fx + (far ? 5 : 0), fy + o));
      leg().stroke({ width: 2.7 * u, color: INK, cap: 'round', join: 'round' });
      leg().stroke({ width: 1.5 * u, color: tone, cap: 'round', join: 'round' });
      g.circle(...P(kx + (far ? 3 : 0), ky + o), 1.3 * u).fill(band);
    }
  };
  legs(dark, true);
  // A fat belly with pale chevrons and bristles.
  g.poly(blob([[-1, -3], [-6, -12], [-15, -13], [-21, -5], [-19, 4], [-11, 8], [-3, 5]])).fill(hide).stroke(ink);
  for (let k = 0; k < 4; k++) g.poly(flat([[-6 - k * 3.4, -9 + k], [-8.4 - k * 3.2, -2 + k * 0.4], [-7 - k * 3.4, 3.6 - k * 0.5], [-9.6 - k * 3.2, -2 + k * 0.4]])).stroke({ width: 1.4 * u, color: band, alpha: 0.95 });
  g.beginPath();
  for (const [x, y] of [[-8, -12.6], [-12, -13.4], [-16, -11.8], [-19.6, -8]]) g.moveTo(...P(x, y)).lineTo(...P(x - 1.6, y - 2.8));
  g.stroke({ width: 0.7 * u, color: dark });
  // Head and fangs, wet with venom.
  g.poly(blob([[-3, -4], [3, -8], [10, -6], [13, 0], [9, 5], [0, 5]])).fill(shade(hide, 0.12)).stroke(ink);
  for (const x of [9.2, 12]) {
    g.poly(flat([[x - 1.4, 3], [x + 1.6, 2.4], [x + 0.6, 9.6]])).fill(0xd9cdb4).stroke({ ...ink, width: 0.7 * u });
    g.circle(...P(x + 0.6, 11), 0.9 * u).fill(0x9be05a);
  }
  for (const [x, y, k] of [[10.4, -2.4, 1.7], [7, -3.6, 1.4], [11.8, 0.6, 1.1], [8, 0, 1.1], [5, -5, 0.9], [9.4, -5, 0.9]]) {
    g.circle(...P(x, y), k * u).fill(0xd62a1e).stroke({ ...ink, width: 0.5 * u });
    g.circle(...P(x + 0.4, y - 0.4), k * 0.35 * u).fill(0xffd9c8);
  }
  legs(shade(hide, 0.25), false);
}

/** A cave bear, scarred and grey about the muzzle, roaring with a paw lifted. */
export function bear(g: Graphics, r: number, dir: number): void {
  const { u, P, blob, flat, ink } = beast(r, dir);
  const fur = 0x5e4028, dark = shade(fur, -0.38), pale = 0x9b7a55;
  // Far legs.
  g.poly(blob([[-11, 2], [-5, 3], [-5, 10], [-3.6, 15.6], [-11, 15.6], [-12, 9]], 1)).fill(dark).stroke(ink);
  g.poly(blob([[6, 2], [12, 2], [12.6, 9], [14.4, 15.6], [7, 15.6], [6.4, 9]], 1)).fill(dark).stroke(ink);
  // A great body, high in the shoulder.
  g.poly(blob([[-18, 0], [-16, -9], [-7, -11], [2, -15], [10, -12], [13, -3], [10, 6], [0, 8], [-12, 8], [-18, 6]])).fill(fur).stroke(ink);
  g.poly(blob([[-14, 4], [-4, 5], [6, 4], [2, 7.8], [-11, 7.8]], 1)).fill(shade(fur, -0.18));
  g.circle(...P(-18, -1.4), 1.8 * u).fill(dark);
  // Tufts of fur.
  g.beginPath();
  for (const [x, y] of [[-14, -4], [-10, -7], [-10, -1], [-5, -5], [-3, 0], [1, -9], [3, -3], [6, -8], [-14, 2]]) g.moveTo(...P(x, y)).lineTo(...P(x - 1.8, y + 2.6));
  g.stroke({ width: 0.9 * u, color: dark, alpha: 0.75 });
  // Near hind leg.
  g.poly(blob([[-18, 1], [-9, 1], [-8, 8], [-9.4, 11], [-6.6, 15.8], [-15.6, 15.8], [-17.6, 9]], 1)).fill(shade(fur, 0.08)).stroke(ink);
  // The lifted paw.
  g.poly(blob([[4, 0], [10, -3], [17, 1], [22, 2], [22.6, 6.4], [16, 7], [8, 8]], 1)).fill(shade(fur, 0.08)).stroke(ink);
  for (const y of [2.4, 4, 5.6]) g.poly(flat([[22, y - 0.7], [26, y + 1], [22, y + 0.8]])).fill(0xf0e6cc).stroke({ ...ink, width: 0.5 * u });
  for (const x of [-14.6, -12, -9.4]) g.poly(flat([[x, 15], [x + 1.2, 17], [x + 1.8, 15]])).fill(0xf0e6cc);
  // Head, ears and an open mouth.
  g.circle(...P(8.4, -18.6), 2.6 * u).fill(dark).stroke(ink);
  g.poly(blob([[5, -12], [8, -18.4], [14, -18.6], [18, -15], [17, -7], [10, -5]])).fill(fur).stroke(ink);
  g.circle(...P(12, -19), 2.6 * u).fill(fur).stroke(ink);
  g.circle(...P(12.2, -18.8), 1.2 * u).fill(pale);
  g.poly(flat([[14, -10], [23.4, -11], [21, -5], [14.6, -5.4]])).fill(0x8a1a1a).stroke(ink);
  g.poly(blob([[14, -15.6], [20, -15], [25, -13], [24.4, -10.4], [16, -10]], 1)).fill(pale).stroke(ink);
  g.poly(blob([[13, -7], [18, -5.8], [21.6, -5.6], [18.6, -3], [13, -4]], 1)).fill(pale).stroke(ink);
  for (const x of [18, 21.4]) g.poly(flat([[x, -10.6], [x + 0.9, -7.4], [x + 1.8, -10.8]])).fill(0xffffff);
  g.poly(flat([[18.6, -5.8], [19.4, -8.2], [20.2, -5.8]])).fill(0xffffff);
  g.ellipse(...P(24.4, -12.6), 1.7 * u, 1.3 * u).fill(INK);
  g.circle(...P(15.6, -14), 1.1 * u).fill(0xffc23a);
  // An old scar over the eye.
  g.moveTo(...P(13.2, -17)).lineTo(...P(16.8, -11.6)).stroke({ width: 0.9 * u, color: 0xd99a86 });
}

/** A mountain giant: a crag of a man with moss on his shoulders and an uprooted pine for a club. */
function giant(g: Graphics, r: number, dir: number): void {
  const { u, P, blob, flat, ink } = beast(r, dir);
  const skin = 0x8b9098, dark = shade(skin, -0.35), hide = 0x6a4a2c, moss = 0x5f7d3a;
  // The pine, roots up, held behind.
  g.poly(flat([[12, 8], [15, 8], [19.6, -20], [16.4, -20.4]])).fill(0x6b4726).stroke(ink);
  g.beginPath();
  for (const [x, y] of [[13.6, -24.4], [17, -26], [21, -25], [23.4, -21.4]]) g.moveTo(...P(18, -19)).lineTo(...P(x, y));
  g.stroke({ width: 1.6 * u, color: 0x4f3419, cap: 'round' });
  for (let k = 0; k < 3; k++) g.poly(flat([[13.4 - k * 0.3, 6 + k * 2.6], [8.6 - k * 0.7, 10.4 + k * 2.6], [18 + k * 0.4, 10.4 + k * 2.6]])).fill(0x365c33).stroke({ ...ink, width: 0.6 * u });
  // Legs like boulders.
  for (const x of [-9, 2]) {
    g.poly(blob([[x, 4], [x + 7, 4], [x + 7.6, 11], [x + 9, 16], [x - 1.4, 16], [x - 0.6, 10]], 1)).fill(x < 0 ? dark : skin).stroke(ink);
    for (const k of [1, 3.6, 6]) g.ellipse(...P(x + k + 0.6, 15.2), 1.3 * u, u).fill(shade(skin, 0.25));
  }
  // Barrel of a body, a hide about the loins with a rope belt.
  g.poly(blob([[-12, -9], [-4, -13], [6, -12], [12, -7], [11, 2], [8, 7], [-9, 7], [-12, 1]])).fill(skin).stroke(ink);
  g.poly(blob([[-11, 1], [0, 3], [11, 1], [10, 8], [5, 11], [1, 8], [-4, 11], [-10, 8]], 1)).fill(hide).stroke(ink);
  g.moveTo(...P(-11.4, 1)).quadraticCurveTo(...P(0, 4.4), ...P(11.2, 1)).stroke({ width: 1.8 * u, color: 0xcaa566 });
  // Cracks in the stone of him.
  g.beginPath();
  for (const q of [[[-8, -6], [-5, -4], [-6, -1]], [[4, -8], [6, -5], [3.6, -3]], [[-2, -2], [1, -1], [0, 1]]] as const) { g.moveTo(...P(q[0][0], q[0][1])); for (const [x, y] of q.slice(1)) g.lineTo(...P(x, y)); }
  g.stroke({ width: 0.8 * u, color: dark });
  // Arms: a fist on the near side, a hand about the pine.
  g.poly(blob([[-12, -9], [-7, -9], [-9, -1], [-10, 5], [-16, 6], [-17, 0]])).fill(shade(skin, 0.1)).stroke(ink);
  g.circle(...P(-13.4, 6), 3.8 * u).fill(shade(skin, 0.1)).stroke(ink);
  g.poly(blob([[7, -10], [12, -9], [17, -5], [17.4, -1], [13, -0.4], [8, -4]])).fill(shade(skin, 0.1)).stroke(ink);
  g.circle(...P(15.6, -3.4), 3.2 * u).fill(shade(skin, 0.1)).stroke(ink);
  // Moss on the shoulders.
  g.poly(blob([[-13, -9], [-8, -13], [-3, -12], [-6, -8.6], [-9, -9.4], [-11, -6.6]], 1)).fill(moss);
  g.poly(blob([[5, -12.4], [10, -11], [12.6, -7.4], [8, -9]], 1)).fill(moss);
  // Heavy head: brow, one tusk, a beard like roots.
  g.poly(blob([[-6, -14], [-5, -22], [1, -25], [7, -22], [8.4, -15], [4, -10], [-3, -10]])).fill(skin).stroke(ink);
  g.poly(blob([[-5, -14], [0, -13.4], [7.6, -14.4], [6.6, -8], [3, -3.4], [0, -6], [-3, -4], [-5, -9]], 1)).fill(0x6a5a48).stroke(ink);
  g.poly(flat([[-2, -19.6], [8.6, -19], [8, -17], [-1.6, -17.4]])).fill(dark);
  g.circle(...P(1.4, -16.8), 1.1 * u).fill(0xffd24a);
  g.circle(...P(5.8, -16.6), 1.1 * u).fill(0xffd24a);
  g.poly(blob([[3, -17], [6.4, -14.4], [4.8, -12.8], [2.2, -13.6]], 1)).fill(shade(skin, 0.16)).stroke({ ...ink, width: 0.7 * u });
  g.poly(flat([[5.6, -11.4], [7.4, -11.6], [7.2, -15]])).fill(0xf3ead2).stroke({ ...ink, width: 0.5 * u });
  g.poly(blob([[-5.6, -18], [-6, -24], [0, -27], [6, -25], [3, -23], [-2, -22]], 1)).fill(moss).stroke({ ...ink, width: 0.7 * u });
}

/** A kraken: a mantle rising from the sea, one great eye, and arms on every side. */
function kraken(g: Graphics, r: number, dir: number): void {
  const { u, P, blob, ink } = beast(r, dir);
  const skin = 0x8c3f4e, dark = shade(skin, -0.4), pale = 0xe0a79a;
  g.ellipse(...P(0, 13), 24 * u, 5 * u).fill({ color: 0x1d4568, alpha: 0.6 });
  const arm = (pts: [number, number][], w: number, tone: number) => {
    const line = smooth(pts, 2).slice(0, -3);
    const path = () => { g.moveTo(...P(...line[0])); for (const p of line.slice(1)) g.lineTo(...P(...p)); };
    path(); g.stroke({ width: (w + 1.6) * u, color: INK, cap: 'round', join: 'round' });
    path(); g.stroke({ width: w * u, color: tone, cap: 'round', join: 'round' });
    line.forEach(([x, y], i) => { if (i % 3 === 1) g.circle(...P(x + 0.7, y + 0.5), w * 0.23 * u).fill(pale); });
  };
  // Far arms.
  arm([[-6, 12], [-14, 4], [-15, -8], [-9, -14], [-10, -8], [-8, 0]], 3.4, dark);
  arm([[6, 12], [15, 5], [19, -6], [15, -14], [14, -8], [12, 2]], 3.4, dark);
  // The mantle, spotted, with fins.
  g.poly(blob([[-6, -12], [-12, -20], [-3, -21]], 1)).fill(dark).stroke(ink);
  g.poly(blob([[5, -13], [11, -21], [2, -21]], 1)).fill(dark).stroke(ink);
  g.poly(blob([[-9, 12], [-10, 2], [-7, -10], [0, -24], [7, -10], [10, 2], [9, 12]])).fill(skin).stroke(ink);
  for (const [x, y, k] of [[-3, -12, 1.4], [2, -15, 1], [-5, -5, 1.2], [4, -8, 1.3], [0, -18, 0.9], [-6, 4, 1.1]]) g.circle(...P(x, y), k * u).fill({ color: shade(skin, 0.35), alpha: 0.8 });
  // The eye.
  g.ellipse(...P(3, 1.6), 5 * u, 4.2 * u).fill(0xf6dc6a).stroke(ink);
  g.ellipse(...P(3.8, 1.6), 1.5 * u, 3.4 * u).fill(INK);
  g.circle(...P(5, 0), 0.8 * u).fill(0xffffff);
  g.moveTo(...P(-2.4, -2)).quadraticCurveTo(...P(3, -5), ...P(8.4, -1.6)).stroke({ width: 1.8 * u, color: dark, cap: 'round' });
  // Near arms, curling over the water.
  arm([[-8, 13], [-17, 12], [-24, 5], [-22, -3], [-18, 0], [-19, 4]], 4, skin);
  arm([[8, 13], [16, 13], [23, 6], [24, -3], [19, -2], [20, 3]], 4, skin);
  arm([[0, 14], [6, 9], [12, 11], [14, 16], [10, 17], [8, 14]], 3.6, skin);
  for (const [x, w] of [[-18, 4], [-7, 4.4], [6, 5], [17, 4]]) g.ellipse(...P(x, 14.4), w * u, 1.3 * u).fill({ color: 0xe8f6ff, alpha: 0.75 });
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
    // A fin along each coil, scales, and foam where it breaks the water.
    const m = (x0 + x1) / 2;
    g.poly([...P(m - 3.4, 5.4), ...P(m - 3.2, 1.6), ...P(m - 1.2, 3.2), ...P(m, -1.2), ...P(m + 1.2, 3.2), ...P(m + 3.2, 1.6), ...P(m + 3.4, 5.4), ...P(m, 4.2)]).fill(belly).stroke({ ...ink, width: 0.6 * u });
    for (const [dx, dy] of [[-3, 9], [-1.8, 7], [1.8, 7], [3, 9]]) g.circle(...P(m + dx, dy), 0.6 * u).fill({ color: shade(scale, 0.5), alpha: 0.8 });
    for (const x of [x0, x1]) g.ellipse(...P(x, 13.8), 3.8 * u, 1.3 * u).fill({ color: 0xe8f6ff, alpha: 0.75 });
  }
  // Neck rising from the last coil, and the head.
  const neck = () => g.moveTo(...P(12, 12)).quadraticCurveTo(...P(16, -2), ...P(10, -12));
  neck().stroke({ width: 6.4 * u, color: 0x0c2418, cap: 'round' });
  neck().stroke({ width: 5 * u, color: scale, cap: 'round' });
  g.beginPath();
  for (const [x, y] of [[14.4, 5], [14.6, 1], [14, -3], [12.6, -7]]) g.moveTo(...P(x - 1.4, y + 0.6)).lineTo(...P(x + 1.6, y));
  g.stroke({ width: 0.9 * u, color: belly, alpha: 0.75 });
  const flat = (q: [number, number][]) => q.flatMap(([x, y]) => P(x, y));
  // Mane of fins down the neck, a frill, then the head with its jaws apart.
  for (const [x, y] of [[11.4, 3], [11.4, -2], [9.6, -7]]) g.poly(flat([[x, y + 2.4], [x - 5, y - 2], [x - 0.4, y - 2]])).fill(belly).stroke({ ...ink, width: 0.6 * u });
  g.poly(flat([[8, -9], [1, -10], [4.4, -13], [0, -18], [6, -17], [6, -23], [11.4, -16]])).fill(shade(belly, -0.12)).stroke(ink);
  g.moveTo(...P(9, -12)).lineTo(...P(2, -10.4)).moveTo(...P(9, -13)).lineTo(...P(1.4, -17)).moveTo(...P(10, -14)).lineTo(...P(6.4, -21)).stroke({ width: 0.6 * u, color: 0x0c2418, alpha: 0.6 });
  g.poly(smooth([[10, -11], [20, -8.4], [20.6, -6], [14, -5.4], [8, -8]], 1).flatMap(([x, y]) => P(x, y))).fill(shade(scale, -0.25)).stroke(ink); // jaw
  g.moveTo(...P(15, -9)).quadraticCurveTo(...P(20, -9.4), ...P(22.6, -7.6)).stroke({ width: 0.9 * u, color: 0xd0405a, cap: 'round' }); // tongue
  g.poly(smooth([[6, -11], [8, -17], [13, -18.6], [21, -16], [22.4, -12.4], [15, -11.2], [10, -8.6]], 1).flatMap(([x, y]) => P(x, y))).fill(scale).stroke(ink);
  for (const x of [14.4, 16.8, 19.2]) g.poly(flat([[x, -11.8], [x + 0.7, -9], [x + 1.5, -12]])).fill(CREAM);
  g.circle(...P(20.4, -14.4), 0.6 * u).fill(0x0c2418);
  g.circle(...P(14, -14.8), 1.6 * u).fill(0xffd34d).stroke({ ...ink, width: 0.5 * u });
  g.ellipse(...P(14.2, -14.8), 0.5 * u, 1.3 * u).fill(0x0c2418);
  // Spray.
  for (const [x, y] of [[-16, 8], [-2, 7], [10, 6], [19, 9]]) g.circle(...P(x, y), 0.9 * u).fill({ color: 0xffffff, alpha: 0.7 });
}

/** The sign on the heroes' banners, for each people. */
export type Device = 'wheel' | 'leaf' | 'peak' | 'hammer' | 'sun' | 'moon' | 'star' | 'tower' | 'flame' | 'cross' | 'harp' | 'chevron';
const DEVICES: Record<Race, Device> = moddable('devices', { man: 'wheel', elf: 'leaf', giant: 'peak', dwarf: 'hammer' });

/** What all heroes have in common, whoever they serve: a swallow-tailed banner on a gilded pole at the back. */
function heroBanner(g: Graphics, r: number, dir: number, color: number, race: Race): void {
  const u = r / 18, P = (x: number, y: number): [number, number] => [x * u * dir, y * u], poly = (pts: [number, number][]) => pts.flatMap(([x, y]) => P(x, y));
  const tiny = r < 7;
  g.moveTo(...P(-6, 8)).lineTo(...P(-9, -25)).stroke({ width: 2.6 * u, color: INK, cap: 'round' });
  g.moveTo(...P(-6, 8)).lineTo(...P(-9, -25)).stroke({ width: 1.3 * u, color: 0xa87a42, cap: 'round' });
  const cloth: [number, number][] = [[-9, -24.5], [-15, -23.4], [-22.5, -25], [-19.4, -19.4], [-21.8, -13.4], [-15, -12.4], [-8, -13.4]];
  g.poly(poly(cloth)).fill(color).stroke({ width: (tiny ? 1.6 : 1) * u, color: INK, join: 'round' });
  if (!tiny) {
    // A golden hem, a fold, and the sign of the people.
    g.moveTo(...P(-9, -23.2)).lineTo(...P(-15, -22.2)).lineTo(...P(-20.8, -23.4)).moveTo(...P(-8.2, -14.7)).lineTo(...P(-15, -13.7)).lineTo(...P(-20.6, -14.6)).stroke({ width: 1.1 * u, color: GOLD });
    g.poly(poly([[-9, -24.5], [-11.4, -24], [-10.4, -13], [-8, -13.4]])).fill({ color: 0x000000, alpha: 0.18 });
    device(g, DEVICES[race], (x, y) => P(x - 14.9, y - 18.1), u, light(color) ? 0x3a2410 : 0xfff4d6);
  }
  g.poly(poly([[-9.2, -29.5], [-7.4, -26.4], [-9, -24.2], [-10.9, -26.2]])).fill(GOLD).stroke({ width: 0.7 * u, color: INK });
}

const light = (c: number) => ((c >> 16) & 255) * 0.3 + ((c >> 8) & 255) * 0.59 + (c & 255) * 0.11 > 150;

/** A device about six units high in one colour. */
function device(g: Graphics, kind: Device, P: PFn, u: number, c: number): void {
  const line = (width = 1) => ({ width: width * u, color: c, cap: 'round' as const, join: 'round' as const });
  const poly = (pts: [number, number][]) => g.poly(pts.flatMap(([x, y]) => P(x, y))).fill(c);
  switch (kind) {
    case 'wheel': g.circle(...P(0, 0), 2.7 * u).stroke(line(0.9)); g.moveTo(...P(-2.7, 0)).lineTo(...P(2.7, 0)).moveTo(...P(0, -2.7)).lineTo(...P(0, 2.7)).stroke(line(0.8)); return;
    case 'leaf': g.moveTo(...P(0, 3)).quadraticCurveTo(...P(-3.4, 0), ...P(0, -3.4)).quadraticCurveTo(...P(3.4, 0), ...P(0, 3)).fill(c); return;
    case 'peak': poly([[-3.6, 2.6], [-1, -2.8], [0.6, 0], [1.6, -1.4], [3.6, 2.6]]); return;
    case 'hammer': poly([[-2.9, -3], [2.9, -3], [2.9, -0.4], [0.7, -0.4], [0.7, 3.1], [-0.7, 3.1], [-0.7, -0.4], [-2.9, -0.4]]); return;
    case 'sun': g.circle(...P(0, 0), 1.5 * u).fill(c); for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4; g.moveTo(...P(Math.cos(a) * 2.2, Math.sin(a) * 2.2)).lineTo(...P(Math.cos(a) * 3.3, Math.sin(a) * 3.3)); } g.stroke(line(0.8)); return;
    case 'moon': g.moveTo(...P(1.6, -3)).quadraticCurveTo(...P(-4.4, -2.4), ...P(-1.6, 1.6)).quadraticCurveTo(...P(0, 3.6), ...P(2.6, 1.8)).quadraticCurveTo(...P(-2.4, 1.2), ...P(1.6, -3)).fill(c); return;
    case 'star': poly(Array.from({ length: 10 }, (_, k): [number, number] => { const a = (k * Math.PI) / 5 - Math.PI / 2, q = k % 2 ? 1.3 : 3.4; return [Math.cos(a) * q, Math.sin(a) * q]; })); return;
    case 'tower': poly([[-2.4, 3], [-1.8, -1.4], [-2.6, -1.4], [-2.6, -3.2], [-1, -3.2], [-1, -2.2], [1, -2.2], [1, -3.2], [2.6, -3.2], [2.6, -1.4], [1.8, -1.4], [2.4, 3]]); return;
    case 'flame': poly([[-2.6, 1.4], [-2.2, -1.4], [-1, 0], [0.2, -3.6], [1.4, -0.6], [2.3, -1.6], [2.6, 1.4], [0, 3.2]]); return;
    case 'cross': g.moveTo(...P(0, -3)).lineTo(...P(0, 3)).moveTo(...P(-2.6, -0.8)).lineTo(...P(2.6, -0.8)).stroke(line(1.4)); return;
    case 'harp': g.moveTo(...P(-2, 3)).lineTo(...P(-2.4, -2.4)).quadraticCurveTo(...P(0, -4), ...P(2.6, -2)).quadraticCurveTo(...P(2.6, 1.6), ...P(-2, 3)).stroke(line(1)); g.moveTo(...P(-0.7, -2.4)).lineTo(...P(-0.7, 2)).moveTo(...P(0.9, -2.2)).lineTo(...P(0.9, 1)).stroke(line(0.5)); return;
    case 'chevron': for (const y of [-1.8, 1.2]) g.moveTo(...P(-2.8, y + 1.6)).lineTo(...P(0, y - 1)).lineTo(...P(2.8, y + 1.6)); g.stroke(line(1.2));
  }
}

/** Draw the figure for `type` in side colour `color`, centred on (x, y), as one of `race`. */
export function drawFigure(g: Graphics, type: UnitType, color: number, r: number, dir: number, x = 0, y = 0, race: Race = 'man', lady = false): void {
  LADY = lady;
  g.save();
  g.translateTransform(x, y);
  if (UNITS[type]?.hero) heroBanner(g, r, dir, color, race);
  figure(g, type, color, r, dir, race);
  g.restore();
  LADY = false;
}

function figure(g: Graphics, type: UnitType, color: number, r: number, dir: number, race: Race): void {
  const own = PAINTERS[type];
  if (own) return own(g, r, dir, color, race);
  const tunic = color;
  const helm: Helmet = race === 'elf' ? 'leaf' : race === 'giant' ? 'hide' : race === 'dwarf' ? 'horns' : 'nasal';
  const hood: Helmet = race === 'giant' ? 'hide' : 'hood';
  const cloak = shade(color, -0.4);
  const homespun = mix(color, 0x8a7050, 0.35);
  switch (type) {
    // The heroes of the four peoples: a jarl, an elf-lord, a jotun and a dwarf thane.
    case 'hero': return warrior(g, r, dir, color, { helmet: 'crown', tunic, shield: true, weapon: 'sword', beard: 0xb5651d, bulk: 1.1, mail: true, cloak, trim: GOLD, mantle: 'fur', mantleColor: 0x8a7a66, scabbard: true }, race);
    case 'elfLord': return warrior(g, r * 1.04, dir, color, { helmet: 'antlers', tunic, weapon: 'elfbow', aiming: true, quiver: true, mail: true, plate: 0xe0c878, longHair: true, hair: 0xf0dc9c, cloak: shade(color, -0.25), trim: GOLD, mantle: 'leaves', mantleColor: shade(color, -0.1) }, 'elf');
    case 'jotun': return warrior(g, r * 1.14, dir, color, { helmet: 'hide', tunic, weapon: 'maul', bulk: 1.3, cloak: 0x5b4a36, trim: GOLD, mail: true, mantle: 'fur', mantleColor: 0xb9c4c8, skin: 0x8fa9b8, beard: 0xd3e6ee, hair: 0xb4ccd8 }, 'giant');
    case 'thane': return warrior(g, r, dir, color, { helmet: 'crown', tunic, shield: true, weapon: 'hammer', beard: 0xd8d2c6, bulk: 1.15, mail: true, cloak, trim: GOLD, mantle: 'fur', mantleColor: 0x6a4a30 }, 'dwarf');
    case 'wizard': return warrior(g, r, dir, color, { helmet: 'wizhat', tunic: shade(color, -0.15), weapon: 'staff', beard: race === 'elf' ? undefined : 0xe8e4da, robe: true, trim: GOLD }, race);
    case 'swordsman': return warrior(g, r, dir, color, { helmet: helm, tunic, shield: true, weapon: race === 'dwarf' ? 'axe' : 'sword', beard: 0x8a5a2b, mail: true, scabbard: race !== 'dwarf' }, race);
    case 'maiden': LADY = true; return warrior(g, r, dir, color, { helmet: 'circlet', tunic, shield: true, weapon: race === 'dwarf' ? 'axe' : race === 'giant' ? 'spear' : 'sword', mail: true, plate: 0xc3cad2, scabbard: race !== 'dwarf' && race !== 'giant', cloak, trim: GOLD, hair: { man: 0xd9a441, elf: 0xf0dc9c, giant: 0x6a3a2a, dwarf: 0xb5522a }[race] }, race);
    case 'healer': LADY = true; return warrior(g, r, dir, color, { helmet: 'kerchief', tunic: mix(color, 0xefe6d2, 0.45), robe: true, weapon: 'staff', cloak, trim: color, hair: { man: 0x7a4a28, elf: 0xe8dcb0, giant: 0x4a4038, dwarf: 0xa8582a }[race] }, race);
    case 'archer': return warrior(g, r, dir, color, { helmet: hood, tunic, weapon: 'bow', quiver: true, jerkin: true, mantle: race === 'giant' ? 'fur' : 'cape', mantleColor: race === 'giant' ? 0x6e5c44 : undefined, beard: race === 'man' ? 0x9a6a3a : undefined }, race);
    case 'berserker': return warrior(g, r, dir, color, { helmet: 'bear', tunic: shade(color, -0.2), weapon: 'axe', twin: true, beard: 0xc0392b, bulk: 1.15, bare: true, mantle: 'fur', mantleColor: 0x5b3b22 }, race === 'elf' ? 'man' : race);
    case 'elfArcher': return warrior(g, r, dir, color, { helmet: 'winged', tunic, weapon: 'elfbow', aiming: true, quiver: true, longHair: true, hair: 0xf4ecce, cloak: 0x3f7a3c, mantle: 'leaves', mantleColor: 0x4f8f45, trim: GOLD }, 'elf');
    case 'dwarf': return warrior(g, r, dir, color, { helmet: 'nasal', tunic, weapon: 'bigaxe', beard: 0xd9803a, bulk: 1.2, mail: true, plate: 0xa9b1bb, trim: GOLD }, 'dwarf');
    case 'farmer': return warrior(g, r, dir, color, { helmet: 'straw', tunic: homespun, weapon: 'fork', beard: 0x8a5a2b }, race);
    case 'monk': return warrior(g, r, dir, color, { helmet: 'hood', tunic: 0x5a4632, robe: true, weapon: 'staff', beard: 0x9a8a72, trim: 0xd8c89a }, race);
    case 'slinger': return warrior(g, r, dir, color, { helmet: 'none', tunic: homespun, weapon: 'sling', hair: 0x6b4a2b, mantle: 'cape', mantleColor: 0x8a7a58 }, race);
    case 'housecarl': return warrior(g, r, dir, color, { helmet: helm, tunic, shield: true, weapon: 'spear', beard: 0x6b4a2b, mail: true, cloak, mantle: 'fur', mantleColor: 0x4f4338, trim: STEEL }, race);
    case 'knight': return knight(g, r, dir, color, race);
    case 'troll': return troll(g, r, dir, color);
    case 'drake': return drake(g, r, dir, color, race);
    case 'skeleton': return skeleton(g, r, dir, color, race);
    case 'ogre': return ogre(g, r, dir, color, race);
    case 'fireGiant': return fireGiant(g, r, dir, color, race);
    case 'frostGiant': return frostGiant(g, r, dir, color, race);
    case 'valkyrie': return valkyrie(g, r, dir, color, race);
    case 'boarRider': return boarRider(g, r, dir, color, race);
    case 'stoneGuard': return stoneGuard(g, r, dir, color, race);
    case 'seaWizard': return elemental(g, r, dir, color, race, 'sea');
    case 'windWizard': return elemental(g, r, dir, color, race, 'wind');
    case 'fireWizard': return elemental(g, r, dir, color, race, 'fire');
    case 'necromancer': return elemental(g, r, dir, color, race, 'death');
    case 'wolf': return wolf(g, r, dir);
    case 'draugr': return draugr(g, r, dir);
    case 'wyrm': return wyrm(g, r * 1.15, dir);
    case 'serpent': return serpent(g, r * 1.2, dir);
    case 'spider': return spider(g, r * 0.9, dir);
    case 'bear': return bear(g, r * 1.15, dir);
    case 'giant': return giant(g, r * 1.2, dir);
    case 'kraken': return kraken(g, r * 1.2, dir);
  }
}

/**
 * A longship seen from the side: curved clinker hull, a row of shields in the owner's
 * colour, a striped square sail, oars, a dragon prow and a curled stern.
 */
export function drawLongship(...a: Parameters<typeof longship>): void { (SHIP.draw ?? longship)(...a); }

function longship(g: Graphics, cx: number, cy: number, color: number, scale = 1, dir = 1): void {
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

/** The horses of the four peoples: a bay, a grey, a black and a dun. */
const HORSES: Record<Race, { coat: number; mane: number; sock: number; plate: number; eye: number }> = moddable('horses', {
  man: { coat: 0x80502c, mane: 0x2c1c12, sock: 0xe8dcc4, plate: STEEL, eye: 0x17100a },
  elf: { coat: 0xd8d5ca, mane: 0xf7f2e4, sock: 0xb9b5a9, plate: 0xcfe0b0, eye: 0x17100a },
  giant: { coat: 0x47434b, mane: 0x1c1a1f, sock: 0x2a272d, plate: IRON, eye: 0xf0b030 },
  dwarf: { coat: 0xb98a50, mane: 0xf0e0b4, sock: 0xf0e0b4, plate: 0xd2a24a, eye: 0x17100a },
});

/** A knight in the saddle: mail, shield and a lance with a pennon, on a horse in a cloth of his colours. */
export function knight(g: Graphics, r: number, dir: number, color: number, race: Race, kit: Partial<Kit> = {}): void {
  const { coat, mane, sock, plate, eye } = HORSES[race];
  const X = (x: number) => x * r * dir, Y = (y: number) => y * r;
  const flat = (pts: [number, number][]) => pts.flatMap(([x, y]) => [X(x), Y(y)]);
  const blob = (pts: [number, number][], n = 2) => flat(smooth(pts, n));
  const ink = (w = 0.05) => ({ width: r * w, color: INK, alpha: 0.9, join: 'round' as const });

  // Legs, the far pair darker; he comes at a trot, the near foreleg raised.
  const leg = (pts: [number, number][], c: number) => {
    // Points run down the front of the leg and up the back; the third and fourth are the fetlock.
    g.poly(flat(pts)).fill(c).stroke(ink());
    const [a, b] = [pts[2], pts[3]], up = (q: [number, number], k: number): [number, number] => [q[0] + (pts[q === a ? 1 : 4][0] - q[0]) * k, q[1] + (pts[q === a ? 1 : 4][1] - q[1]) * k];
    g.poly(flat([up(a, 0.5), a, b, up(b, 0.5)])).fill(c === coat ? sock : shade(sock, -0.3));
    const dx = b[0] - a[0], dy = b[1] - a[1];
    g.poly(flat([[a[0] - dx * 0.12, a[1] - dy * 0.12], [b[0] + dx * 0.12, b[1] + dy * 0.12], [b[0] + dx * 0.28 + dy * 0.5, b[1] + dy * 0.28 - dx * 0.62], [a[0] - dx * 0.4 + dy * 0.5, a[1] - dy * 0.4 - dx * 0.62]])).fill(0x1e1610).stroke(ink(0.03));
  };
  const far = shade(coat, -0.3);
  leg([[-0.12, 0.5], [-0.12, 0.76], [-0.2, 0.96], [-0.34, 0.96], [-0.28, 0.74], [-0.36, 0.5]], far);
  leg([[0.52, 0.5], [0.5, 0.74], [0.5, 0.97], [0.36, 0.97], [0.36, 0.74], [0.3, 0.5]], far);
  // Tail, in long strands.
  g.poly(blob([[-0.66, 0.12], [-0.88, 0.1], [-1.08, 0.3], [-1.12, 0.62], [-1.26, 0.88], [-1.04, 0.86], [-0.94, 0.94], [-0.88, 0.62], [-0.78, 0.36]])).fill(mane).stroke(ink());
  g.moveTo(X(-0.8), Y(0.2)).quadraticCurveTo(X(-1.02), Y(0.4), X(-1.04), Y(0.78)).stroke({ width: r * 0.03, color: shade(mane, race === 'elf' || race === 'dwarf' ? -0.25 : 0.25) });
  leg([[-0.38, 0.46], [-0.44, 0.76], [-0.5, 0.98], [-0.65, 0.98], [-0.62, 0.76], [-0.72, 0.46]], coat);
  leg([[0.7, 0.42], [0.9, 0.66], [0.8, 0.9], [0.67, 0.85], [0.71, 0.7], [0.42, 0.5]], coat);

  // One line from the rump over the withers and the arched neck to the nose, and back under the belly.
  g.poly(blob([[-0.78, 0.34], [-0.72, 0.1], [-0.42, 0.02], [-0.08, 0.1], [0.22, 0.05], [0.42, -0.14], [0.56, -0.44], [0.74, -0.62], [0.92, -0.6], [1.06, -0.4], [1.27, -0.12], [1.3, 0.02], [1.18, 0.1], [1.04, 0.02], [0.94, -0.12], [0.86, -0.12], [0.8, 0.08], [0.74, 0.34], [0.6, 0.54], [0.2, 0.6], [-0.3, 0.6], [-0.66, 0.54]])).fill(coat).stroke(ink());
  // Light along the neck, shadow under the jaw.
  g.poly(blob([[0.52, -0.1], [0.66, -0.4], [0.76, -0.46], [0.72, -0.2], [0.62, 0.02]])).fill({ color: 0xffffff, alpha: 0.13 });
  g.poly(blob([[0.8, -0.16], [0.94, -0.12], [0.88, -0.02], [0.8, 0.1], [0.76, 0.02]])).fill({ color: 0x000000, alpha: 0.2 });
  // Ears, the mane falling in locks, the forelock.
  g.poly(flat([[0.72, -0.58], [0.7, -0.84], [0.84, -0.62]])).fill(far).stroke(ink(0.04));
  g.poly(blob([[0.76, -0.68], [0.6, -0.6], [0.46, -0.42], [0.34, -0.2], [0.16, -0.02], [0.3, 0.06], [0.38, -0.02], [0.42, 0.06], [0.5, -0.1], [0.56, -0.04], [0.6, -0.24], [0.67, -0.2], [0.7, -0.4], [0.8, -0.52]], 1)).fill(mane).stroke(ink(0.04));
  g.poly(flat([[0.8, -0.58], [0.82, -0.86], [0.94, -0.6]])).fill(coat).stroke(ink(0.04));
  // A plate over the face, with a stud, and the bridle.
  g.poly(blob([[0.9, -0.62], [1.06, -0.46], [1.27, -0.16], [1.2, -0.08], [1.04, -0.24], [0.93, -0.42]], 1)).fill(plate).stroke(ink(0.035));
  g.moveTo(X(0.98), Y(-0.5)).lineTo(X(1.2), Y(-0.2)).stroke({ width: r * 0.025, color: 0xffffff, alpha: 0.7 });
  if (race === 'giant') g.poly(flat([[0.96, -0.56], [1.16, -0.76], [1.06, -0.44]])).fill(CREAM).stroke(ink(0.035)); // a spike
  else g.circle(X(1.0), Y(-0.44), r * 0.035).fill(color).stroke(ink(0.02));
  g.moveTo(X(0.78), Y(-0.54)).lineTo(X(0.9), Y(-0.16)).moveTo(X(1.06), Y(0.03)).lineTo(X(1.16), Y(-0.12)).moveTo(X(0.9), Y(-0.18)).lineTo(X(1.1), Y(-0.03)).stroke({ width: r * 0.045, color: GOLD });
  g.circle(X(0.95), Y(-0.33), r * 0.045).fill(eye);
  g.circle(X(1.24), Y(-0.01), r * 0.025).fill(INK);
  g.moveTo(X(1.1), Y(0.04)).quadraticCurveTo(X(0.7), Y(0.16), X(0.28), Y(-0.1)).stroke({ width: r * 0.04, color: LEATHER });

  // The cloth: over the rump, along the back and up the chest, its hem cut in tongues.
  const hem: [number, number][] = [];
  for (let k = 0; k <= 8; k++) hem.push([0.8 - k * 0.205, k % 2 ? 0.66 : 0.78]);
  const back: [number, number][] = [[-0.83, 0.34], [-0.81, 0.2], [-0.74, 0.08], [-0.6, 0.01], [-0.42, -0.01], [-0.22, 0.03], [0, 0.06], [0.22, 0.03], [0.36, -0.06], [0.5, -0.04], [0.66, 0.04], [0.78, 0.14], [0.82, 0.3]];
  g.poly(flat([...back, ...hem])).fill(color).stroke(ink());
  g.poly(flat([[-0.82, 0.3], [-0.72, 0.09], [-0.56, 0.04], [-0.62, 0.3], [-0.64, 0.66], [-0.84, 0.76]])).fill({ color: 0x000000, alpha: 0.18 });
  g.poly(flat([[0.42, -0.04], [0.56, 0.03], [0.62, 0.3], [0.6, 0.62], [0.46, 0.62], [0.48, 0.3]])).fill({ color: 0xffffff, alpha: 0.13 });
  g.beginPath();
  for (const [x0, x1] of [[-0.34, -0.38], [-0.12, -0.14], [0.36, 0.38]]) g.moveTo(X(x0), Y(0.26)).lineTo(X(x1), Y(0.62));
  g.stroke({ width: r * 0.035, color: 0x000000, alpha: 0.22 });
  g.moveTo(X(-0.82), Y(0.62)).lineTo(X(0.8), Y(0.62)).stroke({ width: r * 0.055, color: GOLD });
  // The badge of his people, on the flank and on the chest.
  for (const [x, y, k] of [[-0.57, 0.36, 0.17], [0.58, 0.33, 0.15]]) {
    const q = (px: number, py: number): [number, number] => [x + px * k, y + py * k];
    if (race === 'elf') {
      g.poly(blob([q(0, -1.1), q(0.7, -0.1), q(0, 1.1), q(-0.7, -0.1)])).fill(CREAM);
      g.moveTo(X(x), Y(y - k * 0.7)).lineTo(X(x), Y(y + k)).stroke({ width: r * 0.025, color: shade(color, -0.3) });
    } else if (race === 'giant') {
      g.poly(flat([q(-1, 0.8), q(-0.9, -0.8), q(-0.35, 0.1), q(0, -1.1), q(0.35, 0.1), q(0.9, -0.8), q(1, 0.8)])).fill(CREAM);
    } else if (race === 'dwarf') {
      for (const [px, py] of [[-0.9, -0.9], [0, 0]]) g.poly(flat([q(px, py), q(px + 0.9, py), q(px + 0.9, py + 0.9), q(px, py + 0.9)])).fill(CREAM);
    } else {
      g.circle(X(x), Y(y), r * k * 0.85).stroke({ width: r * 0.05, color: CREAM });
      g.circle(X(x), Y(y), r * k * 0.34).fill(CREAM);
    }
  }

  // Saddle with a high back and front, and the rider upon it.
  g.poly(blob([[-0.46, -0.14], [-0.36, -0.14], [-0.28, 0], [0.18, 0], [0.26, -0.16], [0.35, -0.12], [0.32, 0.12], [0.1, 0.22], [-0.24, 0.22], [-0.42, 0.12]], 1)).fill(LEATHER).stroke(ink());
  g.moveTo(X(-0.36), Y(0.13)).lineTo(X(0.28), Y(0.13)).stroke({ width: r * 0.03, color: GOLD });
  // Leg: thigh, shin in mail, boot in the stirrup.
  g.moveTo(X(0.08), Y(0.12)).lineTo(X(0.1), Y(0.6)).stroke({ width: r * 0.04, color: INK });
  const limb: [number, number][] = [[-0.06, 0.06], [0.2, 0.26], [0.1, 0.56]];
  for (const [w, c] of [[0.25, INK], [0.17, IRON]]) g.moveTo(X(limb[0][0]), Y(limb[0][1])).lineTo(X(limb[1][0]), Y(limb[1][1])).lineTo(X(limb[2][0]), Y(limb[2][1])).stroke({ width: r * w, color: c, cap: 'round', join: 'round' });
  for (const t of [0.15, 0.4, 0.65, 0.9]) g.circle(X(0.2 - 0.1 * t), Y(0.26 + 0.3 * t), r * 0.022).circle(X(0.24 - 0.1 * t), Y(0.3 + 0.3 * t), r * 0.022).fill({ color: 0xdfe3e8, alpha: 0.75 });
  g.circle(X(0.2), Y(0.25), r * 0.085).fill(STEEL).stroke(ink(0.035));
  g.poly(flat([[0.02, 0.5], [0.18, 0.52], [0.19, 0.6], [0.34, 0.66], [0.34, 0.73], [0.02, 0.71]])).fill(shade(LEATHER, 0.1)).stroke(ink(0.04));
  g.moveTo(X(0.04), Y(0.75)).lineTo(X(0.28), Y(0.77)).stroke({ width: r * 0.045, color: GOLD, cap: 'round' });
  g.save();
  g.translateTransform(X(-0.05), Y(-0.42));
  warrior(g, r * 0.78, dir, color, {
    helmet: race === 'elf' ? 'leaf' : race === 'giant' ? 'hide' : race === 'dwarf' ? 'horns' : 'nasal',
    tunic: color, shield: true, weapon: 'lance', mail: true, beard: 0x6b4a2b, cloak: shade(color, -0.4), mounted: true, ...kit,
  }, race);
  g.restore();
}

// A picture for every treasure of every game, drawn here in code like the rest. The table goes by the item's
// English name; one without a picture of its own (from an old save, say) gets the plain one of its kind.

import { moddable } from '../core/mods';
import type { Item } from '../core/types';

const INK = '#21140a';
/** A filled shape with an ink outline; a line without one; a rod or rope with one; a disc. */
const P = (d: string, fill: string, w = 1.5) => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${w}"/>`;
const L = (d: string, color: string, w = 1.4) => `<path d="${d}" stroke="${color}" stroke-width="${w}"/>`;
const B = (d: string, color: string, w = 3) => L(d, INK, w + 2.4) + L(d, color, w);
const C = (x: number, y: number, r: number, fill: string, w = 1.4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${INK}" stroke-width="${w}"/>`;
const dot = (x: number, y: number, r: number, fill: string) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const at = (x: number, y: number, body: string, size = 1, turn = 0) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size})">${body}</g>`;
const tilt = (body: string, turn = 45) => `<g transform="rotate(${turn} 24 24)">${body}</g>`;
const glow = (color: string, x = 24, y = 24, r = 21) => [1, 0.75, 0.5].map((k) => `<circle cx="${x}" cy="${y}" r="${r * k}" fill="${color}" fill-opacity="0.16"/>`).join('');

const STEEL = '#c3ccd4', IRON = '#7f8890', GOLD = '#e9b83c', BRONZE = '#c07f3a', SILVER = '#e3e9ee', LEATHER = '#7c4a26', WOOD = '#96612f', BONE = '#efe3c2', YEW = '#b5713a', RED = '#b3312a', BLUE = '#3d6cb0', GREEN = '#4f8a43', ICE = '#a9dcf2', DARK = '#3a3a44';

// ─── Emblems, some twenty units wide around the middle ─────────────────────

const M = {
  sun: (c: string) => dot(0, 0, 4.5, c) + L('M0 -7 V-10 M0 7 V10 M-7 0 H-10 M7 0 H10 M-5 -5 L-7 -7 M5 -5 L7 -7 M-5 5 L-7 7 M5 5 L7 7', c, 2),
  moon: (c: string) => `<path d="M4 -9 A9.500 9.500 0 1 0 4 9 A7.500 7.500 0 1 1 4 -9Z" fill="${c}"/>`,
  star: (c: string) => `<path d="M0 -10 L2.500 -2.800 L10 -2.800 L4 1.700 L6.200 9 L0 4.600 L-6.200 9 L-4 1.700 L-10 -2.800 L-2.500 -2.800Z" fill="${c}"/>`,
  snow: (c: string) => L('M0 -10 V10 M-8.700 -5 L8.700 5 M-8.700 5 L8.700 -5 M-3 -8.500 L0 -5.500 L3 -8.500 M-3 8.500 L0 5.500 L3 8.500', c, 2),
  flower: (c: string, mid = GOLD) => [0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-6" rx="3.600" ry="4.600" fill="${c}" transform="rotate(${a})"/>`).join('') + dot(0, 0, 3, mid),
  eye: (c: string, ball = INK) => `<path d="M-10 0 Q0 -9 10 0 Q0 9 -10 0Z" fill="${c}"/>${dot(0, 0, 3.4, ball)}`,
  hand: (c: string) => `<path d="M-6 9 V-1 Q-6 -4 -4.500 -4 V-8 Q-3.500 -10 -2 -8 V-9 Q-0.500 -11 1 -9 V-8 Q2.500 -10 4 -7.500 V0 L7 -3 Q9.500 -3 8.500 -0.500 L4 7 V9Z" fill="${c}"/>`,
  hammer: (c: string) => `<path d="M-9 -8 H9 L7 0 H2 V10 H-2 V0 H-7Z" fill="${c}"/>`,
  wolf: (c: string) => `<path d="M-9 -9 L-3 -5 H3 L9 -9 L8 1 L3 6 L0 10 L-3 6 L-8 1Z" fill="${c}"/>${dot(-3.4, -0.5, 1.3, INK)}${dot(3.4, -0.5, 1.3, INK)}`,
  boar: (c: string) => `<path d="M-10 2 Q-9 -6 0 -7 Q6 -7 8 -2 L11 1 L9 4 L5 3 L4 9 H1 V4 H-4 V9 H-7 L-8 4Z" fill="${c}"/>${L('M8 3 L10 -1.500', BONE, 1.4)}`,
  horse: (c: string) => `<path d="M-4 10 Q-6 0 -1 -5 L0 -10 L3 -6 Q7 -4 9 2 L6 4 L2 1 Q1 5 4 10Z" fill="${c}"/>`,
  stag: (c: string) => `<path d="M-3 -1 H3 L2 7 L0 10 L-2 7Z" fill="${c}"/>${L('M-2 -1 Q-8 -3 -7 -10 M-7 -5 L-10 -8 M-4.500 -2.500 L-3 -7 M2 -1 Q8 -3 7 -10 M7 -5 L10 -8 M4.500 -2.500 L3 -7', c, 1.7)}`,
  serpent: (c: string) => `${L('M-7 9 Q3 9 3 4 Q3 0 -3 0 Q-7 0 -7 -4 Q-7 -9 3 -8', c, 3.2)}<path d="M2 -11 L10 -7 L2 -5Z" fill="${c}"/>`,
  dragon: (c: string) => `<path d="M-10 8 Q-3 9 -1 3 L-9 -1 L-5 -3 L-9 -8 Q0 -8 3 -2 L4 -7 L11 -6 L7 -2 Q8 6 0 8 Q-4 10 -10 8Z" fill="${c}"/>`,
  flame: (c: string, mid = '#ffd86b') => `<path d="M0 -11 Q7 -3 6 4 Q5 10 0 10 Q-6 10 -6 3 Q-6 -1 -2 -4 Q-2 -7 0 -11Z" fill="${c}"/><path d="M0 -2 Q4 3 2.500 7 Q0 9 -2.500 7 Q-3 3 0 -2Z" fill="${mid}"/>`,
  crown: (c: string) => `<path d="M-9 7 L-10 -6 L-4 0 L0 -9 L4 0 L10 -6 L9 7Z" fill="${c}"/>`,
  tower: (c: string) => `<path d="M-7 10 V-9 H-4 V-6 H-1.500 V-9 H1.500 V-6 H4 V-9 H7 V10 H2 V4 H-2 V10Z" fill="${c}"/>`,
  leaf: (c: string) => `<path d="M0 -10 Q9 -2 0 9 Q-9 -2 0 -10Z" fill="${c}"/>${L('M0 -5 V11', INK, 1.1)}`,
  oak: (c: string) => `<path d="M0 -10 Q4 -9 3 -6 Q7 -6 5 -2 Q9 0 5 3 Q5 7 0 7 Q-5 7 -5 3 Q-9 0 -5 -2 Q-7 -6 -3 -6 Q-4 -9 0 -10Z" fill="${c}"/>${L('M0 -5 V11', INK, 1.1)}`,
  mountain: (c: string) => `<path d="M-11 8 L-4 -7 L0 0 L4 -4 L11 8Z" fill="${c}"/><path d="M-4 -7 L-6.200 -2 L-4 -3 L-1.800 -2.500Z" fill="#fff"/>`,
  wave: (c: string) => L('M-10 -4 Q-7 -9 -3.500 -4 T3.500 -4 T10 -4 M-10 4 Q-7 -1 -3.500 4 T3.500 4 T10 4', c, 2.4),
  ship: (c: string, sail = SILVER) => `<path d="M-11 1 L-8 4 H8 L11 1 Q10 10 4 10 H-4 Q-10 10 -11 1Z" fill="${c}"/><path d="M-6.500 -9 H6.500 Q8.500 -4 6 1.500 H-6 Q-4 -4 -6.500 -9Z" fill="${sail}"/>${L('M0 -11 V4', c, 1.6)}`,
  tree: (c: string) => `<circle cx="0" cy="-4" r="6.500" fill="${c}"/>${L('M0 -4 V10 M0 1 L-4 -4 M0 -1 L4 -5 M-4 10 H4', c, 2)}`,
  skull: (c: string) => `<path d="M-8 -1 Q-8 -10 0 -10 Q8 -10 8 -1 L5 4 V9 H-5 V4Z" fill="${c}"/>${dot(-3.3, -1.5, 2.2, INK)}${dot(3.3, -1.5, 2.2, INK)}${L('M-1.700 5 V9 M1.700 5 V9', INK, 1)}`,
  bird: (c: string) => `<path d="M-10 -5 Q-4 -7 0 0 Q4 -7 10 -5 Q7 1 3 4 L0 10 L-3 4 Q-7 1 -10 -5Z" fill="${c}"/>`,
  spiral: (c: string) => L('M0 0 Q3 -3 4 1 Q3 6 -2 5 Q-8 2 -5 -4 Q0 -11 7 -6 Q12 1 7 8', c, 2.1),
  anvil: (c: string) => `<path d="M-10 -6 H9 Q8 0 3 1 V5 H6 V9 H-6 V5 H-3 V1 Q-9 0 -10 -6Z" fill="${c}"/>`,
  bolt: (c: string) => `<path d="M3 -11 L-6 1 H-1 L-3 11 L7 -3 H1Z" fill="${c}"/>`,
  runeS: (c: string) => L('M-3 -10 V10 M-3 -8 L5 -3 M-3 -2 L5 3', c, 2.2),
  runeT: (c: string) => L('M0 -10 V10 M0 -10 L-6 -3 M0 -10 L6 -3', c, 2.2),
  runeD: (c: string) => L('M-6 -8 V8 M6 -8 V8 M-6 -8 L6 8 M6 -8 L-6 8', c, 2.2),
  gem: (c: string) => P('M-6 -2 L-3 -7 H3 L6 -2 L0 8Z', c, 1.6) + L('M-6 -2 H6', '#ffffffaa', 1),
  knot: (c: string) => L('M-8 0 Q-8 -7 0 0 Q8 7 8 0 Q8 -7 0 0 Q-8 7 -8 0Z M0 -8 Q7 -8 0 0 Q-7 8 0 8 Q7 8 0 0 Q-7 -8 0 -8Z', c, 1.7),
};

// ─── Kinds of things ───────────────────────────────────────────────────────

const EDGES = {
  straight: 'M20.500 34 V1 L24 -5 L27.500 1 V34Z', thin: 'M21.800 34 V0 L24 -5 L26.200 0 V34Z', broad: 'M18.800 34 L19.500 3 L24 -5 L28.500 3 L29.200 34Z',
  leaf: 'M21 34 Q15.500 14 24 -5 Q32.500 14 27 34Z', wave: 'M20.500 34 Q16 28 20.500 22 Q24 16 19.500 10 Q20 3 24 -5 Q28 3 28.500 10 Q32 16 27.500 22 Q24 28 27.500 34Z',
  seax: 'M20 34 V9 L28 -2 V34Z', gladius: 'M19.500 34 Q21.500 24 19 12 L24 1 L29 12 Q26.500 24 28.500 34Z', akinak: 'M19 34 L22 8 L24 3 L26 8 L29 34Z',
  tooth: 'M19 34 Q15 12 31 -5 Q33 16 28.500 34Z', jag: 'M20 34 L16.500 29 L20 26 L16.500 20 L20 17 L18 10 L24 -5 L30 10 L28 17 L31.500 20 L28 26 L31.500 29 L28 34Z',
  old: 'M20.500 34 V27 L22.500 25 L20.500 23 V9 L23 7 L22 4 L25 -2 L27.500 5 V16 L25.800 18 L27.500 20 V34Z', knife: 'M20.500 34 V18 Q21 9 27.500 5 V34Z',
};
interface Blade { edge?: keyof typeof EDGES; c?: string; hilt?: string; guard?: 'bar' | 'horns' | 'lobes' | 'wings' | 'crescent' | 'disc' | 'none'; grip?: string; pommel?: 'ball' | 'gem' | 'ring' | 'crown' | 'beast'; gem?: string; mark?: string; back?: string; front?: string; turn?: number }
function blade(o: Blade): string {
  const h = o.hilt ?? IRON, guards = {
    bar: P('M14 33 H34 V37 H14Z', h), horns: B('M12.500 29 Q16 36 24 35 Q32 36 35.500 29', h, 3), lobes: P('M14 32 Q18 37 24 33 Q30 37 34 32 L35 38 H13Z', h),
    wings: P('M24 33 L8 28 Q10 36 19 37 L24 39 L29 37 Q38 36 40 28Z', h), crescent: B('M13 38 Q24 28 35 38', h, 3), disc: P('M15 35 A9 3 0 1 0 33 35 A9 3 0 1 0 15 35Z', h), none: '',
  };
  const ends = { ball: C(24, 48, 3.6, h), gem: C(24, 48, 4.2, h) + dot(24, 48, 2.2, o.gem ?? RED), ring: C(24, 49, 4, 'none', 3.6) + `<circle cx="24" cy="49" r="4" stroke="${h}" stroke-width="1.800"/>`, crown: P('M19 45 L19.500 51 H28.500 L29 45 L26 47.500 L24 44.500 L22 47.500Z', h), beast: P('M20 45 L22 46 H26 L28 45 L27.500 50 L24 53 L20.500 50Z', h) };
  return tilt((o.back ?? '') + P(EDGES[o.edge ?? 'straight'], o.c ?? STEEL) + L('M24 0 V31', '#00000033', 1.6) + (o.mark ? at(24, 17, o.mark, 0.55) : '')
    + B('M24 37 V45', o.grip ?? LEATHER, 3) + L('M22.500 39.500 L25.500 38.500 M22.500 42.500 L25.500 41.500', '#00000066', 1) + guards[o.guard ?? 'bar'] + (o.gem && o.pommel !== 'gem' ? dot(24, 35.2, 1.9, o.gem) : '') + ends[o.pommel ?? 'ball'] + (o.front ?? ''), o.turn ?? 45);
}

interface Bow { c?: string; shape?: 'long' | 'recurve' | 'horned'; tips?: string; grip?: string; string?: string; arrow?: string; band?: string; mark?: string; back?: string }
function bow(o: Bow): string {
  const c = o.c ?? YEW, shape = { long: 'M15 -4 Q41 24 15 52', recurve: 'M11 -2 Q17 -1 19 5 Q41 24 19 43 Q17 49 11 50', horned: 'M12 -3 Q22 1 23 10 Q24 19 31 24 Q24 29 23 38 Q22 47 12 51' }[o.shape ?? 'long'];
  const sx = o.shape === 'recurve' ? 11 : o.shape === 'horned' ? 12 : 15, gx = o.shape === 'recurve' ? 30 : o.shape === 'horned' ? 30 : 28;
  return (o.back ?? '') + tilt(L(`M${sx} -3 V51`, INK, 2.8) + L(`M${sx} -3 V51`, o.string ?? '#efe6cf', 1.3) + B(shape, c, 3.4) + (o.band ? B(o.shape === 'long' || !o.shape ? 'M21.500 6 L25 4.500 M21.500 42 L25 43.500' : 'M20 8 L24 6.500 M20 40 L24 41.500', o.band, 2) : '')
    + (o.arrow ? B(`M${sx - 1} 24 H40`, WOOD, 1.4) + P('M39 20 L47 24 L39 28Z', o.arrow) + P(`M${sx - 5} 20 L${sx + 3} 24 L${sx - 5} 28 L${sx - 2} 24Z`, o.tips ?? RED, 1.2) : '')
    + B(`M${gx} 20 V28`, o.grip ?? LEATHER, 3.4) + C(sx, -3, 2.3, o.tips ?? BONE) + C(sx, 51, 2.3, o.tips ?? BONE), 40) + (o.mark ? at(12, 13, o.mark, 0.72) : '');
}

const WEAVE = {
  ring: [20, 24.5, 29, 33.5, 38].map((y, k) => `M${k % 2 ? 14 : 12.500} ${y}${' q1.500 2.600 3 0'.repeat(k % 2 ? 7 : 8)}`).join(' '),
  scale: [19, 25, 31, 37].map((y, k) => `M${k % 2 ? 15 : 12} ${y}${' q3 6 6 0'.repeat(k % 2 ? 3 : 4)}`).join(' '),
  lamellar: 'M12 21 H36 M12 27 H36 M12 33 H36 M12 39 H36 M16 16 V42 M20 16 V42 M24 16 V42 M28 16 V42 M32 16 V42',
  coat: 'M24 13 V43 M17 30 H20 M28 30 H31', quilt: 'M12 24 L30 42 M12 34 L20 42 M16 18 L36 38 M24 16 L36 28 M36 24 L18 42 M36 34 L28 42 M32 18 L12 38 M24 16 L12 28',
  fur: 'M13 22 l2 4 l2 -4 l2 4 l2 -4 M26 21 l2 4 l2 -4 l2 4 l2 -4 M14 31 l2 4 l2 -4 l2 4 l2 -4 l2 4 l2 -4 l2 4 l2 -4 M14 39 l2 3 l2 -3 l2 3 l2 -3 l2 3 l2 -3 l2 3 l2 -3', plate: 'M24 17 V41 M14 23 Q19 30 24 25 Q29 30 34 23 M17 34 H31 M18 38 H30', plain: '',
};
interface Mail { c?: string; weave?: keyof typeof WEAVE; trim?: string; ink?: string; sign?: string; back?: string; front?: string; size?: number }
const mail = (o: Mail) => (o.back ?? '') + P('M16 7 L9 10 L3 24 L10.500 27.500 L12 23 V43 Q24 47 36 43 V23 L37.500 27.500 L45 24 L39 10 L32 7 Q24 15 16 7Z', o.c ?? STEEL, 1.7) + L(WEAVE[o.weave ?? 'ring'], o.ink ?? '#0000005c', 1.2)
  + L('M16.500 9 Q24 17 31.500 9 M12.700 42 Q24 45.500 35.300 42 M4.500 23.500 L10.200 26 M43.500 23.500 L37.800 26', o.trim ?? BRONZE, 2.2) + (o.sign ? at(24, 28, o.sign, o.size ?? 0.85) : '') + (o.front ?? '');

const halo = (c: string) => `<circle cx="0" cy="0" r="11.500" fill="${c}" stroke="${INK}" stroke-width="1.200"/>`;
const belt = (c: string, buckle: string, sign: string, studs = GOLD) => P('M3 19 Q24 9 45 19 V22 Q24 13 3 22Z', '#00000088') + P('M2 20 Q24 34 46 20 V31 Q24 46 2 31Z', c, 1.7) + [[8, 29], [13, 32], [35, 32], [40, 29]].map(([x, y]) => dot(x, y, 1.7, studs)).join('') + P('M16 25 H32 V42 H16Z', buckle, 1.7) + at(24, 33.5, sign, 0.65);
const ring = (c: string, top = '', back = '', w = 5) => back + `<circle cx="24" cy="29" r="12.500" stroke="${INK}" stroke-width="${w + 2.8}"/><circle cx="24" cy="29" r="12.500" stroke="${c}" stroke-width="${w}"/>` + L('M15 23 Q18 18.500 22 18', '#ffffff99', 1.4) + top;
const cup = (c: string, sign: string, over = '', back = '') => back + P('M11 13 H37 Q37 29 26.500 31 V38 H33 L35 43 H13 L15 38 H21.500 V31 Q11 29 11 13Z', c, 1.7) + P('M11 13 A13 3.800 0 1 0 37 13 A13 3.800 0 1 0 11 13Z', '#4a2a16') + over + at(24, 23, sign, 0.6);
const pot = (c: string, brew: string, sign: string, over = '', under = '') => under + L('M8 17 Q24 -4 40 17', INK, 4) + L('M8 17 Q24 -4 40 17', IRON, 1.8) + P('M7 18 Q2 40 18 42 H30 Q46 40 41 18Z', c, 1.7) + P('M6 18 A18 4.500 0 1 0 42 18 A18 4.500 0 1 0 6 18Z', brew) + B('M14 42 L12 46 M34 42 L36 46', c, 2) + over + at(24, 31, sign, 0.75);
const jar = (c: string, band: string, glowing: string) => glow(glowing, 24, 14, 15) + P('M15 12 H33 L31 17 Q42 24 37 37 Q35 44 24 44 Q13 44 11 37 Q6 24 17 17Z', c, 1.7) + P('M15 12 A9 2.800 0 1 0 33 12 A9 2.800 0 1 0 15 12Z', glowing) + L('M10.500 28 H37.500', band, 2.4);
const basket = (stuff: string) => B('M9 24 Q24 -8 39 24', WOOD, 2) + stuff + P('M6 24 H42 L37 43 H11Z', '#b98645', 1.7) + L('M7 29 H41 M8.500 34 H39.500 M10 39 H38 M14 25 L16 42 M20.500 25 L21.500 42 M27.500 25 L26.500 42 M34 25 L32 42', '#6d4520', 1.5);
const cloak = (c: string, body: string, clasp = GOLD, collar = '') => P('M18 7 Q24 12 30 7 L38 15 Q42 32 45 43 Q35 47 24 44 Q13 47 3 43 Q6 32 10 15Z', c, 1.7) + body + L('M24 13 V43', '#00000055', 1.4) + collar + C(24, 12, 3.4, clasp);
const candle = (wax: string, base: string, back = '') => back + glow('#ffc23d', 24, 9, 13) + P('M20 18 Q22 16 24 17 Q26 16 28 18 V34 H20Z', wax) + L('M22 19 V24 M26 19 V22', '#00000033', 1.3) + L('M24 17 V13', INK, 1.4) + at(24, 9, M.flame('#f08a24'), 0.62) + base;
const axe = (head: string, o: { c?: string; shaft?: string; front?: string; back?: string } = {}) => (o.back ?? '') + tilt(B('M24 -3 V51', o.shaft ?? WOOD, 3) + P(head, o.c ?? STEEL, 1.7) + (o.front ?? ''));
const bearded = 'M22 2 H27 Q35 1 41 -3 Q46 9 41 23 Q34 15 27 14 H22Z';
const spear = (head: string, c: string, o: { shaft?: string; front?: string; back?: string } = {}) => (o.back ?? '') + tilt(B('M24 14 V54', o.shaft ?? WOOD, 2.6) + P(head, c, 1.7) + (o.front ?? ''));
const shield = (c: string, body: string, rim: string, boss = STEEL) => C(24, 24, 20, c, 1.8) + body + `<circle cx="24" cy="24" r="18.200" stroke="${rim}" stroke-width="2.600"/>` + C(24, 24, 5.5, boss);
const stone = (c: string, mark: string, light = '', d = 'M10 34 L7 20 L17 8 L32 7 L41 19 L38 35 L26 42Z') => (light ? glow(light, 24, 24, 23) : '') + P(d, c, 1.7) + L('M17 8 L21 17 L32 7 M21 17 L10 34 M21 17 L38 35', '#ffffff40', 1.3) + mark;
const feather = (c: string, tip: string, spots = '') => P('M8 45 Q8 20 38 3 Q44 22 18 40 Z', c, 1.6) + `<path d="M30 8 Q35 4 38 3 Q41 11 37 19 Q32 16 30 8Z" fill="${tip}"/>` + spots + B('M5 47 Q14 34 34 9', BONE, 0.9);
const locket = P('M18 8 Q24 3 30 8', 'none') + B('M9 3 Q13 13 24 13 Q35 13 39 3', GOLD, 1.3) + C(24, 28, 15, GOLD, 1.7) + C(24, 28, 11, '#2f5e94') + at(24, 28, M.snow('#eefaff'), 0.85);
const mistle = (x: number, y: number, turn: number) => at(x, y, P('M0 0 Q-9 -4 -11 -13 Q-2 -12 0 0Z M0 0 Q9 -4 11 -13 Q2 -12 0 0Z', '#6f9f4d', 1.3) + C(0, 1, 2.8, '#f6f4e4', 1.1), 1, turn);
const bone = (c: string) => P('M13 29 Q6 27 6 33 Q6 37 10 37 Q10 42 14.500 42 Q20 42 18 35 L34 19 Q41 21 42 15 Q42 11 38 11 Q38 6 33.500 6 Q28 6 30 13Z', c, 1.7);
const knuckle = (c: string, mark: string) => P('M12 12 Q8 5 16 6 Q24 11 32 6 Q41 5 36 13 Q31 24 37 35 Q41 43 32 42 Q24 37 16 42 Q7 43 12 35 Q17 24 12 12Z', c, 1.7) + mark;
const leafy = (c: string) => P('M24 45 Q10 34 8 18 Q22 20 24 45Z M24 45 Q38 34 40 18 Q26 20 24 45Z M24 45 Q14 22 24 3 Q34 22 24 45Z', c, 1.6) + L('M24 11 V44 M12 22 Q20 32 24 44 M36 22 Q28 32 24 44', '#ffffff66', 1.2);
const rope = (d: string, c: string) => B(d, c, 3.4) + `<path d="${d}" stroke="#00000055" stroke-width="3.400" stroke-dasharray="1.200 2.600"/>`;
const knots = (c: string, wind: string) => at(33, 12, M.spiral(wind), 0.85) + at(36, 34, M.spiral(wind), 0.7) + rope('M19 2 V46', c) + [12, 24, 36].map((y) => P(`M12 ${y} Q12 ${y - 6} 19 ${y - 4} Q26 ${y - 6} 26 ${y} Q26 ${y + 6} 19 ${y + 4} Q12 ${y + 6} 12 ${y}Z`, c, 1.6) + L(`M15 ${y + 2} L22 ${y - 3}`, '#00000066', 1.3)).join('');
const helm = (c: string, body: string, back = '') => back + P('M8 29 Q7 8 24 7 Q41 8 40 29Z', c, 1.7) + body;
const steam = (c: string) => L('M17 13 Q14 9 17 5 M24 11 Q21 7 24 2 M31 13 Q28 9 31 5', c, 1.8);
const heap = (y = 42) => [[6, 0], [14, 2], [34, 2], [42, 0], [10, -4], [38, -4], [24, 3]].map(([x, dy]) => P(`M${x - 5} ${y + dy} a5 2.400 0 1 0 10 0 a5 2.400 0 1 0 -10 0Z`, GOLD, 1.2)).join('');

/** Every treasure by its name. Those with one name in several games look the same in them. */
export const ITEM_ART: Record<string, string> = moddable('itemArt', {
  // ─── The North ───
  'Smith-wrought Sword': blade({ mark: M.hammer(IRON) }),
  'Nanna’s Mail': mail({ c: SILVER, trim: '#7c5bb0', sign: M.flower('#b79be0') }),
  'Yew Bow of Ullr': bow({ arrow: STEEL, tips: '#5f86b8', mark: M.snow('#8cc7e8') }),
  'Baldr’s Shining Mail': mail({ back: glow('#ffe27a', 24, 26, 24), c: '#f3dc92', trim: '#fff7d6', sign: M.sun('#fffbe6') }),
  'Tyr’s Oathblade': blade({ edge: 'broad', hilt: GOLD, guard: 'lobes', mark: M.hand('#8a2a20'), grip: RED }),
  'Girdle of Might': belt(LEATHER, GOLD, M.hammer('#5a3a12')),
  'Falcon-feather Whistle': feather('#a8794a', '#5b3a1e', L('M17 34 L22 30 M20 29 L27 24 M24 23 L32 17', '#5b3a1e', 2)) + tilt(P('M20 26 H28 V48 H20Z', BONE, 1.7) + dot(24, 33, 1.6, INK) + dot(24, 38.5, 1.6, INK), -45),
  'Skadi’s Hunting Bow': bow({ shape: 'recurve', c: '#9fc3dc', tips: '#f4fbff', grip: '#3f5f80', band: SILVER, mark: M.mountain('#6f8aa3') }),
  'Basket of Golden Apples': basket([[15, 20], [24, 16], [33, 20]].map(([x, y]) => C(x, y, 6, GOLD) + dot(x - 2, y - 2, 1.5, '#fff3b8') + L(`M${x} ${y - 6} q1 -3 3 -3`, '#5d7a2e', 1.8)).join('')),
  'Staff of the Völva': tilt(B('M24 12 V54', WOOD, 3) + P('M18 11 Q13 2 24 -6 Q35 2 30 11 L24 15Z', 'none', 5) + L('M18 11 Q13 2 24 -6 Q35 2 30 11 L24 15Z', BRONZE, 2.4) + C(24, 4, 4, '#8b5cc7') + B('M20.500 18 H27.500', BRONZE, 1.6)),
  'Wind-knots': knots('#c9a56a', '#8fc4dc'),
  'Sword of the Long Road': blade({ edge: 'thin', hilt: BRONZE, guard: 'crescent', grip: '#4f6b8a', back: P('M27 40 Q38 38 36 30 Q42 36 38 44 Q33 48 27 44Z', BLUE, 1.3), mark: L('M-4 -14 L4 -10 M-4 6 L4 2', INK, 2) }),
  'Whetstone Shield': shield('#9aa0a4', L('M12 14 L20 19 L16 26 M30 12 L33 20 L38 21 M22 34 L29 31 L33 37', '#5f656a', 1.7), '#6d7378', '#d7dbdd'),
  'Mistletoe Dart': tilt(B('M24 8 V50', '#7a8f45', 1.8) + P('M24 -6 L29 9 L24 13 L19 9Z', '#cfe0a0', 1.6)) + mistle(17, 31, -45) + mistle(23, 26, 20),
  'Hel’s Cauldron': pot('#4a4f58', '#7ad06a', M.skull('#d9dfce'), steam('#8fe07c')),
  'Vafthrúdnir’s War-coat': mail({ c: '#8397ad', weave: 'lamellar', trim: '#33485e', sign: halo('#33485e') + M.eye('#f2f0df', '#2c6fa8') }),
  'Fang of Fenrir': blade({ edge: 'tooth', c: BONE, hilt: '#4b4f57', guard: 'none', pommel: 'beast', grip: DARK, front: B('M18 34 Q24 38 30 34', RED, 2.4) }),
  'Rune-etched Axe': axe(bearded, { front: at(34, 8, M.runeS('#2f6f9f'), 0.62) }),
  'Sindri’s Hauberk': mail({ c: BRONZE, weave: 'scale', trim: GOLD, sign: M.anvil('#4a2a14') }),
  'The Auger Rati': tilt(B('M12 2 H36', WOOD, 4) + B('M24 4 V20', IRON, 2.6) + P('M19 19 H29 L28 24 L20 28 L28 32 L20.500 36 L27 40 L24 51 L21 41 L27 37 L20 33 L28 28 L20 24Z', STEEL, 1.6), 30),
  'Gram': blade({ edge: 'broad', c: '#d8e6f2', hilt: GOLD, guard: 'wings', pommel: 'gem', gem: '#d23a2f', grip: '#5b2320', mark: M.serpent('#3a7a55') }),
  'Boar-crest Mail': mail({ trim: '#8a2f22', sign: halo('#e8d8a8') + M.boar('#6b3a1e') }),
  'Tyr’s Oath-ring': L('M15 38 A14.500 14.500 0 1 1 33 38', INK, 8.500) + L('M15 38 A14.500 14.500 0 1 1 33 38', GOLD, 5.600) + `<path d="M15 38 A14.500 14.500 0 1 1 33 38" stroke="#7a5312" stroke-width="5.600" stroke-dasharray="1.200 3.600"/>` + P('M11 35 L18 34 L18 42 L12 42Z', '#f7dc85') + P('M37 35 L30 34 L30 42 L36 42Z', '#f7dc85') + at(24, 26, M.runeT('#b3312a'), 0.8),
  'Barrow-blade': blade({ edge: 'old', c: '#8c9a7e', hilt: '#6d6248', grip: '#4b4030', pommel: 'ring' }) + dot(33, 17, 1.4, '#7a4a20') + dot(28, 21, 1.1, '#7a4a20'),
  'Grave-gold Ring': ring('#c99b35', C(24, 15, 6, '#8e1f2d') + dot(22, 13, 1.5, '#f08a90'), P('M3 42 Q12 33 24 39 Q36 33 45 42 V46 H3Z', '#5e4730')),
  'Wolfskin Cloak': cloak('#8b8f94', L('M12 24 l2 5 l2 -5 M31 24 l2 5 l2 -5 M9 34 l2 5 l2 -5 M34 34 l2 5 l2 -5 M17 33 l2 5 l2 -5', '#5b5f66', 1.5), GOLD, at(24, 12, `<g stroke="${INK}" stroke-width="1.500">${M.wolf('#a9adb2')}</g>`, 1.15)),
  'Yew Bow of the Old Kings': bow({ c: '#8a4f28', band: GOLD, tips: GOLD, grip: RED, mark: `<g stroke="${INK}" stroke-width="1.500">${M.crown(GOLD)}</g>` }),
  'Draugr’s Helm': helm('#75806f', P('M8 28 H40 V32 L35 40 Q29 41 27 34 L24 41 L21 34 Q19 41 13 40 L8 32Z', '#5d6758', 1.7) + dot(16.5, 34, 2.6, '#7df0d0') + dot(31.500, 34, 2.6, '#7df0d0') + L('M24 8 V28 M12 16 L17 20 M36 14 L32 17', '#3d463a', 2)),
  'Rune-bone': bone(BONE) + at(24, 24, M.runeS(RED), 0.85, 45),
  'Ember-stone': stone('#4a3a36', L('M16 32 L21 23 L18 15 M21 23 L31 26 L35 17 M31 26 L28 36', '#ff8a2a', 2.4) + dot(21, 23, 2.4, '#ffe08a') + dot(31, 26, 2.2, '#ffe08a'), '#ff7a1f'),
  'Healing Moss': P('M4 35 Q8 27 18 30 Q26 24 34 30 Q43 28 45 37 Q36 45 24 43 Q10 45 4 35Z', '#8c8f8a', 1.7) + P('M7 32 Q4 20 14 20 Q16 10 25 14 Q35 9 36 20 Q46 22 41 33 Q35 28 30 34 Q24 28 18 34 Q12 28 7 32Z', '#6ea64e', 1.7) + [[14, 25], [22, 19], [30, 22], [36, 27], [24, 27]].map(([x, y]) => L(`M${x} ${y} v-4 m-2 1.500 l2 2 l2 -2`, '#c8e58f', 1.3)).join(''),
  'Giant-feller': axe('M21 4 Q12 5 6 -2 Q2 10 6 22 Q12 15 21 16 H27 Q36 15 42 22 Q46 10 42 -2 Q36 5 27 4Z', { c: '#aab4bd', shaft: '#6b3f1d', front: L('M10 4 Q7.500 10 10 16 M38 4 Q40.500 10 38 16', '#ffffffaa', 1.5) + B('M20.500 2 H27.500 M20.500 18 H27.500', GOLD, 1.6) }),
  'Ægir’s Cup': cup('#5a8fa8', M.wave('#e4f7ff'), P('M13 13 Q17 6 21 11 Q25 4 29 10 Q33 7 35 13 Q24 18 13 13Z', '#8fd4ea', 1.2)),
  'Frozen Rune': P('M24 2 L36 13 L39 30 L24 46 L9 30 L12 13Z', ICE, 1.7) + L('M24 2 L20 14 L9 30 M20 14 L36 13 M20 14 L24 46', '#ffffffcc', 1.3) + at(25, 26, M.runeT('#2d5f97'), 0.9),
  'Knotted Wind-rope': rope('M10 30 Q6 16 22 13 Q40 11 40 25 Q40 38 25 38 Q14 38 15 28 Q17 20 26 21 Q33 23 30 29', '#a98a5c') + P('M4 30 Q4 24 11 26 Q18 25 17 31 Q17 37 10 35 Q4 37 4 30Z', '#c9a56a', 1.6) + L('M6 38 L3 45 M10 38 L10 46 M14 37 L17 44', '#c9a56a', 2) + at(37, 8, M.bolt('#f5cf4a'), 0.6),
  'Thief’s Candle': candle('#efe2b8', P('M10 34 H38 Q37 43 24 43 Q11 43 10 34Z', IRON, 1.7) + B('M38 36 Q46 34 43 41 Q40 44 36 41', IRON, 1.6)),
  'Wyrm-scale Byrnie': mail({ c: GREEN, weave: 'scale', trim: '#d7b04a', ink: '#17381a' }),
  'Dragon-tooth Sword': blade({ edge: 'jag', c: BONE, hilt: '#8a2a20', guard: 'horns', grip: DARK, pommel: 'beast' }),
  'Ring of Nine Nights': ring(GOLD, [0, 1, 2, 3, 4, 5, 6, 7].map((k) => { const a = Math.PI * (0.12 + k * 0.109); return `<circle cx="${(24 + Math.cos(a) * 19).toFixed(1)}" cy="${(24 + Math.sin(a) * 19).toFixed(1)}" r="2.900" fill="none" stroke="${INK}" stroke-width="3"/><circle cx="${(24 + Math.cos(a) * 19).toFixed(1)}" cy="${(24 + Math.sin(a) * 19).toFixed(1)}" r="2.900" fill="none" stroke="#ffe08a" stroke-width="1.500"/>`; }).join(''), '', 4).replaceAll('cy="29" r="12.500"', 'cy="21" r="12"').replace('M15 23 Q18 18.500 22 18', 'M15 15 Q18 10.500 22 10'),

  // ─── The Slavic tale ───
  'Sword of Kiy': blade({ hilt: GOLD, guard: 'crescent', gem: '#3d6cb0', mark: M.tower('#7a5a2a') }),
  'Vasilisa’s Mail': mail({ c: '#eef1f3', trim: RED, sign: L('M-9 -4 L-4 -9 L1 -4 L-4 1Z M-1 4 L4 -1 L9 4 L4 9Z M2 -9 L8 -3 M-8 3 L-2 9', RED, 2) }),
  'Bow of the Four Winds': bow({ shape: 'recurve', c: '#5d8fb5', tips: '#dff2fb', arrow: '#dff2fb', grip: '#23486b', mark: M.spiral('#9ad2ea') }),
  'Mail of the Outpost': mail({ weave: 'lamellar', trim: RED, sign: halo(RED) + M.tower('#f3e6c0') }),
  'Yarovit’s Oathblade': blade({ edge: 'broad', c: '#f0dfa2', hilt: '#c98a26', guard: 'horns', pommel: 'gem', gem: RED, mark: M.sun('#a8401c') }),
  'Belt of Svyatogor': belt('#5c6b4a', '#a9b0b5', M.mountain('#4e5a66'), SILVER),
  'Feather of Finist the Falcon': glow('#ffb347', 28, 20, 22) + feather('#e2602a', '#ffd35a', at(33, 13, M.eye('#ffe9a8', '#2c6fa8'), 0.42, -45) + L('M14 38 L19 34 M17 32 L24 27', '#ffd35a', 1.8)),
  'Dzevana’s Hunting Bow': bow({ shape: 'horned', c: '#a98055', tips: BONE, grip: GREEN, band: '#5f8a3a', mark: M.leaf('#6fa84a') }),
  'Midsummer Herbs': L('M24 44 L12 14 M24 44 L24 10 M24 44 L36 14 M24 40 L6 24 M24 40 L42 24', '#4d7a34', 2.2) + at(24, 10, `<g>${M.flower('#f4f1e2')}</g>`, 0.85) + at(11, 13, M.flower('#7a86d8'), 0.75) + at(37, 13, M.flower('#e58a3a', '#7a3a14'), 0.75) + at(6, 24, M.leaf('#7fae4a'), 0.65, -50) + at(42, 24, M.leaf('#7fae4a'), 0.65, 50) + B('M18 32 Q24 35 30 32', RED, 2.6) + P('M21 35 L16 45 L23 41Z M27 35 L32 45 L25 41Z', RED, 1.2),
  'Morana’s Staff': tilt(B('M24 6 V54', '#5b5f74', 3) + P('M24 8 Q8 6 10 -6 Q14 0 22 -1 L29 -3 L28 8Z', '#dfe9f2', 1.7) + C(24, 13, 2.8, '#5aa9d8')) + at(13, 11, M.snow('#7fb8d8'), 0.6),
  'Knotted Winds': P('M10 26 Q8 42 24 43 Q40 42 38 26 Q33 18 24 18 Q15 18 10 26Z', '#d8e6ea', 1.7) + P('M24 19 Q12 18 7 7 Q18 8 24 17 Q30 8 41 7 Q36 18 24 19Z', '#b9d2da', 1.6) + P('M19 16 H29 V21 H19Z', RED, 1.4) + at(24, 32, M.spiral('#4f8aa8'), 0.8),
  'Sword Left in the Grass': blade({ turn: 180, hilt: BRONZE, c: '#b9c0ae' }) + P('M2 47 Q5 34 10 28 Q9 38 13 47Z M9 47 Q14 33 19 25 Q17 37 20 47Z M28 47 Q30 34 27 27 Q35 34 34 47Z M33 47 Q38 37 45 31 Q41 40 43 47Z M17 47 Q20 40 24 37 Q29 40 30 47Z', '#6d9a45', 1.4),
  'Millstone Shield': C(24, 24, 20, '#b7ab97', 1.8) + L([0, 45, 90, 135, 180, 225, 270, 315].map((a) => { const r = (a * Math.PI) / 180; return `M${(24 + Math.cos(r) * 7).toFixed(1)} ${(24 + Math.sin(r) * 7).toFixed(1)} L${(24 + Math.cos(r + 0.35) * 18).toFixed(1)} ${(24 + Math.sin(r + 0.35) * 18).toFixed(1)}`; }).join(' '), '#6b604f', 1.9) + C(24, 24, 5.5, '#4a3626') + B('M24 24 H24.100', IRON, 2.4),
  'Likho’s Needle': tilt(P('M21.500 6 Q21.500 -3 24 -3 Q26.500 -3 26.500 6 L25 50 H23Z', STEEL, 1.5) + L('M24 0 V5', INK, 1.7), 40) + B('M39 8 Q46 20 34 26 Q22 32 32 40 Q40 45 44 38', RED, 1.2) + at(14, 14, M.eye('#f0e6b0', '#4f7a2a'), 0.8),
  'Morana’s Kettle': pot('#56687c', '#bfe6f5', M.snow('#e6f6ff'), P('M40 24 L47 14 L44 13 L38 20Z', '#56687c', 1.5) + steam('#d3ecf7')),
  'Coat of the Glutton': mail({ c: '#a5713d', weave: 'coat', trim: '#e2c28a', front: [21, 28, 35].map((y) => C(27, y, 1.9, GOLD, 1)).join('') + L('M20 24 L17 26 M20 31 L16 33', '#5b3817', 1.6) + P('M13 34 H20 V40 H13Z', '#c08a50', 1.2) }),
  'Fang of the Hound': blade({ edge: 'tooth', c: '#f3e8c6', hilt: '#7a1f1a', guard: 'crescent', grip: '#7a1f1a', pommel: 'ball' }),
  'Rock-breaker Axe': axe('M20 0 H28 L40 -1 L43 9 L39 19 L28 16 H20 L9 13 V3Z', { c: '#9aa3ab', front: L('M36 2 L33 8 L38 12', INK, 1.4) }) + P('M4 39 L9 33 L15 36 L14 43 L7 44Z', '#8a8378', 1.4) + P('M16 41 L20 38 L24 42 L20 46Z', '#a19a8d', 1.4),
  'Fire-born Hauberk': mail({ c: '#c4532a', weave: 'scale', trim: '#ffc653', ink: '#5a1d0c', sign: M.flame('#ffb13a', '#fff0b0') }),
  'The Copper Lizard': B('M30 11 Q36 20 26 25 Q15 30 20 38 Q26 45 38 41', '#4f9c7c', 5) + B('M29 17 L38 14 M31 20 L23 14 M20 29 L11 26 M21 34 L28 33', '#4f9c7c', 2) + P('M24 10 Q25 2 32 3 Q38 5 35 12 Q31 17 24 10Z', '#5fb592', 1.6) + dot(30, 7, 1.4, '#ffe08a') + P('M26 3 L27 -1 L29.500 1.500 L32 -1.500 L34 1.500 L37 0 L36 5 Z', GOLD, 1.1) + L('M31 21 Q26 26 20 30', '#c9743a', 2),
  'Samosek': L('M4 26 Q8 8 25 4 M9 33 Q14 15 32 10', '#8fd0f0', 2) + blade({ edge: 'wave', c: '#dcecf5', hilt: '#2f6f8f', guard: 'wings', gem: '#7fe0ff', grip: '#23486b' }),
  'Mail of the Builder': mail({ c: '#a79f92', weave: 'lamellar', trim: '#6d5537', sign: halo('#6d5537') + M.hammer('#efe3c2') }),
  'Yarovit’s Oath-ring': ring(GOLD, C(24, 14, 8, '#f7dc85') + at(24, 14, M.sun('#b3401c'), 0.62)),
  'Kurgan Sword': blade({ edge: 'akinak', c: '#a9a184', hilt: GOLD, guard: 'lobes', pommel: 'beast', grip: GOLD }),
  'Grave-gold Temple-ring': B('M12 22 Q12 5 24 5 Q36 5 36 22', GOLD, 2) + P('M10 21 Q24 30 38 21 Q42 28 39 34 L37 42 L32 38 L28.500 46 L24 39 L19.500 46 L16 38 L11 42 L9 34 Q6 28 10 21Z', GOLD, 1.7) + [16, 24, 32].map((x) => dot(x, 32, 1.9, '#8e1f2d')).join(''),
  'Wolfskin Coat': mail({ c: '#8f8a84', weave: 'fur', trim: '#d8d2c6', ink: '#4c4843', sign: '' }) + P('M13 11 Q24 24 35 11 L32 7 Q24 14 16 7Z', '#d8d2c6', 1.4),
  'Bow of the Old Princes': bow({ shape: 'recurve', c: '#7a2a22', tips: GOLD, band: GOLD, grip: GOLD, arrow: GOLD }),
  'Navi’s Helm': helm('#6f7f8c', P('M12 28 H36 L34 41 L24 46 L14 41Z', '#4f5c68', 1.7) + dot(19, 33, 2.4, '#bfe9ff') + dot(29, 33, 2.4, '#bfe9ff') + L('M24 34 V40', INK, 1.6) + L('M9 26 H39', '#a7b6c2', 2.4), P('M20 9 Q23 6 24 -1 Q25 6 28 9Z', '#a7b6c2', 1.5)),
  'Dead Man’s Hand': P('M15 45 V31 L7 24 Q5 20 9 20 L15 24 L12 8 Q13 4 16 7 L20 20 L20 4 Q22 0 24.500 4 L25 20 L29 6 Q32 3 33 7 L31 22 L37 14 Q41 13 40 17 L33 32 V45Z', '#a9b79a', 1.7) + L('M13 14 L16 13 M20.500 11 H24.500 M28 13 L31.500 14 M35 18 L37.500 20 M18 32 H31', '#5c6a50', 1.4) + P('M13 38 H35 V46 H13Z', '#5b4a3a', 1.5),
  'Tear-grass': L('M24 46 Q22 28 24 12 M24 46 Q14 32 10 20 M24 46 Q34 32 38 20 M24 46 Q10 40 5 32 M24 46 Q38 40 43 32', '#4f8a6a', 3) + [[24, 9], [10, 17], [38, 17], [5, 29], [43, 29]].map(([x, y]) => P(`M${x} ${y - 7} Q${x + 5} ${y + 1} ${x} ${y + 3} Q${x - 5} ${y + 1} ${x} ${y - 7}Z`, '#9fd8f2', 1.3)).join(''),
  'Volot-feller': tilt(B('M24 14 V52', WOOD, 3.4) + P('M17 16 Q13 2 24 -5 Q35 2 31 16Z', '#8a929a', 1.7) + P('M14 0 L18 4 L15 8Z M34 0 L30 4 L33 8Z M13 11 L17 12 L15 16Z M35 11 L31 12 L33 16Z', SILVER, 1.2) + B('M19 17 H29', GOLD, 1.8)),
  'Sadko’s Coin': C(24, 24, 19, GOLD, 1.8) + `<circle cx="24" cy="24" r="15.500" stroke="#8a5f14" stroke-width="1.500" stroke-dasharray="1.500 2.500"/>` + at(24, 24, M.ship('#7a4a14', '#fff6d0'), 1.1),
  'Karachun’s Icicle': P('M10 6 Q24 1 38 6 L35 15 L31 28 L29 17 L24 47 L19 17 L16 31 L13 15Z', ICE, 1.7) + L('M15 9 L17 20 M23 8 L24 34 M32 9 L31 18', '#ffffff', 1.6) + P('M8 8 Q8 2 15 4 Q20 -1 26 3 Q34 0 37 4 Q42 5 39 10 Q34 7 30 10 Q24 6 19 10 Q13 7 8 8Z', '#f6fbff', 1.4),
  'Wind in a Knot': at(24, 10, M.spiral('#7fbdd6'), 0.9) + rope('M4 34 Q16 34 22 28 Q32 18 34 28 Q34 38 24 34 Q14 30 14 24 Q16 16 26 26 Q32 34 44 34', '#d0c09a'),
  'Zmey-scale Mail': mail({ c: '#96322c', weave: 'scale', trim: '#e39a35', ink: '#3b0f0c', sign: halo('#2a1410') + M.dragon('#f08a3a') }),
  'Zmey-tooth Sword': blade({ edge: 'tooth', c: '#cfdc9a', hilt: '#3f7a3a', guard: 'wings', grip: '#23461f', pommel: 'gem', gem: '#ffd23f' }),
  'Koschei’s Gold Ring': ring('#d8a62c', P('M24 2 Q32 9 31 16 Q30 22 24 22 Q18 22 17 16 Q16 9 24 2Z', '#f2ecd8', 1.6) + L('M24 6 V18', INK, 1.7) + dot(24, 6, 1.4, INK)),

  // ─── The Tale of Arna ───
  'Blade of Erevion': blade({ edge: 'leaf', c: '#cfe6f5', hilt: SILVER, guard: 'crescent', grip: '#2b4f86', gem: '#5aa9ff', mark: M.star('#3d6cb0') }),
  'Mail from the Havens': mail({ c: '#dbe8ef', trim: '#3d7f9f', sign: halo('#3d7f9f') + M.ship('#efe3c2') }),
  'Belthrending': bow({ c: '#3b3436', string: '#c23b30', tips: IRON, grip: '#8a2a20', arrow: '#2a2a30' }),
  'Dragon-helm of Dor-lúmin': helm('#cf9d35', P('M8 28 H40 V34 L33 42 H29 V33 H19 V42 H15 L8 34Z', '#b07d22', 1.7) + L('M10 26 H38', '#fbe39a', 2), P('M14 12 Q10 2 22 3 Q32 -3 40 6 L46 5 L43 12 L36 12 Q28 7 25 13Z', '#a8302a', 1.6) + dot(38, 8, 1.3, '#ffe08a')),
  'Varsil': glow('#fff2b0', 30, 18, 18) + blade({ c: '#f1f6fa', hilt: GOLD, guard: 'horns', pommel: 'gem', gem: '#f7f2d2', grip: DARK, mark: at(0, -11, M.sun('#d8931f')) + at(0, 11, M.moon('#4f7fb5')) }),
  'Belt of Tulgas': belt('#a23a2a', GOLD, M.hand('#6b3410')),
  'Horn of the Far Shore': P('M5 12 Q9 6 14 9 Q18 28 36 26 L44 18 Q49 33 39 41 Q10 46 5 12Z', '#efe3c2', 1.7) + P('M36 26 L44 18 Q49 33 39 41Z', GOLD, 1.6) + B('M11 19 L15.500 16 M20 34 L23 27', GOLD, 2) + L('M8 14 Q22 -4 35 24', '#4f7fa5', 1.8),
  'Bow of the Great Hunter': bow({ shape: 'horned', c: '#5a3d24', tips: GOLD, arrow: GOLD, grip: '#3a5a34', mark: M.stag('#8a5a2a') }),
  'Basket of Yovenna’s Seeds': basket([[12, 20], [20, 16], [28, 16], [36, 20]].map(([x, y]) => L(`M${x} 26 V${y - 4}`, '#4d7a34', 1.8) + P(`M${x} ${y - 3} q-6 0 -6 -6 q6 0 6 6 q0 -7 6 -7 q0 7 -6 7Z`, '#8cc25a', 1.2)).join('') + [14, 21, 27, 34].map((x) => C(x, 23, 2.6, '#e6c27a', 1.1)).join('')),
  'Seeing-stone': C(24, 23, 18, '#23253a', 1.8) + dot(24, 25, 11, '#5a2a4a') + dot(24, 26, 7, '#c24a2a') + dot(24, 27, 3.4, '#ffc85a') + L('M12 17 Q16 9 24 8', '#ffffffaa', 2) + P('M12 38 H36 L40 45 H8Z', BRONZE, 1.6),
  'Song of Tirúviel': P('M11 45 V7 Q12 2 17 4 Q26 14 40 9 Q43 28 19 45Z', '#3f6d8f', 1.7) + P('M16 40 V11 Q26 19 36 14 Q36 27 16 40Z', '#efe6cf', 1.3) + L('M20 14 V37 M24.500 16 V33 M29 16 V29', '#a8842f', 1.3) + at(38, 34, M.flower('#f3f6ff', '#8fb6e0'), 0.75),
  'Blade of the Golden Flower': blade({ edge: 'leaf', c: '#f6e6a8', hilt: GOLD, guard: 'none', grip: GREEN, front: at(24, 34, `<g stroke="${INK}" stroke-width="1.200">${M.flower('#f6c83c', '#b3601c')}</g>`, 0.95) }),
  'Shield of Azgor': P('M24 3 L42 11 V29 L24 45 L6 29 V11Z', '#6f7a86', 1.8) + L('M24 8 L38 14 V27 L24 39 L10 27 V14Z', GOLD, 2) + at(24, 23, M.runeD('#f0d58a'), 0.85),
  'Morhul-knife': glow('#7fe8c0', 32, 16, 16) + blade({ edge: 'knife', c: '#d5f0e4', hilt: '#23232b', guard: 'horns', grip: '#23232b', pommel: 'gem', gem: '#7fe8c0' }),
  'Cauldron of the Last Ship': pot('#4f7f93', '#dff3fa', M.ship('#e8d6a5'), steam('#cfeaf5')),
  'Coat of Glorung’s Scales': mail({ c: '#dba632', weave: 'scale', trim: '#8a2a20', ink: '#6d4208', sign: '' }) + P('M10 11 L14 4 L18 9 M38 11 L34 4 L30 9', '#8a2a20', 1.4),
  'Fang of Carvaroth': blade({ edge: 'tooth', c: '#f1d9c0', hilt: '#33262a', guard: 'horns', grip: '#33262a', pommel: 'beast', mark: at(3, 6, dot(0, 0, 6, '#ff5a2a')) }),
  'Axe of Balagost': axe('M21 2 L12 -1 L14 9 L12 17 L21 14 H27 L41 21 L44 8 L41 -5 L27 2Z', { c: '#b8c2cc', shaft: '#4b3a30', front: at(35, 8, M.gem('#3d8fd0'), 0.6) + B('M20.500 22 H27.500 M20.500 46 H27.500', GOLD, 1.6) }),
  'Hauberk of Nogrud': mail({ c: '#69737e', trim: GOLD, sign: halo(GOLD) + M.gem('#c2342c') }),
  'Nardi’s Wedge': P('M3 44 Q10 33 20 36 L27 43 L32 34 Q42 32 46 44Z', '#8a8378', 1.7) + P('M18 20 H34 L27.500 43 H25Z', STEEL, 1.7) + L('M21 23 L25 39', '#ffffffaa', 1.4) + tilt(B('M24 14 V38', WOOD, 2.6) + P('M15 2 H33 V13 H15Z', '#7a4f2a', 1.7) + L('M18.500 3 V12 M29.500 3 V12', GOLD, 1.8), -60).replace('rotate(-60 24 24)', 'translate(2 -9) rotate(-60 24 24)'),
  'Dragon-bane of Nogrud': axe('M18 1 H30 V14 H18Z M30 3 Q40 3 46 10 Q38 9 30 12Z', { c: '#8f9aa6', shaft: '#3d3a40', front: P('M12 0 H18 V15 H12Z', '#aab6c2', 1.6) + at(24, 7.5, M.flame('#d2402a'), 0.55) + P('M20 1 L24 -7 L28 1Z', STEEL, 1.4) }),
  'Mail of Bavin’s Company': mail({ c: '#aab7c4', trim: '#2f5fa0', sign: halo('#2f5fa0') + M.mountain('#e8eef4') }),
  'Signet of Girvon': ring(SILVER, P('M15 6 H33 V22 H15Z', '#2a2f3a', 1.8) + L('M17 8 H31 V20 H17Z', SILVER, 1.3) + at(24, 14, M.tree('#e3e9ee'), 0.55)),
  'Blade of the Farthest West': blade({ edge: 'gladius', c: '#dfe3e6', hilt: '#8a2a20', guard: 'crescent', grip: '#2b2b33', pommel: 'gem', gem: GOLD, mark: M.serpent('#c23b30') }),
  'Brooch of Arvor': C(24, 24, 17, SILVER, 1.7) + C(24, 24, 11.5, '#21324a') + at(24, 24, M.star('#f4f9ff'), 0.95) + tilt(B('M24 2 V46', GOLD, 1.2), 60).replace('<g', '<g opacity="0.9"') + C(24, 24, 3, '#7fc4ff', 1.1),
  'Cloak of Grey Fur': cloak('#a4a8ab', L('M11 26 Q14 34 10 42 M17 24 Q19 34 17 43 M31 24 Q29 34 31 43 M37 26 Q34 34 38 42', '#74797d', 1.6), '#6fa84a', P('M9 16 Q12 6 18 6 Q24 12 30 6 Q36 6 39 16 Q35 14 33 18 Q29 14 24 18 Q19 14 15 18 Q13 14 9 16Z', '#e9ebeb', 1.6)),
  'Steel Bow of Númendor': bow({ shape: 'long', c: '#a9b6c2', tips: GOLD, grip: '#21324a', string: '#d6e6f2', mark: M.star('#8aa8c8') }),
  'Crowned Helm': helm('#cbd3da', P('M13 28 H35 V31 L31 40 H28 V32 H20 V40 H17 L13 31Z', '#aeb8c1', 1.7) + P('M8 28 L6 13 L14 20 L17 10 L24 19 L31 10 L34 20 L42 13 L40 28Z', GOLD, 1.7) + dot(24, 24, 2.2, '#c23b30') + dot(15, 24.5, 1.6, '#3d8fd0') + dot(33, 24.5, 1.6, '#3d8fd0')),
  'Knucklebone of Dread': knuckle('#d6cfb8', at(24, 24, M.skull('#2a2026').replaceAll(INK, '#e0503a'), 0.8)),
  'Jar of Live Coals': jar('#8d5130', '#e8c27a', '#ff8a2a') + [[19, 12], [24, 11], [29, 12]].map(([x, y]) => C(x, y, 2.8, '#ffb347', 1.1)).join(''),
  'Leaves of Athelwort': leafy('#5f9a5a') + dot(24, 45, 2, INK),
  'Knife from Gondalin': glow('#7fc8ff', 32, 16, 17) + blade({ edge: 'knife', c: '#cfeaff', hilt: GOLD, guard: 'crescent', grip: '#efe3c2', gem: '#3d8fd0', mark: at(2, 3, M.runeS('#3d6cb0')) }),
  'Shell of Still Water': P('M24 43 Q18 43 17 39 Q4 32 5 20 Q9 10 15 12 Q19 4 24 8 Q29 4 33 12 Q39 10 43 20 Q44 32 31 39 Q30 43 24 43Z', '#f2d6c4', 1.7) + L('M24 40 V12 M21 39 Q14 28 14 16 M27 39 Q34 28 34 16 M18 38 Q9 31 8 22 M30 38 Q39 31 40 22', '#c98f7a', 1.5) + dot(24, 33, 3.6, '#fdfdfd') + dot(23, 32, 1.2, '#9fd0e8'),
  'Frost in a Locket': locket,
  'Storm-knot': rope('M6 40 Q20 40 26 30 Q36 14 24 12 Q12 14 22 30 Q28 40 42 40', '#7d8aa0') + at(37, 13, M.bolt('#ffd23f'), 0.85) + at(11, 14, M.bolt('#ffd23f'), 0.6),
  'Burglar’s Candle': candle('#f3ead0', B('M15 34 Q10 24 17 14 M33 34 Q38 24 31 14 M15 34 H33', BRONZE, 1.4) + P('M12 34 H36 V40 H12Z', BRONZE, 1.7) + B('M17 13 Q24 -4 31 13', BRONZE, 1.4) + P('M31 40 Q34 34 40 36 Q45 38 44 43 H31Z', '#8a8f96', 1.4) + C(39, 36, 2, '#c9a0a0', 1) + dot(42, 39.5, 1, INK)),
  'Starsilver Shirt': mail({ back: glow('#dff2ff', 24, 26, 24), c: '#f4fafe', trim: '#8fb6d8', ink: '#6f95b855', sign: M.star('#8fc4ee') }),
  'Sword from the Dragon’s Bed': blade({ c: '#dce3e8', hilt: '#c9932a', guard: 'wings', pommel: 'gem', gem: '#3f9f6a', grip: '#6a2a20', turn: 150 }) + heap(42),
  'Cup That Fills with Coins': cup(GOLD, M.gem('#c23b30'), [[17, 11], [24, 9], [31, 11], [21, 6], [28, 5]].map(([x, y]) => P(`M${x - 5} ${y} a5 2.600 0 1 0 10 0 a5 2.600 0 1 0 -10 0Z`, '#ffe08a', 1.2)).join('')) + C(8, 41, 3.4, '#ffe08a') + C(41, 38, 3.4, '#ffe08a'),

  // ─── Tales of Britain ───
  'Three-blow Sword': L('M6 22 L15 9 M11 27 L21 13 M2 15 L9 4', '#e8c04a', 2.6) + blade({ hilt: '#3f6d4a', guard: 'horns', grip: '#23461f', pommel: 'ring' }),
  'Mail of the Emperor Macsen': mail({ c: '#d9a441', weave: 'plate', trim: '#8a1f2a', ink: '#6d4208aa', front: P('M12 41 L15 47 L18 42 L21 48 L24 43 L27 48 L30 42 L33 47 L36 41 Q24 45 12 41Z', '#8a1f2a', 1.2) }),
  'Bow of the Iceni': bow({ shape: 'recurve', c: '#a87440', tips: '#2f5fa0', band: '#2f5fa0', grip: '#2f5fa0', mark: M.horse('#2f5fa0') }),
  'Noonday Mail': mail({ c: '#f0cf6a', weave: 'lamellar', trim: '#c9641f', ink: '#8a5a1477', sign: halo('#fff3c4') + M.sun('#e07a1f') }),
  'Spear of Lleu': glow('#ffe27a', 34, 14, 16) + spear('M24 -8 L31 8 L24 18 L17 8Z', '#fbeaa8', { shaft: '#e8dcc0', front: at(24, 6, M.sun('#d8781f'), 0.5) + B('M20.500 19 H27.500', GOLD, 1.8) }),
  'Belt of Oak and Iron': belt('#6b4a2a', IRON, M.oak('#9fc25a'), '#a9b0b5'),
  'Song of the Three Birds': B('M3 38 Q24 30 45 38', '#6b4a2a', 2.6) + [[10, 26, '#d8a02a'], [24, 21, '#3f8f6a'], [38, 26, '#c2442f']].map(([x, y, c]) => at(x as number, y as number, P('M-7 2 Q-6 -8 1 -8 Q4 -8 5 -5 L9 -4 L5 -2 Q4 7 -3 7 L-9 10Z', c as string, 1.6) + dot(2, -5, 1.1, INK))).join('') + L('M15 8 V14 M15 8 L20 7 M31 7 V13 M31 7 L36 8', '#e8c04a', 1.8) + dot(13.5, 14, 2, '#e8c04a') + dot(29.500, 13, 2, '#e8c04a'),
  'Bow of the Fianna': bow({ c: '#7a8f45', tips: BONE, grip: GREEN, arrow: STEEL, mark: M.knot('#4f9c5a') }),
  'Bride’s Cross of Rushes': [0, 90, 180, 270].map((a) => tilt(P('M20 17 H27 L26 2 H21Z', '#c9b45a', 1.5) + L('M22.500 4 V16 M24.800 4 V16', '#7d6a22', 1.1) + B('M20.500 5 H26.500', '#8a5a2a', 1), a)).join('') + P('M16 16 H32 V32 H16Z', '#d8c46a', 1.6) + L('M16 32 L32 16 M16 16 L32 32 M20 16 L16 20 M28 16 L32 20 M16 28 L20 32 M32 28 L28 32', '#7d6a22', 1.3),
  'The Morrígan’s Cry': P('M4 38 Q9 20 22 14 Q26 5 34 7 L46 13 L36 17 Q38 30 24 35 L13 45 L15 36Z', '#2b2b38', 1.6) + L('M12 34 Q18 24 28 21 M15 38 Q22 32 30 26', '#6a6f94', 1.6) + dot(33, 11.5, 1.8, '#e0402f') + L('M42 20 L46 23 M39 22 L41 27 M44 7 L47 4', '#c2342c', 1.8),
  'Cloak of Mist': cloak('#9fb4c0', at(15, 30, M.spiral('#e9f3f8'), 0.7) + at(33, 33, M.spiral('#e9f3f8'), 0.6), SILVER) + L('M1 44 Q8 38 15 43 T30 43 T47 42', '#dcebf2', 3),
  'Gáe Bulg, the Barbed Spear': spear('M24 -8 L29 3 L36 4 L30 9 L36 13 L29 15 L33 21 L24 19 L15 21 L19 15 L12 13 L18 9 L12 4 L19 3Z', '#c94a3a', { shaft: BONE }),
  'Coat of the Seven Sons': mail({ c: '#b39a72', weave: 'quilt', trim: '#6b4a2a', ink: '#6b4a2a77', front: [[18, 20, RED], [30, 20, BLUE], [15, 29, GREEN], [24, 28, GOLD], [33, 29, '#7c5bb0'], [19, 37, '#c9743a'], [29, 37, '#3f8f8a']].map(([x, y, c]) => P(`M${+x - 3} ${+y - 3} h6 v6 h-6Z`, c as string, 1.1)).join('') }),
  'Flint of Nicnevin': P('M24 2 L36 26 L32 31 L36 38 L27 36 L24 45 L21 36 L12 38 L16 31 L12 26Z', '#6b6f7d', 1.7) + L('M24 6 L20 18 L25 26 L21 34 M20 18 L15 26 M25 26 L32 24', '#c3c8d6', 1.3) + at(39, 9, M.moon('#e8d98a'), 0.7),
  'The Washer’s Cauldron': pot('#6b5a4a', '#a8323a', M.wave('#e6d6c0'), P('M27 16 Q34 4 42 12 L45 34 Q41 30 38 35 L36 19 Q31 15 27 18Z', '#e9ecec', 1.6) + L('M40 18 L41 28', '#a8323a', 2)),
  'Coat of Ash and Worm-skin': mail({ c: '#8b8d86', weave: 'scale', trim: '#4d3b33', ink: '#3b3d38', sign: M.serpent('#d8d4bc') }),
  'Tooth of the Nuckelavee': blade({ edge: 'gladius', c: '#ecdcb0', hilt: '#a82a2a', guard: 'none', grip: '#a82a2a', front: L('M20 32 Q17 22 21 12 M28 32 Q31 24 27 15', '#c23b30', 1.8) + B('M18 34 Q24 30 30 34 Q24 39 18 34', '#c23b30', 1.6) }),
  'Seax of Hengest': blade({ edge: 'seax', hilt: BRONZE, guard: 'none', grip: '#4b3322', pommel: 'crown', mark: at(1, 0, M.horse('#6b4a2a')) }),
  'Weland’s Work': mail({ c: '#b7c4cf', trim: '#c9932a', sign: M.bird('#c9641f') }),
  'Manawydan’s Awl': tilt(P('M24 52 L21.500 24 H26.500Z', STEEL, 1.6) + P('M18 22 Q14 8 24 -2 Q34 8 30 22Z', '#a5683a', 1.7) + B('M18.500 23 H29.500', GOLD, 1.8) + L('M21 8 Q20 14 21.500 19', '#ffffff66', 1.6), 30) + B('M8 14 Q3 26 11 31 Q19 36 13 44', '#c9b27a', 1.2),
  'Wiglaf’s Worm-shear': blade({ edge: 'seax', c: '#cfe0d6', hilt: '#3f7a55', guard: 'bar', gem: '#ffd23f', grip: '#23462f', mark: at(1, 2, M.serpent('#2f6a45')) }),
  'Mail from Heorot': mail({ trim: GOLD, sign: halo('#7a2a22') + M.stag('#f3dc92'), c: '#bcc6cf' }),
  'Keys of Frige': `<circle cx="24" cy="11" r="8" stroke="${INK}" stroke-width="5"/><circle cx="24" cy="11" r="8" stroke="${GOLD}" stroke-width="2.400"/>` + [[-28, SILVER], [0, GOLD], [28, BRONZE]].map(([a, c]) => `<g transform="rotate(${a} 24 14)">${B('M24 18 V43', c as string, 2.2)}${B('M24 41 H29 M24 36 H28', c as string, 2)}</g>`).join(''),
  'Sword of the Last Legion': blade({ edge: 'gladius', hilt: '#c9932a', guard: 'disc', grip: BONE, pommel: 'ball', mark: M.bird('#8a1f2a') }),
  'Brooch of Tara': B('M17 37 A15 15 0 1 1 31 37', GOLD, 5) + C(16, 37, 5, '#f7dc85') + C(32, 37, 5, '#f7dc85') + dot(16, 37, 2.3, '#c23b30') + dot(32, 37, 2.3, '#c23b30') + [[11, 17], [24, 9], [37, 17]].map(([x, y]) => C(x, y, 2.4, '#3f8f6a', 1)).join('') + tilt(B('M24 0 V48', SILVER, 1.4) + C(24, 2, 3.2, GOLD), 22),
  'Cloak of Seven Colours': cloak('#b3312a', ['#d8782a', '#e8c04a', '#5a9a4a', '#3d8fb5', '#3d5ab0', '#7c4bb0'].map((c, k) => L(`M${9.500 - k * 0.9} ${18 + k * 4.4} Q24 ${23 + k * 4.4} ${38.500 + k * 0.9} ${18 + k * 4.4}`, c, 4)).join('')),
  'Yew Bow of Gwent': bow({ c: '#c98a4a', tips: BONE, arrow: STEEL, grip: '#2f6a3a' }),
  'Helm with a Boar on It': helm('#a9b0b5', P('M8 28 H40 V33 L34 42 H30 V34 L24 38 L18 34 V42 H14 L8 33Z', '#8b9399', 1.7) + L('M9 27 H39 M24 11 V27', GOLD, 2.4), at(25, 5, `<g stroke="${INK}" stroke-width="1.300">${M.boar(GOLD)}</g>`, 0.95)),
  'Knucklebone of a Druid': knuckle(BONE, at(24, 22, M.oak('#6fa04a'), 0.85)),
  'Jar of Peat Embers': jar('#4f5a4a', '#a9c27a', '#ff6a2a') + L('M18 11 L22 13 M25 10 L30 13', '#3a2418', 2.6) + steam('#c9c4bb').replace('<path', '<path transform="translate(0 -4)"'),
  'Mistletoe Cut with Gold': `<g transform="translate(1 0)">${P('M36 6 Q46 22 34 34 Q24 42 12 36 Q28 34 32 24 Q35 15 30 9Z', GOLD, 1.7)}${B('M12 36 L6 43', WOOD, 3)}</g>` + mistle(16, 21, -20) + mistle(21, 26, 40) + mistle(12, 26, -80),
  'Flint Knife of Avebury': tilt(P('M19 30 L17 22 L19 15 L18 8 L24 -4 L29 7 L28 14 L31 21 L29 30Z', '#8f97a3', 1.7) + L('M24 0 L22 9 L26 16 L21 24 M22 9 L18.500 11 M26 16 L30 18', '#dfe4ea', 1.2) + B('M24 31 V48', '#8a5a2a', 5) + L('M20.500 33 L27.500 36 M20.500 38 L27.500 41 M20.500 43 L27.500 46', BONE, 1.6)),
  'Three Knots of Wind': knots('#7f9a8a', '#c3dfe8'),
  'Hand with a Candle': P('M13 47 L15 36 Q9 32 9 25 Q10 21 13 24 L16 28 V22 Q24 26 32 22 V28 L35 24 Q39 21 39 26 Q39 32 33 36 L35 47Z', '#c9b592', 1.7) + candle('#f3ead0', '', '').replaceAll('V34 H20Z', 'V30 H20Z') + P('M15 27 Q17 24 20 26 H28 Q31 24 33 27 Q34 31 30 32 H18 Q14 31 15 27Z', '#d9c6a4', 1.5) + L('M21 27 V31 M24.500 27 V31 M28 27 V31', '#7a6648', 1.2),
  'Mail of the Pendragon': mail({ c: '#d5dbe0', trim: RED, sign: M.dragon('#c22a22'), size: 1.05 }),
  'Sword from the Worm’s Bed': blade({ edge: 'broad', c: '#cfd8cf', hilt: '#a8842f', guard: 'lobes', pommel: 'crown', grip: '#3f4f6a', gem: '#c23b30', turn: 210 }) + heap(42),
  'Cup of Plenty': cup('#c9a05a', M.oak('#4f7a34'), [[16, 10, '#b3312a'], [24, 7, GOLD], [32, 10, '#7c4bb0']].map(([x, y, c]) => C(x as number, y as number, 4.6, c as string)).join('') + L('M24 3 Q25 0 28 1', '#4f7a34', 1.8)),
});

/** Plain things, for what has no picture of its own. */
const KIND: Record<Item['slot'], string> = {
  weapon: blade({}), bow: bow({}), armour: mail({}), charm: B('M10 3 Q14 14 24 15 Q34 14 38 3', GOLD, 1.4) + C(24, 29, 13, GOLD, 1.7) + C(24, 29, 8.5, '#7c4bb0') + dot(21, 26, 2, '#d8c0f5'),
};

/** The picture of a treasure. */
export const itemPic = (it: Pick<Item, 'name' | 'slot'>, cls = 'ipic'): string =>
  `<svg class="${cls}" viewBox="-1 -3 50 53" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g fill="none" stroke-linecap="round" stroke-linejoin="round">${ITEM_ART[it.name] ?? KIND[it.slot]}</g></svg>`;

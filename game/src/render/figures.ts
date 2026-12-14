// Unit figures drawn with vector shapes: a small warrior (or beast) per unit type, in the
// side's colours. `r` is the token radius; the figure fits in roughly a 2r × 2r box
// centred on (0, 0). `dir` is 1 when facing right, −1 when facing left.

import type { Graphics } from 'pixi.js';
import type { UnitType } from '../core/types';

const SKIN = 0xe2b48c;
const STEEL = 0xc9ccd1;
const DARK = 0x231a12;
const WOOD = 0x7a5634;
const LEATHER = 0x6e4a2a;

function shade(color: number, amt: number): number {
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(c * (1 + amt))));
  return (f((color >> 16) & 255) << 16) | (f((color >> 8) & 255) << 8) | f(color & 255);
}

interface Kit {
  helmet?: 'nasal' | 'hood' | 'none' | 'horns' | 'cap' | 'crown';
  beard?: number;
  tunic: number;
  shield?: boolean;
  weapon?: 'sword' | 'axe' | 'bow' | 'spear' | 'club' | 'sling' | 'fork' | 'bigaxe';
  bulk?: number;
}

function warrior(g: Graphics, r: number, dir: number, color: number, k: Kit): void {
  const u = r / 18; // design units: the figure was drawn for r = 18
  const b = k.bulk ?? 1;
  const P = (x: number, y: number): [number, number] => [x * u * dir, y * u];
  const poly = (pts: [number, number][]) => pts.flatMap(([x, y]) => P(x, y));

  // Legs and boots.
  // (Widths are multiplied by dir so mirrored rectangles grow the right way.)
  g.rect(...P(-5 * b, 8), 4 * u * b * dir, 7 * u).fill(LEATHER);
  g.rect(...P(1 * b, 8), 4 * u * b * dir, 7 * u).fill(LEATHER);
  // Body: tunic in side colour with a belt.
  g.poly(poly([[-7 * b, -4], [7 * b, -4], [8 * b, 10], [-8 * b, 10]])).fill(k.tunic).stroke({ width: u, color: DARK, alpha: 0.6 });
  g.rect(...P(-8 * b, 4), 16 * u * b * dir, 2 * u).fill(LEATHER);
  // Weapon behind the arm.
  const wx = 9 * b, wy = 0;
  switch (k.weapon) {
    case 'sword':
      g.moveTo(...P(wx, wy + 2)).lineTo(...P(wx + 3, wy - 14)).stroke({ width: 2.2 * u, color: STEEL });
      g.moveTo(...P(wx - 2.5, wy - 1)).lineTo(...P(wx + 3, wy + 0.5)).stroke({ width: 1.8 * u, color: 0xb08d57 });
      break;
    case 'axe':
      g.moveTo(...P(wx, wy + 4)).lineTo(...P(wx + 2, wy - 13)).stroke({ width: 1.8 * u, color: WOOD });
      g.poly(poly([[wx + 1.5, wy - 12], [wx + 8, wy - 15], [wx + 8, wy - 6], [wx + 2, wy - 8]])).fill(STEEL).stroke({ width: 0.8 * u, color: DARK });
      break;
    case 'bigaxe':
      g.moveTo(...P(wx, wy + 8)).lineTo(...P(wx + 2, wy - 16)).stroke({ width: 2.4 * u, color: WOOD });
      g.poly(poly([[wx + 1, wy - 16], [wx + 10, wy - 19], [wx + 11, wy - 6], [wx + 2, wy - 9]])).fill(STEEL).stroke({ width: 0.8 * u, color: DARK });
      g.poly(poly([[wx + 1, wy - 16], [wx - 7, wy - 18], [wx - 7, wy - 8], [wx + 1, wy - 10]])).fill(STEEL).stroke({ width: 0.8 * u, color: DARK });
      break;
    case 'spear':
      g.moveTo(...P(wx, wy + 10)).lineTo(...P(wx + 1, wy - 18)).stroke({ width: 1.6 * u, color: WOOD });
      g.poly(poly([[wx - 1, wy - 17], [wx + 1, wy - 23], [wx + 3, wy - 17]])).fill(STEEL);
      break;
    case 'club':
      g.moveTo(...P(wx, wy + 4)).lineTo(...P(wx + 4, wy - 14)).stroke({ width: 5 * u, color: 0x5b4027, cap: 'round' });
      g.circle(...P(wx + 4.5, wy - 14), 3.5 * u).fill(0x5b4027);
      break;
    case 'bow':
      g.moveTo(...P(wx + 1, wy - 13)).quadraticCurveTo(...P(wx + 8, wy - 1), ...P(wx + 1, wy + 11)).stroke({ width: 1.8 * u, color: WOOD });
      g.moveTo(...P(wx + 1, wy - 13)).lineTo(...P(wx + 1, wy + 11)).stroke({ width: 0.7 * u, color: 0xf4efe2 });
      break;
    case 'sling':
      g.moveTo(...P(wx, wy)).lineTo(...P(wx + 5, wy - 9)).stroke({ width: 0.8 * u, color: 0xd8c3a0 });
      g.circle(...P(wx + 5, wy - 9), 1.8 * u).fill(0x8f8c86);
      break;
    case 'fork':
      g.moveTo(...P(wx, wy + 10)).lineTo(...P(wx + 1, wy - 15)).stroke({ width: 1.5 * u, color: WOOD });
      for (const dx of [-2, 1, 4]) g.moveTo(...P(wx + dx * 0.6, wy - 15)).lineTo(...P(wx + dx * 0.6, wy - 20)).stroke({ width: 1 * u, color: STEEL });
      g.moveTo(...P(wx - 1.5, wy - 15)).lineTo(...P(wx + 3.5, wy - 15)).stroke({ width: 1 * u, color: STEEL });
      break;
  }
  // Head.
  g.circle(...P(0, -9), 5.5 * u).fill(SKIN).stroke({ width: 0.8 * u, color: DARK, alpha: 0.6 });
  if (k.beard) g.poly(poly([[-4, -7], [4, -7], [2, -1], [-2, -1]])).fill(k.beard);
  g.circle(...P(2.5, -10), 0.9 * u).fill(DARK);
  switch (k.helmet) {
    case 'nasal':
    case 'horns':
    case 'crown':
      g.poly(poly([[-6, -10], [-5, -15], [0, -17], [5, -15], [6, -10]])).fill(STEEL).stroke({ width: 0.8 * u, color: DARK });
      g.rect(...P(1.6, -11), 1.4 * u * dir, 5 * u).fill(STEEL);
      if (k.helmet === 'horns') for (const s of [-1, 1]) g.moveTo(...P(4 * s, -15)).quadraticCurveTo(...P(9 * s, -16), ...P(8 * s, -22)).stroke({ width: 1.8 * u, color: 0xefe6cf });
      if (k.helmet === 'crown') g.poly(poly([[-5, -16], [-4, -20], [-2, -17], [0, -21], [2, -17], [4, -20], [5, -16]])).fill(0xffd34d).stroke({ width: 0.6 * u, color: 0x5a3a00 });
      break;
    case 'hood':
      g.poly(poly([[-6.5, -7], [-6, -14], [0, -17], [6, -14], [6.5, -7], [3, -10], [-3, -10]])).fill(shade(k.tunic, -0.25));
      break;
    case 'cap':
      g.poly(poly([[-6, -10], [-4, -15], [4, -15], [6, -10]])).fill(LEATHER);
      break;
  }
  // Round shield on the near arm, in side colour with a boss.
  if (k.shield) {
    const [sx, sy] = P(-6 * b, 2);
    g.circle(sx, sy, 7.5 * u * b).fill(color).stroke({ width: 1.4 * u, color: DARK });
    g.moveTo(sx - 7 * u * b, sy).lineTo(sx + 7 * u * b, sy).stroke({ width: 1 * u, color: 0xffffff, alpha: 0.35 });
    g.circle(sx, sy, 2.2 * u).fill(STEEL).stroke({ width: 0.6 * u, color: DARK });
  }
}

function wolf(g: Graphics, r: number, dir: number): void {
  const u = r / 18;
  const P = (x: number, y: number): [number, number] => [x * u * dir, y * u];
  const fur = 0x6d7178;
  g.poly([...P(-13, 2), ...P(-16, -4), ...P(-11, -2)]).fill(fur); // tail
  g.ellipse(...P(-2, 2), 12 * u, 6.5 * u).fill(fur).stroke({ width: u, color: 0x2a2c30 });
  for (const x of [-9, -5, 4, 8]) g.rect(...P(x, 6), 2.4 * u * dir, 8 * u).fill(shade(fur, -0.2));
  g.poly([...P(6, -2), ...P(14, -6), ...P(19, -2), ...P(14, 3), ...P(8, 4)]).fill(fur).stroke({ width: u, color: 0x2a2c30 });
  g.poly([...P(10, -5), ...P(11, -11), ...P(14, -6)]).fill(shade(fur, -0.25));
  g.circle(...P(14, -3), 1.2 * u).fill(0xf2d14b);
  g.poly([...P(17, 0), ...P(19, -2), ...P(19, 1)]).fill(0xf4efe2);
}

function draugr(g: Graphics, r: number, dir: number): void {
  warrior(g, r, dir, 0x4c5a5e, { helmet: 'nasal', tunic: 0x56656a, shield: true, weapon: 'sword', beard: 0x9aa4a6 });
  const u = r / 18;
  // Ghostly glow and eyes.
  g.circle(0, -9 * u, 9 * u).fill({ color: 0x8fe3d0, alpha: 0.12 });
  g.circle(2.5 * u * dir, -10 * u, 1.3 * u).fill(0x8fe3d0);
}

function troll(g: Graphics, r: number, dir: number, color: number): void {
  const u = r / 18;
  const P = (x: number, y: number): [number, number] => [x * u * dir, y * u];
  const hide = 0x6f7a55;
  g.rect(...P(-7, 9), 5 * u * dir, 7 * u).fill(shade(hide, -0.2));
  g.rect(...P(2, 9), 5 * u * dir, 7 * u).fill(shade(hide, -0.2));
  g.ellipse(0, 2 * u, 11 * u, 10 * u).fill(hide).stroke({ width: u, color: 0x2b3020 });
  g.rect(...P(-10, 5), 20 * u * dir, 3 * u).fill(color); // loincloth in side colour
  g.moveTo(...P(9, 0)).lineTo(...P(14, -15)).stroke({ width: 6 * u, color: 0x5b4027, cap: 'round' });
  g.circle(...P(4, -10), 6 * u).fill(hide).stroke({ width: u, color: 0x2b3020 });
  g.ellipse(...P(9, -9), 3 * u, 2.2 * u).fill(shade(hide, 0.1)); // nose
  g.circle(...P(5, -12), 1.1 * u).fill(0xff7a2f);
  g.poly([...P(1, -6), ...P(2, -3), ...P(3, -6)]).fill(0xf4efe2);
}

function wyrm(g: Graphics, r: number, dir: number): void {
  const u = r / 18;
  const P = (x: number, y: number): [number, number] => [x * u * dir, y * u];
  const scale = 0x9c2a1f;
  // Wing.
  g.poly([...P(-4, -4), ...P(-16, -20), ...P(-10, -8), ...P(-18, -10), ...P(-6, 2)]).fill(shade(scale, -0.3)).stroke({ width: u, color: 0x3a0f0a });
  // Coiled body and tail.
  g.moveTo(...P(-14, 12)).quadraticCurveTo(...P(-18, 0), ...P(-6, 4)).quadraticCurveTo(...P(4, 8), ...P(6, -4))
    .stroke({ width: 7 * u, color: scale, cap: 'round' });
  g.moveTo(...P(-14, 12)).quadraticCurveTo(...P(-18, 0), ...P(-6, 4)).quadraticCurveTo(...P(4, 8), ...P(6, -4))
    .stroke({ width: 2 * u, color: 0xd9a930, alpha: 0.6 });
  // Head with horns and fire.
  g.poly([...P(4, -6), ...P(12, -12), ...P(19, -8), ...P(12, -3)]).fill(scale).stroke({ width: u, color: 0x3a0f0a });
  g.poly([...P(9, -11), ...P(8, -17), ...P(11, -12)]).fill(0xefe6cf);
  g.circle(...P(12, -9), 1.2 * u).fill(0xffd34d);
  g.poly([...P(19, -8), ...P(25, -11), ...P(23, -7), ...P(26, -4), ...P(19, -6)]).fill({ color: 0xff9b2f, alpha: 0.85 });
}

/** Draw the figure for `type` in side colour `color`, centred on (x, y). */
export function drawFigure(g: Graphics, type: UnitType, color: number, r: number, dir: number, x = 0, y = 0): void {
  g.save();
  g.translateTransform(x, y);
  figure(g, type, color, r, dir);
  g.restore();
}

function figure(g: Graphics, type: UnitType, color: number, r: number, dir: number): void {
  const tunic = color;
  switch (type) {
    case 'hero': return warrior(g, r, dir, color, { helmet: 'crown', tunic, shield: true, weapon: 'sword', beard: 0xb5651d, bulk: 1.1 });
    case 'swordsman': return warrior(g, r, dir, color, { helmet: 'nasal', tunic, shield: true, weapon: 'sword', beard: 0x8a5a2b });
    case 'archer': return warrior(g, r, dir, color, { helmet: 'hood', tunic, weapon: 'bow' });
    case 'berserker': return warrior(g, r, dir, color, { helmet: 'none', tunic: 0x6b5a46, weapon: 'bigaxe', beard: 0xc0392b, bulk: 1.15 });
    case 'elfArcher': return warrior(g, r, dir, color, { helmet: 'hood', tunic: 0x4f7d4a, weapon: 'bow' });
    case 'dwarf': return warrior(g, r * 0.9, dir, color, { helmet: 'horns', tunic, shield: true, weapon: 'axe', beard: 0xd9a35a, bulk: 1.3 });
    case 'farmer': return warrior(g, r, dir, color, { helmet: 'cap', tunic: shade(color, -0.3), weapon: 'fork', beard: 0x8a5a2b });
    case 'slinger': return warrior(g, r, dir, color, { helmet: 'none', tunic: shade(color, -0.3), weapon: 'sling' });
    case 'housecarl': return warrior(g, r, dir, color, { helmet: 'nasal', tunic, shield: true, weapon: 'spear', beard: 0x6b4a2b });
    case 'troll': return troll(g, r, dir, color);
    case 'wolf': return wolf(g, r, dir);
    case 'draugr': return draugr(g, r, dir);
    case 'wyrm': return wyrm(g, r * 1.15, dir);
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

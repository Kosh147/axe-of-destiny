// How a fallen hero leaves the field. Each people's hero has an ending of their own:
//   Jarl        a Valkyrie rides down the northern lights and carries him to Valhalla
//   Elf-lord    Freyja's chariot, drawn by her cats, takes them to the meadows of Fólkvangr
//   Jotun       the ground splits, and the hand of Hel, half living and half dead, pulls him down
//   Dwarf Thane the gate of the ancestors rises, opens on the forge-light, and shuts behind them
// Everything is drawn in units of 1/40 of a battle square, with (0, 0) on the ground where they fell.

import { Container, Graphics } from 'pixi.js';
import type { UnitType } from '../core/types';
import type { Sfx } from '../audio/sound';
import { moddable } from '../core/mods';

export type Passing = string;
/** One ending: it plays on the stage, inside a scene of its own. */
export type Ending = (st: Stage, scene: Container) => Promise<void>;

export const PASSING_OF: Partial<Record<UnitType, Passing>> = { hero: 'valkyrie', elfLord: 'freyja', jotun: 'hel', thane: 'halls' };
moddable('passings', PASSING_OF);

/** Room a scene needs around the spot, in the same units: above, and to either side. */
export const HEADROOM = 104;
export const ELBOWROOM = 52;

export interface Stage {
  /** Where effects are drawn, above the warriors. */
  fx: Container;
  /** Where things that stay on the field are left. */
  ground: Container;
  /** Pixels per square, and the spot on the ground. */
  cell: number;
  x: number;
  y: number;
  /** Which way they leave: 1 right, −1 left. */
  dir: 1 | -1;
  /** The hero's spirit, feet at (0, 0). */
  spirit: Graphics;
  /** What lies on the ground, to be taken away. */
  remains: Container[];
  /** At sea nothing can be left behind. */
  sea: boolean;
  tween: (ms: number, step: (k: number) => void) => Promise<void>;
  play: (s: Sfx) => void;
}

const INK = 0x1e140c;
const GOLD = 0xd9b04a;
const ink = (width = 1) => ({ width, color: INK, alpha: 0.85, join: 'round' as const, cap: 'round' as const });
export const smooth = (k: number) => k * k * (3 - 2 * k);
export const clamp = (k: number) => Math.max(0, Math.min(1, k));
/** Progress of a part of an animation that runs from a to b. */
export const part = (k: number, a: number, b: number) => smooth(clamp((k - a) / (b - a)));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const now = () => performance.now() / 1000;

/** Play the ending. Resolves when the field is clear again. */
export async function passing(kind: Passing, st: Stage): Promise<void> {
  const scene = new Container();
  scene.position.set(st.x, st.y);
  scene.scale.set(st.cell / 40);
  // The battle dims while the gods are at work.
  const dusk = new Graphics().rect(-2000, -2000, 4000, 4000).fill(0x0a1020);
  dusk.alpha = 0;
  scene.addChild(dusk);
  st.fx.addChild(scene);
  st.spirit.alpha = 0;
  st.spirit.tint = 0xcfe4ff;
  st.play(PASSING_SOUND[kind] ?? 'valkyrie');
  void st.tween(400, (k) => { dusk.alpha = 0.42 * k; });
  await (ENDINGS[kind] ?? valkyrie)(st, scene);
  await st.tween(300, (k) => { scene.alpha = 1 - k; });
  scene.destroy({ children: true });
}

const PASSING_SOUND: Record<string, Sfx> = moddable('passingSounds', { valkyrie: 'valkyrie', freyja: 'freyja', hel: 'hel', halls: 'halls' });
const ENDINGS: Record<string, Ending> = moddable('endings', { valkyrie, freyja, hel, halls });

/** The body on the ground fades as the spirit stands up out of it. */
export function wake(st: Stage, k: number): void {
  for (const r of st.remains) r.alpha = 0.92 * (1 - k);
  st.spirit.alpha = 0.9 * k;
}

/** Drifting specks: petals, sparks, snow. */
export function specks(st: Stage, scene: Container, n: number, ms: number, make: (i: number) => Graphics,
  path: (i: number, k: number) => [number, number]): void {
  for (let i = 0; i < n; i++) {
    const p = make(i);
    p.alpha = 0;
    scene.addChild(p);
    const lag = Math.random() * 0.5, spin = (Math.random() - 0.5) * 6;
    void st.tween(ms, (k) => {
      if (p.destroyed) return;
      const j = clamp((k - lag) / (1 - lag));
      const [x, y] = path(i, j);
      p.position.set(x, y);
      p.rotation = spin * j;
      p.alpha = Math.sin(j * Math.PI);
    });
  }
}

// ─── The Valkyrie ────────────────────────────────────────────────────────

/** Curtains of northern light falling on the spot. */
export function lights(colors: number[]): Graphics {
  const g = new Graphics();
  colors.forEach((c, i) => {
    const x = (i - (colors.length - 1) / 2) * 13;
    g.poly([x * 0.7 - 9, 0, x * 0.7 + 9, 0, x * 2.6 + 20, -420, x * 2.6 - 20, -420]).fill({ color: c, alpha: 0.17 });
  });
  g.ellipse(0, 0, 30, 9).fill({ color: colors[0], alpha: 0.25 });
  g.blendMode = 'add';
  return g;
}

function wing(light: number, dark: number): Graphics {
  const g = new Graphics();
  g.poly([0, 2, -3, -14, -11, -28, -28, -41, -26, -33, -34, -33, -28, -26, -35, -23, -27, -18, -32, -13, -23, -10, -25, -5, -12, 0]).fill(light).stroke(ink());
  // Long feathers under a short-feathered arm.
  for (const [x, y] of [[-26, -34], [-28, -26], [-27, -18], [-23, -10]]) g.moveTo(-5, -8).lineTo(x, y).stroke({ width: 0.7, color: dark });
  g.poly([0, 2, -3, -14, -11, -28, -20, -34, -15, -22, -9, -8]).fill({ color: dark, alpha: 0.45 });
  return g;
}

/** A shield-maiden on a white winged horse, facing right; (0, 0) is the horse's middle. */
function valkyrieFigure(): { root: Container; seat: Container; beat: () => void } {
  const root = new Container(), seat = new Container();
  const far = wing(0xb9c4d4, 0x7f8ca0), near = wing(0xf6f7fb, 0xaab6c8);
  far.position.set(7, -6);
  near.position.set(9, -4);
  const tail = new Graphics().moveTo(-16, -4).bezierCurveTo(-26, -10, -30, 4, -41, 1).bezierCurveTo(-34, 9, -24, 9, -16, 2).closePath().fill(0xdfe5ee).stroke(ink());
  const horse = new Graphics();
  const leg = (c: number, ...p: [number, number][]) => {
    for (const [w, col] of [[5.2, INK], [3.6, c]] as const) {
      horse.moveTo(...p[0]);
      p.slice(1).forEach((q) => horse.lineTo(...q));
      horse.stroke({ width: w, color: col, cap: 'round', join: 'round' });
    }
    const [hx, hy] = p[p.length - 1];
    horse.circle(hx, hy, 2.3).fill(GOLD).stroke(ink(0.8));
  };
  leg(0xc3ccda, [11, 3], [21, 1], [25, 8]);
  leg(0xc3ccda, [-11, 3], [-17, 11], [-25, 12]);
  horse.moveTo(-17, -3).bezierCurveTo(-13, -11, 3, -7, 9, -10).bezierCurveTo(13, -15, 15, -23, 20, -27)
    .lineTo(21, -31.5).lineTo(24, -27).lineTo(32, -18).quadraticCurveTo(33, -14, 29, -14).lineTo(24, -17)
    .bezierCurveTo(20, -11, 20, -4, 17, 2).bezierCurveTo(12, 8, 4, 6, -2, 7).bezierCurveTo(-8, 8, -14, 10, -18, 5)
    .bezierCurveTo(-20, 2, -19, -1, -17, -3).closePath().fill(0xf4f6fa).stroke(ink());
  leg(0xf4f6fa, [13, 4], [23, 7], [21, 15]);
  leg(0xf4f6fa, [-13, 5], [-21, 7], [-29, 4]);
  // Mane, eye, bridle and saddle-cloth.
  horse.poly([20, -28, 12, -27, 14, -23, 7, -21, 11, -17, 4, -14, 9, -10, 14, -17]).fill(0xd5deea).stroke(ink(0.8));
  horse.circle(24.4, -23, 1.1).fill(INK);
  horse.moveTo(23, -26).lineTo(25.5, -17).moveTo(28.5, -21).lineTo(26, -15.5).moveTo(27, -18).lineTo(6, -13).stroke({ width: 1.1, color: 0x8a2a1c });
  horse.poly([-7, -8, 6, -8, 7, 2, -6, 3]).fill(0x8a2a1c).stroke(ink(0.8));
  horse.moveTo(-6, 1).lineTo(7, 0).stroke({ width: 1.2, color: GOLD });

  const cloak = new Graphics().moveTo(-1, -25).bezierCurveTo(-12, -26, -18, -14, -31, -15).bezierCurveTo(-25, -9, -22, -6, -24, 0).bezierCurveTo(-14, -3, -8, -6, -4, -8).closePath().fill(0x7c1f2c).stroke(ink());
  const maid = new Graphics();
  maid.moveTo(-9, -4).lineTo(24, -47).stroke({ width: 2.6, color: INK, cap: 'round' });
  maid.moveTo(-9, -4).lineTo(24, -47).stroke({ width: 1.5, color: 0x9a7248, cap: 'round' });
  maid.poly([22, -45, 23, -54, 28, -49]).fill(0xe4e9ef).stroke(ink(0.8));
  maid.moveTo(0, -9).lineTo(8, -3).lineTo(6, 6).stroke({ width: 5.4, color: INK, cap: 'round', join: 'round' });
  maid.moveTo(0, -9).lineTo(8, -3).lineTo(6, 6).stroke({ width: 3.8, color: 0xe9e2d2, cap: 'round', join: 'round' });
  maid.poly([-5, -8, 5, -8, 5, -23, -4, -24]).fill(0xb9c2cc).stroke(ink());
  for (const y of [-20, -17, -14]) maid.moveTo(-3.6, y).lineTo(4.2, y).stroke({ width: 0.7, color: 0x707a86 });
  maid.moveTo(-5, -10).lineTo(5, -10).stroke({ width: 2, color: GOLD });
  maid.moveTo(3, -21).lineTo(9, -20).lineTo(9, -27).stroke({ width: 4.2, color: INK, cap: 'round', join: 'round' });
  maid.moveTo(3, -21).lineTo(9, -20).lineTo(9, -27).stroke({ width: 2.8, color: 0xf0c8a0, cap: 'round', join: 'round' });
  // Braids flying, a fair face, and the winged helm.
  maid.moveTo(-2, -30).bezierCurveTo(-10, -30, -10, -22, -19, -24).stroke({ width: 4.6, color: INK, cap: 'round' });
  maid.moveTo(-2, -30).bezierCurveTo(-10, -30, -10, -22, -19, -24).stroke({ width: 3.2, color: 0xe8c25a, cap: 'round' });
  maid.circle(1.4, -29, 4.8).fill(0xf0c8a0).stroke(ink());
  maid.circle(4, -29, 0.8).fill(INK);
  maid.moveTo(-4.1, -30).arc(1.2, -30, 5.3, Math.PI, 0).closePath().fill(0xd6dce4).stroke(ink());
  maid.moveTo(-4, -30).lineTo(6.4, -30).stroke({ width: 1.4, color: GOLD });
  maid.poly([-1, -31, -4, -42, -7, -38, -8, -41, -9, -35, -4, -30]).fill(0xffffff).stroke(ink(0.8));
  seat.position.set(-14, 7);
  // The passenger sits on the near side, in front of the wing, where he can be seen.
  root.addChild(far, tail, horse, cloak, maid, near, seat);
  return {
    root, seat,
    beat: () => {
      const f = Math.sin(now() * 9);
      near.scale.y = 0.45 + f * 0.55;
      far.scale.y = 0.5 + Math.sin(now() * 9 - 0.35) * 0.5;
      near.rotation = -f * 0.12;
      tail.rotation = Math.sin(now() * 5) * 0.12;
      cloak.scale.y = 1 + Math.sin(now() * 7) * 0.08;
    },
  };
}

async function valkyrie(st: Stage, scene: Container): Promise<void> {
  const glow = lights([0x7dffc0, 0x58d8ff, 0xffe6a0, 0x9f8cff]);
  glow.alpha = 0;
  const v = valkyrieFigure();
  v.root.scale.set(st.dir * 1.15, 1.15);
  const holder = new Container();
  holder.addChild(v.root);
  scene.addChild(glow, holder, st.spirit);
  const hover = -44;
  const hx = -st.dir * 30;
  // Down out of the lights, in a long curve.
  await st.tween(1000, (k) => {
    glow.alpha = clamp(k * 2);
    const e = 1 - (1 - k) ** 2.2;
    holder.position.set(lerp(-st.dir * 230, hx, e), lerp(-280, hover, e));
    holder.rotation = st.dir * 0.4 * (1 - e);
    v.beat();
  });
  // The spirit rises and takes the seat behind her.
  const seat = { x: hx + st.dir * v.seat.x * 1.15, y: hover + v.seat.y * 1.15 };
  await st.tween(850, (k) => {
    const up = part(k, 0, 0.45), over = part(k, 0.4, 1);
    wake(st, up);
    st.spirit.position.set(lerp(0, seat.x, over), lerp(4, seat.y, over) - Math.sin(over * Math.PI) * 24);
    st.spirit.scale.set(lerp(1, 0.85, over));
    holder.position.set(hx, hover + Math.sin(k * Math.PI * 2) * 2.5);
    holder.rotation = 0;
    v.beat();
  });
  // He rides with her: his figure now belongs to the horse.
  v.seat.addChild(st.spirit);
  st.spirit.scale.set(0.85 / 1.15);
  st.spirit.position.set(0, 0);
  specks(st, scene, 14, 1300, (i) => new Graphics().ellipse(0, 0, 3.2, 1.1).fill(i % 3 ? 0xffffff : 0xdfe8f6),
    (i, k) => [(i - 7) * 6 + Math.sin(k * 7 + i) * 6, lerp(hover - 10, 6, k)]);
  await st.tween(1100, (k) => {
    const e = k ** 1.9;
    holder.position.set(hx + st.dir * 300 * e, hover - 300 * e - Math.sin(k * Math.PI) * 4);
    holder.rotation = -st.dir * 0.42 * smooth(clamp(k * 2));
    glow.alpha = 1 - part(k, 0.5, 1);
    v.beat();
  });
  if (st.sea) return;
  // His sword stands where he fell, with the shield leaning on it.
  const m = new Graphics();
  m.moveTo(3, 2).lineTo(3, -19).stroke({ width: 3.4, color: INK, cap: 'round' });
  m.moveTo(3, 2).lineTo(3, -19).stroke({ width: 2, color: 0xc3c8cf });
  m.moveTo(-1.5, -15).lineTo(7.5, -15).stroke({ width: 2.4, color: GOLD, cap: 'round' });
  m.circle(3, -21, 1.8).fill(GOLD).stroke(ink(0.7));
  m.ellipse(-4, -4, 6.4, 7.4).fill(0x8a2a1c).stroke(ink());
  m.ellipse(-4, -4, 2, 2.4).fill(0xc3c8cf).stroke(ink(0.7));
  leave(st, m);
}

/** Something that stays on the field where a hero fell. */
export function leave(st: Stage, g: Graphics): void {
  g.position.set(st.x, st.y);
  g.scale.set(st.cell / 40);
  g.alpha = 0;
  st.ground.addChild(g);
  void st.tween(500, (k) => { if (!g.destroyed) g.alpha = k; });
}

// ─── Freyja's chariot ────────────────────────────────────────────────────

/** One of Freyja's great grey cats, running to the right. */
function cat(fur: number, dark: number): { root: Container; run: (ph: number) => void } {
  const root = new Container();
  const legs = [[-8, 2], [-6, 2], [7, 2], [9, 2]].map(([x, y]) => {
    const l = new Graphics();
    l.moveTo(0, 0).lineTo(0, 9).stroke({ width: 4.4, color: INK, cap: 'round' });
    l.moveTo(0, 0).lineTo(0, 9).stroke({ width: 3, color: fur, cap: 'round' });
    l.position.set(x, y);
    return l;
  });
  const g = new Graphics();
  const tail = () => g.moveTo(-11, -2).bezierCurveTo(-20, -2, -16, -15, -24, -17);
  tail().stroke({ width: 5, color: INK, cap: 'round' });
  tail().stroke({ width: 3.6, color: fur, cap: 'round' });
  g.ellipse(-1, 0, 12.5, 5.6).fill(fur).stroke(ink());
  for (const x of [-7, -3, 1]) g.moveTo(x, -5).lineTo(x - 1, -1).stroke({ width: 1.3, color: dark });
  g.poly([9, -9, 10, -16, 14, -11]).fill(fur).stroke(ink(0.8));
  g.poly([14, -11, 18, -15.5, 18, -8.5]).fill(fur).stroke(ink(0.8));
  g.circle(13.5, -6, 5.6).fill(fur).stroke(ink());
  g.circle(15.6, -7, 1.1).fill(0x7be07a);
  g.circle(18.7, -5, 0.8).fill(0xd88a8a);
  g.moveTo(17, -4).lineTo(23, -5).moveTo(17, -3).lineTo(22.5, -1.6).stroke({ width: 0.5, color: 0xffffff });
  g.moveTo(8.4, -4).quadraticCurveTo(8, 1, 10, 3).stroke({ width: 1.8, color: GOLD });
  root.addChild(legs[0], legs[2], g, legs[1], legs[3]);
  return { root, run: (ph) => legs.forEach((l, i) => { l.rotation = Math.sin(ph + (i > 1 ? 2.4 : 0) + (i % 2) * 0.6) * 0.95; }) };
}

function chariot(): { root: Container; seat: Container; run: () => void } {
  const root = new Container(), seat = new Container();
  const back = cat(0x8f97a6, 0x5d6472), front = cat(0xb9c0cc, 0x7d8594);
  back.root.position.set(49, -11);
  front.root.position.set(43, -6);
  const lady = new Graphics();
  // Falcon-feather cloak, gown, amber necklace, hair like ripe barley.
  lady.moveTo(-2, -39).bezierCurveTo(-14, -34, -12, -20, -22, -12).lineTo(-3, -8).closePath().fill(0x8a6b48).stroke(ink());
  for (const [x, y] of [[-9, -27], [-11, -20], [-14, -15], [-6, -20], [-7, -14]]) lady.ellipse(x, y, 2.4, 1.2).fill({ color: 0xe6d2ac, alpha: 0.8 });
  lady.poly([-4, -39, 5, -38, 7, -8, -7, -8]).fill(0xe9f1dc).stroke(ink());
  lady.moveTo(-5, -26).lineTo(6, -26).stroke({ width: 1.8, color: 0x5f9a4a });
  lady.moveTo(3, -35).lineTo(15, -28).stroke({ width: 4.2, color: INK, cap: 'round' });
  lady.moveTo(3, -35).lineTo(15, -28).stroke({ width: 2.8, color: 0xf4d0aa, cap: 'round' });
  lady.moveTo(-1, -48).bezierCurveTo(-13, -46, -9, -34, -17, -29).bezierCurveTo(-8, -28, -3, -34, 0, -41).closePath().fill(0xf0c84e).stroke(ink());
  lady.circle(1.6, -44, 4.8).fill(0xf4d0aa).stroke(ink());
  lady.moveTo(-3.9, -44.2).arc(1.2, -45, 5.2, Math.PI * 0.95, Math.PI * 1.8).closePath().fill(0xf0c84e).stroke(ink(0.8));
  lady.circle(4.2, -44, 0.8).fill(INK);
  for (const [x, y] of [[-2, -38], [0.6, -36.8], [3.4, -37.4]]) lady.circle(x, y, 1.3).fill(0xff9a2a).stroke(ink(0.4));
  const car = new Graphics();
  car.moveTo(13, -9).lineTo(38, -8).stroke({ width: 2.6, color: 0x7a5634, cap: 'round' });
  car.moveTo(15, -28).quadraticCurveTo(32, -20, 52, -9).moveTo(15, -27).quadraticCurveTo(30, -16, 46, -4).stroke({ width: 0.9, color: 0x8a2a1c });
  car.moveTo(-22, -20).bezierCurveTo(-22, -6, -16, -3, 4, -3).bezierCurveTo(14, -3, 18, -14, 15, -27).bezierCurveTo(9, -22, 8, -17, 0, -16).bezierCurveTo(-8, -15, -15, -15, -22, -20).closePath().fill(GOLD).stroke(ink());
  car.moveTo(-16, -11).bezierCurveTo(-10, -14, -8, -6, -2, -9).bezierCurveTo(3, -12, 6, -6, 11, -12).stroke({ width: 1.4, color: 0x8a5a1c });
  const wheel = new Graphics();
  for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 4; wheel.moveTo(Math.cos(a) * 9, Math.sin(a) * 9).lineTo(-Math.cos(a) * 9, -Math.sin(a) * 9); }
  wheel.stroke({ width: 1.6, color: 0x7a5634 });
  wheel.circle(0, 0, 9).stroke({ width: 4, color: INK });
  wheel.circle(0, 0, 9).stroke({ width: 2.4, color: 0xe9c566 });
  wheel.circle(0, 0, 2.4).fill(0xe9c566).stroke(ink(0.8));
  wheel.position.set(-4, -1);
  seat.position.set(-12, -9);
  lady.x = 6;
  root.addChild(back.root, lady, seat, car, wheel, front.root);
  return {
    root, seat,
    run: () => {
      const ph = now() * 15;
      front.run(ph);
      back.run(ph + 1.2);
      front.root.y = -6 + Math.sin(ph) * 1.2;
      back.root.y = -11 + Math.sin(ph + 1.2) * 1.2;
      wheel.rotation = now() * 9;
    },
  };
}

const PETALS = [0xffd6e6, 0xffffff, 0xffe27a, 0xf7a8c8];

async function freyja(st: Stage, scene: Container): Promise<void> {
  const glow = lights([0xffe6a0, 0xffc0d8, 0xb8ffb0]);
  glow.alpha = 0;
  const c = chariot();
  c.root.scale.set(st.dir, 1);
  const holder = new Container();
  holder.addChild(c.root);
  scene.addChild(glow, st.spirit, holder);
  st.spirit.tint = 0xffefc8;
  const rest = -16;
  const hx = -st.dir * 22;
  specks(st, scene, 26, 2900, (i) => new Graphics().ellipse(0, 0, 2.6, 1.5).fill(PETALS[i % 4]),
    (i, k) => [((i * 37) % 110) - 55 + Math.sin(k * 6 + i) * 9, lerp(-120, 8, k)]);
  // Down a slope of air, wheels turning on nothing.
  await st.tween(1000, (k) => {
    glow.alpha = clamp(k * 2) * 0.9;
    const e = 1 - (1 - k) ** 2;
    holder.position.set(lerp(-st.dir * 290, hx, e), lerp(-150, rest, e));
    holder.rotation = st.dir * 0.3 * (1 - e);
    c.run();
  });
  await st.tween(850, (k) => {
    const up = part(k, 0, 0.45), over = part(k, 0.4, 1);
    wake(st, up);
    st.spirit.position.set(lerp(0, hx + st.dir * c.seat.x, over), lerp(4, rest + c.seat.y, over) - Math.sin(over * Math.PI) * 14);
    holder.position.set(hx, rest + Math.sin(k * Math.PI * 2) * 1.2);
    holder.rotation = 0;
    c.run();
  });
  c.seat.addChild(st.spirit);
  st.spirit.position.set(0, 0);
  await st.tween(1100, (k) => {
    const e = k ** 1.8;
    holder.position.set(hx + st.dir * 330 * e, rest - 230 * e);
    holder.rotation = -st.dir * 0.36 * smooth(clamp(k * 2));
    glow.alpha = 0.9 * (1 - part(k, 0.5, 1));
    c.run();
  });
  if (st.sea) return;
  // Flowers where they lay.
  const m = new Graphics();
  m.ellipse(0, 1, 15, 5).fill({ color: 0x4f8a3a, alpha: 0.75 });
  for (let i = 0; i < 9; i++) {
    const x = Math.cos(i * 2.4) * (4 + i), y = Math.sin(i * 2.4) * (1.4 + i * 0.35), h = 5 + (i % 3) * 2;
    m.moveTo(x, y).lineTo(x, y - h).stroke({ width: 1, color: 0x3a6a2a });
    for (let p = 0; p < 5; p++) m.circle(x + Math.cos(p * 1.257) * 1.7, y - h + Math.sin(p * 1.257) * 1.7, 1.3).fill(PETALS[i % 4]);
    m.circle(x, y - h, 1).fill(0xe0902a);
  }
  leave(st, m);
}

// ─── The hand of Hel ─────────────────────────────────────────────────────

/** A jagged rift in the ground, glowing cold. */
function rift(glow: number, core: number): Graphics {
  const g = new Graphics();
  const edge = [-36, 0, -27, -4, -20, -2, -12, -7, -3, -5, 6, -8, 15, -4, 24, -5, 37, 0, 26, 3, 18, 2, 9, 7, 0, 5, -10, 7, -19, 3, -28, 4];
  g.poly(edge.map((v) => v * 1.12)).fill({ color: glow, alpha: 0.55 });
  g.poly(edge).fill(core).stroke({ width: 1, color: glow });
  for (const [x, y, x2, y2] of [[-30, 1, -46, 6], [30, 1, 45, -5], [-14, 5, -20, 13], [14, 5, 23, 12], [-8, -5, -15, -12]]) g.moveTo(x, y).lineTo((x + x2) / 2 + 2, (y + y2) / 2 - 1).lineTo(x2, y2).stroke({ width: 1.5, color: glow, alpha: 0.8 });
  return g;
}

/** Everything in here is hidden once it sinks below the ground. */
function above(scene: Container): Container {
  const c = new Container();
  const m = new Graphics().rect(-400, -600, 800, 603).fill(0xffffff);
  scene.addChild(m, c);
  c.mask = m;
  return c;
}

async function hel(st: Stage, scene: Container): Promise<void> {
  const crack = rift(0x7fd8ff, 0x071018);
  crack.scale.set(0.05, 0.3);
  scene.addChild(crack);
  const up = above(scene);
  // Half her hand is a living woman's, half is a corpse's, blue-black and showing bone.
  const LIVE = 0xe6d3c4, DEAD = 0x2c3f52, BONE = 0xd8d6c4;
  const hand = new Container();
  const palm = new Graphics();
  palm.poly([-13, 70, -13, 6, -19, -8, -18, -22, 0, -24, 0, 70]).fill(LIVE).stroke(ink(1.4));
  palm.poly([13, 70, 13, 6, 19, -8, 18, -22, 0, -24, 0, 70]).fill(DEAD).stroke(ink(1.4));
  for (const x of [5, 10, 15]) palm.moveTo(x * 0.6, 0).lineTo(x, -18).stroke({ width: 1.8, color: BONE, cap: 'round' });
  palm.moveTo(-13, 5).lineTo(13, 5).stroke({ width: 4, color: GOLD }).moveTo(-13, 5).lineTo(13, 5).stroke({ width: 1.2, color: 0x6a4a14 });
  const finger = (dead: boolean, len: number) => {
    const f = new Graphics();
    f.roundRect(-4, -len, 8, len + 3, 4).fill(dead ? DEAD : LIVE).stroke(ink(1.3));
    if (dead) f.moveTo(0, -3).lineTo(0, -len * 0.45).moveTo(0, -len * 0.55).lineTo(0, -len + 4).stroke({ width: 2, color: BONE, cap: 'round' });
    f.poly([-2.6, -len + 5, 0, -len - 5, 2.6, -len + 5]).fill(dead ? 0x0d141c : 0xb8a090).stroke(ink(0.7));
    return f;
  };
  const xs = [-14, -5, 5, 14], lens = [27, 33, 32, 25];
  const open = xs.map((x, i) => { const f = finger(i > 1, lens[i]); f.position.set(x, -21); f.rotation = (i - 1.5) * 0.16; return f; });
  hand.addChild(palm, ...open);
  // The same fingers, bent forward over the prey.
  const bent = new Container();
  const shut = xs.map((x, i) => { const f = finger(i > 1, lens[i] * 0.85); f.position.set(x * 1.05, -36); f.scale.y = 0; return f; });
  const thumb = finger(false, 25);
  thumb.position.set(-18, -8);
  thumb.rotation = -1.1;
  bent.addChild(...shut, thumb);
  hand.scale.set(1.15);
  bent.scale.set(1.15);
  hand.y = bent.y = 96;
  st.spirit.tint = 0xa8d8ff;
  up.addChild(hand, st.spirit, bent);
  // Cold breath out of the rift.
  specks(st, scene, 22, 2900, (i) => new Graphics().circle(0, 0, i % 3 ? 1.4 : 7).fill({ color: i % 3 ? 0xe8f8ff : 0x9fcfe8, alpha: i % 3 ? 0.9 : 0.22 }),
    (i, k) => [((i * 29) % 76) - 38 + Math.sin(k * 5 + i) * 6, lerp(4, -46 - (i % 5) * 8, k)]);
  const tremble = (k: number) => { scene.x = st.x + Math.sin(k * 90) * 1.6; };
  await st.tween(550, (k) => { crack.scale.set(lerp(0.05, 1, smooth(k)), lerp(0.3, 1, smooth(k))); tremble(k); wake(st, part(k, 0.3, 1)); st.spirit.y = 3; });
  await st.tween(650, (k) => { const e = 1 - (1 - k) ** 3; hand.y = bent.y = lerp(96, -14, e); if (k < 0.5) tremble(k); st.spirit.y = lerp(3, -13, part(k, 0.3, 0.8)); st.spirit.x = Math.sin(k * 40) * 1.2; });
  // The fingers hang over him for a moment, then close.
  await st.tween(420, (k) => {
    const q = part(k, 0.35, 1);
    open.forEach((f) => { f.scale.y = lerp(1, 0.42, q); });
    shut.forEach((f, i) => { f.scale.y = -part(q, i * 0.08, 0.7 + i * 0.1); });
    thumb.rotation = lerp(-1.1, 1.0, q);
  });
  await st.tween(130, (k) => { hand.y = bent.y = -14 - Math.sin(k * Math.PI) * 5; st.spirit.y = -13 - Math.sin(k * Math.PI) * 5; });
  await st.tween(700, (k) => { const e = k * k; hand.y = bent.y = lerp(-14, 110, e); st.spirit.y = lerp(-13, 111, e); tremble(k * 0.6); });
  scene.x = st.x;
  await st.tween(420, (k) => { crack.scale.set(1 - k * 0.45, 1 - k * 0.75); });
  if (st.sea) return;
  // A frozen scar.
  const m = rift(0x9fd8ee, 0x18303f);
  for (const [x, h] of [[-15, 8], [-9, 12], [-2, 7], [6, 14], [13, 9]]) m.poly([x - 2.4, 1, x, -h, x + 2.4, 1]).fill({ color: 0xd4f0fb, alpha: 0.92 }).stroke({ width: 0.7, color: 0x4f8aa6 });
  leave(st, m);
  m.scale.set((st.cell / 40) * 0.6);
}

// ─── The gate of the ancestors ───────────────────────────────────────────

async function halls(st: Stage, scene: Container): Promise<void> {
  const up = above(scene);
  const gate = new Container();
  const STONE = 0x7d7a74, LIGHT = 0xa39f96, DARK = 0x4b4843;
  const frame = new Graphics();
  frame.poly([-37, 4, -35, -42, -24, -62, 0, -72, 24, -62, 35, -42, 37, 4]).fill(STONE).stroke(ink(1.6));
  frame.poly([-37, 4, -35, -42, -24, -62, 0, -72, 0, -66, -20, -57, -30, -40, -31, 4]).fill({ color: LIGHT, alpha: 0.7 });
  // The hall within: forge-light, pillars going back, a fire at the far end.
  const inner = new Graphics();
  inner.moveTo(-21, 4).lineTo(-21, -36).quadraticCurveTo(-18, -54, 0, -56).quadraticCurveTo(18, -54, 21, -36).lineTo(21, 4).closePath().fill(0xffb43a).stroke(ink(1.4));
  inner.ellipse(0, -20, 14, 20).fill({ color: 0xffe49a, alpha: 0.9 });
  for (const s of [-1, 1]) for (const [x, w, h] of [[17, 5, 46], [10, 3, 36]]) inner.rect(s * x - w / 2, 4 - h, w, h).fill({ color: 0x8a4a1c, alpha: 0.75 });
  inner.ellipse(0, -20, 5, 7).fill(0xffffff);
  const doors = [-1, 1].map((s) => {
    const d = new Graphics();
    // Drawn from its hinge towards the middle.
    d.moveTo(0, 4).lineTo(0, -36).quadraticCurveTo(-s * 3, -54, -s * 21, -56).lineTo(-s * 21, 4).closePath().fill(DARK).stroke(ink(1.3));
    for (const y of [-38, -20, -3]) d.moveTo(0, y).lineTo(-s * 17, y).stroke({ width: 3, color: 0x8c6a34 });
    d.circle(-s * 17.4, -20, 2.4).stroke({ width: 1.5, color: GOLD });
    d.position.x = s * 21;
    return d;
  });
  const runes = new Graphics();
  // ᛞ ᚹ ᛖ ᚱ ᚷ, more or less, up one side of the arch and down the other; a hammer on the keystone.
  const RUNES: [number, number, number[][]][] = [
    [-29, -8, [[-2, 4, -2, -4], [2, 4, 2, -4], [-2, -4, 2, 4], [2, -4, -2, 4]]],
    [-28.5, -26, [[-1.5, 4, -1.5, -4], [-1.5, -4, 2, -2], [2, -2, -1.5, 0]]],
    [28.5, -26, [[-1.5, 4, -1.5, -4], [-1.5, -4, 2, -2], [2, -2, -1.5, 0], [-1.5, 0, 2, 4]]],
    [29, -8, [[-2.5, 4, 2.5, -4], [2.5, 4, -2.5, -4]]],
  ];
  for (const [x, y, ls] of RUNES) for (const [a, b, c, d] of ls) runes.moveTo(x + a, y + b).lineTo(x + c, y + d);
  runes.moveTo(0, -56).lineTo(0, -64).moveTo(-5, -64).lineTo(5, -64).stroke({ width: 1.8, color: 0xffc04a, cap: 'round' });
  gate.addChild(frame, inner, ...doors, runes);
  // Light falling out over the threshold.
  const spill = new Graphics().poly([-20, 0, 20, 0, 46, 20, -46, 20]).fill({ color: 0xffb84a, alpha: 0.45 });
  spill.blendMode = 'add';
  spill.alpha = 0;
  gate.y = 84;
  runes.alpha = 0.2;
  st.spirit.tint = 0xffe0b0;
  up.addChild(gate);
  scene.addChild(spill, st.spirit);
  const rubble = new Graphics();
  for (let i = 0; i < 11; i++) rubble.poly([i * 7.4 - 41, 5, i * 7.4 - 38, -1 - (i % 3) * 2, i * 7.4 - 33, 0, i * 7.4 - 31, 5]).fill(i % 2 ? STONE : LIGHT).stroke(ink(0.8));
  rubble.alpha = 0;
  scene.addChildAt(rubble, scene.getChildIndex(spill));
  // It grinds up out of the earth.
  await st.tween(850, (k) => { gate.y = lerp(84, 0, smooth(k)); gate.x = Math.sin(k * 80) * (1 - k) * 1.6; rubble.alpha = clamp(k * 4); });
  await st.tween(600, (k) => {
    const e = smooth(k);
    doors.forEach((d) => { d.scale.x = lerp(1, 0.16, e); });
    runes.alpha = lerp(0.2, 1, e);
    spill.alpha = e;
    wake(st, part(k, 0.25, 1));
    st.spirit.y = 8;
  });
  specks(st, scene, 20, 1500, (i) => new Graphics().circle(0, 0, 1.1 + (i % 3) * 0.5).fill(i % 2 ? 0xffc04a : 0xff7a2a),
    (i, k) => [((i * 23) % 50) - 25 + Math.sin(k * 8 + i) * 4, lerp(-6, -74, k)]);
  // In they go, without looking back.
  await st.tween(900, (k) => {
    const e = smooth(k);
    st.spirit.scale.set(lerp(1, 0.55, e));
    st.spirit.position.set(0, lerp(8, -2, e) - Math.abs(Math.sin(k * Math.PI * 4)) * 1.8);
    st.spirit.alpha = 0.9 * (1 - part(k, 0.7, 1));
  });
  await st.tween(300, (k) => { const e = k * k; doors.forEach((d) => { d.scale.x = lerp(0.16, 1, e); }); spill.alpha = 1 - e; });
  await st.tween(700, (k) => { gate.y = lerp(0, 88, k * k); gate.x = Math.sin(k * 70) * 1.2; runes.alpha = 1 - k; rubble.alpha = 1 - part(k, 0.6, 1); });
  if (st.sea) return;
  // A runestone in memory.
  const m = new Graphics();
  m.ellipse(0, 1, 12, 3.6).fill({ color: 0x000000, alpha: 0.3 });
  m.poly([-9, 2, -10, -13, -5, -22, 3, -23, 9, -15, 9, 2]).fill(STONE).stroke(ink());
  m.poly([-9, 2, -10, -13, -5, -22, -3, -20, -6, -12, -6, 2]).fill({ color: LIGHT, alpha: 0.8 });
  m.moveTo(-5, -1).bezierCurveTo(-8, -16, -2, -20, 1, -20).bezierCurveTo(8, -18, 6, -8, 6, -1).stroke({ width: 1.5, color: 0xa8341f });
  m.moveTo(0, -3).lineTo(0, -14).moveTo(-3, -11).lineTo(0, -14).lineTo(3, -11).stroke({ width: 1.4, color: 0xa8341f, cap: 'round' });
  leave(st, m);
}

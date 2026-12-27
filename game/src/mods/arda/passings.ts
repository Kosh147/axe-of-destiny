// How the heroes of Arna leave the field. A Black Númendorean goes down as the dead of the saga do, and the stone
// opens for a dwarf lord as it always has; the captain is fetched by an eagle, the elven-lord by a ship.

import { Container, Graphics } from 'pixi.js';
import { clamp, leave, lerp, lights, part, smooth, specks, wake, type Ending } from '../../render/passings';

const INK = 0x3a1608;
const ink = (width = 1) => ({ width, color: INK, alpha: 0.85, join: 'round' as const, cap: 'round' as const });

/** A great eagle flying to the right; `seat` is on its back. */
function eagle() {
  const root = new Container(), seat = new Container();
  const wing = (c: number, tip: number) => {
    const g = new Graphics();
    for (let i = 7; i >= 0; i--) {
      const a = -1.35 - i * 0.2, l = 66 - Math.abs(i - 2) * 5, x = Math.cos(a) * l, y = Math.sin(a) * l;
      g.moveTo(-4, 0).lineTo(x * 0.6 - 3, y * 0.6).quadraticCurveTo(x - 4, y + 2, x, y).quadraticCurveTo(x + 3, y + 6, x * 0.6 + 4, y * 0.6).closePath().fill(i % 2 ? c : tip).stroke(ink(0.8));
    }
    g.poly([8, 2, 8, -22, -4, -32, -18, -24, -20, -6, -8, 3]).fill(0x9a7040).stroke(ink(0.8));
    return g;
  };
  const far = wing(0x4a3018, 0x3a2412), near = wing(0x7a5228, 0x654222);
  far.position.set(6, -5);
  near.position.set(-2, -3);
  const body = new Graphics();
  body.poly([-46, -4, -18, -7, -18, 7, -42, 12, -36, 5, -48, 4]).fill(0xefe4c8).stroke(ink());
  body.poly([-26, -2, -10, -11, 12, -11, 24, -17, 30, -10, 20, 4, 4, 11, -14, 10]).fill(0x7a5228).stroke(ink(1.1));
  body.poly([2, 2, 20, -7, 16, 4, 2, 9, -10, 8]).fill(0x9a7040);
  for (const x of [-6, 2]) body.moveTo(x, 9).lineTo(x + 2, 18).stroke({ width: 2.4, color: 0xe0a92a, cap: 'round' }).moveTo(x - 2, 21).lineTo(x + 2, 17).lineTo(x + 6, 21).stroke({ width: 1.6, color: 0xe0a92a, cap: 'round' });
  body.circle(29, -17, 8.4).fill(0xd0a050).stroke(ink());
  body.poly([35, -21, 45, -16, 43, -10, 40, -13, 35, -13]).fill(0xf0c040).stroke(ink(0.8));
  body.circle(32, -18.6, 1.7).fill(INK);
  body.moveTo(29, -22).lineTo(36, -20).stroke(ink(1.2));
  seat.position.set(-4, -7);
  root.addChild(far, body, seat, near);
  return { root, seat, beat: () => { const s = Math.sin(performance.now() / 150); near.scale.y = 0.2 + s * 0.8; far.scale.y = 0.25 + s * 0.75; body.y = s * 1.6; } };
}

const eagles: Ending = async (st, scene) => {
  const glow = lights([0xffe8b0, 0xffd080, 0xfff6e0]);
  glow.alpha = 0;
  const b = eagle();
  b.root.scale.set(st.dir, 1);
  const holder = new Container();
  holder.addChild(b.root);
  scene.addChild(glow, st.spirit, holder);
  const rest = -30;
  specks(st, scene, 16, 3000, (i) => new Graphics().ellipse(0, 0, 1.2, 4).fill([0x7a5228, 0xefe4c8, 0x9a7040][i % 3]),
    (i, k) => [((i * 47) % 130) - 65 + Math.sin(k * 6 + i) * 12, lerp(-130, 6, k)]);
  await st.tween(1100, (k) => {
    glow.alpha = clamp(k * 2) * 0.7;
    const e = 1 - (1 - k) ** 2;
    holder.position.set(lerp(-st.dir * 320, 0, e), lerp(-210, rest, e));
    holder.rotation = st.dir * 0.3 * (1 - e);
    b.beat();
  });
  await st.tween(850, (k) => {
    wake(st, part(k, 0, 0.5));
    const up = part(k, 0.35, 1);
    st.spirit.position.set(st.dir * b.seat.x * up, lerp(4, rest + b.seat.y, up) - Math.sin(up * Math.PI) * 14);
    holder.position.y = rest + Math.sin(k * Math.PI * 2) * 3;
    b.beat();
  });
  b.seat.addChild(st.spirit);
  st.spirit.position.set(0, 0);
  await st.tween(1200, (k) => {
    const e = k ** 1.7;
    holder.position.set(st.dir * 330 * e, rest - 270 * e);
    holder.rotation = -st.dir * 0.32 * smooth(clamp(k * 2));
    glow.alpha = 0.7 * (1 - part(k, 0.5, 1));
    b.beat();
  });
  if (st.sea) return;
  // One tail feather, as long as an arm.
  const m = new Graphics().ellipse(0, 1, 9, 3).fill({ color: 0x000000, alpha: 0.22 });
  const f = new Graphics();
  f.moveTo(0, 0).bezierCurveTo(-7, -10, -6, -22, 0, -28).bezierCurveTo(6, -22, 7, -10, 0, 0).fill(0xefe4c8).stroke(ink(0.8));
  f.poly([-3.6, -20, 0, -28, 3.6, -20]).fill(0x7a5228);
  f.moveTo(0, 2).lineTo(0, -24).stroke({ width: 1.1, color: 0x7a5228 });
  f.rotation = 0.35 * st.dir;
  m.addChild(f);
  leave(st, m);
};

/** A white ship that has never needed water. */
function ship() {
  const g = new Graphics();
  for (const [r, a] of [[70, 0.07], [50, 0.1], [32, 0.13]]) g.ellipse(0, -14, r, r * 0.7).fill({ color: 0xdfeaff, alpha: a });
  g.moveTo(-40, -14).quadraticCurveTo(-32, 2, -14, 3).lineTo(16, 3).quadraticCurveTo(34, 2, 40, -16).lineTo(45, -16).quadraticCurveTo(42, 14, 16, 16).lineTo(-16, 16).quadraticCurveTo(-40, 14, -44, -14).closePath().fill(0xf4f6fa).stroke({ ...ink(1.2), color: 0x3a4a6a });
  g.moveTo(-37, 0).quadraticCurveTo(-20, 9, 0, 9).quadraticCurveTo(24, 9, 40, -4).stroke({ width: 1.4, color: 0x9fb4d4 });
  g.moveTo(43, -14).bezierCurveTo(38, -28, 54, -28, 49, -38).stroke({ width: 6, color: 0x3a4a6a, cap: 'round' }).moveTo(43, -14).bezierCurveTo(38, -28, 54, -28, 49, -38).stroke({ width: 4, color: 0xffffff, cap: 'round' });
  g.ellipse(50.6, -39, 4.4, 3.2).fill(0xffffff).stroke({ ...ink(0.8), color: 0x3a4a6a }).poly([54, -40, 61, -37, 54, -36]).fill(0xe0b04a);
  g.moveTo(-6, 3).lineTo(-6, -62).stroke({ width: 2, color: 0x8a9ab8 });
  g.moveTo(-6, -60).quadraticCurveTo(30, -42, 24, -8).lineTo(-6, -4).closePath().fill({ color: 0xffffff, alpha: 0.94 }).stroke({ ...ink(0.9), color: 0x3a4a6a });
  g.star(6, -26, 8, 10, 3.6).fill(0x9fc0f0);
  return g;
}
const starship: Ending = async (st, scene) => {
  const glow = lights([0xdfeaff, 0xb8d0ff, 0xffffff]);
  glow.alpha = 0;
  const s = ship(), holder = new Container();
  s.scale.set(st.dir, 1);
  holder.addChild(s);
  holder.alpha = 0;
  scene.addChild(glow, holder, st.spirit);
  st.spirit.tint = 0xe4eeff;
  specks(st, scene, 34, 3200, (i) => new Graphics().star(0, 0, 4, i % 4 ? 2.4 : 4, 0.8).fill([0xffffff, 0xcfe0ff, 0xfff2c8][i % 3]),
    (i, k) => [((i * 53) % 190) - 95 + st.dir * k * 30, 10 - ((i * 37) % 130) * 0.4 - k * 60]);
  await st.tween(1100, (k) => {
    glow.alpha = 0.85 * k;
    const e = smooth(k);
    holder.alpha = clamp(k * 1.6);
    holder.position.set(lerp(-st.dir * 170, -st.dir * 6, e), lerp(-60, -8, e) + Math.sin(k * 9) * 2);
  });
  await st.tween(900, (k) => {
    wake(st, part(k, 0, 0.5));
    const up = part(k, 0.4, 1);
    st.spirit.position.set(lerp(0, -st.dir * 22, up), lerp(4, -14, up) - Math.sin(up * Math.PI) * 16);
    holder.y = -8 + Math.sin(k * 7) * 2;
  });
  holder.addChildAt(st.spirit, 0);
  st.spirit.position.set(-st.dir * 16, -8);
  await st.tween(1400, (k) => {
    const e = k ** 1.8;
    holder.position.set(st.dir * lerp(-6, 260, e), lerp(-8, -230, e));
    holder.rotation = -st.dir * 0.22 * smooth(clamp(k * 2));
    holder.scale.set(lerp(1, 0.45, e));
    holder.alpha = 1 - part(k, 0.7, 1);
    glow.alpha = 0.85 * (1 - part(k, 0.4, 1));
  });
  if (st.sea) return;
  // A small lamp, still burning.
  const m = new Graphics();
  for (const [r, a] of [[17, 0.12], [10, 0.2]]) m.circle(0, -9, r).fill({ color: 0xcfe0ff, alpha: a });
  m.poly([-4, 0, 4, 0, 3, -12, -3, -12]).fill(0xeaf2ff).stroke({ ...ink(0.9), color: 0x3a4a6a }).moveTo(-3, -12).quadraticCurveTo(0, -19, 3, -12).stroke({ ...ink(0.9), color: 0x3a4a6a }).star(0, -6, 4, 3, 1).fill(0xffffff);
  leave(st, m);
};

export const PASSINGS = { hero: 'eagles', elfLord: 'starship' };
export const PASSING_SOUNDS = { eagles: 'valkyrie', starship: 'freyja' };
export const ENDINGS = { eagles, starship };

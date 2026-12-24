// How the heroes of the Slavic tale leave the field. The dead of Nav and the Chud go as in the saga:
// a hand comes up for the one, and the hill opens for the other.

import { Container, Graphics } from 'pixi.js';
import { clamp, leave, lerp, lights, part, smooth, specks, wake, type Ending } from '../../render/passings';

const INK = 0x3a1608;
const ink = (width = 1) => ({ width, color: INK, alpha: 0.85, join: 'round' as const, cap: 'round' as const });
const FIRE = [0xfff0a0, 0xffc23a, 0xff8a1f, 0xe2431a];

/** One long feather of the Firebird, pointing up from (0, 0), with an eye like a peacock's. */
function feather(len: number): Graphics {
  const g = new Graphics();
  g.moveTo(0, 0).bezierCurveTo(-len * 0.2, -len * 0.4, -len * 0.18, -len * 0.8, 0, -len).bezierCurveTo(len * 0.18, -len * 0.8, len * 0.2, -len * 0.4, 0, 0).fill(FIRE[2]).stroke(ink(0.7));
  g.moveTo(0, 0).lineTo(0, -len * 0.7).stroke({ width: 1.1, color: FIRE[0] });
  g.circle(0, -len * 0.78, len * 0.1).fill(FIRE[1]).stroke(ink(0.5));
  g.circle(0, -len * 0.78, len * 0.05).fill(0x2f7a9a);
  return g;
}

/** The Firebird flying to the right; `seat` is on her back. */
function bird() {
  const root = new Container(), tail = new Container(), seat = new Container();
  const glow = new Graphics();
  for (const [r, a] of [[62, 0.1], [44, 0.14], [28, 0.2]]) glow.circle(0, 0, r).fill({ color: 0xffb03a, alpha: a });
  glow.blendMode = 'add';
  for (let i = 0; i < 5; i++) {
    const f = feather(52 - Math.abs(i - 2) * 6);
    f.position.set(-16, 2);
    f.rotation = -Math.PI / 2 + (i - 2) * 0.24;
    tail.addChild(f);
  }
  const wing = (shade: number) => {
    const g = new Graphics();
    for (let i = 5; i >= 0; i--) {
      const a = -1.5 - i * 0.24, l = 46 - i * 4;
      const x = Math.cos(a) * l, y = Math.sin(a) * l;
      g.moveTo(-6 + i * 2, 0).quadraticCurveTo(x * 0.6 - 7, y * 0.6, x, y).quadraticCurveTo(x * 0.6 + 7, y * 0.6, 8 - i, 0).closePath().fill(FIRE[(i + shade) % 4]).stroke(ink(0.7));
    }
    return g;
  };
  const far = wing(2), near = wing(1);
  far.position.set(6, -4);
  near.position.set(-1, -3);
  const body = new Graphics();
  body.poly([-20, 2, -10, -8, 6, -8, 16, -16, 22, -14, 20, -4, 12, 6, -4, 9]).fill(FIRE[1]).stroke(ink());
  body.poly([-12, 4, 2, 3, 14, -4, 10, 5, -4, 8]).fill(FIRE[0]);
  body.circle(21, -16, 6).fill(FIRE[1]).stroke(ink());
  body.poly([26, -18, 34, -14, 26, -13]).fill(0x8a3a10).stroke(ink(0.7));
  body.circle(23, -17, 1.4).fill(INK);
  for (const [x, y] of [[13, -32], [19, -34], [25, -31]]) body.moveTo(20, -21).lineTo(x, y).stroke({ width: 1.2, color: FIRE[2] }).circle(x, y, 1.8).fill(FIRE[0]).stroke(ink(0.5));
  seat.position.set(-3, -5);
  root.addChild(glow, tail, far, body, seat, near);
  return {
    root, seat,
    beat: () => {
      const s = Math.sin(performance.now() / 95);
      near.scale.y = 0.25 + s * 0.75;
      far.scale.y = 0.3 + s * 0.7;
      tail.rotation = Math.sin(performance.now() / 240) * 0.08;
      glow.alpha = 0.85 + Math.sin(performance.now() / 70) * 0.15;
    },
  };
}

/** The Firebird comes for the bogatyr and carries him to Iriy, where it is always spring. */
const firebird: Ending = async (st, scene) => {
  const glow = lights([0xffd070, 0xff9a40, 0xfff0b0]);
  glow.alpha = 0;
  const b = bird();
  b.root.scale.set(st.dir, 1);
  const holder = new Container();
  holder.addChild(b.root);
  scene.addChild(glow, st.spirit, holder);
  st.spirit.tint = 0xffe6b0;
  const rest = -24;
  specks(st, scene, 30, 3000, (i) => new Graphics().circle(0, 0, i % 3 ? 1.5 : 2.4).fill(FIRE[i % 3]),
    (i, k) => [((i * 41) % 120) - 60 + Math.sin(k * 7 + i) * 8, lerp(-130, 6, k)]);
  await st.tween(1050, (k) => {
    glow.alpha = clamp(k * 2) * 0.9;
    const e = 1 - (1 - k) ** 2;
    holder.position.set(lerp(-st.dir * 290, 0, e), lerp(-190, rest, e));
    holder.rotation = st.dir * 0.34 * (1 - e);
    b.beat();
  });
  await st.tween(800, (k) => {
    wake(st, part(k, 0, 0.5));
    const up = part(k, 0.35, 1);
    st.spirit.position.set(st.dir * b.seat.x * up, lerp(4, rest + b.seat.y, up) - Math.sin(up * Math.PI) * 14);
    holder.position.y = rest + Math.sin(k * Math.PI * 2) * 2;
    b.beat();
  });
  b.seat.addChild(st.spirit);
  st.spirit.position.set(0, 0);
  await st.tween(1150, (k) => {
    const e = k ** 1.8;
    holder.position.set(st.dir * 320 * e, rest - 260 * e);
    holder.rotation = -st.dir * 0.4 * smooth(clamp(k * 2));
    glow.alpha = 0.9 * (1 - part(k, 0.5, 1));
    b.beat();
  });
  if (st.sea) return;
  // One feather is left, and nobody will be able to walk past it.
  const m = new Graphics();
  for (const [r, a] of [[18, 0.12], [11, 0.2]]) m.ellipse(0, -8, r, r * 1.3).fill({ color: 0xffc23a, alpha: a });
  const f = feather(24);
  f.rotation = 0.28 * st.dir;
  m.addChild(f);
  leave(st, m);
};

/** An oak: a trunk with roots, and a crown that is added leaf by leaf. */
function oak() {
  const root = new Container(), crown = new Container();
  const trunk = new Graphics();
  trunk.poly([-15, 2, -7, -5, -6, -30, -20, -48, -16, -50, -4, -38, -2, -56, 3, -56, 4, -36, 16, -48, 20, -45, 7, -28, 8, -5, 17, 3, 6, 0, 0, 3, -6, 0]).fill(0x6a4a2c).stroke(ink(1.2));
  trunk.moveTo(-2, -4).quadraticCurveTo(-4, -20, -1, -34).moveTo(3, -3).quadraticCurveTo(5, -16, 2, -28).stroke({ width: 1, color: 0x3a2614 });
  // Two eyes in the bark, shut.
  trunk.moveTo(-4.4, -22).quadraticCurveTo(-2.8, -20.6, -1.2, -22).moveTo(1.8, -22).quadraticCurveTo(3.4, -20.6, 5, -22).stroke({ width: 1.2, color: 0x20140a });
  const leaves: Graphics[] = [];
  for (const [x, y, r] of [[-20, -52, 13], [20, -50, 13], [-10, -66, 15], [12, -66, 15], [0, -54, 15], [0, -76, 12]]) {
    const g = new Graphics();
    for (let i = 0; i < 7; i++) g.circle(Math.cos(i * 0.9) * r * 0.62, Math.sin(i * 0.9) * r * 0.62, r * 0.46).fill(i % 2 ? 0x4f8a3a : 0x3f7430).stroke(ink(0.5));
    g.circle(0, 0, r * 0.75).fill(0x5c9a42);
    for (let i = 0; i < 6; i++) g.circle(Math.cos(i * 2.4) * r * 0.45, Math.sin(i * 2.4) * r * 0.45, 1.4).fill(0x8fc45a);
    g.position.set(x, y);
    crown.addChild(g);
    leaves.push(g);
  }
  root.addChild(trunk, crown);
  return { root, trunk, leaves };
}

/** The leshy is not carried anywhere: he takes root where he stands, and sleeps as an oak. */
const oakEnding: Ending = async (st, scene) => {
  const glow = lights([0xc8f0a0, 0x9fe08a, 0xf0f0b0]);
  glow.alpha = 0;
  const tree = oak();
  tree.root.scale.set(0.05);
  tree.root.alpha = 0;
  tree.leaves.forEach((l) => l.scale.set(0));
  scene.addChild(glow, tree.root, st.spirit);
  st.spirit.tint = 0xd0f0a8;
  specks(st, scene, 24, 3000, (i) => new Graphics().ellipse(0, 0, 3, 1.6).fill([0x8fc45a, 0xc8d86a, 0x5c9a42][i % 3]),
    (i, k) => [Math.cos(i * 1.3 + k * 5) * lerp(52, 10, k), lerp(-4, -96, k)]);
  await st.tween(800, (k) => { glow.alpha = 0.9 * k; wake(st, part(k, 0.1, 0.9)); st.spirit.y = 3; });
  await st.tween(900, (k) => {
    const e = smooth(k);
    tree.root.alpha = clamp(k * 3);
    tree.root.scale.set(lerp(0.3, 1, e), lerp(0.2, 1, e));
    st.spirit.alpha = 0.9 * (1 - part(k, 0.3, 0.9));
  });
  await st.tween(900, (k) => { tree.leaves.forEach((l, i) => l.scale.set(part(k, i * 0.1, 0.45 + i * 0.1))); tree.root.rotation = Math.sin(k * 14) * 0.02 * (1 - k); });
  await st.tween(450, (k) => { glow.alpha = 0.9 * (1 - k); if (!st.sea) tree.root.scale.set(lerp(1, 0.62, smooth(k))); });
  if (st.sea) return;
  const stays = oak().root;
  stays.scale.set(0.62);
  const m = new Graphics().ellipse(0, 1, 14, 4).fill({ color: 0x000000, alpha: 0.25 });
  m.addChild(stays);
  leave(st, m);
};

export const PASSINGS = { hero: 'firebird', elfLord: 'oak' };
export const PASSING_SOUNDS = { firebird: 'valkyrie', oak: 'freyja' };
export const ENDINGS = { firebird, oak: oakEnding };

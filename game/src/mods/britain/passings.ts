// How the heroes of Britain leave the field: a knight by barge to Avalon, a lord of the Sídhe into the open hill, a
// mormaer into a carved stone. A thegn is given a ship of his own, and the sea.

import { Container, Graphics } from 'pixi.js';
import { clamp, leave, lerp, lights, part, smooth, specks, wake, type Ending } from '../../render/passings';

const ink = (width = 1, color = 0x1a1410) => ({ width, color, alpha: 0.85, join: 'round' as const, cap: 'round' as const });

/** Water where there was none, seen through mist. */
function mere(): Graphics {
  const g = new Graphics();
  for (const [r, a] of [[96, 0.16], [74, 0.22], [52, 0.26]]) g.ellipse(0, 10, r, r * 0.2).fill({ color: 0x3a6a86, alpha: a });
  for (const [x, y, w] of [[-52, 6, 16], [-14, 17, 20], [34, 8, 18], [56, 15, 12], [-40, 18, 12]]) g.moveTo(x, y).quadraticCurveTo(x + w / 2, y - 3, x + w, y).stroke({ width: 1.1, color: 0xe0f2fa, alpha: 0.7 });
  return g;
}
/** The black barge and the three queens; the hero lies between the second and the third. */
function barge(): Graphics {
  const g = new Graphics();
  const queen = (x: number, robe: number) => {
    g.poly([x - 7, 2, x - 5, -14, x - 3.4, -20, x + 3.4, -20, x + 5, -14, x + 7, 2]).fill(robe).stroke(ink());
    g.ellipse(x, -25, 4, 5).fill(0xf0d8c4).stroke(ink(0.8));
    g.moveTo(x - 5.4, -16).quadraticCurveTo(x - 6.6, -32, x, -33).quadraticCurveTo(x + 6.6, -32, x + 5.4, -16).quadraticCurveTo(x + 3.4, -28, x, -29).quadraticCurveTo(x - 3.4, -28, x - 5.4, -16).fill(robe).stroke(ink(0.8));
    g.poly([x - 4, -31, x - 4.4, -36, x - 1.8, -33.6, x, -37.4, x + 1.8, -33.6, x + 4.4, -36, x + 4, -31]).fill(0xe8c04a).stroke(ink(0.7));
  };
  queen(-26, 0x26304a); queen(-9, 0x4a2440); queen(30, 0x24443c);
  g.moveTo(-54, -12).quadraticCurveTo(-46, 14, -22, 14).lineTo(26, 14).quadraticCurveTo(48, 13, 56, -16).quadraticCurveTo(46, -3, 28, -2).lineTo(-24, -2).quadraticCurveTo(-44, -2, -54, -12).fill(0x16161e).stroke(ink(1.2, 0x050508));
  g.moveTo(-48, 0).quadraticCurveTo(-36, 6, -20, 6).lineTo(26, 6).quadraticCurveTo(42, 5, 50, -5).stroke({ width: 1.4, color: 0xc8a03a });
  g.moveTo(56, -16).lineTo(56, -30).stroke({ width: 1.6, color: 0x5a4a34 }).circle(56, -33, 3.4).fill(0xffe9a0);
  for (const [r, a] of [[14, 0.1], [8, 0.18]]) g.circle(56, -33, r).fill({ color: 0xffe9a0, alpha: a });
  return g;
}
const avalon: Ending = async (st, scene) => {
  const glow = lights([0xbcd4e8, 0xf4e6c0, 0xdfeaf4]), water = mere(), holder = new Container(), b = barge();
  glow.alpha = water.alpha = holder.alpha = 0;
  b.scale.set(st.dir, 1);
  holder.addChild(b);
  scene.addChild(glow, water, holder, st.spirit);
  // Apple blossom.
  specks(st, scene, 26, 3600, (i) => new Graphics().ellipse(0, 0, 2.4, 1.4).fill([0xffffff, 0xf8d0d8, 0xf0b0c0][i % 3]),
    (i, k) => [((i * 53) % 190) - 95 + Math.sin(k * 5 + i) * 10, lerp(-120 + ((i * 29) % 60), 14, k)]);
  await st.tween(1200, (k) => {
    glow.alpha = 0.6 * k;
    water.alpha = clamp(k * 1.6);
    holder.alpha = clamp(k * 1.4);
    holder.position.set(lerp(-st.dir * 150, 0, smooth(k)), 2 + Math.sin(k * 8) * 1.4);
  });
  await st.tween(1000, (k) => {
    wake(st, part(k, 0, 0.5));
    const up = part(k, 0.4, 1);
    st.spirit.position.set(st.dir * 12 * up, lerp(4, 0, up) - Math.sin(up * Math.PI) * 18);
    st.spirit.scale.set(lerp(1, 0.86, up));
    holder.y = 2 + Math.sin(k * 7) * 1.4;
  });
  holder.addChildAt(st.spirit, 0);
  await st.tween(1700, (k) => {
    const e = k ** 1.5;
    holder.position.set(st.dir * 210 * e, 2 + Math.sin(k * 9) * 1.4 - 12 * e);
    holder.alpha = 1 - part(k, 0.45, 1);
    water.alpha = 1 - part(k, 0.6, 1);
    glow.alpha = 0.6 * (1 - part(k, 0.5, 1));
  });
  if (st.sea) return;
  // An apple, with a leaf still on it.
  const m = new Graphics();
  m.ellipse(0, 1, 8, 2.6).fill({ color: 0x000000, alpha: 0.25 }).circle(-2.2, -5, 5).fill(0xc8302a).circle(2.2, -5, 5).fill(0xd8482f).circle(-3, -7, 1.4).fill({ color: 0xffffff, alpha: 0.6 });
  m.moveTo(0, -9).lineTo(1, -14).stroke({ width: 1.4, color: 0x4a3018 }).poly([1, -12, 6, -16, 8, -12, 4, -10]).fill(0x5a9a3a);
  leave(st, m);
};

/** A green hill, the door in it, and the light that is always evening. */
function hill() {
  const root = new Container(), back = new Graphics(), door = new Graphics();
  back.moveTo(-84, 14).bezierCurveTo(-66, -26, -40, -72, 0, -72).bezierCurveTo(40, -72, 66, -26, 84, 14).closePath().fill(0x3f7a34).stroke(ink(1.4));
  back.moveTo(-60, 14).bezierCurveTo(-46, -20, -28, -58, -4, -66).bezierCurveTo(-30, -40, -36, -10, -38, 14).closePath().fill({ color: 0x7ab04a, alpha: 0.5 });
  for (const [x, y] of [[-56, 4], [-48, -14], [48, -10], [60, 6], [34, -38], [-30, -42]]) back.moveTo(x - 2, y).lineTo(x - 3, y - 5).moveTo(x, y).lineTo(x, y - 6).moveTo(x + 2, y).lineTo(x + 3, y - 5).stroke({ width: 1, color: 0x27521f });
  back.moveTo(0, -72).lineTo(-2, -88).stroke({ width: 3, color: 0x4a3420 });
  for (const [x, y, r] of [[-8, -92, 7], [2, -98, 8], [9, -90, 6]]) back.circle(x, y, r).fill(0x4f8a3a).circle(x + 2, y + 2, 1.2).fill(0xc8302a);
  door.moveTo(-20, 14).lineTo(-20, -20).quadraticCurveTo(-18, -42, 0, -42).quadraticCurveTo(18, -42, 20, -20).lineTo(20, 14).closePath().fill(0xffd890);
  door.moveTo(-12, 14).lineTo(-12, -16).quadraticCurveTo(-10, -32, 0, -32).quadraticCurveTo(10, -32, 12, -16).lineTo(12, 14).closePath().fill(0xfff6d8);
  const posts = new Graphics();
  posts.poly([-27, 14, -25, -28, -18, -28, -18, 14]).fill(0xa8a698).stroke(ink()).poly([27, 14, 25, -28, 18, -28, 18, 14]).fill(0x94928a).stroke(ink()).poly([-31, -28, -28, -40, 28, -42, 31, -29]).fill(0xb4b2a4).stroke(ink());
  for (const x of [-14, 0, 14]) posts.moveTo(x - 4, -34).quadraticCurveTo(x - 3, -39, x, -36).quadraticCurveTo(x + 2, -32, x - 1, -32).stroke({ width: 1, color: 0x4a4a42 });
  root.addChild(back, door, posts);
  return { root, door };
}
const hollowhill: Ending = async (st, scene) => {
  const glow = lights([0xffe0a0, 0xc8f0b0, 0xfff4d8]), h = hill(), mask = new Graphics().rect(-120, -140, 240, 155).fill(0xffffff);
  glow.alpha = 0;
  h.door.alpha = 0;
  h.root.addChild(mask);
  h.root.mask = mask;
  const inside = new Container();
  inside.addChild(h.root);
  scene.addChild(glow, inside, st.spirit);
  specks(st, scene, 30, 3600, (i) => new Graphics().circle(0, 0, i % 3 ? 1.2 : 2).fill([0xfff0a0, 0xc8ffb0, 0xffffff][i % 3]),
    (i, k) => [((i * 47) % 170) - 85 + Math.sin(k * 7 + i * 2) * 16, 8 - ((i * 31) % 90) * (0.4 + k * 0.6)]);
  // The hill comes up out of the ground.
  await st.tween(1100, (k) => {
    const e = 1 - (1 - k) ** 3;
    for (const c of h.root.children) if (c !== mask) c.y = lerp(120, 0, e);
    glow.alpha = 0.5 * k;
    inside.x = Math.sin(k * 40) * 1.6 * (1 - k);
  });
  await st.tween(700, (k) => { h.door.alpha = smooth(k); wake(st, part(k, 0.1, 1)); st.spirit.position.set(0, 4); });
  await st.tween(1100, (k) => {
    const e = smooth(k);
    st.spirit.position.set(0, lerp(4, -2, e));
    st.spirit.scale.set(lerp(1, 0.5, e));
    st.spirit.alpha = 0.9 * (1 - part(k, 0.6, 1));
  });
  await st.tween(900, (k) => {
    h.door.alpha = 1 - part(k, 0, 0.5);
    const e = part(k, 0.3, 1);
    for (const c of h.root.children) if (c !== mask) c.y = 130 * e * e;
    glow.alpha = 0.5 * (1 - k);
  });
  if (st.sea) return;
  // A ring of mushrooms: do not step in.
  const m = new Graphics();
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2, x = Math.cos(a) * 14, y = Math.sin(a) * 5;
    m.rect(x - 0.9, y - 3.4, 1.8, 3.6).fill(0xf0e8d4).moveTo(x - 3.2, y - 3).quadraticCurveTo(x, y - 8, x + 3.2, y - 3).closePath().fill(i % 2 ? 0xd8c8a8 : 0xb8482f).stroke(ink(0.5));
  }
  leave(st, m);
};

/** The stone on which the hero will be remembered, though not explained. */
function slab(): Graphics {
  const g = new Graphics();
  g.poly([-24, 14, -26, -40, -20, -78, -6, -86, 12, -84, 23, -74, 26, -36, 25, 14]).fill(0x8f938c).stroke(ink(1.4));
  g.poly([-24, 14, -26, -40, -20, -78, -12, -82, -16, -40, -14, 14]).fill({ color: 0x000000, alpha: 0.2 });
  for (const [x, y, r] of [[18, -8, 3], [-18, -58, 2.6], [16, -66, 2]]) g.circle(x, y, r).fill({ color: 0xc8b04a, alpha: 0.7 });
  return g;
}
/** Each sign as a list of strokes, cut one after another. */
const CUTS: [number, number][][] = [
  [[-13, -58], [-9, -70], [0, -74], [9, -70], [13, -58], [7, -64], [0, -66], [-7, -64], [-13, -58]],
  [[-13, -76], [0, -54], [13, -76]],
  [[-14, -38], [-6, -46], [6, -44], [12, -38], [18, -44], [17, -32], [12, -38], [4, -32], [-7, -32], [-14, -38]],
  [[-6, -14], [-11, -18], [-10, -25], [-3, -27], [2, -22], [0, -16], [-6, -14], [-7, -2]],
  [[7, -24], [15, -24], [15, -4], [7, -4], [7, -24]],
];
const stone: Ending = async (st, scene) => {
  const glow = lights([0x8ac0f0, 0xcfe6ff, 0x6a9ad8]), s = slab(), cuts = new Graphics(), holder = new Container(), mask = new Graphics().rect(-60, -140, 120, 155).fill(0xffffff);
  glow.alpha = 0;
  holder.addChild(s, cuts, mask);
  holder.mask = mask;
  scene.addChild(glow, holder, st.spirit);
  specks(st, scene, 24, 3200, (i) => new Graphics().circle(0, 0, i % 3 ? 1 : 1.8).fill([0xffffff, 0xcfe0ee, 0x9ab8d8][i % 3]),
    (i, k) => [((i * 53) % 190) - 95 - k * 26, lerp(-130, 14, k)]);
  await st.tween(700, (k) => { wake(st, k); st.spirit.position.set(0, 4); glow.alpha = 0.6 * k; s.y = 130; });
  await st.tween(1100, (k) => {
    const e = 1 - (1 - k) ** 2.4;
    s.y = lerp(130, 0, e);
    holder.x = Math.sin(k * 60) * 2 * (1 - k);
    st.spirit.alpha = 0.9 * (1 - part(k, 0.45, 0.95));
  });
  const total = CUTS.reduce((n, c) => n + c.length - 1, 0);
  const draw = (k: number, alpha: number) => {
    let left = k * total;
    cuts.clear();
    for (const c of CUTS) for (let i = 0; i < c.length - 1 && left > 0; i++, left--) {
      const t = Math.min(1, left), [a, b] = [c[i], c[i + 1]];
      cuts.moveTo(a[0], a[1]).lineTo(lerp(a[0], b[0], t), lerp(a[1], b[1], t));
    }
    cuts.stroke({ width: 2.4, color: 0x8ad0ff, alpha, cap: 'round', join: 'round' });
  };
  await st.tween(1500, (k) => draw(k, 1));
  await st.tween(700, (k) => {
    draw(1, 1 - 0.5 * k);
    glow.alpha = 0.6 * (1 - k);
    holder.alpha = 1 - part(k, 0.4, 1);
  });
  if (st.sea) return;
  // The stone stays, for others to puzzle over.
  const m = new Graphics().ellipse(0, 1, 11, 3).fill({ color: 0x000000, alpha: 0.25 });
  const small = slab();
  for (const c of CUTS) c.forEach(([x, y], i) => (i ? small.lineTo(x, y) : small.moveTo(x, y)));
  small.stroke({ width: 3, color: 0x2f5a88, cap: 'round', join: 'round' });
  small.scale.set(0.34);
  small.y = -4;
  m.addChild(small);
  leave(st, m);
};

/** The ship of Scyld: a gold standard over it, treasure in it, and nobody at the oars. */
function kingship() {
  const root = new Container(), g = new Graphics(), fire = new Graphics();
  for (const [x, c] of [[-24, 0xe0b040], [-15, 0xc8902a], [16, 0xe8c060], [25, 0xd0a038]]) g.circle(x, -4, 5.4).fill(c).stroke(ink(0.8));
  for (const x of [-20, 20]) g.moveTo(x, -3).lineTo(x + 3, -24).stroke({ width: 1.8, color: 0xb8c0c8 });
  g.moveTo(-58, -26).quadraticCurveTo(-52, 12, -24, 13).lineTo(24, 13).quadraticCurveTo(52, 12, 58, -26).quadraticCurveTo(48, -2, 26, -1).lineTo(-26, -1).quadraticCurveTo(-48, -2, -58, -26).fill(0x6a4526).stroke(ink(1.3));
  g.moveTo(-52, -6).quadraticCurveTo(-40, 5, -22, 5).lineTo(22, 5).quadraticCurveTo(40, 5, 52, -6).stroke({ width: 1.2, color: 0x3a2412 });
  for (const x of [-28, -14, 0, 14, 28]) g.circle(x, 2, 6).fill(x % 28 ? 0xb01f2a : 0xe0b040).stroke(ink(0.9)).circle(x, 2, 1.8).fill(0xc8ccd2);
  g.moveTo(0, -1).lineTo(0, -76).stroke({ width: 2.4, color: 0x4a3018 });
  g.poly([0, -76, 30, -72, 24, -63, 32, -54, 0, -52]).fill(0xe8bc40).stroke(ink());
  g.moveTo(5, -60).quadraticCurveTo(8, -70, 13, -66).lineTo(20, -68).lineTo(17, -63).lineTo(20, -57).moveTo(13, -64).lineTo(10, -57).stroke({ width: 1.8, color: 0xffffff });
  root.addChild(fire, g);
  return { root, fire };
}
const seaburial: Ending = async (st, scene) => {
  const glow = lights([0xffd070, 0xffb050, 0xfff0c0]), water = mere(), s = kingship(), holder = new Container();
  glow.alpha = water.alpha = holder.alpha = 0;
  s.root.scale.set(st.dir, 1);
  holder.addChild(s.root);
  scene.addChild(glow, water, holder, st.spirit);
  await st.tween(1100, (k) => {
    glow.alpha = 0.55 * k;
    water.alpha = clamp(k * 1.6);
    holder.alpha = clamp(k * 1.5);
    holder.position.set(lerp(-st.dir * 140, 0, smooth(k)), 2 + Math.sin(k * 8) * 1.5);
  });
  await st.tween(900, (k) => {
    wake(st, part(k, 0, 0.5));
    const up = part(k, 0.4, 1);
    st.spirit.position.set(-st.dir * 6 * up, lerp(4, 0, up) - Math.sin(up * Math.PI) * 18);
    holder.y = 2 + Math.sin(k * 7) * 1.5;
  });
  holder.addChildAt(st.spirit, 0);
  st.spirit.position.set(-st.dir * 6, 0);
  specks(st, scene, 26, 2400, (i) => new Graphics().circle(0, 0, i % 3 ? 1.3 : 2.1).fill([0xffe070, 0xffa040, 0xfff4c0][i % 3]),
    (i, k) => [((i * 41) % 120) - 60 + st.dir * k * 120, 6 - ((i * 29) % 80) * k - 20 * k]);
  await st.tween(1800, (k) => {
    const e = k ** 1.6;
    holder.position.set(st.dir * 220 * e, 2 + Math.sin(k * 10) * 1.5 - 14 * e);
    holder.scale.set(lerp(1, 0.6, e));
    holder.alpha = 1 - part(k, 0.6, 1);
    water.alpha = 1 - part(k, 0.6, 1);
    glow.alpha = 0.55 * (1 - part(k, 0.5, 1));
  });
  if (st.sea) return;
  // A garnet brooch, dropped at the water's edge.
  const m = new Graphics().ellipse(0, 1, 9, 3).fill({ color: 0x000000, alpha: 0.25 }).circle(0, -5, 7).fill(0xe0b040).stroke(ink(0.9)).circle(0, -5, 4.4).fill(0xa81f2a).stroke({ width: 0.8, color: 0xf4d070 });
  m.moveTo(-4.4, -5).lineTo(4.4, -5).moveTo(0, -9.4).lineTo(0, -0.6).stroke({ width: 0.8, color: 0xf4d070 });
  leave(st, m);
};

export const PASSINGS = { hero: 'avalon', elfLord: 'hollowhill', jotun: 'stone', thane: 'seaburial' };
export const PASSING_SOUNDS = { avalon: 'freyja', hollowhill: 'freyja', stone: 'halls', seaburial: 'valkyrie' };
export const ENDINGS = { avalon, hollowhill, stone, seaburial };

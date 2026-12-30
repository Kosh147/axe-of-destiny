// The small life of the map: herds, birds, townsfolk, carts, rowing boats, smoke from the roofs.
// It is only to look at. Everything is far smaller than a warrior, in undyed colours that no chieftain
// flies, and it fades away wherever an army stands. The rules know nothing of it.

import { Container, GraphicsContext, Sprite } from 'pixi.js';
import { Stamps } from './baked';
import { idx, inBounds } from '../core/grid';
import { tileHash } from '../core/rng';
import { sizeOf } from '../core/settlement';
import type { GameState, TerrainId } from '../core/types';
import { farmland, pasture, scorch, TILE, type Ground } from './terrainArt';
import type { RoadNet } from './roads';

type Kind = 'sheep' | 'cow' | 'horse' | 'goat' | 'deer' | 'hare' | 'fox' | 'boar' | 'reindeer' | 'man' | 'woman' | 'child' | 'monk' | 'cart' | 'boat' | 'gull' | 'crow' | 'eagle' | 'goose';
type Spot = [number, number];

interface Creature {
  kind: Kind;
  g: Sprite | null;
  x: number; y: number;
  tx: number; ty: number;
  /** Seconds still to stand about. */
  wait: number;
  face: number;
  seed: number;
  /** Where it belongs. */
  hx: number; hy: number;
  alpha: number;
  /** Townsfolk: whose, which one of them, and where they go to work. */
  town?: { id: number; nth: number; spots: Spot[]; gate: Spot; out: boolean };
  /** Carts: the road tile left behind and the one ahead. */
  road?: { from: number; to: number };
  /** The bends still ahead of it. */
  way?: Spot[];
  boat?: Spot[];
}

/** Pixels a second. */
const SPEED: Record<Kind, number> = {
  sheep: 3, cow: 2.5, horse: 9, goat: 5, deer: 8, hare: 16, fox: 11, boar: 5, reindeer: 6, man: 6, woman: 5.5, child: 10, monk: 4, cart: 8, boat: 5, gull: 0, crow: 0, eagle: 0, goose: 34,
};
const FLIES = new Set<Kind>(['gull', 'crow', 'eagle', 'goose']);
const INKY = 0x2a2018;

const art = new Map<string, GraphicsContext>();

/** One of the two drawings of a creature, shared by all of its kind; it looks to the right. */
const drawing = (kind: Kind, look: number, f: 0 | 1) => (): GraphicsContext => {
  const key = `${kind}:${look}:${f}`;
  let c = art.get(key);
  if (!c) art.set(key, (c = paint(new GraphicsContext(), kind, look, f)));
  return c;
};

/** Legs under a body: together, or striding. */
function legs(c: GraphicsContext, xs: number[], y: number, len: number, step: 0 | 1, color: number, width = 0.7): void {
  xs.forEach((x, k) => c.moveTo(x, y).lineTo(x + (step ? (k % 2 ? -0.9 : 0.9) : 0), y + len));
  c.stroke({ width, color, cap: 'round' });
  c.beginPath();
}

const pick = <T>(a: readonly T[], k: number): T => a[k % a.length];

function paint(c: GraphicsContext, kind: Kind, look: number, f: 0 | 1): GraphicsContext {
  const line = { width: 0.4, color: INKY, alpha: 0.6 };
  switch (kind) {
    case 'sheep':
      legs(c, [-1.2, 1.2], 1, 1.6, f, 0x2a2622);
      return c.ellipse(0, 0, 2.3, 1.5).fill(look % 5 === 4 ? 0x5a4c40 : 0xf4f0e4).stroke(line).circle(2.2, -0.5 + f * 0.9, 0.85).fill(0x2a2622);
    case 'goat':
      legs(c, [-1.2, 1.2], 0.8, 2, f, 0x3a322a);
      return c.ellipse(0, 0, 2.1, 1.2).fill(pick([0xd8cbb0, 0x8a7a64], look)).stroke(line).circle(2.2, -1.2 + f * 0.8, 0.8).fill(0xb8a888).moveTo(2.2, -1.9 + f * 0.8).lineTo(1.2, -2.9 + f * 0.8).stroke({ width: 0.5, color: 0x3a322a });
    case 'cow':
      legs(c, [-2, 2], 1, 2, f, 0x3a2a1a, 0.8);
      return c.roundRect(-2.9, -1.5, 5.8, 3, 1.3).fill(pick([0x7a4a2a, 0xe8dcc4, 0x4a3a30], look)).stroke(line).circle(3.4, -0.9 + f * 1.2, 1).fill(0x5a3a24);
    case 'horse':
      legs(c, [-2, 2], 0.8, 2.6, f, 0x3a2616, 0.8);
      c.ellipse(0, 0, 3, 1.4).fill(pick([0x7a5230, 0x9a7a50, 0x4a3828], look)).stroke(line);
      c.moveTo(2.4, -0.4).lineTo(f ? 4.2 : 3.6, f ? 1 : -2.4).stroke({ width: 1.3, color: 0x6a4628, cap: 'round' });
      return c.beginPath().moveTo(-2.9, -0.4).lineTo(-4, 1.2).stroke({ width: 0.7, color: INKY });
    case 'deer':
    case 'reindeer': {
      const coat = kind === 'deer' ? 0x9a6a3e : 0x8a7560;
      legs(c, [-1.6, 1.6], 0.8, 2.6, f, 0x4a3420);
      c.ellipse(0, 0, 2.6, 1.3).fill(coat).stroke(line);
      c.moveTo(2, -0.4).lineTo(3.2, -2.2).stroke({ width: 1, color: coat, cap: 'round' });
      c.beginPath().moveTo(3.2, -2.6).lineTo(2.4, -4.4).moveTo(3.3, -2.6).lineTo(4.4, -4.4).stroke({ width: 0.5, color: 0x4a3420 });
      return c.beginPath().circle(-2.5, -0.4, 0.6).fill(0xf0e6d0);
    }
    case 'hare':
      return c.ellipse(0, f ? -1 : 0, 1.4, 0.9).fill(look % 2 ? 0x9a8468 : 0xb09a7c).stroke(line).moveTo(1, f ? -1.5 : -0.6).lineTo(0.7, f ? -3 : -2.2).stroke({ width: 0.6, color: 0x8a7458 });
    case 'fox':
      legs(c, [-1.2, 1.2], 0.5, 1.3, f, 0x3a2216, 0.6);
      return c.ellipse(0, 0, 2, 0.9).fill(0xb8602a).circle(2.2, -0.5, 0.8).fill(0xb8602a).ellipse(-3, 0.1, 1.4, 0.6).fill(0xd8a070);
    case 'boar':
      legs(c, [-1.2, 1.2], 0.8, 1.4, f, INKY);
      return c.ellipse(0, 0, 2.4, 1.5).fill(0x4a3c30).stroke(line).ellipse(2.4, 0.5, 1.1, 0.8).fill(0x5a4a3a);
    case 'man':
    case 'woman':
    case 'child':
    case 'monk': {
      const h = kind === 'child' ? 0.75 : 1;
      const coat = kind === 'monk' ? 0x3a2e24 : pick([0x8a7050, 0x6f6450, 0x9a8460, 0x7a5a40, 0xb8a684], look);
      legs(c, [-0.6, 0.6], -1.2 * h, 1.4 * h, f, INKY);
      if (kind === 'woman' || kind === 'monk') c.poly([-1, -4.2, 1, -4.2, 1.8, -0.5, -1.8, -0.5]).fill(coat).stroke(line);
      else c.poly([-1.2 * h, -4.2 * h, 1.2 * h, -4.2 * h, 1.2 * h, -1 * h, -1.2 * h, -1 * h]).fill(coat).stroke(line);
      c.circle(0, -5.1 * h, 1.1 * h).fill(0xe8c8a0).stroke(line);
      if (kind === 'woman') c.moveTo(-1.2, -4.8).quadraticCurveTo(0, -7.4, 1.2, -5.2).closePath().fill(0xf0e8d8);
      if (kind === 'man' && look % 3 === 0) c.circle(-1.7, -3.6, 1.2).fill(0xc8b080).stroke(line); // a sack
      if (kind === 'man' && look % 3 === 1) c.moveTo(1.4, -0.4).lineTo(f ? 2.8 : 1.8, f ? -4.6 : -6.4).stroke({ width: 0.5, color: 0x5a3e24 }); // a hoe
      if (kind === 'woman' && look % 2 === 0) c.rect(1.4, -2.6, 1.6, 1.4).fill(0x8a5a2a); // a pail
      return c;
    }
    case 'cart':
      // An ox before a load of hay.
      legs(c, [3.4, 6], 0.4, 2, f, INKY);
      c.roundRect(2.4, -1.8, 4.6, 2.6, 1.1).fill(0x8a6444).stroke(line).circle(7.4, -1.2, 0.9).fill(0x6a4a30);
      c.moveTo(-1, 0).lineTo(3, -0.4).stroke({ width: 0.6, color: 0x4a3018 });
      c.beginPath().ellipse(-3.4, -2, 3.6, 1.9).fill(pick([0xd0b468, 0xb89a5a, 0x9a8a70], look)).stroke(line);
      c.rect(-6.8, -1.4, 6.8, 1.5).fill(0x7a5530).stroke(line);
      c.circle(-3.4, 1, 1.7).fill(0xa07a48).stroke({ width: 0.6, color: INKY });
      return c.moveTo(-3.4 + (f ? 1.2 : 0), f ? 2.2 : 2.6).lineTo(-3.4 - (f ? 1.2 : 0), f ? -0.2 : -0.6).stroke({ width: 0.5, color: INKY });
    case 'boat':
      c.ellipse(0, 1.8, 6, 1.2).fill({ color: 0xffffff, alpha: 0.25 });
      c.moveTo(-5, -0.6).quadraticCurveTo(0, 3, 5, -0.6).closePath().fill(0x7a5530).stroke({ width: 0.6, color: INKY });
      c.rect(-1, -3.2, 1.8, 2.8).fill(pick([0x8a7050, 0x9a8460], look)).circle(-0.1, -4.1, 1).fill(0xe8c8a0);
      return c.moveTo(0.4, -2).lineTo(f ? 3.4 : -2.8, 1.8).stroke({ width: 0.6, color: 0x4a3018 });
    default: {
      // Birds, wings up and wings down.
      const [span, color] = ({ gull: [3, 0xffffff], crow: [2.6, 0x1e1c22], eagle: [5.5, 0x4a3420], goose: [3.2, 0x6a6458] } as Record<string, [number, number]>)[kind];
      const up = f ? -0.5 : 0.35;
      c.moveTo(-span, up * span).quadraticCurveTo(-span * 0.4, -span * 0.25, 0, 0).quadraticCurveTo(span * 0.4, -span * 0.25, span, up * span);
      if (kind === 'gull') { c.stroke({ width: 1.7, color: 0x54666e, alpha: 0.55, cap: 'round' }); c.beginPath().moveTo(-span, up * span).quadraticCurveTo(-span * 0.4, -span * 0.25, 0, 0).quadraticCurveTo(span * 0.4, -span * 0.25, span, up * span); }
      c.stroke({ width: kind === 'eagle' ? 1.6 : 1, color, cap: 'round' });
      return c.beginPath().ellipse(0, 0.2, 0.7, kind === 'goose' ? 1.5 : 1.1).fill(color);
    }
  }
}

const smokeArt = () => art.get('smoke') ?? (art.set('smoke', new GraphicsContext().circle(0, 0, 2).fill(0xe8e4dc)), art.get('smoke')!);

export class MapLife {
  readonly root = new Container();
  private ground = new Container();
  private sky = new Container();
  private state: GameState | null = null;
  private land: Ground | null = null;
  private all: Creature[] = [];
  private carts: Creature[] = [];
  private smoke = new Map<number, Sprite[]>();
  private roads: number[] = [];
  private onRoad = new Set<number>();
  /** Tiles with a town, a castle or a den: carts drive in and are not seen until they come out. */
  private built = new Set<number>();
  private geese: { birds: Sprite[]; x: number; y: number; dir: number } | null = null;
  private nextGeese = 12;
  private clock = 0;

  constructor(readonly stamps: Stamps) { this.root.addChild(this.ground, this.sky); }

  private stamp(kind: Kind, look: number, f: 0 | 1) { return this.stamps.get(`${kind}:${look}:${f}`, drawing(kind, look, f)); }

  /** A new world: everything finds its home. */
  settle(s: GameState, land: Ground): void {
    for (const c of [...this.ground.removeChildren(), ...this.sky.removeChildren()]) c.destroy();
    this.state = s;
    this.land = land;
    this.all = [];
    this.carts = [];
    this.smoke.clear();
    this.geese = null;
    const taken = new Set([...s.settlements, ...s.castles, ...s.lairs].map((p) => idx(s, p.x, p.y)));
    const farmed = farmland(s);
    for (let y = 0; y < s.height; y++)
      for (let x = 0; x < s.width; x++) {
        const i = idx(s, x, y);
        if (!taken.has(i)) this.wildlife(s.terrain[i], x, y, !!farmed[i]);
      }
    for (const st of s.settlements) this.townsfolk(st.id, st.x, st.y, !!st.monastery);
  }

  private add(kind: Kind, x: number, y: number, seed: number, more: Partial<Creature> = {}): Creature {
    const c: Creature = { kind, g: null, x, y, tx: x, ty: y, wait: seed * 6, face: seed < 0.5 ? 1 : -1, seed, hx: x, hy: y, alpha: 1, ...more };
    this.all.push(c);
    return c;
  }

  private wildlife(t: TerrainId, x: number, y: number, farmed: boolean): void {
    const h = (k: number) => tileHash(x, y, 1200 + k);
    const cx = x * TILE + TILE / 2, cy = y * TILE + TILE / 2, r = h(0);
    const herd = (kind: Kind, n: number) => {
      for (let k = 0; k < n; k++) {
        const px = cx + (h(k + 3) - 0.5) * 26, py = cy + (h(k + 13) - 0.5) * 24;
        if (this.dryLand(px, py)) this.add(kind, px, py, h(k + 23));
      }
    };
    if (scorch(this.state!, x, y) > 0.4) {
      // Nothing grazes in the Shadow's land.
      if (t !== 'ocean' && t !== 'mountains' && r < 0.05) for (let k = 0; k < 3; k++) this.add('crow', cx, cy, h(k + 23));
    } else if (t === 'grass' || t === 'hills') {
      if (pasture(x, y, farmed)) herd(r < 0.68 ? 'sheep' : t === 'hills' ? 'goat' : 'cow', 3 + Math.floor(h(1) * 3));
      else if (farmed) return;
      else if (r < 0.03) herd('horse', 2 + Math.floor(h(1) * 2));
      else if (r < 0.07) herd('hare', 2);
      else if (r < 0.09) herd('fox', 1);
      else if (t === 'hills' && r < 0.15) herd('goat', 3);
    } else if (t === 'forest') {
      if (r < 0.07) herd('deer', 2 + Math.floor(h(1) * 2));
      else if (r < 0.1) herd('boar', 2);
      else if (r < 0.12) herd('fox', 1);
      else if (r < 0.17) for (let k = 0; k < 4; k++) this.add('crow', cx, cy, h(k + 23));
    } else if (t === 'tundra') {
      if (r < 0.13) herd('reindeer', 3 + Math.floor(h(1) * 3));
      else if (r < 0.17) herd('hare', 1);
    } else if (t === 'mountains') {
      if (r < 0.06) this.add('eagle', cx, cy, h(2));
      else if (r < 0.12) herd('goat', 2);
    } else if (r < 0.09 && this.land!.depth[idx(this.state!, x, y)] <= 1) {
      for (let k = 0; k < 3; k++) this.add('gull', cx, cy, h(k + 23));
    }
  }

  private townsfolk(id: number, x: number, y: number, holy: boolean): void {
    const h = (k: number) => tileHash(x, y, 1300 + k);
    const cx = x * TILE + TILE / 2, cy = y * TILE + TILE / 2;
    const ways: { spot: Spot; gate: Spot }[] = [];
    const water: Spot[] = [];
    for (let k = 0; k < 40; k++) {
      const a = h(k) * Math.PI * 2, d = 32 + h(k + 50) * 26;
      const at = (r: number): Spot => [cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.95];
      if (ways.length < 7 && [21, 28, d * 0.7, d * 0.85, d].every((r) => this.dryLand(...at(r)))) ways.push({ spot: at(d), gate: at(20) });
      const w: Spot = at(d + 10);
      if (water.length < 7 && this.openWater(...w) && (!water.length || this.clear(water[0], w))) water.push(w);
    }
    if (ways.length) {
      const kinds: Kind[] = holy ? ['monk', 'monk', 'monk'] : ['man', 'woman', 'man', 'child', 'woman', 'man', 'child', 'woman', 'man', 'woman', 'man'];
      kinds.forEach((kind, nth) => {
        const way = ways[nth % ways.length];
        this.add(kind, way.gate[0], way.gate[1], h(nth + 100), { hx: cx, hy: cy, alpha: 0, town: { id, nth: holy ? 0 : nth, spots: ways.map((w) => w.spot), gate: way.gate, out: false } });
      });
      // The spots were matched with gates on the same bearing; a townsman keeps to that one road.
      this.all.slice(-kinds.length).forEach((c, nth) => { c.town!.spots = [ways[nth % ways.length].spot]; });
    }
    if (!holy && water.length > 1) for (let k = 0; k < 2; k++) this.add('boat', ...water[k], h(k + 120), { hx: cx, hy: cy, boat: water.length < 4 ? water : water.filter((_, i) => i % 2 === k), town: { id, nth: k * 4, spots: [], gate: water[k], out: true } });
  }

  private dryLand(px: number, py: number): boolean {
    return this.land!.dry(px, py) && !this.land!.wet(px, py, 5);
  }
  private openWater(px: number, py: number): boolean {
    const s = this.state!;
    if (!inBounds(s, Math.floor(px / TILE), Math.floor(py / TILE))) return false;
    return [[0, 0], [8, 0], [-8, 0], [0, 6], [0, -6]].every(([dx, dy]) => this.land!.shore((px + dx) / TILE, (py + dy) / TILE) < -0.12);
  }
  private clear(a: Spot, b: Spot): boolean {
    for (let k = 1; k < 6; k++) if (!this.openWater(a[0] + ((b[0] - a[0]) * k) / 6, a[1] + ((b[1] - a[1]) * k) / 6)) return false;
    return true;
  }

  /** Call when the board has changed: roads grow, towns rise and burn. */
  refresh(s: GameState, explored: number[]): void {
    this.state = s;
    this.roads = [];
    s.roads.forEach((r, i) => { if (r && explored[i]) this.roads.push(i); });
    this.onRoad = new Set(this.roads);
    this.built = new Set([...s.settlements, ...s.castles, ...s.lairs].map((p) => idx(s, p.x, p.y)));
    const want = Math.min(24, Math.ceil(this.roads.length / 9));
    while (this.carts.length < want) {
      const c = this.add('cart', 0, 0, tileHash(this.carts.length, 7, 1400));
      this.putOnRoad(c);
      this.carts.push(c);
    }
  }

  private net: RoadNet | null = null;
  /** The roads as they are drawn. */
  follow(net: RoadNet): void { this.net = net; }

  private putOnRoad(c: Creature): void {
    if (!this.roads.length) { c.road = undefined; return; }
    const i = this.roads[Math.floor(Math.random() * this.roads.length)], s = this.state!;
    c.road = { from: i, to: i };
    const [x, y] = this.net?.at(i) ?? [(i % s.width + 0.5) * TILE, (Math.floor(i / s.width) + 0.5) * TILE];
    c.x = c.tx = x;
    c.y = c.ty = y;
    c.way = [];
    c.alpha = 0;
  }

  /**
   * One frame. `view` is what the screen shows, in map pixels; `armies` are where the war bands stand.
   */
  tick(dt: number, view: { x0: number; y0: number; x1: number; y1: number }, scale: number, explored: number[], armies: Spot[]): void {
    const s = this.state;
    if (!s || !this.land) return;
    // From high up they would be specks.
    this.root.alpha = Math.max(0, Math.min(1, (scale - 0.5) / 0.2));
    this.root.visible = this.root.alpha > 0;
    if (!this.root.visible) return;
    this.clock += dt;
    const M = 60;
    const size = new Map(s.settlements.map((t) => [t.id, sizeOf(t.pop)]));
    const near = armies.filter(([x, y]) => x > view.x0 - M && x < view.x1 + M && y > view.y0 - M && y < view.y1 + M);
    const seen = (x: number, y: number) => {
      const tx = Math.floor(x / TILE), ty = Math.floor(y / TILE);
      return inBounds(s, tx, ty) && !!explored[idx(s, tx, ty)];
    };
    for (const c of this.all) {
      const inView = c.x > view.x0 - M && c.x < view.x1 + M && c.y > view.y0 - M && c.y < view.y1 + M;
      const lives = !c.town || (size.get(c.town.id) ?? 0) * 2 > c.town.nth;
      if (!inView || !lives || (c.kind === 'cart' && !c.road)) {
        if (c.g) c.g.visible = false;
        // Carts out of sight still go about their business, or none would ever come by.
        if (c.kind === 'cart') this.move(c, dt, near);
        continue;
      }
      this.move(c, dt, near);
      if (!c.g) {
        c.g = new Sprite();
        (FLIES.has(c.kind) ? this.sky : this.ground).addChild(c.g);
      }
      const crowd = !FLIES.has(c.kind) && near.some(([ax, ay]) => Math.abs(ax - c.x) < 17 && Math.abs(ay - 6 - c.y) < 21);
      const indoors = c.kind === 'cart' && this.built.has(idx(s, Math.floor(c.x / TILE), Math.floor(c.y / TILE)));
      const aim = crowd || indoors || (c.town && !c.town.out) ? 0 : 1;
      if (dt <= 0) c.alpha = aim;
      else c.alpha += Math.max(-dt * 2, Math.min(dt * 2, aim - c.alpha));
      c.g.visible = c.alpha > 0.02 && seen(c.x, c.y);
      if (!c.g.visible) continue;
      const moving = c.wait <= 0;
      const beat = FLIES.has(c.kind) ? (c.kind === 'eagle' ? 0.35 : 3.5) : moving ? (c.kind === 'hare' ? 5 : 3) : c.kind === 'boat' || c.kind === 'man' ? 0.9 : 0.25;
      c.g.texture = this.stamp(c.kind, Math.floor(c.seed * 30), (this.clock * beat + c.seed) % 1 < 0.5 ? 0 : 1);
      c.g.alpha = c.alpha;
      c.g.scale.x = c.face;
      c.g.position.set(c.x, c.y);
    }
    this.smokeRises(s, size, view, seen, near);
    this.geeseFly(dt, view);
  }

  private move(c: Creature, dt: number, near: Spot[]): void {
    if (dt <= 0) return;
    if (FLIES.has(c.kind)) {
      // Round and round over home, each on its own circle.
      const eagle = c.kind === 'eagle';
      const r = eagle ? 26 : 12 + c.seed * 14, w = (eagle ? 0.35 : 0.7 + c.seed * 0.5) * (c.seed < 0.5 ? 1 : -1);
      const a = this.clock * w + c.seed * 20;
      c.x = c.hx + Math.cos(a) * r + Math.sin(this.clock * 0.13 + c.seed * 9) * 12;
      c.y = c.hy - 8 + Math.sin(a) * r * 0.5;
      return;
    }
    let speed = SPEED[c.kind];
    const wild = !c.town && c.kind !== 'cart';
    if (wild) {
      // Beasts run from marching men.
      const foe = near.find(([x, y]) => Math.hypot(x - c.x, y - c.y) < 34);
      if (foe) {
        speed *= 3;
        if (c.wait > 0 || Math.hypot(c.tx - foe[0], c.ty - foe[1]) < 30) {
          const a = Math.atan2(c.y - foe[1], c.x - foe[0]) + (Math.random() - 0.5) * 1.4;
          this.go(c, c.x + Math.cos(a) * 16, c.y + Math.sin(a) * 14, 30);
        }
      }
    }
    if (c.wait > 0) {
      c.wait -= dt;
      if (c.wait > 0) return;
      this.next(c);
      return;
    }
    const dx = c.tx - c.x, dy = c.ty - c.y, d = Math.hypot(dx, dy);
    if (Math.abs(dx) > 0.5) c.face = dx > 0 ? 1 : -1;
    if (d <= speed * dt) { c.x = c.tx; c.y = c.ty; this.arrive(c); return; }
    c.x += (dx / d) * speed * dt;
    c.y += (dy / d) * speed * dt;
  }

  /** Set off for a place, if it is dry all the way and not too far from home. */
  private go(c: Creature, x: number, y: number, tether: number): boolean {
    if (Math.hypot(x - c.hx, y - c.hy) > tether) return false;
    for (const k of [0.33, 0.66, 1]) if (!this.dryLand(c.x + (x - c.x) * k, c.y + (y - c.y) * k)) return false;
    c.tx = x;
    c.ty = y;
    c.wait = 0;
    return true;
  }

  private arrive(c: Creature): void {
    if (c.kind === 'cart') {
      if (c.way?.length) [c.tx, c.ty] = c.way.shift()!; else this.next(c);
      return;
    }
    if (c.town && !c.boat && Math.hypot(c.x - c.town.gate[0], c.y - c.town.gate[1]) < 1) { c.town.out = false; c.wait = 2 + Math.random() * 9; return; }
    c.wait = c.kind === 'hare' || c.kind === 'child' ? 0.6 + Math.random() * 3 : 3 + Math.random() * 8;
  }

  /** What to do after standing about. */
  private next(c: Creature): void {
    if (c.road) {
      const { from, to } = c.road;
      if (!this.onRoad.has(to)) { this.putOnRoad(c); return; }
      const ways = (this.net?.next(to) ?? []).filter((n) => this.onRoad.has(n) && n !== from);
      const go = ways.length ? ways[Math.floor(Math.random() * ways.length)] : from, bends = this.net?.way(to, go);
      c.road = { from: to, to: bends ? go : to };
      if (!bends) { c.wait = 5; return; }
      c.way = bends.slice(1);
      [c.tx, c.ty] = c.way.shift()!;
      c.wait = 0;
      return;
    }
    if (c.boat) {
      const to = c.boat[Math.floor(Math.random() * c.boat.length)];
      if (this.clear([c.x, c.y], to)) { c.tx = to[0]; c.ty = to[1]; c.wait = 0; } else c.wait = 1;
      return;
    }
    if (c.town) {
      const [x, y] = c.town.out ? c.town.gate : c.town.spots[0];
      if (!c.town.out) c.town.out = true;
      // Those who share a road do not walk in one line.
      const off = c.town.gate[0] === x && c.town.gate[1] === y ? 0 : (c.seed - 0.5) * 8;
      c.tx = x + off;
      c.ty = y + off * 0.6;
      c.wait = 0;
      return;
    }
    const far = c.kind === 'hare' || c.kind === 'fox' || c.kind === 'horse' ? 26 : 11;
    for (let k = 0; k < 4; k++) if (this.go(c, c.x + (Math.random() - 0.5) * 2 * far, c.y + (Math.random() - 0.5) * 1.6 * far, 20)) return;
    c.wait = 2;
  }

  /** Thin smoke from the roofs, leaning with the wind. */
  private smokeRises(s: GameState, size: Map<number, number>, view: { x0: number; y0: number; x1: number; y1: number }, seen: (x: number, y: number) => boolean, near: Spot[]): void {
    const N = 6;
    for (const t of s.settlements) {
      const cx = t.x * TILE + TILE / 2, cy = t.y * TILE + TILE / 2;
      const n = Math.min(3, size.get(t.id) ?? 0);
      const show = n > 0 && cx > view.x0 - TILE && cx < view.x1 + TILE && cy > view.y0 - TILE && cy < view.y1 + TILE && seen(cx, cy)
        && !near.some(([x, y]) => Math.hypot(x - cx, y - cy) < 12);
      let puffs = this.smoke.get(t.id);
      if (!show) { puffs?.forEach((p) => { p.visible = false; }); continue; }
      if (!puffs) {
        puffs = Array.from({ length: 3 * N }, () => this.sky.addChild(new Sprite()));
        this.smoke.set(t.id, puffs);
      }
      puffs.forEach((p, k) => {
        const roof = Math.floor(k / N);
        p.visible = roof < n;
        if (!p.visible) return;
        p.texture = this.stamps.get('smoke', smokeArt);
        const q = (this.clock * 0.13 + (k % N) / N + tileHash(t.id, roof, 1500)) % 1;
        p.position.set(cx + [-5, 6, 1][roof] + q * q * 14 + Math.sin(q * 7 + k) * 0.8, cy + [-7, -5, -2][roof] - q * 30);
        p.scale.set(0.45 + q * 1.3);
        p.alpha = Math.min(1, q * 6) * (1 - q) * 0.8;
      });
    }
  }

  /** Now and then a skein of wild geese crosses the whole view. */
  private geeseFly(dt: number, view: { x0: number; y0: number; x1: number; y1: number }): void {
    if (!this.geese) {
      this.nextGeese -= dt;
      if (this.nextGeese > 0 || dt <= 0) return;
      const dir = Math.random() < 0.5 ? 1 : -1;
      const birds = Array.from({ length: 7 }, () => this.sky.addChild(new Sprite()));
      this.geese = { birds, dir, x: dir > 0 ? view.x0 - 20 : view.x1 + 20, y: view.y0 + (0.2 + Math.random() * 0.6) * (view.y1 - view.y0) };
    }
    const f = this.geese;
    f.x += f.dir * SPEED.goose * dt;
    f.y -= 5 * dt;
    f.birds.forEach((g, k) => {
      const rank = Math.ceil(k / 2), side = k % 2 ? 1 : -1;
      g.position.set(f.x - f.dir * rank * 9, f.y + side * rank * 5);
      g.texture = this.stamp('goose', 0, (this.clock * 2.4 + k * 0.17) % 1 < 0.5 ? 0 : 1);
    });
    if (f.x < view.x0 - 90 || f.x > view.x1 + 90) {
      f.birds.forEach((g) => g.destroy());
      this.geese = null;
      this.nextGeese = 25 + Math.random() * 35;
    }
  }
}

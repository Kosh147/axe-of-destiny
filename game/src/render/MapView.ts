// Draws the GameState with PixiJS. It only reads state, never changes it.
// v0.1 draws everything procedurally; sprites can replace these shapes later.

import { screenResolution } from '../touch';
import { Application, Container, Graphics, Sprite, Text, Texture } from 'pixi.js';
import { idx, inBounds, neighbors } from '../core/grid';
import { tileHash } from '../core/rng';
import { sizeOf, wallFactor } from '../core/settlement';
import { relation } from '../core/diplomacy';
import { ENCOUNTERS } from '../core/encounters';
import { lairName } from '../core/lairs';
import { ROAMING } from '../core/roaming';
import { translate } from '../i18n/i18n';
import type { GameState, Lair, Point, ShipMagic } from '../core/types';
import { castleAt, visibleSet } from '../core/world';
import { Baked, levelFor, Stamps, type Box } from './baked';
import { FogArt } from './fogArt';
import { LandNames } from './landNames';
import { drawRoads, layRoads, type RoadNet } from './roads';
import { owesTribute } from '../core/special';
import { isWinter } from '../core/season';
import { drawTerrainArt, seaCanvas, type Ground } from './terrainArt';
import { drawBlazes, scorchMark, type Blaze } from './fire';
import { drawTown, TOWNS_OF } from './townArt';
import { MapLife } from './mapLife';
import { drawFigure, drawLongship, RACE_OF_PATH } from './figures';
import { isLady, seniorOf } from '../data/units';

export const TILE = 40;

export interface ViewState {
  viewer: number;
  selectedArmyId: number | null;
  path: (Point & { reach: boolean })[] | null;
  /** Standing multi-year routes of the viewer's other armies, each starting at the army. */
  routes?: Point[][];
  hover: Point | null;
}

const FOG = 0x0a0f15;
const NEUTRAL = 0xd8d2c4;

function shade(color: number, amt: number): number {
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(c * (1 + amt))));
  return (f((color >> 16) & 255) << 16) | (f((color >> 8) & 255) << 8) | f(color & 255);
}

interface ArmySprite {
  root: Container;
  body: Container;
  fig: Graphics;
  banner: Graphics;
  count: Text;
  /** Where it was last drawn to rest. */
  x: number;
  y: number;
  atSea: boolean;
  /** Merged into another group: it walks up to them, then is gone. */
  leaving?: boolean;
  anim: { pts: [number, number][]; t0: number; dur: number; pop: boolean } | null;
  /** 1 facing right, −1 facing left: armies turn to face where they march. */
  face: number;
  /** When the last puff of dust was kicked up. */
  lastPuff: number;
}

const routeLength = (pts: [number, number][]) => pts.slice(1).reduce((n, p, i) => n + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
/** Milliseconds for a march over so many pixels: about a third of a second a tile. */
const marchTime = (len: number) => Math.max(420, Math.min(3600, (len / TILE) * 320));

export class MapView {
  readonly app = new Application();
  private world = new Container();
  private pen = () => this.app.renderer;
  private landArt = new Baked(this.pen);
  private seaSprite = new Sprite();
  private roadG = new Graphics();
  private waveG = new Graphics();
  private waveTiles: number[] = [];
  private depth: Float32Array = new Float32Array(0);
  private fog = new FogArt(this.pen);
  private viewer = 0;
  private lifeG = new Graphics();
  /** Herds, birds and townsfolk: only to look at. */
  private stamps = new Stamps(this.pen);
  private life = new MapLife(this.stamps);
  private still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  private critters: { kind: 'fish' | 'serpent'; x: number; y: number; t0: number; dur: number; dir: number }[] = [];
  private nextCritter = 0;
  private lastWave = 0;
  private siteG = new Graphics();
  private fireG = new Graphics();
  private blazes: Blaze[] = [];
  private burning = false;
  private siteLabels = new Container();
  private landNames = new LandNames();
  private armyG = new Graphics();
  private armyLabels = new Container();
  private armyLayer = new Container();
  private sprites = new Map<number, ArmySprite>();
  private lairLabels = new Map<number, Text>();
  /** Dust kicked up by marching armies. */
  private puffs: { g: Graphics; t0: number }[] = [];
  private moveHints = new Map<number, Point[]>();
  /** Bands that are watched walk slower, so that the eye can follow. */
  private strolls = new Set<number>();
  private skyG = new Graphics();
  private snow = new Sprite();
  private overlayG = new Graphics();
  private selectG = new Graphics();
  private labelById = new Map<number, Text>();
  private state: GameState | null = null;

  onTile: (x: number, y: number, button: number, shift: boolean) => void = () => {};
  onHover: (p: Point | null) => void = () => {};
  /** How much of each side of the map lies under bars and panels (phones only). */
  covered = { top: 0, right: 0, bottom: 0, left: 0 };
  /** How far the map's right edge may be drawn in from the screen's, so that nothing need stay under the panel there. */
  lee = 0;

  async init(parent: HTMLElement): Promise<void> {
    await this.app.init({
      resizeTo: parent,
      background: FOG,
      antialias: true,
      resolution: screenResolution(),
      autoDensity: true,
    });
    parent.appendChild(this.app.canvas);
    this.world.addChild(this.seaSprite, this.landArt, this.waveG, this.lifeG, this.snow, this.skyG, this.roadG, this.siteG, this.life.root, this.landNames.root, this.fireG, this.siteLabels, this.armyG, this.armyLayer, this.armyLabels, this.fog.root, this.overlayG, this.selectG);
    this.app.stage.addChild(this.world);
    this.bindInput(this.app.canvas);
    // Frames are drawn when there is something to show, not whenever the screen could take one.
    this.app.ticker.remove(this.app.render, this.app);
    // PixiJS stops for good when a frame throws: one bad frame must not freeze the map.
    this.app.ticker.add(() => { try { this.frame(); } catch (e) { console.warn('map picture', e); } });
    this.app.renderer.on('resize', () => this.wake());
    this.app.canvas.addEventListener('webglcontextrestored', () => window.setTimeout(() => {
      this.landArt.forget();
      this.fog.chart.forget();
      this.stamps.forget();
      this.wake();
    }));
  }

  /** What the map is to do: 'live', stand 'still' under a window, or 'off' when nothing of it is seen. */
  pace: () => 'live' | 'still' | 'off' = () => 'live';
  private lastFrame = 0;
  private awakeUntil = 0;
  private stale = true;
  private zoomedAt = 0;

  /** Something has moved: draw at once, and smoothly for a moment. */
  private wake(): void {
    this.stale = true;
    this.awakeUntil = performance.now() + 250;
  }

  private frame(): void {
    const now = performance.now(), pace = this.state ? this.pace() : 'off', gone = now - this.lastFrame;
    const marching = this.puffs.length > 0 || [...this.sprites.values()].some((a) => a.anim);
    if (pace === 'off') {
      // Unseen armies still arrive.
      if (marching && gone > 30) { this.lastFrame = now; this.animateArmies(now); }
      this.stale = true;
      return;
    }
    const lively = marching || now < this.awakeUntil;
    if (pace === 'still' && !lively && !this.stale) return;
    // Smooth while the eye follows something; a herd at graze does with thirty frames a second.
    if (gone < (lively || this.stale ? 1000 / 62 : 1000 / 31) - 2) return;
    this.lastFrame = now;
    this.stale = false;
    if (pace === 'live') {
      // New stamps are cut before the creatures take theirs: the old ones are gone at once.
      if (now - this.zoomedAt > 220) this.stamps.sharpness(Math.max(1, levelFor(this.world.scale.x * this.app.renderer.resolution)));
      this.animateSea();
      this.animateLand(Math.min(gone, 100) / 1000);
      this.selectG.alpha = 0.55 + 0.45 * Math.sin(now / 220);
    }
    this.animateArmies(now);
    this.paint(now);
    this.app.render();
  }

  /** What the screen shows, in map pixels. */
  private view(): Box {
    const sc = this.world.scale.x, x0 = -this.world.x / sc, y0 = -this.world.y / sc;
    return { x0, y0, x1: x0 + this.app.screen.width / sc, y1: y0 + this.app.screen.height / sc };
  }

  /** See that the land and the chart in view are painted, as sharp as the zoom asks for. */
  private paint(now: number): void {
    const v = this.view(), settled = now - this.zoomedAt > 220, level = levelFor(this.world.scale.x * this.app.renderer.resolution);
    this.landArt.prepare(v, level, settled, (b) => this.fog.holds(b, true));
    this.fog.chart.prepare(v, level, settled, (b) => this.fog.holds(b, false));
    this.fog.chart.visible = this.fog.holds(v, false);
  }

  private animateLand(dt: number): void {
    const s = this.state, explored = s?.players[this.viewer]?.explored;
    if (!s || !explored) return;
    const sc = this.world.scale.x, x0 = -this.world.x / sc, y0 = -this.world.y / sc;
    const armies = [...this.sprites.values()].map((a): [number, number] => [a.root.x, a.root.y]);
    this.life.tick(this.still ? 0 : Math.min(dt, 0.1), { x0, y0, x1: x0 + this.app.screen.width / sc, y1: y0 + this.app.screen.height / sc }, sc, explored, armies);
    const inView = this.blazes.filter((b) => b.x > x0 - 60 && b.y > y0 - 60 && b.x < x0 + this.app.screen.width / sc + 60 && b.y < y0 + this.app.screen.height / sc + 60);
    if (inView.length || this.burning) this.fireG.clear();
    this.burning = inView.length > 0;
    if (inView.length) drawBlazes(this.fireG, inView, this.still ? 1 : performance.now() / 1000);
  }

  /** Now and then a fish leaps, and very rarely a sea serpent's coils break the surface. */
  private animateLife(now: number, x0: number, y0: number, x1: number, y1: number): void {
    const s = this.state!;
    const g = this.lifeG;
    g.clear();
    if (now > this.nextCritter && this.waveTiles.length) {
      this.nextCritter = now + 2500 + Math.random() * 4000;
      const view = this.waveTiles.filter((i) => {
        const x = i % s.width, y = Math.floor(i / s.width);
        return x >= x0 && x <= x1 && y >= y0 && y <= y1 && this.depth[i] >= 2 && this.viewerSees(i);
      });
      if (view.length) {
        const i = view[Math.floor(Math.random() * view.length)];
        const serpent = this.depth[i] >= 3 && Math.random() < 0.12;
        this.critters.push({ kind: serpent ? 'serpent' : 'fish', x: (i % s.width) * TILE + 20, y: Math.floor(i / s.width) * TILE + 22,
          t0: now, dur: serpent ? 6000 : 900, dir: Math.random() < 0.5 ? 1 : -1 });
      }
    }
    this.critters = this.critters.filter((c) => now - c.t0 < c.dur);
    for (const c of this.critters) {
      const p = (now - c.t0) / c.dur;
      if (c.kind === 'fish') {
        const fx = c.x + c.dir * (p - 0.5) * 18, fy = c.y - Math.sin(p * Math.PI) * 12;
        const ang = Math.cos(p * Math.PI) * 0.9 * -c.dir;
        g.ellipse(fx, fy, 3.5, 1.6).fill(0xcfd8de);
        g.poly([fx - c.dir * 3.5, fy, fx - c.dir * 6, fy - 2 + ang, fx - c.dir * 6, fy + 2 + ang]).fill(0xaab7bf);
        for (const [at, q] of [[c.x - c.dir * 9, p], [c.x + c.dir * 9, p - 0.85]] as const) {
          if (q < 0 || q > 0.6) continue;
          g.ellipse(at, c.y, 3 + q * 10, 1 + q * 3).stroke({ width: 1, color: 0xffffff, alpha: 0.6 * (1 - q / 0.6) });
        }
      } else {
        // Three coils and a head, rising and sinking as they glide.
        const rise = Math.sin(Math.min(1, p * 1.2) * Math.PI);
        const base = c.x + c.dir * (p - 0.5) * 40;
        for (let k = 0; k < 3; k++) {
          const hx = base - c.dir * k * 11;
          g.moveTo(hx - 5, c.y).quadraticCurveTo(hx, c.y - 9 * rise, hx + 5, c.y);
          g.stroke({ width: 3.5, color: 0x2f6b4f, cap: 'round' });
          g.beginPath();
          g.ellipse(hx, c.y + 1, 7, 1.6).stroke({ width: 1, color: 0xffffff, alpha: 0.35 * rise });
        }
        const hx = base + c.dir * 10;
        g.moveTo(hx - c.dir * 3, c.y).quadraticCurveTo(hx, c.y - 14 * rise, hx + c.dir * 5, c.y - 12 * rise);
        g.stroke({ width: 3.5, color: 0x2f6b4f, cap: 'round' });
        g.beginPath();
        g.circle(hx + c.dir * 4, c.y - 12 * rise, 2.6 * rise).fill(0x2f6b4f);
        g.circle(hx + c.dir * 5, c.y - 13 * rise, 0.8 * rise).fill(0xffd34d);
      }
    }
  }

  private viewerSees(i: number): boolean {
    const s = this.state!;
    return !!s.players[this.viewer]?.explored[i];
  }

  /** Glints of light that drift over the sea (redrawn ~12 times a second, visible area only). */
  private animateSea(): void {
    const s = this.state;
    const now = performance.now();
    if (!s || now - this.lastWave < 80) return;
    this.lastWave = now;
    const g = this.waveG;
    g.clear();
    const sc = this.world.scale.x;
    const x0 = Math.floor(-this.world.x / sc / TILE) - 1, y0 = Math.floor(-this.world.y / sc / TILE) - 1;
    const x1 = x0 + Math.ceil(this.app.screen.width / sc / TILE) + 2, y1 = y0 + Math.ceil(this.app.screen.height / sc / TILE) + 2;
    const t = now / 1000;
    g.beginPath();
    for (const i of this.waveTiles) {
      const x = i % s.width, y = Math.floor(i / s.width);
      if (x < x0 || x > x1 || y < y0 || y > y1) continue;
      const h = tileHash(x + 17, y + 5);
      const phase = t * 0.8 + h * 6.28;
      const a = Math.sin(phase);
      if (a < 0.2) continue;
      const px = x * TILE + 6 + h * 22 + Math.sin(phase * 0.5) * 4;
      const py = y * TILE + 8 + tileHash(y, x) * 24;
      g.moveTo(px, py).quadraticCurveTo(px + 4, py - 2.5 * a, px + 8, py);
    }
    g.stroke({ width: 1.5, color: 0xd6ecf7, alpha: 0.45 });
    g.beginPath();
    this.animateLife(now, x0, y0, x1, y1);
  }

  /** Call when a new game is started or loaded. */
  setState(s: GameState): void {
    this.state = s;
    for (const sp of this.sprites.values()) sp.root.destroy({ children: true });
    this.sprites.clear();
    this.moveHints.clear();
    this.drawTerrain(s);
    this.waveTiles = [];
    s.terrain.forEach((t, i) => { if (t === 'ocean' && tileHash(i % s.width, Math.floor(i / s.width)) > 0.45) this.waveTiles.push(i); });
    for (const t of this.labelById.values()) t.destroy();
    this.labelById.clear();
    for (const t of this.lairLabels.values()) t.destroy();
    this.lairLabels.clear();
    for (const st of s.settlements) {
      const label = new Text({
        text: st.monastery ? `✝ ${translate(st.name)}` : translate(st.name),
        style: { fontFamily: 'Georgia, serif', fontSize: 11, fontStyle: st.monastery ? 'italic' : 'normal', fill: 0xffffff, stroke: { color: 0x000000, width: 3 } },
      });
      label.anchor.set(0.5, 0);
      label.position.set(st.x * TILE + TILE / 2, st.y * TILE + TILE - 6);
      this.siteLabels.addChild(label);
      this.labelById.set(st.id, label);
    }
  }

  /** Redraw everything that changes during play. */
  refresh(s: GameState, v: ViewState): void {
    this.state = s;
    this.wake();
    this.viewer = v.viewer;
    const vis = visibleSet(s, v.viewer);
    const explored = s.players[v.viewer].explored;
    this.drawRoads(s, explored);
    this.drawSky(s, explored);
    this.life.refresh(s, explored);
    this.landNames.refresh(s, v.viewer);
    this.landNames.zoom(this.world.scale.x);
    this.drawSettlements(s, explored);
    this.drawFeatures(s, explored, vis);
    this.drawArmies(s, v, vis);
    this.drawFog(s, explored, vis);
    this.drawOverlay(s, v);
  }

  /** Only the marks on the map have changed: the square under the pointer, a route. */
  mark(s: GameState, v: ViewState): void {
    this.drawOverlay(s, v);
    this.stale = true;
  }

  centerOn(x: number, y: number): void {
    const sc = this.world.scale.x;
    this.placeWorld(
      (this.app.screen.width + this.covered.left - this.covered.right) / 2 - (x * TILE + TILE / 2) * sc,
      (this.app.screen.height + this.covered.top - this.covered.bottom) / 2 - (y * TILE + TILE / 2) * sc,
    );
  }

  /** The tiles in view, between a phone's bars and panel. */
  glass(): { x: number; y: number; w: number; h: number } {
    const sc = this.world.scale.x * TILE, c = this.covered;
    return {
      x: (c.left - this.world.x) / sc, y: (c.top - this.world.y) / sc,
      w: (this.app.screen.width - c.left - c.right) / sc, h: (this.app.screen.height - c.top - c.bottom) / sc,
    };
  }

  // ─── Terrain (static) ──────────────────────────────────────────────────

  private drawTerrain(s: GameState): void {
    const g = new Graphics(), land = drawTerrainArt(g, s);
    this.landArt.take(g, s.width * TILE, s.height * TILE);
    g.destroy();
    this.depth = land.depth;
    this.land = land;
    this.net = null;
    this.life.settle(s, land);
    // The sea beneath, one pixel per tile, smoothed as it is scaled up.
    const old = this.seaSprite.texture;
    const tex = Texture.from(seaCanvas(s, this.depth));
    tex.source.scaleMode = 'linear';
    this.seaSprite.texture = tex;
    this.seaSprite.position.set(0, 0);
    this.seaSprite.width = s.width * TILE;
    this.seaSprite.height = s.height * TILE;
    if (old && old !== Texture.EMPTY) old.destroy(true);
    this.fog.reset();
  }

  // ─── Dynamic layers ────────────────────────────────────────────────────

  private drawSettlements(s: GameState, explored: number[]): void {
    const g = this.siteG;
    g.clear();
    this.blazes = [];
    for (const st of s.settlements) {
      const seen = !!explored[idx(s, st.x, st.y)];
      const label = this.labelById.get(st.id);
      if (label) {
        label.visible = seen;
        // The greater the place, the bigger its name.
        const f = st.monastery ? 11 : [10, 10, 11, 12, 13.5, 15.5][sizeOf(st.pop)];
        if (label.style.fontSize !== f) label.style.fontSize = f;
        label.style.fill = st.monastery ? 0xffe9a8 : st.owner == null ? 0xffffff : shade(s.players[st.owner].color, 0.35);
      }
      if (!seen) continue;
      const cx = st.x * TILE + TILE / 2, cy = st.y * TILE + TILE / 2;
      const size = sizeOf(st.pop);
      const ownerColor = st.owner == null ? NEUTRAL : s.players[st.owner].color;
      const burning = st.fire !== undefined;
      if (burning) this.blazes.push({ x: cx, y: cy, r: 9 + Math.max(2, size) * 2, heat: 1, seed: st.id });
      if (size === 0) {
        // Rune stone on an empty site.
        g.roundRect(cx - 5, cy - 12, 10, 20, 4).fill(0x8f8c86).stroke({ width: 1.5, color: 0x3a3833 });
        g.moveTo(cx, cy - 8).lineTo(cx, cy + 4).moveTo(cx, cy - 6).lineTo(cx + 3, cy - 3).stroke({ width: 1.5, color: 0x2e5f80 });
        continue;
      }
      const r = 9 + size * 2;
      if (burning) scorchMark(g, cx, cy, r + 5);
      if (st.monastery) {
        // A walled cloister, square where the towns are round: a garden, a church of pale stone under slate, and a tall gold cross.
        const inkC = 0x2a241c;
        g.roundRect(cx - 17, cy - 8, 34, 23, 2).fill(0x86a35c).stroke({ width: 4, color: inkC });
        g.roundRect(cx - 17, cy - 8, 34, 23, 2).stroke({ width: 2.4, color: 0xf2ecdc });
        for (let k = 0; k < 3; k++) for (let n = 0; n < 4; n++) g.circle(cx - 13 + n * 3, cy + 5 + k * 3, 1).fill(k % 2 ? 0x4f7a35 : 0xc9b45a);
        g.rect(cx - 9, cy - 5, 15, 9).fill(0xf4efe2).stroke({ width: 1, color: inkC });
        g.poly([cx - 11, cy - 5, cx - 2, cy - 12, cx + 8, cy - 5]).fill(0x4d6480).stroke({ width: 1, color: inkC });
        g.circle(cx - 2, cy - 7.5, 1.6).fill(0xe8c050);
        for (const dx of [-7, -3]) g.roundRect(cx + dx, cy - 2, 2, 4, 1).fill(0x3a5a7a);
        g.rect(cx + 5, cy - 13, 8, 18).fill(0xe6dfcc).stroke({ width: 1, color: inkC });
        g.poly([cx + 4, cy - 13, cx + 9, cy - 20, cx + 14, cy - 13]).fill(0x4d6480).stroke({ width: 1, color: inkC });
        g.roundRect(cx + 7.500, cy - 10, 3, 4, 1.5).fill(inkC);
        g.moveTo(cx + 9, cy - 31).lineTo(cx + 9, cy - 19).moveTo(cx + 5, cy - 27).lineTo(cx + 13, cy - 27).stroke({ width: 4, color: inkC });
        g.moveTo(cx + 9, cy - 30).lineTo(cx + 9, cy - 19).moveTo(cx + 6, cy - 27).lineTo(cx + 12, cy - 27).stroke({ width: 2, color: 0xffd75a });
        g.rect(cx - 1, cy + 11, 7, 5).fill(0x5a3a20).stroke({ width: 1, color: inkC });
        continue;
      }
      // Trodden earth in small places, paving in towns and cities.
      g.circle(cx, cy, r).fill(size >= 4 ? { color: 0xa89f8c, alpha: 0.85 } : { color: 0x5a4a30, alpha: 0.45 }).stroke({ width: 3, color: ownerColor });
      // Walls: a stone ring with towers, or a ring of stakes.
      const wall = wallFactor(st);
      if (wall >= 0.3 && size <= 3) {
        // A township has a low wall of field stones, with no towers.
        for (let k = 0; k < 22; k++) { const a = (k / 22) * Math.PI * 2; g.circle(cx + Math.cos(a) * (r + 2), cy + Math.sin(a) * (r + 2), 1.9).fill(k % 2 ? 0x9a958a : 0x7f7a70); }
      } else if (wall >= 0.3) {
        g.circle(cx, cy, r + 3).stroke({ width: size >= 5 ? 4.5 : 3, color: 0x8d8a82 });
        g.circle(cx, cy, r + 3).stroke({ width: 1, color: 0x4a4640, alpha: 0.8 });
        for (let k = 0, n = size >= 5 ? 8 : 4; k < n; k++) {
          const a = Math.PI / 4 + (k * Math.PI * 2) / n;
          const tx = cx + Math.cos(a) * (r + 3), ty = cy + Math.sin(a) * (r + 3);
          g.rect(tx - 3, ty - 3, 6, 6).fill(0xa09c92).stroke({ width: 1, color: 0x3a3833 });
        }
      } else if (wall > 0) {
        const n = 18 + size * 4;
        for (let k = 0; k < n; k++) {
          const a = (k / n) * Math.PI * 2;
          g.moveTo(cx + Math.cos(a) * (r + 1), cy + Math.sin(a) * (r + 1)).lineTo(cx + Math.cos(a) * (r + 5), cy + Math.sin(a) * (r + 5));
        }
        g.stroke({ width: 2, color: 0x7a5530 });
      }
      drawTown(g, cx, cy + 3, size, st.id, TOWNS_OF[st.owner == null ? 'none' : RACE_OF_PATH[s.players[st.owner].path]]);
      // A treasure chest by the hall, when gifts of the gods wait there for a hero.
      if (st.owner === this.viewer && s.items.some((it) => it.holder === null && it.x === st.x && it.y === st.y)) treasureChest(g, cx + r - 1, cy + r - 4);
      if (st.owner != null && st.owner !== this.viewer) relationDot(g, cx - r - 2, cy - r - 2, relationColor(s, this.viewer, st.owner));
      const isCapital = st.owner != null && s.players[st.owner].capitalId === st.id;
      // The winter round: a coin over every place that has its tribute ready.
      if (st.owner === this.viewer && !isCapital && owesTribute(s, st)) g.circle(cx + r - 1, cy - r - 3, 5.5).fill(0xe8c050).stroke({ width: 1.4, color: 0x5a3f10 }).circle(cx + r - 1, cy - r - 3, 2.6).stroke({ width: 1, color: 0x8a6a1c });
      if (isCapital) {
        g.rect(cx - 1, cy - r - 12, 2, 14).fill(0x2a2a2a);
        g.poly([cx + 1, cy - r - 12, cx + 12, cy - r - 8, cx + 1, cy - r - 4]).fill(ownerColor);
      }
    }
  }

  private net: RoadNet | null = null;
  private land: Ground | null = null;
  private roadKey = '';
  private roadsSeen = '';

  /** The roads are laid out anew only when one has been built, and drawn anew only when more of them is seen. */
  private drawRoads(s: GameState, explored: number[]): void {
    const tiles = s.roads.flatMap((r, i) => (r ? [i] : []));
    const key = `${tiles.join()}|${s.settlements.length}|${s.castles.map((c) => c.id).join()}`, seen = tiles.map((i) => (explored[i] ? 1 : 0)).join('');
    if (this.net && key === this.roadKey && seen === this.roadsSeen) return;
    if (!this.net || key !== this.roadKey) this.net = layRoads(s, this.land!, TILE);
    this.roadKey = key;
    this.roadsSeen = seen;
    drawRoads(this.roadG, this.net, (i) => !!explored[i], TILE, s.width);
    this.life.follow(this.net);
  }

  /** Castles and monster lairs. */
  private drawFeatures(s: GameState, explored: number[], vis: Uint8Array): void {
    const g = this.siteG;
    for (const c of s.castles) {
      if (!explored[idx(s, c.x, c.y)]) continue;
      const cx = c.x * TILE + TILE / 2, cy = c.y * TILE + TILE / 2;
      const color = c.owner === null ? NEUTRAL : s.players[c.owner]?.color ?? NEUTRAL;
      const lv = c.level ?? 2;
      // A castle that has been taken wears its lord's colours: the ground, the roofs, the gate and the banners.
      const held = c.owner !== null, roofC = held ? shade(color, -0.12) : lv === 1 ? 0x5a3e24 : 0x6b4a3a;
      if (held) g.ellipse(cx, cy + 9, 19, 7).fill({ color, alpha: 0.4 }).stroke({ width: 2.2, color });
      const drape = (x: number, y: number, h: number) => { if (held) g.poly([x - 2.2, y, x + 2.2, y, x + 2.2, y + h, x, y + h - 2, x - 2.2, y + h]).fill(color).stroke({ width: 0.7, color: 0x1c1a17 }); };
      if (lv === 1) {
        // A small castle: a timber tower inside a palisade.
        for (let k = -11; k <= 9; k += 3) g.poly([cx + k, cy + 10, cx + k, cy - 1, cx + k + 1.5, cy - 4, cx + k + 3, cy - 1, cx + k + 3, cy + 10]).fill(0x9a7448).stroke({ width: 0.8, color: 0x3a2814 });
        g.rect(cx - 5, cy - 12, 10, 14).fill(0x7e5d3a).stroke({ width: 1.2, color: 0x3a2814 });
        g.poly([cx - 7, cy - 12, cx, cy - 18, cx + 7, cy - 12]).fill(roofC).stroke({ width: 1, color: 0x3a2814 });
        drape(cx, cy - 10, 9);
        g.rect(cx - 0.8, cy - 28, 1.6, 11).fill(0x2a2a2a);
        g.poly([cx + 0.8, cy - 30, cx + 13, cy - 26, cx + 0.8, cy - 21]).fill(color).stroke({ width: 0.8, color: 0x1c1a17 });
      } else {
        // Medium and large: stone keeps; the large one with two towers.
        const w = lv === 3 ? 12 : 9;
        g.rect(cx - w, cy - 8, w * 2, 18).fill(0x8d8a84).stroke({ width: 1.5, color: 0x2c2a27 });
        for (let k = 0; k < (lv === 3 ? 4 : 3); k++) g.rect(cx - w + k * 7, cy - 12, 4, 4).fill(0x8d8a84).stroke({ width: 1, color: 0x2c2a27 });
        if (lv === 3) for (const dx of [-w - 2, w - 4]) {
          g.rect(cx + dx, cy - 16, 6, 26).fill(0x9a968f).stroke({ width: 1.3, color: 0x2c2a27 });
          g.poly([cx + dx - 1, cy - 16, cx + dx + 3, cy - 22, cx + dx + 7, cy - 16]).fill(roofC).stroke({ width: 1, color: 0x2c2a27 });
        }
        g.roundRect(cx - 3, cy + 2, 6, 8, 3).fill(0x2a2118);
        for (const d of [-1, 1]) drape(cx + d * 6, cy - 5, 10);
        g.rect(cx - 1, cy - 27, 2, 15).fill(0x2a2a2a);
        g.poly([cx + 1, cy - 27, cx + 15, cy - 22, cx + 1, cy - 16]).fill(color).stroke({ width: 0.8, color: 0x1c1a17 });
      }
    }
    // Ships drawn up on land, tilted on their keels, a little below the tile's middle.
    for (const sh of s.beached ?? []) {
      if (!explored[idx(s, sh.x, sh.y)]) continue;
      const cx = sh.x * TILE + TILE / 2 + 9, cy = sh.y * TILE + TILE / 2 + 12;
      g.ellipse(cx, cy + 5, 13, 3).fill({ color: 0x000000, alpha: 0.25 });
      shipMagic(g, cx, cy, sh.magic, 0.5);
      if (sh.sky) for (const sd of [-1, 1]) g.poly([cx + sd * 3, cy - 4, cx + sd * 12, cy - 9, cx + sd * 9, cy - 3]).fill({ color: 0xf4efe2, alpha: 0.9 }).stroke({ width: 0.8, color: 0x6a6050 });
      drawLongship(g, cx, cy, s.players[sh.owner]?.color ?? NEUTRAL, 0.5, 1);
    }
    for (const r of s.ruins ?? []) if (explored[idx(s, r.x, r.y)] && !castleAt(s, r.x, r.y)) {
      // What is left of a fort of the legions: a broken square of wall, and a gate that leads nowhere.
      const cx = r.x * TILE + TILE / 2, cy = r.y * TILE + TILE / 2, edge = { width: 1.2, color: 0x3a3833 };
      g.ellipse(cx, cy + 9, 17, 5).fill({ color: 0x000000, alpha: 0.2 });
      g.poly([cx - 15, cy + 9, cx - 15, cy - 5, cx - 11, cy - 5, cx - 11, cy - 1, cx - 7, cy - 1, cx - 7, cy + 9]).fill(0x9d988c).stroke(edge);
      g.poly([cx + 8, cy + 9, cx + 8, cy + 1, cx + 12, cy + 3, cx + 15, cy + 9]).fill(0x8d887c).stroke(edge);
      g.poly([cx - 5, cy + 9, cx - 5, cy - 9, cx + 6, cy - 11, cx + 6, cy + 9, cx + 3, cy + 9, cx + 3, cy, cx + 0.5, cy - 3, cx - 2, cy, cx - 2, cy + 9]).fill(0xb1ab9d).stroke(edge);
    }
    if (s.fireMountain && explored[idx(s, s.fireMountain.x, s.fireMountain.y)]) this.drawFireMountain(s.fireMountain);
    this.drawSights(s, vis);
    for (const [id, label] of this.lairLabels) if (!s.lairs.some((l) => l.id === id)) { label.destroy(); this.lairLabels.delete(id); }
    for (const l of s.lairs) {
      if (!explored[idx(s, l.x, l.y)]) continue;
      // A band abroad is seen only by those who have eyes there.
      const hidden = !!l.roams && !vis[idx(s, l.x, l.y)];
      if (hidden) { const label = this.lairLabels.get(l.id); if (label) label.visible = false; continue; }
      this.nameLair(l);
      const cx = l.x * TILE + TILE / 2, cy = l.y * TILE + TILE / 2;
      if (l.roams) {
        g.ellipse(cx, cy + 10, 14, 4.5).fill({ color: 0x000000, alpha: 0.35 }).stroke({ width: 2, color: 0xb3261e });
        l.units.slice(1, 3).forEach((u, i) => drawFigure(g, u.type, 0x6a2620, 8.5, 1, cx - 8 + i * 17, cy - 5 - i));
        if (l.units[0]) drawFigure(g, l.units[0].type, 0x8a2f26, 11.5, 1, cx, cy - 2);
        continue;
      }
      switch (l.kind) {
        case 'wolves':
          // A wolf's head.
          g.poly([cx - 9, cy - 9, cx - 4, cy - 2, cx + 4, cy - 2, cx + 9, cy - 9, cx + 8, cy + 2, cx, cy + 10, cx - 8, cy + 2]).fill(0x5b5f66).stroke({ width: 1.5, color: 0x1d1f22 });
          g.circle(cx - 3.5, cy + 1, 1.6).fill(0xf2d14b).circle(cx + 3.5, cy + 1, 1.6).fill(0xf2d14b);
          break;
        case 'barrow':
          // A grave mound with a standing stone.
          g.ellipse(cx, cy + 5, 13, 7).fill(0x5d6b45).stroke({ width: 1.5, color: 0x26301b });
          g.roundRect(cx - 3, cy - 10, 6, 14, 2).fill(0x8f8c86).stroke({ width: 1, color: 0x3a3833 });
          g.circle(cx, cy - 4, 1.8).fill(0x8fe3d0);
          break;
        case 'trollDen':
          // A cave mouth in a rock.
          g.poly([cx - 13, cy + 9, cx - 8, cy - 8, cx + 2, cy - 12, cx + 12, cy - 4, cx + 13, cy + 9]).fill(0x77736b).stroke({ width: 1.5, color: 0x2b2925 });
          g.ellipse(cx, cy + 5, 6, 7).fill(0x151210);
          g.circle(cx - 2, cy + 3, 1.2).fill(0xff7a2f).circle(cx + 2, cy + 3, 1.2).fill(0xff7a2f);
          break;
        case 'wyrm':
          // A coiled red serpent on gold.
          g.ellipse(cx, cy + 8, 12, 4).fill(0xd9a930);
          g.moveTo(cx - 10, cy + 6).quadraticCurveTo(cx - 12, cy - 8, cx, cy - 6).quadraticCurveTo(cx + 12, cy - 4, cx + 6, cy + 4)
            .stroke({ width: 4, color: 0x9c2a1f, cap: 'round' });
          g.circle(cx - 10, cy + 6, 3).fill(0x9c2a1f);
          break;
      }
    }
  }

  /** Those who wait on the way: a beast as it is, travellers by their fire, each with a sign over it. */
  private drawSights(s: GameState, vis: Uint8Array): void {
    const g = this.siteG;
    for (const q of s.sights ?? []) {
      // Those who wait for one chieftain only are seen by him, wherever they are, and by nobody else.
      if (q.for === undefined ? !vis[idx(s, q.x, q.y)] : q.for !== this.viewer) continue;
      const cx = q.x * TILE + TILE / 2, cy = q.y * TILE + TILE / 2, beast = q.beast && ENCOUNTERS[q.beast];
      g.ellipse(cx, cy + 11, 13, 4).fill({ color: 0x000000, alpha: 0.3 });
      if (q.beast === 'kraken') {
        // Dark, smooth water, and something under it.
        g.ellipse(cx, cy, 18, 12).fill({ color: 0x07202e, alpha: 0.55 });
        for (const [dx, k] of [[-9, 1], [0, 1.35], [9, 0.9]]) g.moveTo(cx + dx, cy + 7).bezierCurveTo(cx + dx - 4 * k, cy, cx + dx + 6 * k, cy - 5 * k, cx + dx, cy - 9 * k).stroke({ width: 3.4, color: 0x5a3550, cap: 'round' });
      } else if (beast) drawFigure(g, beast.type, 0x6a2620, 11, 1, cx, cy);
      else {
        for (const d of [-1, 1]) g.moveTo(cx - 6 * d, cy + 10).lineTo(cx + 6 * d, cy + 6);
        g.stroke({ width: 3, color: 0x4a3018, cap: 'round' });
        g.poly([cx - 5, cy + 7, cx - 6, cy, cx - 2, cy + 2, cx, cy - 6, cx + 3, cy + 1, cx + 6, cy - 1, cx + 5, cy + 7]).fill(0xe8762a).stroke({ width: 1, color: 0x7a2c10 });
        g.poly([cx - 2, cy + 7, cx - 2, cy + 3, cx, cy, cx + 2, cy + 4, cx + 2, cy + 7]).fill(0xffd866);
      }
      const bx = cx + 13, by = cy - 14, color = beast ? 0xb3261e : q.for !== undefined ? 0x9a6a10 : 0x2c5c86;
      g.circle(bx, by, 7.5).fill(color).stroke({ width: 1.6, color: 0xf4e6c4 });
      if (beast) g.roundRect(bx - 1.2, by - 4.4, 2.4, 5.4, 1).fill(0xffffff).circle(bx, by + 3.4, 1.3).fill(0xffffff);
      else g.moveTo(bx - 2.4, by - 2).bezierCurveTo(bx - 2.4, by - 5.4, bx + 3, by - 5, bx + 2.4, by - 1.8).bezierCurveTo(bx + 2, by - 0.4, bx, by - 0.6, bx, by + 1.2).stroke({ width: 1.8, color: 0xffffff, cap: 'round' }).circle(bx, by + 3.8, 1.2).fill(0xffffff);
    }
  }

  /** What hangs over the land in some games: the snow of a hard winter, the shadow of the mountain (core/special.ts). */
  private drawSky(s: GameState, explored: number[]): void {
    const g = this.skyG, snow = isWinter(s), R = (s.shadow ?? 0) * TILE;
    g.clear();
    this.snow.visible = snow;
    if (snow) {
      // One pixel for a tile, smoothed as it is scaled up: snow has no corners, and thins out towards the sea.
      const cv = document.createElement('canvas');
      cv.width = s.width; cv.height = s.height;
      const ctx = cv.getContext('2d')!, img = ctx.createImageData(s.width, s.height);
      for (let i = 0; i < s.terrain.length; i++) {
        const x = i % s.width, y = Math.floor(i / s.width);
        const land = s.terrain[i] !== 'ocean' && explored[i];
        const shore = land && [...neighbors(s, x, y)].some((n) => s.terrain[idx(s, n.x, n.y)] === 'ocean');
        img.data.set([242, 247, 255, land ? (shore ? 38 : 92) : 0], i * 4);
      }
      ctx.putImageData(img, 0, 0);
      const old = this.snow.texture, tex = Texture.from(cv);
      tex.source.scaleMode = 'linear';
      this.snow.texture = tex;
      this.snow.width = s.width * TILE;
      this.snow.height = s.height * TILE;
      if (old && old !== Texture.EMPTY) old.destroy(true);
    }
    if (!R || !s.fireMountain) return;
    const cx = (s.fireMountain.x + 0.5) * TILE, cy = (s.fireMountain.y + 0.5) * TILE;
    // Darkest at the heart, and no hard edge anywhere.
    for (let k = 0; k < 7; k++) g.circle(cx, cy, R + TILE * 0.5 - k * R * 0.05).fill({ color: 0x120a14, alpha: 0.075 });
  }

  /** The mountain of fire: a black cone, a glow in its mouth, and smoke. */
  private drawFireMountain(at: { x: number; y: number }): void {
    const g = this.siteG, cx = at.x * TILE + TILE / 2, cy = at.y * TILE + TILE / 2;
    for (const [r, a] of [[30, 0.1], [21, 0.14], [13, 0.2]]) g.circle(cx, cy - 13, r).fill({ color: 0xff6a1f, alpha: a });
    for (const [x, y, r] of [[4, -26, 6], [10, -32, 7.5], [18, -36, 8.5], [27, -37, 7]]) g.circle(cx + x, cy + y, r).fill({ color: 0x3a3230, alpha: 0.75 });
    g.poly([cx - 21, cy + 15, cx - 12, cy - 1, cx - 6, cy - 16, cx - 2, cy - 13, cx + 2, cy - 14, cx + 6, cy - 17, cx + 13, cy, cx + 22, cy + 15]).fill(0x3d3230).stroke({ width: 1.6, color: 0x140c0a });
    g.poly([cx - 21, cy + 15, cx - 12, cy - 1, cx - 6, cy - 16, cx - 4, cy - 2, cx - 8, cy + 15]).fill({ color: 0x000000, alpha: 0.28 });
    g.ellipse(cx, cy - 14.5, 6, 2.6).fill(0xffd050).stroke({ width: 1.2, color: 0xff6a1f });
    g.moveTo(cx - 1, cy - 13).lineTo(cx + 2, cy - 5).lineTo(cx - 3, cy + 2).lineTo(cx + 1, cy + 9).moveTo(cx + 4, cy - 13).lineTo(cx + 7, cy - 3).lineTo(cx + 12, cy + 6).stroke({ width: 2.4, color: 0xff6a1f, cap: 'round', join: 'round' });
    g.moveTo(cx - 1, cy - 13).lineTo(cx + 2, cy - 5).lineTo(cx - 3, cy + 2).stroke({ width: 1, color: 0xffe08a, cap: 'round' });
  }

  /** The name of a den under it, once it has been found. */
  private nameLair(l: Lair): void {
    let label = this.lairLabels.get(l.id);
    if (!label) {
      label = new Text({
        text: '',
        style: { fontFamily: 'Georgia, serif', fontStyle: 'italic', fontSize: 11, lineHeight: 12, align: 'center', wordWrap: true, wordWrapWidth: TILE * 3, fill: 0xffe6b0, stroke: { color: 0x1a0803, width: 3.5 } },
      });
      label.anchor.set(0.5, 0);
      this.siteLabels.addChild(label);
      this.lairLabels.set(l.id, label);
    }
    label.visible = true;
    label.position.set(l.x * TILE + TILE / 2, l.y * TILE + TILE - 7);
    // The language may have changed since the last look.
    const name = translate(l.roams ? ROAMING[l.kind].name : lairName(l));
    label.text = name.charAt(0).toUpperCase() + name.slice(1);
  }

  private drawArmies(s: GameState, v: ViewState, vis: Uint8Array): void {
    const g = this.armyG;
    g.clear();
    for (const t of this.armyLabels.removeChildren()) t.destroy();
    // Unclaimed magic items: a chest in the tile corner.
    for (const it of s.items) {
      if (it.holder !== null || !s.players[v.viewer].explored[idx(s, it.x, it.y)]) continue;
      const gx = it.x * TILE + 7, gy = it.y * TILE + 7;
      treasureChest(g, gx + 3, gy + 3);
    }
    const stackIndex = new Map<string, number>();
    const seen = new Set<number>();
    const now = performance.now();
    for (const a of s.armies) {
      if (a.owner !== v.viewer && !vis[idx(s, a.x, a.y)]) continue;
      seen.add(a.id);
      const key = `${a.x},${a.y}`;
      const k = stackIndex.get(key) ?? 0;
      stackIndex.set(key, k + 1);
      const onSite = s.settlements.some((st) => st.x === a.x && st.y === a.y);
      const color = s.players[a.owner].color;
      const race = RACE_OF_PATH[s.players[a.owner].path];
      let cx = a.x * TILE + TILE / 2 + k * 9, cy = a.y * TILE + TILE / 2 - k * 7;
      if (onSite) { cx += 9; cy += 9; }
      const atSea = s.terrain[idx(s, a.x, a.y)] === 'ocean';
      const tired = a.owner === v.viewer && a.moves <= 0;

      let sp = this.sprites.get(a.id);
      const isNew = !sp, slow = this.strolls.has(a.id) ? 2 : 1;
      if (!sp) {
        const root = new Container(), body = new Container(), fig = new Graphics(), banner = new Graphics();
        const count = new Text({ text: '', style: { fontFamily: 'Georgia, serif', fontSize: 11, fontWeight: 'bold', fill: 0xffffff, stroke: { color: 0x000000, width: 3 } } });
        count.anchor.set(0.5);
        body.addChild(fig);
        root.addChild(body, banner, count);
        this.armyLayer.addChild(root);
        sp = { root, body, fig, banner, count, x: cx, y: cy, atSea, anim: null, face: tileHash(a.id, 0) < 0.5 ? 1 : -1, lastPuff: 0 };
        this.sprites.set(a.id, sp);
      }
      sp.atSea = atSea;
      const f = sp.fig, b = sp.banner;
      f.clear();
      b.clear();
      if (a.sky) {
        // A flying ship: its shadow on the ground below, the hull riding the air on spread wings.
        f.ellipse(0, 12, 14, 3.5).fill({ color: 0x000000, alpha: 0.28 });
        const flap = Math.sin(performance.now() / 300 + a.id) * 2;
        for (const sd of [-1, 1]) {
          f.poly([sd * 4, -6, sd * 22, -14 - flap, sd * 26, -8 - flap, sd * 18, -4, sd * 22, -2 - flap * 0.5, sd * 8, 0]).fill({ color: 0xf4efe2, alpha: 0.92 }).stroke({ width: 1, color: 0x6a6050 });
          f.moveTo(sd * 6, -4).lineTo(sd * 20, -10 - flap).stroke({ width: 0.8, color: 0xc8bca0 });
        }
        drawLongship(f, 0, -2, tired ? shade(color, -0.4) : color, 0.75, 1);
        f.circle(0, -2, 20).fill({ color: 0xbfe8ff, alpha: 0.08 });
      } else if (atSea && a.ship) {
        shipMagic(f, 0, 4, a.magic, 0.8);
        drawLongship(f, 0, 4, tired ? shade(color, -0.4) : color, 0.8, 1);
      } else {
        // The most senior of the army on a ring in the owner's colour.
        f.ellipse(0, 10, 12, 4).fill({ color: 0x000000, alpha: 0.35 }).stroke({ width: 2, color: tired ? shade(color, -0.4) : color });
        // Those who cross the sea without a ship leave rings on the water.
        if (atSea) f.ellipse(0, 11, 16, 5.5).stroke({ width: 1.2, color: 0xffffff, alpha: 0.55 }).ellipse(0, 12, 21, 7).stroke({ width: 0.8, color: 0xffffff, alpha: 0.3 });
        // Their ship, carried along behind them.
        if (a.ship) { shipMagic(f, -3, 0, a.magic, 0.5); drawLongship(f, -3, 0, tired ? shade(color, -0.4) : color, 0.62, 1); }
        const lead = seniorOf(a.units);
        // A couple of the war band tramp along behind the leader.
        const band = a.units.filter((u) => u !== lead);
        const followers = [band.find((u) => u.type !== lead?.type) ?? band[0], band.length > 3 ? band[band.length - 1] : undefined].filter((u): u is NonNullable<typeof u> => !!u);
        followers.forEach((o, i) => drawFigure(f, o.type, shade(tired ? shade(color, -0.4) : color, -0.15), 8, 1, -8 - i * 5, -4 - i * 2.5, race, isLady(o)));
        if (lead) drawFigure(f, lead.type, tired ? shade(color, -0.4) : color, 11, 1, 0, -2, race, isLady(lead));
      }
      // Who is in the group: one tiny figure per kind of warrior, on a little banner.
      const kinds = [...new Set(a.units.map((u) => u.type))].slice(0, 5);
      if (kinds.length) {
        const w = kinds.length * 8 + 4, bx = -w / 2, by = onSite && !atSea ? -30 : 15;
        b.roundRect(bx, by, w, 11, 3).fill({ color: 0x1e150c, alpha: 0.8 }).stroke({ width: 1, color: color });
        kinds.forEach((t, k) => drawFigure(b, t, color, 4.2, 1, bx + 6 + k * 8, by + 5.5, race));
      }
      sp.count.text = String(a.units.length);
      sp.count.position.set(atSea || a.sky ? 17 : 12, -12);
      // A foreign army carries a dot: red at war with you, green at peace, amber otherwise.
      if (a.owner !== v.viewer) relationDot(b, atSea || a.sky ? -17 : -13, -13, relationColor(s, v.viewer, a.owner));

      // Movement: walk along the route we were told about, or glide from where it was last drawn.
      const hint = this.moveHints.get(a.id);
      this.moveHints.delete(a.id);
      if (isNew && hint && hint.length > 1) {
        // It comes out of the unseen, already on the march.
        const pts: [number, number][] = [...hint.slice(0, -1).map((p) => [p.x * TILE + TILE / 2, p.y * TILE + TILE / 2] as [number, number]), [cx, cy]];
        sp.root.position.set(...pts[0]);
        sp.anim = { pts, t0: now, dur: marchTime(routeLength(pts)) * slow, pop: false };
      } else if (isNew) {
        sp.root.position.set(cx, cy);
        sp.anim = { pts: [[cx, cy]], t0: now, dur: 260, pop: true };
      } else if (sp.x !== cx || sp.y !== cy) {
        const from: [number, number] = sp.anim ? [sp.root.x, sp.root.y] : [sp.x, sp.y];
        const mid = (hint ?? []).slice(1, -1).map((p) => [p.x * TILE + TILE / 2, p.y * TILE + TILE / 2] as [number, number]);
        const pts: [number, number][] = [from, ...mid, [cx, cy]];
        const len = routeLength(pts);
        // Face the way of the march.
        const dxm = cx - from[0];
        if (Math.abs(dxm) > 2) sp.face = dxm > 0 ? 1 : -1;
        // Only a stranger's leap between two glimpses of it is not walked.
        if (!hint && len > TILE * 14) { sp.anim = null; sp.root.position.set(cx, cy); }
        else sp.anim = { pts, t0: now, dur: marchTime(len) * slow, pop: false };
      }
      sp.x = cx;
      sp.y = cy;
      if (!sp.anim) sp.root.position.set(cx, cy);
    }
    // How many groups stand together, on a gold coin at the corner of the tile.
    for (const [key, n] of stackIndex) {
      if (n < 2) continue;
      const [x, y] = key.split(',').map(Number), px = x * TILE + 5, py = y * TILE + TILE - 7;
      const coin = new Graphics().circle(px, py, 7).fill(0xe0b95c).stroke({ width: 1.5, color: 0x3a2410 });
      const label = new Text({ text: String(n), style: { fontFamily: 'Georgia, serif', fontSize: 10, fontWeight: 'bold', fill: 0x2a1a08 } });
      label.anchor.set(0.5);
      label.position.set(px, py);
      this.armyLabels.addChild(coin, label);
    }
    for (const [id, sp] of this.sprites)
      if (!seen.has(id) && !sp.leaving) {
        const route = this.moveHints.get(id);
        this.moveHints.delete(id);
        if (!route) { sp.root.destroy({ children: true }); this.sprites.delete(id); continue; }
        // It has joined another group: it still walks there before it is gone.
        const pts = route.map((p) => [p.x * TILE + TILE / 2, p.y * TILE + TILE / 2] as [number, number]);
        pts[0] = [sp.root.x, sp.root.y];
        [sp.x, sp.y] = pts[pts.length - 1];
        sp.leaving = true;
        sp.anim = { pts, t0: now, dur: marchTime(routeLength(pts)), pop: false };
      }
  }

  /** Tell the view the route an army just marched, so it can walk it rather than glide. */
  hintMove(armyId: number, route: Point[], watched = false): void {
    if (watched) this.strolls.add(armyId); else this.strolls.delete(armyId);
    this.moveHints.set(armyId, route);
  }

  /** Carry the eye to a place without a jump. */
  glideTo(x: number, y: number, ms = 380): Promise<void> {
    const from = { x: this.world.x, y: this.world.y };
    this.centerOn(x, y);
    const to = { x: this.world.x, y: this.world.y };
    if (this.still || document.hidden) return Promise.resolve();
    const t0 = performance.now();
    return new Promise((done) => {
      const step = () => {
        const k = Math.min(1, (performance.now() - t0) / ms), e = 1 - (1 - k) ** 3;
        this.placeWorld(from.x + (to.x - from.x) * e, from.y + (to.y - from.y) * e);
        if (k < 1 && !document.hidden) requestAnimationFrame(step);
        else { this.placeWorld(to.x, to.y); done(); }
      };
      // A page that goes to the background draws no more: never wait for ever.
      window.setTimeout(done, ms + 600);
      step();
    });
  }

  /** Settles when an army has walked its march to the end on the map (at once if it is not walking). */
  arrived(armyId: number, hurry?: () => boolean): Promise<void> {
    const t0 = performance.now();
    return new Promise((done) => {
      const look = () => {
        const a = this.sprites.get(armyId)?.anim;
        // A page in the background draws no frames: never wait for ever.
        if (!a || a.pop || hurry?.() || performance.now() - t0 > a.dur + 1500) done();
        else window.setTimeout(look, 40);
      };
      look();
    });
  }

  /** Per frame: walking armies step along their routes with a little bounce; ships rock on the swell. */
  private animateArmies(now: number): void {
    this.puffs = this.puffs.filter((p) => {
      const k = (now - p.t0) / 520;
      if (k >= 1) { p.g.destroy(); return false; }
      p.g.alpha = 0.55 * (1 - k);
      p.g.scale.set(1 + k * 1.6);
      p.g.y -= 0.08;
      return true;
    });
    for (const [id, sp] of this.sprites) {
      const a = sp.anim;
      const sway = sp.atSea ? Math.sin(now / 520 + id) * 0.06 : 0;
      sp.body.scale.x = sp.face;
      if (!a) {
        sp.body.rotation = sway;
        sp.body.y = sp.atSea ? Math.sin(now / 430 + id * 1.7) * 1.2 : 0;
        // On land the war band breathes and shifts its weight.
        if (!sp.atSea) sp.body.scale.y = 1 + Math.sin(now / 650 + id * 2.3) * 0.03;
        continue;
      }
      sp.body.scale.y = 1;
      const k = Math.min(1, (now - a.t0) / a.dur);
      if (a.pop) {
        const e = 1 - (1 - k) ** 3;
        sp.root.scale.set(0.4 + 0.6 * e + Math.sin(k * Math.PI) * 0.12);
        sp.root.alpha = e;
      } else {
        // Ease in and out over the whole route, measured by distance.
        const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
        const segs: number[] = [];
        let total = 0;
        for (let i = 1; i < a.pts.length; i++) { const d = Math.hypot(a.pts[i][0] - a.pts[i - 1][0], a.pts[i][1] - a.pts[i - 1][1]); segs.push(d); total += d; }
        // Along a smooth curve through the tile centres, so the band rounds corners instead of turning sharply.
        let want = e * total, i = 0;
        while (i < segs.length - 1 && want > segs[i]) { want -= segs[i]; i++; }
        const t = segs[i] ? Math.min(1, want / segs[i]) : 1;
        const [px, py] = catmullAt(a.pts, i, t);
        // Turn to face each leg of the march as it comes.
        const ddx = (a.pts[i + 1]?.[0] ?? px) - a.pts[i][0];
        if (Math.abs(ddx) > 2) sp.face = ddx > 0 ? 1 : -1;
        sp.root.position.set(px, py);
        const steps = Math.max(2, Math.round(total / (TILE * 0.45)));
        if (sp.atSea) {
          sp.body.rotation = sway + Math.sin(k * Math.PI * steps * 0.5) * 0.1;
        } else {
          // Marching: a bounce per stride, a lean into the step, and dust at the heels.
          sp.body.y = -Math.abs(Math.sin(e * Math.PI * steps)) * 3.5;
          sp.body.rotation = Math.sin(e * Math.PI * steps) * 0.09 + sp.face * 0.05;
          if (now - sp.lastPuff > 110 && k < 0.95) {
            sp.lastPuff = now;
            const g = new Graphics().circle(0, 0, 2.2 + Math.random() * 1.6).fill({ color: 0xc8b48a, alpha: 0.55 });
            g.position.set(sp.root.x - sp.face * 6 + (Math.random() - 0.5) * 6, sp.root.y + 10);
            this.armyLayer.addChildAt(g, 0);
            this.puffs.push({ g, t0: now });
          }
        }
      }
      if (k >= 1 && sp.leaving) {
        sp.root.destroy({ children: true });
        this.sprites.delete(id);
        continue;
      }
      if (k >= 1) {
        sp.anim = null;
        sp.root.position.set(sp.x, sp.y);
        sp.root.scale.set(1);
        sp.root.alpha = 1;
        sp.body.y = 0;
        sp.body.rotation = sway;
      }
    }
  }

  private drawFog(s: GameState, explored: number[], vis: Uint8Array): void {
    this.fog.draw(s, this.viewer, explored, vis);
  }

  /** A way over the map: a dot on every tile, a cross at the end. */
  private drawWay(g: Graphics, way: { x: number; y: number; color: number }[], dot: number, cross: number, alpha: number): void {
    way.forEach((p, i) => {
      const cx = p.x * TILE + TILE / 2, cy = p.y * TILE + TILE / 2, color = p.color;
      if (i === way.length - 1) g.moveTo(cx - cross, cy - cross).lineTo(cx + cross, cy + cross).moveTo(cx + cross, cy - cross).lineTo(cx - cross, cy + cross).stroke({ width: cross * 0.43, color, alpha });
      else g.circle(cx, cy, dot).fill({ color, alpha }).stroke({ width: 1, color: 0x000000, alpha: 0.5 * alpha });
    });
  }

  private drawOverlay(s: GameState, v: ViewState): void {
    const g = this.overlayG;
    g.clear();
    if (v.hover) g.rect(v.hover.x * TILE + 1, v.hover.y * TILE + 1, TILE - 2, TILE - 2).stroke({ width: 1.5, color: 0xffffff, alpha: 0.4 });
    // Orders of the groups that are not selected: the same dots as for the one that is, small and yellow.
    for (const r of v.routes ?? []) this.drawWay(g, r.slice(1).map((p) => ({ ...p, color: 0xffd34d })), 2.6, 5, 0.85);
    // Where the god sends the viewer: a flag with a letter on it.
    const mark = s.players[v.viewer].quest.mark;
    if (mark) {
      const cx = mark.x * TILE + TILE / 2 + 11, cy = mark.y * TILE + TILE / 2 - 6;
      g.circle(cx - 11, cy + 6, 21).stroke({ width: 4, color: 0x1a1208, alpha: 0.5 }).circle(cx - 11, cy + 6, 21).stroke({ width: 2, color: 0xffd34d, alpha: 0.95 });
      g.moveTo(cx, cy + 6).lineTo(cx, cy - 20).stroke({ width: 2.2, color: 0x2a1a0c, cap: 'round' });
      g.poly([cx, cy - 20, cx + 17, cy - 20, cx + 17, cy - 9, cx, cy - 9]).fill(0xf4e6c0).stroke({ width: 1.2, color: 0x2a1a0c });
      g.moveTo(cx, cy - 20).lineTo(cx + 8.5, cy - 13.5).lineTo(cx + 17, cy - 20).stroke({ width: 1.2, color: 0xa8321e });
    }
    if (v.path?.length) this.drawWay(g, v.path.map((p) => ({ ...p, color: p.reach ? 0x7ee07e : 0xe86a5a })), 4, 7, 1);
    const sg = this.selectG;
    sg.clear();
    const a = s.armies.find((o) => o.id === v.selectedArmyId);
    if (a) sg.rect(a.x * TILE + 1, a.y * TILE + 1, TILE - 2, TILE - 2).stroke({ width: 3, color: 0xffd34d });
  }

  // ─── Camera & input ────────────────────────────────────────────────────

  private tileAt(clientX: number, clientY: number): Point | null {
    const rect = this.app.canvas.getBoundingClientRect();
    const wx = (clientX - rect.left - this.world.x) / this.world.scale.x;
    const wy = (clientY - rect.top - this.world.y) / this.world.scale.y;
    const x = Math.floor(wx / TILE), y = Math.floor(wy / TILE);
    return this.state && inBounds(this.state, x, y) ? { x, y } : null;
  }

  private bindInput(canvas: HTMLCanvasElement): void {
    let drag: { x: number; y: number; wx: number; wy: number; moved: boolean } | null = null;
    let lastHover = '';
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    this.bindTouch(canvas);
    canvas.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch') return;
      if (e.button === 2) {
        const t = this.tileAt(e.clientX, e.clientY);
        if (t) this.onTile(t.x, t.y, 2, e.shiftKey);
        return;
      }
      if (e.button !== 0) return;
      drag = { x: e.clientX, y: e.clientY, wx: this.world.x, wy: this.world.y, moved: false };
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      if (drag) {
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (Math.abs(dx) + Math.abs(dy) > 5) drag.moved = true;
        if (drag.moved) this.placeWorld(drag.wx + dx, drag.wy + dy);
      }
      const t = this.tileAt(e.clientX, e.clientY);
      const key = t ? `${t.x},${t.y}` : '';
      if (key !== lastHover) {
        lastHover = key;
        this.onHover(t);
      }
    });
    canvas.addEventListener('pointerup', (e) => {
      if (!drag || e.button !== 0) return;
      const wasDrag = drag.moved;
      drag = null;
      if (wasDrag) return;
      const t = this.tileAt(e.clientX, e.clientY);
      if (t) this.onTile(t.x, t.y, 0, e.shiftKey);
    });
    canvas.addEventListener('pointerleave', () => {
      lastHover = '';
      this.onHover(null);
    });
    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left, my = e.clientY - rect.top;
      this.zoom(e.deltaY < 0 ? 1.12 : 1 / 1.12, mx, my);
    }, { passive: false });
  }

  /** Zoom about a point of the screen. */
  private zoom(by: number, mx: number, my: number): void {
    const old = this.world.scale.x;
    const next = Math.max(0.35, Math.min(2.5, old * by));
    const k = next / old;
    this.world.scale.set(next);
    this.landNames.zoom(next);
    this.zoomedAt = performance.now();
    this.placeWorld(mx - (mx - this.world.x) * k, my - (my - this.world.y) * k);
  }

  /** Fingers: tap to order, press and hold for what a right-click does, one finger drags, two zoom. */
  private bindTouch(canvas: HTMLCanvasElement): void {
    const down = new Map<number, { x: number; y: number }>();
    let start = { x: 0, y: 0 };
    let mode: 'tap' | 'drag' | 'done' = 'done';
    let hold = 0;
    const middle = () => {
      const p = [...down.values()];
      const x = p.reduce((n, q) => n + q.x, 0) / p.length, y = p.reduce((n, q) => n + q.y, 0) / p.length;
      return { x, y, r: p.length > 1 ? Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) : 0 };
    };
    canvas.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'touch') return;
      canvas.setPointerCapture(e.pointerId);
      down.set(e.pointerId, { x: e.clientX, y: e.clientY });
      clearTimeout(hold);
      if (down.size > 1) { mode = 'drag'; return; }
      mode = 'tap';
      start = { x: e.clientX, y: e.clientY };
      hold = window.setTimeout(() => {
        mode = 'done';
        const t = this.tileAt(start.x, start.y);
        navigator.vibrate?.(12);
        if (t) this.onTile(t.x, t.y, 2, false);
      }, 450);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!down.has(e.pointerId)) return;
      const was = middle();
      down.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (mode === 'tap') {
        // A fingertip is never quite still.
        if (Math.hypot(e.clientX - start.x, e.clientY - start.y) < 10) return;
        clearTimeout(hold);
        mode = 'drag';
        this.placeWorld(this.world.x + e.clientX - start.x, this.world.y + e.clientY - start.y);
      } else if (mode === 'drag') {
        const now = middle(), rect = canvas.getBoundingClientRect();
        this.placeWorld(this.world.x + now.x - was.x, this.world.y + now.y - was.y);
        if (was.r > 0 && now.r > 0) this.zoom(now.r / was.r, now.x - rect.left, now.y - rect.top);
      }
    });
    const lift = (e: PointerEvent) => {
      if (!down.delete(e.pointerId)) return;
      clearTimeout(hold);
      const tapped = mode === 'tap' && e.type === 'pointerup';
      if (!down.size) mode = 'done';
      const t = tapped ? this.tileAt(start.x, start.y) : null;
      if (t) this.onTile(t.x, t.y, 0, false);
    };
    canvas.addEventListener('pointerup', lift);
    canvas.addEventListener('pointercancel', lift);
  }

  pan(dx: number, dy: number): void {
    this.placeWorld(this.world.x + dx, this.world.y + dy);
  }

  /** Move the map, but never off the screen: a map wider than the view keeps its edges past the view's
   * edges (with a little margin); a smaller one stays wholly inside it. */
  private placeWorld(x: number, y: number): void {
    this.wake();
    const s = this.state;
    if (!s) { this.world.position.set(x, y); return; }
    const sc = this.world.scale.x, margin = 120;
    // What lies under bars and panels (phones only) does not count as view.
    const clamp = (v: number, size: number, full: number, before: number, after: number, far = margin) => {
      const view = full - before - after, at = v - before;
      const lo = Math.min(view - size - far, margin), hi = Math.max(margin, view - size - far);
      return before + (size + margin + far > view ? Math.min(margin, Math.max(view - size - far, at)) : Math.min(hi, Math.max(lo, at)));
    };
    const c = this.covered;
    this.world.position.set(clamp(x, s.width * TILE * sc, this.app.screen.width, c.left, c.right, Math.max(margin, this.lee)), clamp(y, s.height * TILE * sc, this.app.screen.height, c.top, c.bottom));
  }
}

/** Red at war, green at peace, amber when neither. */
function relationColor(s: GameState, viewer: number, other: number): number {
  const r = relation(s, viewer, other);
  return r === 'war' ? 0xe03a2a : r === 'peace' ? 0x4ad04a : 0xe0b030;
}

function relationDot(g: Graphics, x: number, y: number, color: number): void {
  g.circle(x, y, 4.2).fill(color).stroke({ width: 1.4, color: 0x000000, alpha: 0.8 });
  g.circle(x - 1.2, y - 1.2, 1.2).fill({ color: 0xffffff, alpha: 0.6 });
}

/** A small iron-bound chest with a glint of gold. */
function treasureChest(g: Graphics, x: number, y: number): void {
  g.circle(x, y, 8).fill({ color: 0xffe08a, alpha: 0.35 });
  g.rect(x - 6, y - 2, 12, 7).fill(0x8a5a2a).stroke({ width: 1, color: 0x2a1a0c });
  g.moveTo(x - 6, y - 2).quadraticCurveTo(x, y - 8, x + 6, y - 2).closePath().fill(0xa06a32).stroke({ width: 1, color: 0x2a1a0c });
  g.rect(x - 1.2, y - 3, 2.4, 4).fill(0xf2c94c).stroke({ width: 0.6, color: 0x2a1a0c });
  g.moveTo(x - 6, y + 2).lineTo(x + 6, y + 2).stroke({ width: 1, color: 0x3a3a3a });
  g.circle(x + 4, y - 6, 1.3).fill(0xfff6c8);
}

/** A point on the Catmull-Rom curve through pts, at fraction t of segment i. */
function catmullAt(pts: [number, number][], i: number, t: number): [number, number] {
  const n = pts.length - 1;
  if (n <= 0) return pts[0];
  const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[Math.min(n, i + 1)], p3 = pts[Math.min(n, i + 2)];
  const c = (k: 0 | 1) =>
    0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t * t * t);
  return [c(0), c(1)];
}

/** What sets a magic ship apart: white wings for the river ship, a tame cloud over the storm ship. */
function shipMagic(g: Graphics, x: number, y: number, magic: ShipMagic | undefined, k: number): void {
  if (magic === 'river') for (const d of [-1, 1])
    g.poly([x + d * 5 * k, y - 8 * k, x + d * 22 * k, y - 22 * k, x + d * 19 * k, y - 14 * k, x + d * 23 * k, y - 11 * k, x + d * 15 * k, y - 6 * k]).fill({ color: 0xf6f2e6, alpha: 0.95 }).stroke({ width: 0.9, color: 0x6a6050 });
  else if (magic === 'storm') {
    for (const [dx, dy, r] of [[-13, -30, 7], [-4, -35, 9], [7, -32, 8], [15, -29, 5]]) g.circle(x + dx * k, y + dy * k, r * k).fill({ color: 0x59657a, alpha: 0.95 });
    g.poly([x + 2 * k, y - 26 * k, x - 3 * k, y - 18 * k, x + 1 * k, y - 18 * k, x - 2 * k, y - 11 * k, x + 7 * k, y - 20 * k, x + 3 * k, y - 20 * k, x + 6 * k, y - 26 * k]).fill(0xffe27a);
  }
}

// Draws the GameState with PixiJS. It only reads state, never changes it.
// v0.1 draws everything procedurally; sprites can replace these shapes later.

import { Application, Container, Graphics, Text } from 'pixi.js';
import { idx, inBounds } from '../core/grid';
import { tileHash } from '../core/rng';
import { sizeOf } from '../core/settlement';
import type { GameState, Point } from '../core/types';
import { settlementAt, visibleSet } from '../core/world';
import { FogArt } from './fogArt';
import { drawTerrainArt } from './terrainArt';
import { drawFigure, drawLongship } from './figures';

export const TILE = 40;

export interface ViewState {
  viewer: number;
  selectedArmyId: number | null;
  path: (Point & { reach: boolean })[] | null;
  hover: Point | null;
}

const FOG = 0x0a0f15;
const NEUTRAL = 0xd8d2c4;

function shade(color: number, amt: number): number {
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(c * (1 + amt))));
  return (f((color >> 16) & 255) << 16) | (f((color >> 8) & 255) << 8) | f(color & 255);
}

export class MapView {
  readonly app = new Application();
  private world = new Container();
  private terrainG = new Graphics();
  private roadG = new Graphics();
  private waveG = new Graphics();
  private waveTiles: number[] = [];
  private depth: Float32Array = new Float32Array(0);
  private fog = new FogArt();
  private viewer = 0;
  private lifeG = new Graphics();
  private critters: { kind: 'fish' | 'serpent'; x: number; y: number; t0: number; dur: number; dir: number }[] = [];
  private nextCritter = 0;
  private lastWave = 0;
  private siteG = new Graphics();
  private siteLabels = new Container();
  private armyG = new Graphics();
  private armyLabels = new Container();
  private fogG = new Graphics();
  private overlayG = new Graphics();
  private selectG = new Graphics();
  private labelById = new Map<number, Text>();
  private state: GameState | null = null;

  onTile: (x: number, y: number, button: number, shift: boolean) => void = () => {};
  onHover: (p: Point | null) => void = () => {};

  async init(parent: HTMLElement): Promise<void> {
    await this.app.init({
      resizeTo: parent,
      background: FOG,
      antialias: true,
      resolution: window.devicePixelRatio || 1,
      autoDensity: true,
    });
    parent.appendChild(this.app.canvas);
    this.world.addChild(this.terrainG, this.waveG, this.lifeG, this.roadG, this.siteG, this.siteLabels, this.armyG, this.armyLabels, this.fogG, this.overlayG, this.selectG);
    this.app.stage.addChild(this.world);
    this.bindInput(this.app.canvas);
    this.app.ticker.add(() => {
      this.animateSea();
      this.selectG.alpha = 0.55 + 0.45 * Math.sin(performance.now() / 220);
    });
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
    this.drawTerrain(s);
    this.waveTiles = [];
    s.terrain.forEach((t, i) => { if (t === 'ocean' && tileHash(i % s.width, Math.floor(i / s.width)) > 0.45) this.waveTiles.push(i); });
    for (const t of this.labelById.values()) t.destroy();
    this.labelById.clear();
    for (const st of s.settlements) {
      const label = new Text({
        text: st.name,
        style: { fontFamily: 'Georgia, serif', fontSize: 11, fill: 0xffffff, stroke: { color: 0x000000, width: 3 } },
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
    this.viewer = v.viewer;
    const vis = visibleSet(s, v.viewer);
    const explored = s.players[v.viewer].explored;
    this.drawRoads(s, explored);
    this.drawSettlements(s, explored);
    this.drawFeatures(s, explored);
    this.drawArmies(s, v, vis);
    this.drawFog(s, explored, vis);
    this.drawOverlay(s, v);
  }

  centerOn(x: number, y: number): void {
    const sc = this.world.scale.x;
    this.world.position.set(
      this.app.screen.width / 2 - (x * TILE + TILE / 2) * sc,
      this.app.screen.height / 2 - (y * TILE + TILE / 2) * sc,
    );
  }

  // ─── Terrain (static) ──────────────────────────────────────────────────

  private drawTerrain(s: GameState): void {
    this.depth = drawTerrainArt(this.terrainG, s);
    this.fog.reset();
  }

  // ─── Dynamic layers ────────────────────────────────────────────────────

  private drawSettlements(s: GameState, explored: number[]): void {
    const g = this.siteG;
    g.clear();
    for (const st of s.settlements) {
      const seen = !!explored[idx(s, st.x, st.y)];
      const label = this.labelById.get(st.id);
      if (label) {
        label.visible = seen;
        label.style.fill = st.owner == null ? 0xffffff : shade(s.players[st.owner].color, 0.35);
      }
      if (!seen) continue;
      const cx = st.x * TILE + TILE / 2, cy = st.y * TILE + TILE / 2;
      const size = sizeOf(st.pop);
      const ownerColor = st.owner == null ? NEUTRAL : s.players[st.owner].color;
      if (size === 0) {
        // Rune stone on an empty site.
        g.roundRect(cx - 5, cy - 12, 10, 20, 4).fill(0x8f8c86).stroke({ width: 1.5, color: 0x3a3833 });
        g.moveTo(cx, cy - 8).lineTo(cx, cy + 4).moveTo(cx, cy - 6).lineTo(cx + 3, cy - 3).stroke({ width: 1.5, color: 0x2e5f80 });
        continue;
      }
      const r = 9 + size * 2;
      g.circle(cx, cy, r).fill({ color: 0x3b2f22, alpha: 0.55 }).stroke({ width: 3, color: ownerColor });
      const houses = size + 1;
      for (let k = 0; k < houses; k++) {
        const ang = (k / houses) * Math.PI * 2 + 0.4;
        const hx = houses === 1 ? cx : cx + Math.cos(ang) * (r - 7);
        const hy = houses === 1 ? cy : cy + Math.sin(ang) * (r - 7);
        g.rect(hx - 4, hy - 1, 8, 6).fill(0xa47a4e);
        g.poly([hx - 5, hy - 1, hx, hy - 6, hx + 5, hy - 1]).fill(0x5d3a20);
      }
      const isCapital = st.owner != null && s.players[st.owner].capitalId === st.id;
      if (isCapital) {
        g.rect(cx - 1, cy - r - 12, 2, 14).fill(0x2a2a2a);
        g.poly([cx + 1, cy - r - 12, cx + 12, cy - r - 8, cx + 1, cy - r - 4]).fill(ownerColor);
      }
    }
  }

  private drawRoads(s: GameState, explored: number[]): void {
    const g = this.roadG;
    g.clear();
    const node = (x: number, y: number) => inBounds(s, x, y) && (!!s.roads[idx(s, x, y)] || !!settlementAt(s, x, y));
    const segs: [number, number, number, number][] = [];
    for (let y = 0; y < s.height; y++)
      for (let x = 0; x < s.width; x++) {
        if (!s.roads?.[idx(s, x, y)] || !explored[idx(s, x, y)]) continue;
        for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [-1, 1], [-1, 0], [0, -1], [-1, -1], [1, -1]]) {
          const nx = x + dx, ny = y + dy;
          if (!node(nx, ny)) continue;
          // Draw each road segment once; always draw into settlements.
          if (s.roads[idx(s, nx, ny)] && (dy < 0 || (dy === 0 && dx < 0))) continue;
          // Skip a diagonal when the two orthogonal steps already join the tiles.
          if (dx && dy && (node(x + dx, y) || node(x, y + dy))) continue;
          segs.push([x * TILE + TILE / 2, y * TILE + TILE / 2, nx * TILE + TILE / 2, ny * TILE + TILE / 2]);
        }
      }
    for (const [width, color, alpha] of [[7, 0x4a3620, 0.6], [3, 0xc29a5e, 0.95]] as const) {
      if (!segs.length) break;
      g.beginPath();
      for (const [ax, ay, bx, by] of segs) g.moveTo(ax, ay).lineTo(bx, by);
      g.stroke({ width, color, alpha, cap: 'round', join: 'round' });
    }
  }

  /** Castles and monster lairs. */
  private drawFeatures(s: GameState, explored: number[]): void {
    const g = this.siteG;
    for (const c of s.castles) {
      if (!explored[idx(s, c.x, c.y)]) continue;
      const cx = c.x * TILE + TILE / 2, cy = c.y * TILE + TILE / 2;
      const color = s.players[c.owner]?.color ?? NEUTRAL;
      g.rect(cx - 9, cy - 8, 18, 18).fill(0x8d8a84).stroke({ width: 1.5, color: 0x2c2a27 });
      for (let k = 0; k < 3; k++) g.rect(cx - 9 + k * 7, cy - 12, 4, 4).fill(0x8d8a84).stroke({ width: 1, color: 0x2c2a27 });
      g.roundRect(cx - 3, cy + 2, 6, 8, 3).fill(0x2a2118);
      g.rect(cx - 1, cy - 24, 2, 12).fill(0x2a2a2a);
      g.poly([cx + 1, cy - 24, cx + 11, cy - 20, cx + 1, cy - 16]).fill(color);
    }
    for (const l of s.lairs) {
      if (!explored[idx(s, l.x, l.y)]) continue;
      const cx = l.x * TILE + TILE / 2, cy = l.y * TILE + TILE / 2;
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

  private drawArmies(s: GameState, v: ViewState, vis: Uint8Array): void {
    const g = this.armyG;
    g.clear();
    for (const t of this.armyLabels.removeChildren()) t.destroy();
    // Unclaimed magic items: a gold rune-gem in the tile corner.
    for (const it of s.items) {
      if (it.holder !== null || !s.players[v.viewer].explored[idx(s, it.x, it.y)]) continue;
      const gx = it.x * TILE + 7, gy = it.y * TILE + 7;
      g.poly([gx, gy - 5, gx + 4, gy, gx, gy + 5, gx - 4, gy]).fill(0xffd34d).stroke({ width: 1, color: 0x5a3a00 });
    }
    const stackIndex = new Map<string, number>();
    for (const a of s.armies) {
      if (a.owner !== v.viewer && !vis[idx(s, a.x, a.y)]) continue;
      const key = `${a.x},${a.y}`;
      const k = stackIndex.get(key) ?? 0;
      stackIndex.set(key, k + 1);
      const onSite = s.settlements.some((st) => st.x === a.x && st.y === a.y);
      const color = s.players[a.owner].color;
      let cx = a.x * TILE + TILE / 2 + k * 5, cy = a.y * TILE + TILE / 2 - k * 5;
      if (onSite) { cx += 9; cy += 9; }
      const atSea = s.terrain[idx(s, a.x, a.y)] === 'ocean';
      const tired = a.owner === v.viewer && a.moves <= 0;
      if (atSea) {
        drawLongship(g, cx, cy + 4, tired ? shade(color, -0.4) : color, 0.8, (tileHash(a.id, 0) < 0.5 ? 1 : -1));
      } else {
        // The army's leader (a hero if it has one) on a ring in the owner's colour.
        g.ellipse(cx, cy + 10, 12, 4).fill({ color: 0x000000, alpha: 0.35 }).stroke({ width: 2, color: tired ? shade(color, -0.4) : color });
        const lead = a.units.find((u) => u.type === 'hero') ?? a.units[0];
        if (lead) drawFigure(g, lead.type, tired ? shade(color, -0.4) : color, 11, 1, cx, cy - 2);
        if (a.ship) g.poly([cx - 9, cy + 14, cx + 9, cy + 14, cx + 5, cy + 18, cx - 5, cy + 18]).fill(0x6b4423);
      }
      // Who is in the group: one tiny figure per kind of warrior, on a little banner.
      const kinds = [...new Set(a.units.map((u) => u.type))].slice(0, 5);
      if (kinds.length) {
        const w = kinds.length * 8 + 4, bx = cx - w / 2, by = onSite && !atSea ? cy - 30 : cy + 15;
        g.roundRect(bx, by, w, 11, 3).fill({ color: 0x1e150c, alpha: 0.8 }).stroke({ width: 1, color: color });
        kinds.forEach((t, k) => drawFigure(g, t, color, 4.2, 1, bx + 6 + k * 8, by + 5.5));
      }
      const count = new Text({
        text: String(a.units.length),
        style: { fontFamily: 'Georgia, serif', fontSize: 11, fontWeight: 'bold', fill: 0xffffff, stroke: { color: 0x000000, width: 3 } },
      });
      count.anchor.set(0.5);
      count.position.set(cx + (atSea ? 17 : 12), atSea ? cy - 12 : cy - 12);
      this.armyLabels.addChild(count);
    }
  }

  private drawFog(s: GameState, explored: number[], vis: Uint8Array): void {
    this.fog.draw(this.fogG, s, this.viewer, explored, vis);
  }

  private drawOverlay(s: GameState, v: ViewState): void {
    const g = this.overlayG;
    g.clear();
    if (v.hover) g.rect(v.hover.x * TILE + 1, v.hover.y * TILE + 1, TILE - 2, TILE - 2).stroke({ width: 1.5, color: 0xffffff, alpha: 0.4 });
    if (v.path?.length) {
      v.path.forEach((p, i) => {
        const cx = p.x * TILE + TILE / 2, cy = p.y * TILE + TILE / 2;
        const color = p.reach ? 0x7ee07e : 0xe86a5a;
        if (i === v.path!.length - 1) {
          g.moveTo(cx - 7, cy - 7).lineTo(cx + 7, cy + 7).moveTo(cx + 7, cy - 7).lineTo(cx - 7, cy + 7).stroke({ width: 3, color });
        } else {
          g.circle(cx, cy, 4).fill(color).stroke({ width: 1, color: 0x000000, alpha: 0.5 });
        }
      });
    }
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
    canvas.addEventListener('pointerdown', (e) => {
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
      if (drag) {
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (Math.abs(dx) + Math.abs(dy) > 5) drag.moved = true;
        if (drag.moved) this.world.position.set(drag.wx + dx, drag.wy + dy);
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
      const old = this.world.scale.x;
      const next = Math.max(0.35, Math.min(2.5, old * (e.deltaY < 0 ? 1.12 : 1 / 1.12)));
      const k = next / old;
      this.world.scale.set(next);
      this.world.position.set(mx - (mx - this.world.x) * k, my - (my - this.world.y) * k);
    }, { passive: false });
  }

  pan(dx: number, dy: number): void {
    this.world.position.set(this.world.x + dx, this.world.y + dy);
  }
}

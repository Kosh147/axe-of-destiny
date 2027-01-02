// Draws a tactical battle and animates its events. Reads the Battle, never changes it.

import { isPhone, screenResolution } from '../touch';
import { Application, Container, Graphics, Text } from 'pixi.js';
import { BH, BW, type Battle, type BattleEvent, type BUnit, isBound, unitById } from '../core/battle';
import type { UnitType } from '../core/types';
import { tileHash } from '../core/rng';
import { TERRAIN } from '../data/terrain';
import { drawFigure, type Race } from './figures';
import { drawLie, drawObstacles } from './fieldArt';
import { drawInside, drips, furnish, roofed } from './insideArt';
import { drawBoarding } from './shipDeck';
import { isLady, UNITS } from '../data/units';
import { ELBOWROOM, HEADROOM, PASSING_OF, passing } from './passings';
import { sound } from '../audio/sound';
import { prefs } from '../ui/prefs';
import { bark, sometimes } from '../content/humor';
import { translate } from '../i18n/i18n';

export interface Highlights {
  moves: { x: number; y: number }[];
  melee: number[];
  shoot: number[];
  spell: number[];
  /** Gate rows the active unit can batter. */
  bash?: number[];
  /** Shooting range to shade: squares within reach of a shooter at (x, y). */
  range?: { x: number; y: number; r: number; side: 0 | 1 } | null;
}

interface Token {
  root: Container;
  body: Graphics;
  hpBar: Graphics;
  /** Feet height: the body turns and squashes about this point. */
  foot: number;
  /** Set while an animation owns the body's transform. */
  busy?: boolean;
  /** Arrows sticking out of the warrior: they pile up, a pincushion in the making. */
  stuck: Graphics;
  arrows: number;
  /** Idle life: a phase so nobody breathes in step, and the next little fidget. */
  ph: number;
  fidgetAt: number;
  fidgetT0: number;
  fidgetKind: number;
}

function shade(color: number, amt: number): number {
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(c * (1 + amt))));
  return (f((color >> 16) & 255) << 16) | (f((color >> 8) & 255) << 8) | f(color & 255);
}

export class BattleView {
  readonly app = new Application();
  private field = new Container();
  private ground = new Graphics();
  private decals = new Graphics();
  /** The fallen, lying where they fell. */
  private bodies = new Container();
  private wallG = new Graphics();
  private flagsG = new Graphics();
  private hl = new Graphics();
  private tokensLayer = new Container();
  private fx = new Container();
  private ambient = new Graphics();
  private flags: { x: number; y: number; color: number; s: number }[] = [];
  private torches: { x: number; y: number }[] = [];
  /** Fires that burn inside a hall. */
  private lamps: { x: number; y: number }[] = [];
  private motes: { x: number; y: number; vx: number; vy: number; r: number; ph: number }[] = [];
  private birds: { x: number; y: number; vx: number; t0: number }[] = [];
  private nextBird = 0;
  private lastShotAt: { x: number; y: number } | null = null;
  /** Where the last sword-stroke landed, to strike sparks if it was parried. */
  private lastBlow: { x: number; y: number; dir: number } | null = null;
  private tokens = new Map<number, Token>();
  /** Who struck last, so the killer can boast; and whether the last shot was witch-fire. */
  private lastActor: number | null = null;
  private lastShotMagic = false;
  private lastBarkAt = 0;
  /** Units the narrator has decided will lose their heads when they fall. */
  readonly beheaded = new Set<number>();
  private cell = 56;
  private colors: [number, number] = [0x3d7fe0, 0xd8d2c4];
  private races: [Race, Race] = ['man', 'man'];
  private ready = false;
  private battle: Battle | null = null;
  /** Animation speed multiplier (higher = faster). */
  speed = 1;

  onCell: (x: number, y: number) => void = () => {};
  onHoverCell: (x: number, y: number) => void = () => {};

  async init(parent: HTMLElement): Promise<void> {
    if (this.ready) return;
    await this.app.init({ resizeTo: parent, backgroundAlpha: 0, antialias: true, resolution: screenResolution(), autoDensity: true });
    parent.appendChild(this.app.canvas);
    this.field.addChild(this.ground, this.decals, this.bodies, this.wallG, this.hl, this.tokensLayer, this.flagsG, this.fx, this.ambient);
    this.app.stage.addChild(this.field);
    const canvas = this.app.canvas;
    const cellAt = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      const x = Math.floor((e.clientX - r.left - this.field.x) / this.cell);
      const y = Math.floor((e.clientY - r.top - this.field.y) / this.cell);
      return x >= 0 && y >= 0 && x < BW && y < BH ? { x, y } : null;
    };
    canvas.addEventListener('pointerdown', (e) => {
      const c = cellAt(e);
      // A finger first shows the square under it, and may still slide to another before it is lifted.
      if (e.pointerType === 'touch') { if (c) this.onHoverCell(c.x, c.y); return; }
      if (c && e.button === 0) this.onCell(c.x, c.y);
    });
    canvas.addEventListener('pointerup', (e) => {
      const c = e.pointerType === 'touch' && e.isPrimary ? cellAt(e) : null;
      if (c) this.onCell(c.x, c.y);
    });
    canvas.addEventListener('pointermove', (e) => {
      const c = cellAt(e);
      if (c) this.onHoverCell(c.x, c.y);
    });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    this.app.ticker.add(() => {
      // Smooth while something moves; waiting for an order, half as many frames will do.
      this.app.ticker.maxFPS = this.running.size ? 60 : 30;
      try { this.pulse(); this.animateField(); } catch (e) { console.warn('battle picture', e); }
    });
    window.addEventListener('resize', () => this.battle && this.layout(this.battle));
    // Turning a phone round: the canvas takes its new size a moment after the window does.
    this.app.renderer.on('resize', () => { if (this.battle) this.layout(this.battle); });
    this.ready = true;
  }

  /** Start showing a battle. colors: [attacker, defender]. */
  show(b: Battle, colors: [number, number], races: [Race, Race] = ['man', 'man']): void {
    // Nothing of the last battle plays on in this one.
    for (const end of [...this.running]) end();
    this.wake();
    this.app.resize();
    this.battle = b;
    this.colors = colors;
    this.races = races;
    for (const t of this.tokens.values()) t.root.destroy({ children: true });
    this.tokens.clear();
    this.fx.removeChildren().forEach((c) => c.destroy());
    this.beheaded.clear();
    this.lastActor = null;
    this.decals.clear();
    this.bodies.removeChildren().forEach((c) => c.destroy());
    this.motes = [];
    this.birds = [];
    this.layout(b);
  }

  /** Where the field stands on the screen: in the middle. */
  private home(): { x: number; y: number } {
    return { x: Math.floor((this.app.screen.width - this.cell * BW) / 2), y: Math.floor((this.app.screen.height - this.cell * BH) / 2) };
  }

  /** Slide the view so that a scene at the edge of the field is not cut off. */
  private async makeRoom(x: number, y: number): Promise<void> {
    const at = this.home(), unit = this.cell / 40, side = ELBOWROOM * unit;
    await this.slideTo({
      x: at.x + Math.max(0, side - (at.x + x)) - Math.max(0, at.x + x + side - this.app.screen.width),
      y: at.y + Math.max(0, HEADROOM * unit - (at.y + y)),
    });
  }

  private async slideTo(to: { x: number; y: number }): Promise<void> {
    const { x, y } = this.field.position;
    if (Math.abs(to.x - x) + Math.abs(to.y - y) >= 1) await this.tween(260, (k) => this.field.position.set(x + (to.x - x) * k, y + (to.y - y) * k), easeInOutSine);
    this.field.position.set(to.x, to.y);
  }

  private layout(b: Battle): void {
    const w = this.app.screen.width, h = this.app.screen.height;
    const rim = isPhone() ? 8 : 40;
    this.cell = Math.floor(Math.min((w - rim) / BW, (h - rim) / BH, 84));
    const at = this.home();
    this.field.position.set(at.x, at.y);
    this.drawGround(b);
    this.drawWall(b);
    for (const g of this.ladderGs) g.destroy();
    this.ladderGs = [];
    if (b.wallX !== null) for (const y of b.ladders ?? []) this.drawLadder(b.wallX, y);
    this.sync(b);
  }

  private drawGround(b: Battle): void {
    const g = this.ground, c = this.cell;
    g.clear();
    if (b.inside) {
      drawInside(g, b, c, this.colors);
      for (let x = 0; x <= BW; x++) g.moveTo(x * c, 0).lineTo(x * c, BH * c);
      for (let y = 0; y <= BH; y++) g.moveTo(0, y * c).lineTo(BW * c, y * c);
      g.stroke({ width: 1, color: 0x000000, alpha: 0.18 });
      this.lamps = furnish(g, b, c);
      return;
    }
    this.lamps = [];
    const base = TERRAIN[b.terrain].color;
    for (let y = 0; y < BH; y++)
      for (let x = 0; x < BW; x++) {
        const v = (tileHash(x, y, 7) - 0.5) * 0.12 + ((x + y) % 2 ? 0.03 : -0.03);
        g.rect(x * c, y * c, c, c).fill(shade(base, v));
      }
    // Deployment zones, faintly tinted.
    if (!b.planks) g.rect(0, 0, c * 2, c * BH).fill({ color: this.colors[0], alpha: 0.08 });
    if (!b.planks) g.rect(c * 9, 0, c * 3, c * BH).fill({ color: this.colors[1], alpha: b.wallX !== null ? 0.04 : 0.08 });
    if (b.wallX !== null) {
      // Inside the walls: a yard of packed earth and the edge of the houses.
      g.rect(c * 9, 0, c * 3, c * BH).fill({ color: 0x7a6448, alpha: 0.25 });
    }
    if (!b.planks) drawLie(g, b, c, base);
    const grid = () => {
      if (!b.planks) {
        for (let x = 0; x <= BW; x++) g.moveTo(x * c, 0).lineTo(x * c, BH * c);
        for (let y = 0; y <= BH; y++) g.moveTo(0, y * c).lineTo(BW * c, y * c);
      } else for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++) if (!b.water?.includes(y * BW + x)) g.rect(x * c, y * c, c, c);
      g.stroke({ width: 1, color: 0x000000, alpha: b.planks ? 0.2 : 0.12 });
    };
    if (!b.planks) grid();

    // At sea: waves for ground, and the deck of the longship under the crew's feet.
    if (b.terrain === 'ocean') {
      for (let y = 0; y < BH; y++)
        for (let x = 0; x < BW; x++) {
          const h = (k: number) => tileHash(x, y, 90 + k);
          for (let k = 0; k < 2; k++) {
            const wx = x * c + c * (0.1 + h(k) * 0.6), wy = y * c + c * (0.25 + h(k + 3) * 0.6);
            g.moveTo(wx, wy).quadraticCurveTo(wx + c * 0.1, wy - c * 0.08, wx + c * 0.2, wy).quadraticCurveTo(wx + c * 0.3, wy + c * 0.08, wx + c * 0.4, wy);
          }
        }
      g.stroke({ width: 1.5, color: 0xffffff, alpha: 0.3 });
      if (b.planks) { drawBoarding(g, b, c, this.colors); grid(); return; }
      g.roundRect(c * 0.05, c * 0.3, c * 2.9, c * (BH - 0.6), c * 0.9).fill(0x7a5634).stroke({ width: 3, color: 0x3a2814 });
      for (let k = 1; k < 8; k++) g.moveTo(c * 0.4, c * 0.3 + k * c * (BH - 0.6) / 8).lineTo(c * 2.6, c * 0.3 + k * c * (BH - 0.6) / 8);
      g.stroke({ width: 1, color: 0x3a2814, alpha: 0.5 });
    }
    // Tufts, flowers and stones; snow patches in the cold, fallen needles in the woods.
    for (let y = 0; y < BH && b.terrain !== 'ocean'; y++)
      for (let x = 0; x < BW; x++) {
        const h = (k: number) => tileHash(x, y, 80 + k);
        if (b.wallX === x || b.water?.includes(y * BW + x) || b.cliffs?.includes(y * BW + x)) continue;
        for (let k = 0; k < 3; k++) {
          const tx = x * c + c * (0.15 + h(k) * 0.7), ty = y * c + c * (0.2 + h(k + 5) * 0.7);
          g.moveTo(tx, ty).lineTo(tx - 2, ty - c * 0.08).moveTo(tx, ty).lineTo(tx + 2, ty - c * 0.09).moveTo(tx, ty).lineTo(tx, ty - c * 0.1);
        }
        g.stroke({ width: 1, color: shade(base, -0.3), alpha: 0.7 });
        if (h(11) < 0.25) for (let k = 0; k < 3; k++) g.circle(x * c + c * (0.2 + h(k + 12) * 0.6), y * c + c * (0.2 + h(k + 15) * 0.6), 1.5).fill([0xf2e46b, 0xffffff, 0xd9779b][Math.floor(h(18) * 3)]);
        if (h(19) < 0.2) g.ellipse(x * c + c * h(20), y * c + c * h(21), 2.5, 1.8).fill(0x8f8c86);
        if ((b.terrain === 'tundra' || b.terrain === 'mountains') && h(22) < 0.35) g.ellipse(x * c + c * h(23), y * c + c * h(24), c * 0.3, c * 0.14).fill({ color: 0xffffff, alpha: 0.55 });
        if (b.terrain === 'forest' && h(25) < 0.4) g.ellipse(x * c + c * h(26), y * c + c * h(27), c * 0.18, c * 0.08).fill({ color: 0x6a4a20, alpha: 0.35 });
      }
    // Trampled ways towards the gates.
    if (b.wallX !== null)
      for (const gy of b.gates) {
        g.moveTo(c * 2, gy * c + c / 2);
        for (let x = 2; x <= b.wallX; x++) g.lineTo(x * c + c / 2, gy * c + c / 2 + Math.sin(x * 1.7 + gy) * c * 0.12);
        g.stroke({ width: c * 0.35, color: 0x8a7050, alpha: 0.25, cap: 'round', join: 'round' });
      }

    drawObstacles(g, b, c);
  }

  // ─── Walls and gates ───────────────────────────────────────────────────

  /** The wall fills its whole column: stone courses with merlons and round towers, or a log palisade. */
  /** A ladder left standing against the wall (Classic sallies). */
  private drawLadder(wx: number, y: number): void {
    const c = this.cell, x = wx * c + c / 2, y0 = y * c + c * 0.9, y1 = y * c + c * 0.08;
    const g = new Graphics();
    for (const side of [-1, 1]) g.moveTo(x + side * c * 0.16, y0).lineTo(x + side * c * 0.12, y1);
    for (let k = 1; k < 6; k++) { const yy = y0 + (y1 - y0) * (k / 6); g.moveTo(x - c * 0.15, yy).lineTo(x + c * 0.15, yy); }
    g.stroke({ width: 3, color: 0x6b4a2b, cap: 'round' });
    this.tokensLayer.parent?.addChildAt(g, this.tokensLayer.parent.getChildIndex(this.tokensLayer));
    this.ladderGs.push(g);
  }
  private ladderGs: Graphics[] = [];

  private drawWall(b: Battle): void {
    const g = this.wallG, c = this.cell;
    g.clear();
    this.flags = [];
    this.torches = [];
    if (b.wallX === null) return;
    const stone = b.wall >= 0.3;
    const x0 = b.wallX * c;
    // Towers guard each gate: one beside a stone gate (on its far side), two beside a palisade's.
    const towerRows = new Set<number>(
      (stone ? b.gates.map((y, i) => (i === 0 ? y - 1 : y + 1)) : b.gates.flatMap((y) => [y - 1, y + 1]))
        .filter((y) => y >= 0 && y < BH && !b.gates.includes(y)));
    // Trodden mud before the wall and a yard behind it.
    g.rect(x0 - c * 0.35, 0, c * 0.35, BH * c).fill({ color: 0x5a4630, alpha: 0.25 });
    g.rect(x0 + c, 0, c * 0.3, BH * c).fill({ color: 0x3a2a1a, alpha: 0.15 });
    for (let y = 0; y < BH; y++) {
      const py = y * c;
      if (b.gates.includes(y)) { this.drawGate(g, b, y); continue; }
      if (stone) {
        // Courses of dressed stone, seen from above: outer parapet with merlons, walkway behind.
        g.rect(x0, py, c, c).fill(0x8e877b).stroke({ width: 1, color: 0x4f4a43 });
        g.rect(x0 + c * 0.32, py, c * 0.6, c).fill(0xa39b8d);
        for (let k = 0; k < 4; k++) {
          const yy = py + (k + 0.5) * (c / 4);
          g.moveTo(x0 + c * 0.32, yy).lineTo(x0 + c * 0.92, yy);
          const off = k % 2 ? 0.45 : 0.62;
          g.moveTo(x0 + c * off, yy - c / 8).lineTo(x0 + c * off, yy + c / 8);
        }
        g.stroke({ width: 1, color: 0x6a6358, alpha: 0.8 });
        for (let k = 0; k < 3; k++) {
          const my = py + c * (0.08 + k * 0.33);
          g.rect(x0 + c * 0.02, my, c * 0.26, c * 0.2).fill(tileHash(y, k, 61) < 0.5 ? 0x7d766b : 0x857e72).stroke({ width: 1, color: 0x45403a });
          g.rect(x0 + c * 0.04, my + c * 0.02, c * 0.22, c * 0.05).fill({ color: 0xffffff, alpha: 0.18 });
        }
        g.rect(x0 + c * 0.92, py, c * 0.08, c).fill(0x6a6358);
        // Moss and weathering.
        if (tileHash(y, 3, 62) < 0.5) g.ellipse(x0 + c * (0.4 + tileHash(y, 4, 63) * 0.4), py + c * tileHash(y, 5, 64), c * 0.08, c * 0.05).fill({ color: 0x4a6a2a, alpha: 0.5 });
      } else {
        // Sharpened logs in a double row, a plank walk behind.
        g.rect(x0 + c * 0.55, py, c * 0.4, c).fill(0x8a6a44).stroke({ width: 1, color: 0x3d2a17 });
        for (let k = 0; k < 4; k++) g.moveTo(x0 + c * 0.55, py + k * c / 4).lineTo(x0 + c * 0.95, py + k * c / 4);
        g.stroke({ width: 1, color: 0x5a4024, alpha: 0.8 });
        for (let k = 0; k < 5; k++) {
          const ly = py + (k + 0.5) * (c / 5);
          const lx = x0 + c * (0.18 + (k % 2) * 0.16);
          const r = c * 0.1;
          g.circle(lx + 2, ly + 2, r).fill({ color: 0x000000, alpha: 0.25 });
          g.circle(lx, ly, r).fill(0x8a6038).stroke({ width: 1.2, color: 0x3d2a17 });
          g.circle(lx, ly, r * 0.55).stroke({ width: 0.8, color: 0x5a3a20 });
          g.poly([lx, ly - r * 0.3, lx + r * 0.25, ly, lx, ly + r * 0.3, lx - r * 0.25, ly]).fill(0xc8a070);
        }
      }
      if (towerRows.has(y)) this.drawTower(g, b, x0 + c * 0.5, py + c * 0.5, stone);
    }
  }

  private drawTower(g: Graphics, b: Battle, cx: number, cy: number, stone: boolean): void {
    const c = this.cell, r = c * 0.48;
    g.circle(cx + 3, cy + 4, r).fill({ color: 0x000000, alpha: 0.3 });
    if (stone) {
      g.circle(cx, cy, r).fill(0x8a8276).stroke({ width: 2, color: 0x45403a });
      g.circle(cx, cy, r * 0.72).fill(0x6e675c).stroke({ width: 1, color: 0x45403a });
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * Math.PI * 2;
        g.rect(cx + Math.cos(a) * r * 0.86 - c * 0.05, cy + Math.sin(a) * r * 0.86 - c * 0.05, c * 0.1, c * 0.1).fill(0x9a9286).stroke({ width: 0.8, color: 0x45403a });
      }
      // Conical roof of slates.
      g.circle(cx, cy, r * 0.62).fill(0x5a3a2a).stroke({ width: 1, color: 0x2b1a0c });
      for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; g.moveTo(cx, cy).lineTo(cx + Math.cos(a) * r * 0.62, cy + Math.sin(a) * r * 0.62); }
      g.stroke({ width: 0.8, color: 0x2b1a0c, alpha: 0.7 });
    } else {
      const h = r * 0.9;
      g.rect(cx - h, cy - h, h * 2, h * 2).fill(0x7a5634).stroke({ width: 2, color: 0x3d2a17 });
      g.poly([cx - h, cy - h, cx + h, cy - h, cx, cy]).fill(0x8a6a3a).stroke({ width: 1, color: 0x3d2a17 });
      g.poly([cx - h, cy + h, cx + h, cy + h, cx, cy]).fill(0x6a4a28).stroke({ width: 1, color: 0x3d2a17 });
      g.poly([cx - h, cy - h, cx - h, cy + h, cx, cy]).fill(0x7a5a30).stroke({ width: 1, color: 0x3d2a17 });
      g.poly([cx + h, cy - h, cx + h, cy + h, cx, cy]).fill(0x5a3a1e).stroke({ width: 1, color: 0x3d2a17 });
    }
    g.circle(cx, cy, 1.8).fill(0x2b1a0c);
    this.flags.push({ x: cx, y: cy, color: this.colors[1], s: c / 56 });
  }

  /** A gate across the passage: iron-banded doors that splinter as they are battered, then lie broken. */
  private drawGate(g: Graphics, b: Battle, y: number): void {
    const c = this.cell, x0 = b.wallX! * c, py = y * c;
    const i = b.gates.indexOf(y);
    const hp = b.gateHp[i], max = b.gateMax;
    const stone = b.wall >= 0.3;
    // The passage: trodden earth with cart ruts.
    g.rect(x0, py, c, c).fill(0x7a6448);
    g.moveTo(x0, py + c * 0.35).lineTo(x0 + c, py + c * 0.35).moveTo(x0, py + c * 0.65).lineTo(x0 + c, py + c * 0.65).stroke({ width: 1.5, color: 0x5a4630, alpha: 0.7 });
    // Gateposts or gate-tower walls along the top and bottom.
    const post = stone ? 0x8e877b : 0x7a5634;
    g.rect(x0, py, c, c * 0.14).fill(post).stroke({ width: 1, color: 0x3d2a17 });
    g.rect(x0, py + c * 0.86, c, c * 0.14).fill(post).stroke({ width: 1, color: 0x3d2a17 });
    const dx = x0 + c * 0.42;
    if (!b.gated) return; // Classic: an open gap in the wall, guarded by men rather than doors.
    if (hp > 0) {
      const dmg = 1 - hp / max;
      const wood = shade(0x6b4423, -dmg * 0.35);
      // Two leaves meeting in the middle, with iron bands and studs.
      g.rect(dx - c * 0.09, py + c * 0.14, c * 0.18, c * 0.72).fill(wood).stroke({ width: 1.5, color: 0x2b1a0c });
      g.moveTo(dx - c * 0.09, py + c * 0.5).lineTo(dx + c * 0.09, py + c * 0.5).stroke({ width: 1.2, color: 0x2b1a0c });
      for (const by of [0.24, 0.42, 0.58, 0.76]) g.rect(dx - c * 0.1, py + c * by - 1.5, c * 0.2, 3).fill(0x3a3a40);
      for (const by of [0.24, 0.42, 0.58, 0.76]) for (const bx of [-0.06, 0.06]) g.circle(dx + c * bx, py + c * by, 1.3).fill(0xa8a8b0);
      // Cracks and splinters as it weakens.
      const cracks = Math.round(dmg * 6);
      for (let k = 0; k < cracks; k++) {
        const cy = py + c * (0.2 + tileHash(y, k, 71) * 0.6), cx = dx + c * (tileHash(y, k, 72) - 0.5) * 0.14;
        g.moveTo(cx, cy).lineTo(cx + c * 0.04, cy + c * 0.05).lineTo(cx - c * 0.02, cy + c * 0.1);
      }
      if (cracks) g.stroke({ width: 1.2, color: 0x1a0f08 });
      // How much it can still take.
      for (let k = 0; k < max; k++) g.rect(x0 + c * 0.1 + k * (c * 0.8 / max), py + c * 0.88, c * 0.8 / max - 1.5, c * 0.08).fill(k < hp ? 0xe8c46a : 0x3a2a1a);
    } else {
      // Broken: the leaves hang torn open and planks lie about.
      g.poly([dx, py + c * 0.14, dx - c * 0.3, py + c * 0.18, dx - c * 0.3, py + c * 0.3, dx, py + c * 0.26]).fill(0x4a2e18).stroke({ width: 1, color: 0x1a0f08 });
      g.poly([dx, py + c * 0.86, dx + c * 0.28, py + c * 0.84, dx + c * 0.26, py + c * 0.72, dx, py + c * 0.74]).fill(0x4a2e18).stroke({ width: 1, color: 0x1a0f08 });
      for (let k = 0; k < 6; k++) {
        const sx = x0 + c * (0.1 + tileHash(y, k, 73) * 0.8), sy = py + c * (0.3 + tileHash(y, k, 74) * 0.4), a = tileHash(y, k, 75) * Math.PI;
        g.moveTo(sx - Math.cos(a) * c * 0.08, sy - Math.sin(a) * c * 0.08).lineTo(sx + Math.cos(a) * c * 0.08, sy + Math.sin(a) * c * 0.08);
      }
      g.stroke({ width: 2.5, color: 0x5a3a20 });
    }
    this.torches.push({ x: x0 + c * 0.9, y: py + c * 0.12 }, { x: x0 + c * 0.9, y: py + c * 0.88 });
  }

  // ─── Life on the field ─────────────────────────────────────────────────

  /** Flags on the towers wave, torches flicker, cloud shadows drift, birds cross, snow or leaves fall. */
  private animateField(): void {
    const b = this.battle;
    if (!b) return;
    const now = performance.now(), c = this.cell;
    const f = this.flagsG;
    f.clear();
    for (const fl of this.flags) {
      const pole = 16 * fl.s, w = 16 * fl.s, h = 9 * fl.s;
      f.moveTo(fl.x, fl.y).lineTo(fl.x, fl.y - pole).stroke({ width: 1.6, color: 0x2b1a0c });
      const pts: number[] = [];
      for (let k = 0; k <= 6; k++) { const t = k / 6; pts.push(fl.x + t * w, fl.y - pole + Math.sin(now / 180 - t * 4 + fl.x) * 2 * t * fl.s); }
      for (let k = 6; k >= 0; k--) { const t = k / 6; pts.push(fl.x + t * w * (k === 6 ? 0.85 : 1), fl.y - pole + h * (1 - t * 0.2) + Math.sin(now / 180 - t * 4 + fl.x) * 2 * t * fl.s); }
      f.poly(pts).fill(fl.color).stroke({ width: 1, color: 0x2b1a0c });
    }
    for (const t of [...this.torches, ...this.lamps]) {
      const k = 0.7 + 0.3 * Math.sin(now / 70 + t.x) * Math.sin(now / 113 + t.y);
      f.circle(t.x, t.y, c * 0.22 * k).fill({ color: 0xffa030, alpha: 0.18 });
      f.circle(t.x, t.y - 1, c * 0.05 * (0.8 + k * 0.4)).fill(0xffd060);
    }

    const a = this.ambient;
    a.clear();
    if (b.inside === 'den') drips(a, c, now);
    if (roofed(b)) return;
    const W = BW * c, H = BH * c;
    // Cloud shadows.
    for (let k = 0; k < 3; k++) {
      const x = ((now / 90 + k * 380) % (W + 400)) - 200, y = H * (0.2 + k * 0.3);
      a.ellipse(x, y, c * 2.4, c * 1.2).fill({ color: 0x000000, alpha: 0.05 });
      a.ellipse(x + c, y + c * 0.3, c * 1.6, c * 0.9).fill({ color: 0x000000, alpha: 0.04 });
    }
    // Snow in the cold lands, leaves in the woods, seeds over grass.
    const kind = b.terrain === 'tundra' || b.terrain === 'mountains' ? 'snow' : b.terrain === 'forest' ? 'leaf' : 'seed';
    const want = kind === 'snow' ? 60 : kind === 'leaf' ? 14 : 6;
    while (this.motes.length < want)
      this.motes.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - 0.3) * 0.3, vy: 0.15 + Math.random() * (kind === 'snow' ? 0.5 : 0.2), r: 1 + Math.random() * 1.6, ph: Math.random() * 6 });
    for (const m of this.motes) {
      m.x += m.vx + Math.sin(now / 600 + m.ph) * 0.25;
      m.y += m.vy;
      if (m.y > H) { m.y = -4; m.x = Math.random() * W; }
      if (m.x > W) m.x = 0;
      if (m.x < 0) m.x = W;
      if (kind === 'snow') a.circle(m.x, m.y, m.r).fill({ color: 0xffffff, alpha: 0.8 });
      else if (kind === 'leaf') a.ellipse(m.x, m.y, m.r * 1.6, m.r * 0.8).fill({ color: m.ph > 3 ? 0xc8822a : 0x8a9a2a, alpha: 0.8 });
      else a.circle(m.x, m.y, m.r * 0.6).fill({ color: 0xfff8e0, alpha: 0.55 });
    }
    // Now and then crows or ravens cross the field.
    if (now > this.nextBird) {
      this.nextBird = now + 6000 + Math.random() * 9000;
      const n = 2 + Math.floor(Math.random() * 3), y = H * (0.1 + Math.random() * 0.8), dir = Math.random() < 0.5 ? 1 : -1;
      for (let k = 0; k < n; k++) this.birds.push({ x: dir > 0 ? -30 - k * 22 : W + 30 + k * 22, y: y + (k % 2 ? 1 : -1) * k * 8, vx: dir * (1.4 + Math.random() * 0.4), t0: now + k * 90 });
    }
    this.birds = this.birds.filter((bd) => bd.x > -200 && bd.x < W + 200);
    for (const bd of this.birds) {
      bd.x += bd.vx;
      const flap = Math.sin((now - bd.t0) / 90) * 4;
      a.moveTo(bd.x - 7, bd.y - flap).quadraticCurveTo(bd.x - 3, bd.y - 2, bd.x, bd.y).quadraticCurveTo(bd.x + 3, bd.y - 2, bd.x + 7, bd.y - flap).stroke({ width: 2, color: 0x1a1a1a });
      a.ellipse(bd.x + 6, bd.y + 26, 5, 2).fill({ color: 0x000000, alpha: 0.12 });
    }
  }

  /** Something left on the ground: a fallen warrior's shield and weapon, or a spent arrow. */
  private decal(kind: 'fallen' | 'arrow', x: number, y: number, color = 0x888888, who?: { type: UnitType; side: 0 | 1; lady?: true }, headless = false): Graphics | null {
    const g = this.decals, c = this.cell;
    const a = Math.random() * Math.PI * 2;
    if (kind === 'fallen') {
      // A dark pool, then the warrior lying where they fell, greyed by death.
      g.ellipse(x, y + c * 0.22, c * 0.36, c * 0.13).fill({ color: 0x4a0e08, alpha: 0.4 });
      g.ellipse(x + c * 0.1, y + c * 0.25, c * 0.16, c * 0.06).fill({ color: 0x6a1208, alpha: 0.35 });
      if (who) {
        const fall = who.side === 1 ? 1 : -1;
        const body = new Graphics();
        drawFigure(body, who.type, shade(color, -0.45), c * 0.36 * 1.05, who.side === 0 ? 1 : -1, 0, -c * 0.26, this.races[who.side], isLady(who));
        if (headless) {
          // Where the head was: a stump and a spreading pool.
          const hy = -c * 0.26 - c * 0.36 * 1.05 * 0.62;
          body.ellipse(0, hy - c * 0.02, c * 0.17, c * 0.15).fill(0x7a1208).stroke({ width: 1, color: 0x3a0806 });
          body.ellipse(0, hy + c * 0.03, c * 0.07, c * 0.05).fill(0xc8a888).stroke({ width: 0.8, color: 0x3a0806 });
        }
        body.position.set(x, y + c * 0.2);
        body.rotation = fall * 1.5;
        body.scale.set(1, 0.85);
        body.alpha = 0.92;
        this.bodies.addChild(body);
        return body;
      } else {
        g.circle(x - c * 0.08, y + c * 0.16, c * 0.13).fill(shade(color, -0.35)).stroke({ width: 1.2, color: 0x2b1a0c });
        g.moveTo(x - Math.cos(a) * c * 0.22, y + c * 0.2 - Math.sin(a) * c * 0.1).lineTo(x + Math.cos(a) * c * 0.22, y + c * 0.2 + Math.sin(a) * c * 0.1).stroke({ width: 2, color: 0x6b4423 });
      }
    } else if (kind === 'arrow') {
      const ax = x + (Math.random() - 0.5) * c * 0.7, ay = y + (Math.random() - 0.5) * c * 0.6;
      g.moveTo(ax, ay).lineTo(ax + Math.cos(a) * 9, ay + Math.sin(a) * 4).stroke({ width: 1.4, color: 0x6b4423 });
      g.circle(ax + Math.cos(a) * 9, ay + Math.sin(a) * 4, 1.6).fill(0xe8e0d0);
    }
    return null;
  }

  /** Spatters of blood on the ground under a wounded warrior. */
  private bloodDecal(x: number, y: number, n: number): void {
    const g = this.decals, c = this.cell;
    for (let i = 0; i < n; i++)
      g.circle(x + (Math.random() - 0.5) * c * 0.6, y + c * 0.2 + (Math.random() - 0.5) * c * 0.18, 1 + Math.random() * 2.2).fill({ color: 0x6a1208, alpha: 0.5 });
  }

  /** Blood flying away from a blow, in the direction it was struck. */
  private spray(x: number, y: number, dir: number, n: number): void {
    for (let i = 0; i < n; i++) {
      const p = new Graphics().circle(0, 0, 1.2 + Math.random() * 2).fill(i % 3 ? 0xa01810 : 0xd0302a);
      p.position.set(x, y);
      this.fx.addChild(p);
      const vx = dir * this.cell * (0.15 + Math.random() * 0.45), vy = -this.cell * (0.1 + Math.random() * 0.3);
      void this.tween(380, (k) => { p.position.set(x + vx * k, y + vy * k + k * k * this.cell * 0.5); p.alpha = 1 - k * 0.6; }).then(() => p.destroy());
    }
  }

  /** Sparks from steel on steel: a blow turned by a shield or a helm. */
  private sparks(x: number, y: number, dir: number): void {
    for (let i = 0; i < 9; i++) {
      const a = (dir > 0 ? Math.PI : 0) + (Math.random() - 0.5) * 2.2, v = this.cell * (0.2 + Math.random() * 0.35);
      const p = new Graphics().moveTo(0, 0).lineTo(5, 0).stroke({ width: 1.6, color: i % 2 ? 0xffe08a : 0xffffff });
      p.position.set(x, y);
      p.rotation = a;
      this.fx.addChild(p);
      void this.tween(260, (k) => { p.position.set(x + Math.cos(a) * v * k, y + Math.sin(a) * v * k + k * k * 10); p.alpha = 1 - k; p.scale.x = 1 - k * 0.6; }).then(() => p.destroy());
    }
    const flash = new Graphics().circle(0, 0, this.cell * 0.16).fill({ color: 0xffffff, alpha: 0.9 });
    flash.position.set(x, y);
    this.fx.addChild(flash);
    void this.tween(140, (k) => { flash.scale.set(1 + k * 1.5); flash.alpha = 0.9 * (1 - k); }).then(() => flash.destroy());
  }

  /** The armies march onto the field from their own edges, rank by rank. */
  async enter(): Promise<void> {
    const b = this.battle;
    if (!b) return;
    const moves: Promise<void>[] = [];
    for (const u of b.units) {
      const t = this.tokens.get(u.id);
      if (!t) continue;
      const home = { x: t.root.x, y: t.root.y };
      const from = u.side === 0 ? -this.cell * (1.2 + u.x) : (BW + 1.2) * this.cell + (BW - u.x) * 0;
      const delay = (u.side === 0 ? 1 - u.x : u.x - 9) * 60 + u.y * 25;
      t.busy = true;
      t.root.x = from;
      t.root.alpha = 0;
      const walk = async () => {
        await this.tween(Math.max(0, delay), () => {});
        await this.tween(620, (k) => {
          const m = 1 - (1 - k) ** 2;
          t.root.x = from + (home.x - from) * m;
          t.root.alpha = Math.min(1, k * 3);
          t.body.y = t.foot - Math.abs(Math.sin(k * Math.PI * 4)) * this.cell * 0.07;
        });
        t.root.x = home.x;
        t.body.y = t.foot;
        t.busy = false;
      };
      moves.push(walk());
    }
    sound.play('horn');
    await Promise.all(moves);
    // A word from each side before the blood starts.
    for (const side of [1, 0] as const) {
      const us = b.units.filter((u) => u.side === side);
      const u = us[Math.floor(Math.random() * us.length)];
      const t = u && this.tokens.get(u.id);
      if (t) { this.say(t, u, 'start', true); await this.tween(500, () => {}); }
    }
  }

  /** The winners raise their weapons and leap; a word across the field. */
  async celebrate(winner: 0 | 1 | null, word: string): Promise<void> {
    const b = this.battle;
    if (!b) return;
    const W = BW * this.cell, H = BH * this.cell;
    const banner = new Text({ text: translate(word), style: { fontFamily: 'Georgia, serif', fontSize: Math.round(this.cell * 0.9), fontWeight: 'bold', fill: winner === 0 ? 0xffe08a : 0xe8d8c8, stroke: { color: 0x1a0f08, width: 6 }, letterSpacing: 4 } });
    banner.anchor.set(0.5);
    banner.position.set(W / 2, H / 2);
    banner.alpha = 0;
    this.fx.addChild(banner);
    const jumpers = b.units.filter((u) => u.side === winner && u.state !== 'dead' && u.state !== 'fled').map((u) => this.tokens.get(u.id)).filter((t): t is Token => !!t);
    for (const t of jumpers) t.busy = true;
    const champ = b.units.find((u) => u.side === winner && u.state !== 'dead' && u.state !== 'fled');
    if (champ && this.tokens.get(champ.id)) this.say(this.tokens.get(champ.id)!, champ, 'win', true);
    await this.tween(900, (k) => {
      banner.alpha = Math.min(1, k * 4);
      banner.scale.set(0.7 + 0.3 * Math.min(1, k * 3));
      jumpers.forEach((t, i) => { t.body.y = t.foot - Math.abs(Math.sin(k * Math.PI * 3 + i)) * this.cell * 0.14; });
    });
    for (const t of jumpers) { t.body.y = t.foot; t.busy = false; }
  }

  private makeToken(u: BUnit): Token {
    const root = new Container();
    const body = new Graphics();
    const hpBar = new Graphics();
    const stuck = new Graphics();
    root.addChild(body, stuck, hpBar);
    this.tokensLayer.addChild(root);
    const foot = this.cell * 0.36 * 0.75;
    body.pivot.set(0, foot);
    body.y = foot;
    const now = performance.now();
    const t: Token = { root, body, hpBar, foot, stuck, arrows: 0, ph: Math.random() * 6.28, fidgetAt: now + 2000 + Math.random() * 8000, fidgetT0: -1e9, fidgetKind: 0 };
    this.tokens.set(u.id, t);
    return t;
  }

  private drawToken(t: Token, u: BUnit, active: boolean, star: boolean): void {
    const c = this.cell, r = c * 0.36;
    const color = this.colors[u.side];
    const done = u.state === 'done';
    t.body.clear();
    // Ground ring in side colour, a shadow, then the figure itself.
    const dir = u.side === 0 ? 1 : -1;
    t.body.ellipse(0, r * 0.78, r * 0.95, r * 0.32).fill({ color: 0x000000, alpha: 0.3 });
    if (active) t.body.ellipse(0, r * 0.72, r * 1.08, r * 0.42).stroke({ width: 3, color: 0xffd34d });
    t.body.ellipse(0, r * 0.72, r * 0.9, r * 0.3).stroke({ width: 2.5, color: done ? shade(color, -0.4) : color });
    drawFigure(t.body, u.type, done ? shade(color, -0.35) : color, r * 1.2, dir, 0, -r * 0.12, this.races[u.side], isLady(u));
    t.body.alpha = done ? 0.75 : 1;
    // Rooted to the spot: ice about the feet.
    if (this.battle && isBound(this.battle, u)) for (const k of [-0.9, -0.5, 0, 0.5, 0.9])
      t.body.poly([k * r - r * 0.24, r * 0.95, k * r + (k < 0 ? -1 : 1) * r * 0.08, r * (0.1 + Math.abs(k) * 0.3), k * r + r * 0.24, r * 0.95]).fill({ color: 0xbfe8ff, alpha: 0.85 }).stroke({ width: 1, color: 0x2f5f7f, alpha: 0.8 });
    if (star) t.body.star(r * 0.75, -r * 0.75, 5, 6, 3).fill(0xffd34d).stroke({ width: 1, color: 0x5a3a00 });
    t.hpBar.clear();
    const w = c * 0.6, frac = Math.max(0, u.hp) / u.st.hp;
    t.hpBar.rect(-w / 2, r + 4, w, 5).fill(0x1a0f08);
    t.hpBar.rect(-w / 2, r + 4, w * frac, 5).fill(frac > 0.5 ? 0x7ee07e : frac > 0.25 ? 0xe8c46a : 0xe05a4a);
    t.root.position.set(u.x * c + c / 2, u.y * c + c / 2);
    t.root.alpha = 1;
    t.root.scale.set(1);
  }

  /** Redraw every token from the battle state. */
  sync(b: Battle, starred: Set<number> = new Set()): void {
    this.battle = b;
    for (const u of b.units) {
      let t = this.tokens.get(u.id);
      const gone = u.state === 'dead' || u.state === 'fled';
      if (gone) {
        if (t) { t.root.destroy({ children: true }); this.tokens.delete(u.id); }
        continue;
      }
      t ??= this.makeToken(u);
      this.drawToken(t, u, u.id === b.activeId, starred.has(u.id));
    }
  }

  highlight(h: Highlights | null, hover: { x: number; y: number } | null = null): void {
    const g = this.hl, c = this.cell, b = this.battle;
    g.clear();
    if (!h || !b) return;
    if (h.range) {
      const { x, y, r } = h.range;
      const color = h.range.side === 0 ? 0xe8c46a : 0xff8a6a;
      for (let yy = Math.max(0, y - r); yy <= Math.min(BH - 1, y + r); yy++)
        for (let xx = Math.max(0, x - r); xx <= Math.min(BW - 1, x + r); xx++) {
          const d = Math.max(Math.abs(xx - x), Math.abs(yy - y));
          if (d < 2) continue;
          g.rect(xx * c, yy * c, c, c).fill({ color, alpha: 0.16 + (d === r ? 0.08 : 0) });
        }
      // Outline of the reach.
      const x0 = Math.max(0, x - r) * c, y0 = Math.max(0, y - r) * c;
      const x1 = (Math.min(BW - 1, x + r) + 1) * c, y1 = (Math.min(BH - 1, y + r) + 1) * c;
      g.rect(x0 + 1, y0 + 1, x1 - x0 - 2, y1 - y0 - 2).stroke({ width: 2.5, color, alpha: 0.9 });
    }
    for (const m of h.moves) g.rect(m.x * c + 3, m.y * c + 3, c - 6, c - 6).fill({ color: 0x7ee07e, alpha: 0.18 }).stroke({ width: 1.5, color: 0x7ee07e, alpha: 0.6 });
    const mark = (ids: number[], color: number) => {
      for (const id of ids) {
        const u = unitById(b, id);
        if (u) g.rect(u.x * c + 2, u.y * c + 2, c - 4, c - 4).stroke({ width: 3, color, alpha: 0.85 });
      }
    };
    for (const y of h.bash ?? []) {
      const x = b.wallX!;
      g.rect(x * c + 2, y * c + 2, c - 4, c - 4).stroke({ width: 3, color: 0xff9a3a, alpha: 0.9 });
    }
    mark(h.melee, 0xe05a4a);
    mark(h.shoot, 0xe8c46a);
    mark(h.spell, 0xb07cff);
    if (hover) g.rect(hover.x * c + 1, hover.y * c + 1, c - 2, c - 2).stroke({ width: 1.5, color: 0xffffff, alpha: 0.5 });
  }

  private pulse(): void {
    const b = this.battle;
    if (!b) return;
    // Arrows go wherever the body they stick in goes: they lean, jump and turn with it.
    for (const t of this.tokens.values()) if (t.arrows) {
      t.stuck.pivot.copyFrom(t.body.pivot);
      t.stuck.position.copyFrom(t.body.position);
      t.stuck.scale.copyFrom(t.body.scale);
      t.stuck.rotation = t.body.rotation;
    }
    const now = performance.now();
    // Everyone breathes, out of step with each other; the wounded stoop and breathe hard; the one
    // whose turn it is bounces on their toes; now and then someone hops, swings or glances back.
    for (const [id, t] of this.tokens) {
      if (t.busy) continue;
      const u = unitById(b, id);
      if (!u) continue;
      const hurt = u.hp > 0 && u.hp <= u.st.hp / 2;
      const face = u.side === 0 ? 1 : -1;
      const k = Math.sin(now / (hurt ? 380 : 700) + t.ph);
      let sx = 1 - k * 0.012, sy = 1 + k * (hurt ? 0.04 : 0.025);
      let y = t.foot, rot = Math.sin(now / 1300 + t.ph * 2) * 0.025 + (hurt ? -face * 0.1 : 0);
      if (id === b.activeId) y -= Math.abs(Math.sin(now / 240)) * this.cell * 0.035;
      if (now > t.fidgetAt) {
        t.fidgetAt = now + 5000 + Math.random() * 10000;
        t.fidgetT0 = now;
        t.fidgetKind = Math.floor(Math.random() * 3);
      }
      const f = (now - t.fidgetT0) / 480;
      if (f >= 0 && f < 1) {
        if (t.fidgetKind === 0) { y -= Math.sin(f * Math.PI) * this.cell * 0.09; sy *= 1 + Math.sin(f * Math.PI) * 0.05; }
        else if (t.fidgetKind === 1) rot += face * Math.sin(f * Math.PI * 2) * 0.16;
        else if (f > 0.2 && f < 0.75) sx = -sx;
      }
      t.body.scale.set(sx, sy);
      t.body.y = y;
      t.body.rotation = rot;
      // A wounded warrior drips.
      if (hurt && prefs.gore === 'full' && Math.random() < 0.012) this.drip(t.root.x + (Math.random() - 0.5) * this.cell * 0.2, t.root.y);
    }
    if (b.activeId === null) return;
    const t = this.tokens.get(b.activeId);
    if (t) t.body.alpha = 0.8 + 0.2 * Math.sin(now / 160);
  }

  /** Wood flying from a battered gate. */
  private splinters(x: number, y: number, n: number): void {
    for (let i = 0; i < n; i++) {
      const p = new Graphics().rect(-3, -1, 6, 2).fill(i % 3 ? 0x8a6038 : 0xc8a070);
      p.position.set(x, y);
      p.rotation = Math.random() * Math.PI;
      this.fx.addChild(p);
      const vx = (Math.random() - 0.65) * this.cell * 0.9, vy = (Math.random() - 0.5) * this.cell * 0.8, spin = (Math.random() - 0.5) * 8;
      void this.tween(450, (k) => { p.position.set(x + vx * k, y + vy * k + k * k * 10); p.rotation += spin * 0.02; p.alpha = 1 - k * k; }).then(() => p.destroy());
    }
  }

  /** Shake the whole field for a heavy blow. */
  private async shake(px: number, ms: number): Promise<void> {
    const x0 = this.field.x, y0 = this.field.y;
    await this.tween(ms, (k) => this.field.position.set(x0 + (Math.random() - 0.5) * px * (1 - k), y0 + (Math.random() - 0.5) * px * (1 - k)));
    this.field.position.set(x0, y0);
  }

  /** A puff of dust at a point, drifting and fading. */
  private dust(x: number, y: number, n = 4): void {
    for (let i = 0; i < n; i++) {
      const p = new Graphics().circle(0, 0, 3 + Math.random() * 3).fill({ color: 0xc8b48a, alpha: 0.6 });
      p.position.set(x + (Math.random() - 0.5) * 14, y);
      this.fx.addChild(p);
      const dx = (Math.random() - 0.5) * 18, dy = -4 - Math.random() * 8;
      const x0 = p.x, y0 = p.y;
      void this.tween(420, (k) => { p.position.set(x0 + dx * k, y0 + dy * k); p.scale.set(1 + k * 1.4); p.alpha = 0.6 * (1 - k); }).then(() => p.destroy());
    }
  }

  /** A sweeping slash across a target. */
  private slash(x: number, y: number, dir: number): void {
    const g = new Graphics();
    const r = this.cell * 0.42;
    g.arc(0, 0, r, -2.4, -0.6).stroke({ width: 4, color: 0xffffff, alpha: 0.9, cap: 'round' });
    g.arc(0, 0, r * 0.8, -2.2, -0.8).stroke({ width: 2, color: 0xffe0a0, alpha: 0.8, cap: 'round' });
    g.position.set(x, y);
    g.scale.x = dir;
    this.fx.addChild(g);
    void this.tween(200, (k) => { g.rotation = dir * (k * 1.2 - 0.4); g.alpha = 1 - k; }).then(() => g.destroy());
  }

  /** A burst of sparks or motes. */
  private burst(x: number, y: number, color: number, n = 8): void {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.5, v = this.cell * (0.25 + Math.random() * 0.25);
      const p = new Graphics().circle(0, 0, 2 + Math.random() * 2).fill(color);
      p.position.set(x, y);
      this.fx.addChild(p);
      void this.tween(340, (k) => { p.position.set(x + Math.cos(a) * v * k, y + Math.sin(a) * v * k + k * k * 8); p.alpha = 1 - k; }).then(() => p.destroy());
    }
  }

  /** A white ring where a blow lands. */
  private impact(x: number, y: number): void {
    const g = new Graphics().circle(0, 0, this.cell * 0.14).stroke({ width: 3, color: 0xffffff, alpha: 0.9 });
    g.position.set(x, y);
    this.fx.addChild(g);
    void this.tween(160, (k) => { g.scale.set(1 + k * 1.8); g.alpha = 1 - k; }).then(() => g.destroy());
  }

  /** A drop of blood falling from a wounded warrior. */
  private drip(x: number, y: number): void {
    const p = new Graphics().circle(0, 0, 1.4).fill(0x8a1208);
    p.position.set(x, y);
    this.fx.addChild(p);
    void this.tween(380, (k) => { p.y = y + k * this.cell * 0.25; }).then(() => { p.destroy(); this.decals.circle(x, y + this.cell * 0.25, 1.4).fill({ color: 0x6a1208, alpha: 0.5 }); });
  }

  /** Gobbets thrown off by a heavy blow, which stay where they land. */
  private chunks(x: number, y: number, dir: number, n: number): void {
    for (let i = 0; i < n; i++) {
      const p = new Graphics().roundRect(-2.5, -1.8, 5, 3.6, 1.5).fill(0x8a1a12).stroke({ width: 0.8, color: 0x3a0806 });
      p.position.set(x, y);
      this.fx.addChild(p);
      const vx = dir * this.cell * (0.3 + Math.random() * 0.5), vy = -this.cell * (0.25 + Math.random() * 0.3), spin = (Math.random() - 0.5) * 0.5;
      const land = y + this.cell * (0.25 + Math.random() * 0.15);
      void this.tween(480, (k) => { p.position.set(x + vx * k, y + vy * k + k * k * (land - y - vy)); p.rotation += spin; })
        .then(() => { p.destroy(); this.decals.roundRect(x + vx - 2.5, land - 1.5, 5, 3, 1.5).fill({ color: 0x6a1208, alpha: 0.8 }); });
    }
  }

  /** An arrow left sticking out of a warrior, pointing back the way it came. */
  private stickArrow(tok: Token, u: BUnit | undefined): void {
    if (tok.arrows >= 7) return;
    tok.arrows++;
    const r = this.cell * 0.36;
    // The shaft points back at whoever shot it, and a little upwards: arrows fall. Whoever holds the left shoots from there.
    const by = this.battle && this.lastActor !== null ? unitById(this.battle, this.lastActor) : undefined;
    const back = by && u && (by.x !== u.x || by.y !== u.y) ? Math.atan2(by.y - u.y, by.x - u.x) : u?.side === 1 ? Math.PI : 0;
    const dx = Math.cos(back), dy = Math.sin(back) * 0.6 - 0.35;
    const a = Math.atan2(dy, dx) + (Math.random() - 0.5) * 0.4;
    // It sticks in the warrior, not in the air beside: try spots about the chest until one is on the figure.
    let x = 0, y = -r * 0.1;
    for (let i = 0; i < 24; i++) {
      const px = (Math.random() - 0.5) * r * (i < 12 ? 0.6 : 1), py = r * (-0.5 + Math.random() * 0.75);
      if (tok.body.containsPoint({ x: px, y: py } as never)) { x = px; y = py; break; }
    }
    const L = r * 0.7, ex = x + Math.cos(a) * L, ey = y + Math.sin(a) * L;
    tok.stuck.moveTo(x, y).lineTo(ex, ey).stroke({ width: 3, color: 0x1e140c });
    tok.stuck.moveTo(x, y).lineTo(ex, ey).stroke({ width: 1.6, color: 0xe0cfa0 });
    tok.stuck.circle(x, y, 1.6).fill(0x8a1208);
    tok.stuck.poly([ex, ey, ex + Math.cos(a + 0.5) * 5, ey + Math.sin(a + 0.5) * 5, ex + Math.cos(a) * 2, ey + Math.sin(a) * 2]).fill(this.colors[u?.side === 1 ? 0 : 1]);
    tok.stuck.poly([ex, ey, ex + Math.cos(a - 0.5) * 5, ey + Math.sin(a - 0.5) * 5, ex + Math.cos(a) * 2, ey + Math.sin(a) * 2]).fill(this.colors[u?.side === 1 ? 0 : 1]);
  }

  /** A speech bubble over a warrior. Rate-limited so the field is not a shouting match. */
  private say(tok: Token, u: BUnit, moment: Parameters<typeof bark>[2] | 'pincushion', urgent = false): void {
    if (!prefs.barks) return;
    const now = performance.now();
    if (!urgent && now - this.lastBarkAt < 1400 / this.speed) return;
    this.lastBarkAt = now;
    const line = moment === 'pincushion' ? (sometimes(0.5) ? 'I\'m fine. Really.' : 'Stop! I\'m not a hedgehog!') : bark(u.type, this.races[u.side], moment);
    const text = new Text({ text: translate(line), style: { fontFamily: 'Georgia, serif', fontSize: Math.max(11, Math.round(this.cell * 0.2)), fontStyle: 'italic', fill: 0x2a1a0c, wordWrap: true, wordWrapWidth: this.cell * 2.6 } });
    const pad = 6, w = text.width + pad * 2, h = text.height + pad * 2;
    const box = new Container();
    const g = new Graphics();
    const W = BW * this.cell;
    // Keep the bubble on the field; the tail still points at the speaker.
    let bx = Math.max(2, Math.min(W - w - 2, tok.root.x - w / 2));
    const by = Math.max(2, tok.root.y - this.cell * 0.75 - h);
    g.roundRect(bx, by, w, h, 7).fill({ color: 0xfbf4e2, alpha: 0.96 }).stroke({ width: 1.5, color: 0x2a1a0c });
    const tx = Math.max(bx + 8, Math.min(bx + w - 8, tok.root.x));
    g.poly([tx - 5, by + h - 1, tx + 5, by + h - 1, tok.root.x, by + h + 9]).fill({ color: 0xfbf4e2, alpha: 0.96 });
    g.moveTo(tx - 5, by + h).lineTo(tok.root.x, by + h + 9).lineTo(tx + 5, by + h).stroke({ width: 1.5, color: 0x2a1a0c });
    text.position.set(bx + pad, by + pad);
    box.addChild(g, text);
    this.fx.addChild(box);
    box.alpha = 0;
    void this.tween(1900, (k) => { box.alpha = k < 0.08 ? k / 0.08 : k > 0.85 ? (1 - k) / 0.15 : 1; box.y = -Math.min(1, k * 6) * 3; }).then(() => box.destroy());
  }

  /** A warrior's last moment: they may get a word out; then a fall that fits the blow. */
  private async die(tok: Token, u: BUnit): Promise<void> {
    tok.busy = true;
    const gore = prefs.gore === 'full';
    const fall = u.side === 1 ? 1 : -1;
    const x0 = tok.root.x, y0 = tok.root.y;
    const z = this.center(u.x, u.y);
    const killer = this.lastActor !== null ? unitById(this.battle!, this.lastActor) : undefined;
    const killerTok = killer ? this.tokens.get(killer.id) : undefined;
    if (sometimes(0.18)) { this.say(tok, u, 'dying', true); await this.tween(700, () => {}); }
    const beheaded = gore && this.beheaded.has(u.id);
    const remains: Graphics[] = [];
    if (UNITS[u.type].magic) {
      // A wizard goes up in a puff of smoke, leaving only the hat.
      for (let i = 0; i < 3; i++) this.burst(x0, y0 - this.cell * 0.15, i % 2 ? 0xb07cff : 0xd8d0e8, 10);
      await this.tween(260, (k) => { tok.body.scale.set(1 + k * 0.3, 1 - k * 0.9); tok.root.alpha = 1 - k; });
      const hat = new Graphics().poly([-7, 0, 7, 0, 1, -16]).fill(0x4a3a8a).stroke({ width: 1, color: 0x1a1030 });
      hat.ellipse(0, 0, 10, 2.5).fill(0x4a3a8a).stroke({ width: 1, color: 0x1a1030 });
      hat.position.set(z.x, z.y + this.cell * 0.22);
      hat.rotation = fall * 0.3;
      this.bodies.addChild(hat);
    } else if (beheaded) {
      // Off comes the head, spinning away; the body stands a heartbeat, fountaining, then drops.
      const r = this.cell * 0.36 * 1.2;
      const head = new Graphics();
      head.circle(0, 0, r * 0.2).fill(0xe0b088).stroke({ width: 1.2, color: 0x2b1a0c });
      head.arc(0, -r * 0.02, r * 0.21, Math.PI, 0).fill(0x9aa0a8).stroke({ width: 1.2, color: 0x2b1a0c });
      head.circle(r * 0.06 * -fall, r * 0.03, 1.2).fill(0x1a1a1a);
      const hx = x0, hy = y0 - r * 0.65;
      head.position.set(hx, hy);
      this.fx.addChild(head);
      const vx = fall * this.cell * (0.7 + Math.random() * 0.4), up = this.cell * 0.6, land = y0 + this.cell * 0.25;
      sound.play('hit');
      void this.shake(4, 160);
      let trail = 0;
      const flight = this.tween(560, (k) => {
        head.position.set(hx + vx * k, hy - Math.sin(k * Math.PI) * up + k * (land - hy));
        head.rotation = fall * k * 9;
        if (k - trail > 0.06) { trail = k; this.spray(head.x, head.y, -fall, 2); }
      });
      // The fountain: three pulses from the neck.
      for (let p = 0; p < 3; p++) {
        for (let i = 0; i < 7; i++) {
          const d = new Graphics().circle(0, 0, 1.3 + Math.random() * 1.6).fill(i % 2 ? 0xb01810 : 0xd8302a);
          d.position.set(x0, hy);
          this.fx.addChild(d);
          const vx2 = (Math.random() - 0.5) * this.cell * 0.4, vy2 = -this.cell * (0.35 + Math.random() * 0.3);
          void this.tween(420, (k) => { d.position.set(x0 + vx2 * k, hy + vy2 * k + k * k * this.cell * 0.9); d.alpha = 1 - k * 0.5; }).then(() => d.destroy());
        }
        await this.tween(130, (k) => { tok.body.rotation = Math.sin(k * Math.PI) * 0.06 * fall; });
      }
      await flight;
      head.destroy();
      // The head stays where it rolled to.
      const rest = new Graphics();
      rest.circle(0, 0, r * 0.2).fill(shade(0xe0b088, -0.2)).stroke({ width: 1.2, color: 0x2b1a0c });
      rest.arc(0, -r * 0.02, r * 0.21, Math.PI, 0).fill(0x8a9098).stroke({ width: 1.2, color: 0x2b1a0c });
      rest.circle(0, r * 0.22, r * 0.12).fill({ color: 0x6a1208, alpha: 0.8 });
      rest.position.set(hx + vx, land - 2);
      rest.rotation = fall * 1.9;
      this.bodies.addChild(rest);
      remains.push(rest);
      this.bloodDecal(hx + vx, land - this.cell * 0.2, 6);
      await this.tween(260, (k) => { const e2 = k * k; tok.body.rotation = fall * e2 * 1.45; tok.root.y = y0 + e2 * this.cell * 0.12; });
      this.dust(tok.root.x, tok.root.y + this.cell * 0.2, 5);
      remains.push(this.decal('fallen', z.x, z.y, this.colors[u.side], { type: u.type, side: u.side, lady: u.lady }, true)!);
      await this.tween(140, (k) => { tok.root.alpha = 1 - k; });
    } else {
      // Topple backwards, or spin round and crumple, or be thrown back by a heavy blow.
      const style = Math.random();
      if (style < 0.4) {
        await this.tween(320, (k) => { const e2 = k * k; tok.body.rotation = fall * e2 * 1.45; tok.root.y = y0 + e2 * this.cell * 0.12; });
      } else if (style < 0.7) {
        await this.tween(380, (k) => { tok.body.rotation = fall * Math.sin(k * Math.PI * 1.5) * 0.4; tok.body.scale.set(1 - k * 0.15, 1 - k * 0.6); tok.root.y = y0 + k * this.cell * 0.12; });
      } else {
        const push = fall * this.cell * 0.35;
        await this.tween(340, (k) => { const e2 = 1 - (1 - k) ** 2; tok.root.x = x0 + push * e2; tok.root.y = y0 - Math.sin(k * Math.PI) * this.cell * 0.15 + k * this.cell * 0.1; tok.body.rotation = fall * k * 1.5; });
      }
      if (gore) this.bloodDecal(tok.root.x, tok.root.y, 8);
      this.dust(tok.root.x, tok.root.y + this.cell * 0.2, 4);
      remains.push(this.decal('fallen', tok.root.x, z.y, this.colors[u.side], { type: u.type, side: u.side, lady: u.lady })!);
      await this.tween(160, (k) => { tok.root.alpha = 1 - k; });
    }
    // A hero does not simply lie there: their gods, or worse, come for them.
    const fate = PASSING_OF[u.type];
    if (fate) {
      const spirit = new Graphics();
      const r = this.cell * 0.36 * 1.2 / (this.cell / 40);
      drawFigure(spirit, u.type, this.colors[u.side], r, u.side === 0 ? 1 : -1, 0, -r * 0.9, this.races[u.side], isLady(u));
      const y = z.y + this.cell * 0.22;
      await this.makeRoom(z.x, y);
      await passing(fate, {
        fx: this.fx, ground: this.bodies, cell: this.cell, x: z.x, y,
        // Ride out over the nearer edge, so that the arrival is seen in full.
        dir: u.x < BW / 2 ? -1 : 1,
        spirit, remains, sea: this.battle?.terrain === 'ocean',
        tween: (ms, step) => this.tween(ms, step), play: (s) => sound.play(s),
      });
      for (const g of remains) g.destroy();
      await this.slideTo(this.home());
    }
    // The killer boasts, now and then.
    if (killer && killerTok && killer.state !== 'dead' && sometimes(0.35)) this.say(killerTok, killer, 'kill');
  }

  // ─── Animation ─────────────────────────────────────────────────────────

  private tween(ms: number, step: (k: number) => void, ease: (k: number) => number = (k) => k): Promise<void> {
    const dur = ms / this.speed;
    return new Promise((resolve) => {
      const start = performance.now(), ticker = this.app.ticker;
      let over = false;
      const end = () => {
        if (over) return;
        over = true;
        ticker.remove(tick);
        this.running.delete(end);
        resolve();
      };
      const tick = () => {
        if (over) return;
        const k = Math.min(1, (performance.now() - start) / dur);
        // Whatever it moved may be gone by now. An error here would stop the ticker, and the battle with it, for good.
        try { step(ease(k)); } catch { return end(); }
        if (k >= 1) end();
      };
      this.running.add(end);
      ticker.add(tick);
      // If the picture has stopped although the page is being looked at, set it going again and do not wait for it.
      const watch = () => {
        if (over) return;
        if (document.hidden || performance.now() - start < dur + 1000) return void setTimeout(watch, 1000);
        this.wake();
        try { step(ease(1)); } catch { /* it is gone */ }
        end();
      };
      setTimeout(watch, dur + 1000);
    });
  }

  /** How to end each animation that is still playing. */
  private running = new Set<() => void>();

  /** The battle is over: nothing more is drawn until the next one. */
  rest(): void {
    if (this.ready) this.app.ticker.stop();
  }

  /** PixiJS stops for good when a frame throws: start it anew. */
  private wake(): void {
    this.app.ticker.stop();
    this.app.ticker.start();
  }

  private center(x: number, y: number) {
    return { x: x * this.cell + this.cell / 2, y: y * this.cell + this.cell / 2 };
  }

  private float(text: string, x: number, y: number, color: number, size = 1): void {
    const t = new Text({ text: translate(text), style: { fontFamily: 'Georgia, serif', fontSize: Math.round(this.cell * 0.32 * size), fontWeight: 'bold', fill: color, stroke: { color: 0x000000, width: 3 } } });
    t.anchor.set(0.5);
    x += (Math.random() - 0.5) * this.cell * 0.35;
    y -= Math.random() * this.cell * 0.15;
    t.position.set(x, y - this.cell * 0.3);
    this.fx.addChild(t);
    // Pops in a little too big, settles, then drifts up and fades.
    void this.tween(760, (k) => {
      t.y = y - this.cell * (0.3 + 0.42 * k);
      t.scale.set(k < 0.15 ? 0.6 + (k / 0.15) * 0.65 : 1.25 - Math.min(1, (k - 0.15) / 0.2) * 0.25);
      t.alpha = k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4;
    }).then(() => t.destroy());
  }

  private async projectile(from: BUnit, to: BUnit, color: number, size: number, arrow = false): Promise<void> {
    const a = this.center(from.x, from.y), z = this.center(to.x, to.y);
    const p = new Graphics();
    if (arrow) {
      // A shaft with a head and fletching, turned along its flight.
      p.moveTo(-12, 0).lineTo(9, 0).stroke({ width: 1.8, color: 0x6b4423 });
      p.poly([9, -3, 15, 0, 9, 3]).fill(0xd8dde2).stroke({ width: 0.8, color: 0x2a2a2a });
      p.poly([-12, 0, -16, -4, -9, -1]).fill(color);
      p.poly([-12, 0, -16, 4, -9, 1]).fill(color);
    } else {
      p.circle(0, 0, size * 1.9).fill({ color, alpha: 0.25 });
      p.circle(0, 0, size).fill(color);
      p.circle(-size * 0.3, -size * 0.3, size * 0.45).fill({ color: 0xffffff, alpha: 0.8 });
    }
    this.fx.addChild(p);
    const arc = this.cell * (arrow ? 0.6 : 0.4);
    const at = (k: number) => ({ x: a.x + (z.x - a.x) * k, y: a.y + (z.y - a.y) * k - Math.sin(k * Math.PI) * arc });
    let lastTrail = 0;
    await this.tween(arrow ? 300 : 340, (k) => {
      const q = at(k), q2 = at(Math.min(1, k + 0.02));
      p.position.set(q.x, q.y);
      p.rotation = Math.atan2(q2.y - q.y, q2.x - q.x);
      if (!arrow && k - lastTrail > 0.05) {
        lastTrail = k;
        const m = new Graphics().circle(0, 0, size * 0.7).fill({ color, alpha: 0.6 });
        m.position.set(q.x, q.y);
        this.fx.addChildAt(m, 0);
        void this.tween(300, (j) => { m.alpha = 0.6 * (1 - j); m.scale.set(1 - j * 0.7); }).then(() => m.destroy());
      }
    });
    p.destroy();
    if (!arrow) this.burst(z.x, z.y, color, 10);
  }

  /** Animate a list of events, using positions from the battle state where needed. */
  async play(b: Battle, events: BattleEvent[]): Promise<void> {
    for (let ei = 0; ei < events.length; ei++) {
      const e = events[ei];
      const tok = 'id' in e ? this.tokens.get(e.id) : undefined;
      const u = 'id' in e ? unitById(b, e.id) : undefined;
      switch (e.t) {
        case 'move': {
          if (!tok) break;
          // A walk of several squares is one smooth march along a curve, not a hop per square.
          const pts = [{ x: tok.root.x, y: tok.root.y }, this.center(e.x, e.y)];
          while (events[ei + 1]?.t === 'move' && (events[ei + 1] as typeof e).id === e.id) {
            const n = events[++ei] as typeof e;
            pts.push(this.center(n.x, n.y));
          }
          const steps = pts.length - 1;
          // Onto the wall or down from it, where there is no gateway: a leap, not a walk through the stones.
          const wx = this.battle?.wallX ?? null;
          const onWall = (p: { x: number; y: number }) => wx !== null && Math.abs(p.x - this.center(wx, 0).x) < this.cell * 0.3 && !b.gates.some((y) => Math.abs(this.center(wx, y).y - p.y) < this.cell * 0.3);
          const leap = pts.some(onWall) ? this.cell * 0.42 : 0;
          const face = u?.side === 1 ? -1 : 1, dx = Math.sign(pts[steps].x - pts[0].x);
          // Turn round to walk away from the foe, and back again after.
          const flip = dx !== 0 && dx !== face ? -1 : 1;
          tok.busy = true;
          // Gather (a small crouch), march with a stride per square, then settle.
          await this.tween(90, (k) => tok.body.scale.set(flip * (1 + 0.06 * k), 1 - 0.07 * k), easeInOut);
          this.dust(pts[0].x, pts[0].y + this.cell * 0.3, 3);
          let lastStep = 0;
          await this.tween(230 + 200 * steps, (k) => {
            const m = easeInOut(k);
            const p = catmull(pts, m);
            tok.root.position.set(p.x, p.y);
            const ph = m * steps;
            const stride = Math.sin(ph * Math.PI);
            const air = Math.abs(stride);
            tok.body.y = tok.foot - air * this.cell * 0.08 - air * leap;
            tok.body.rotation = (dx || face) * 0.06 * Math.sin(k * Math.PI) + stride * 0.06;
            const crouch = 0.07 * (1 - Math.min(1, k * 4));
            tok.body.scale.set(flip * (1 + crouch - air * 0.03), 1 - crouch + air * 0.05);
            if (Math.floor(ph) > lastStep && Math.floor(ph) < steps) { lastStep = Math.floor(ph); this.dust(p.x, p.y + this.cell * 0.3, 1); }
          });
          const to = pts[steps];
          tok.root.position.set(to.x, to.y);
          this.dust(to.x, to.y + this.cell * 0.3, 2);
          await this.tween(140, (k) => {
            const q = easeOut(k);
            tok.body.y = tok.foot;
            tok.body.rotation = 0;
            // Land with a squash that springs back.
            const sq = Math.sin(q * Math.PI) * 0.08;
            tok.body.scale.set(flip * (1 + sq) + (1 - flip) * q, 1 - sq);
          });
          tok.body.scale.set(1);
          tok.busy = false;
          break;
        }
        case 'melee': {
          this.lastShotAt = null;
          this.lastBlow = null;
          const tgt = unitById(b, e.target);
          if (!tok || !tgt) break;
          const home = { x: tok.root.x, y: tok.root.y }, z = this.center(tgt.x, tgt.y);
          const dir = z.x >= home.x ? 1 : -1;
          tok.busy = true;
          this.lastActor = e.id;
          // Wind up (crouch and lean back), lunge stretched out, strike, a heartbeat's pause on the
          // blow, and step back.
          await this.tween(170, (k) => {
            tok.body.rotation = -dir * 0.26 * k;
            tok.body.scale.set(1 + 0.07 * k, 1 - 0.09 * k);
            tok.root.position.set(home.x - (z.x - home.x) * 0.08 * k, home.y - (z.y - home.y) * 0.08 * k);
          }, easeInOutSine);
          sound.play('clash');
          await this.tween(95, (k) => {
            tok.body.rotation = -dir * 0.26 + dir * 0.56 * k;
            tok.body.scale.set(1 + 0.07 - 0.15 * k, 1 - 0.09 + 0.16 * k);
            tok.root.position.set(home.x + (z.x - home.x) * (-0.08 + 0.53 * k), home.y + (z.y - home.y) * (-0.08 + 0.53 * k));
          }, easeIn);
          this.slash(z.x, z.y, dir);
          this.impact(z.x - dir * this.cell * 0.12, z.y - this.cell * 0.1);
          // A heartbeat's pause on the blow, springing back from the stretch.
          await this.tween(70, (k) => tok.body.scale.set(0.92 + 0.08 * k, 1.07 - 0.07 * k), easeOut);
          tok.body.scale.set(1);
          this.lastBlow = { x: (home.x + z.x) / 2 + (z.x - home.x) * 0.3, y: (home.y + z.y) / 2 - this.cell * 0.1, dir };
          if (u && ['berserker', 'troll', 'wyrm', 'dwarf', 'giant', 'bear', 'kraken', 'ogre', 'fireGiant', 'frostGiant', 'drake'].includes(u.type)) void this.shake(3, 140);
          await this.tween(220, (k) => { tok.body.rotation = dir * 0.28 * (1 - k); tok.root.position.set(home.x + (z.x - home.x) * 0.45 * (1 - k), home.y + (z.y - home.y) * 0.45 * (1 - k)); }, easeInOut);
          tok.root.position.set(home.x, home.y);
          tok.body.rotation = 0;
          tok.busy = false;
          break;
        }
        case 'shoot': {
          const tgt = unitById(b, e.target);
          this.lastShotAt = tgt ? { x: tgt.x, y: tgt.y } : null;
          this.lastActor = e.id;
          this.lastShotMagic = !!u && !!UNITS[u.type].magic;
          if (u && tgt && UNITS[u.type].magic) {
            // A wizard: the staff flares, and a bolt of witch-fire curls to its mark.
            sound.play('spell');
            this.lastBlow = null;
            const z = this.center(u.x, u.y);
            this.burst(z.x + (u.side === 0 ? 1 : -1) * this.cell * 0.15, z.y - this.cell * 0.45, 0xd8b8ff, 8);
            await this.projectile(u, tgt, 0xb07cff, 6);
          } else if (u && tgt) {
            sound.play('arrow');
            if (tok) {
              // Draw: lean back with the string, hold, loose with a little kick.
              const face = u.side === 0 ? 1 : -1;
              tok.busy = true;
              await this.tween(150, (k) => { tok.body.rotation = -face * 0.14 * k; tok.body.scale.set(1 - 0.07 * k, 1 + 0.05 * k); });
              await this.tween(40, () => {});
              void this.tween(140, (k) => { tok.body.rotation = -face * 0.14 * (1 - k) + face * 0.05 * Math.sin(k * Math.PI); tok.body.scale.set(1 - 0.07 * (1 - k), 1 + 0.05 * (1 - k)); })
                .then(() => { tok.body.rotation = 0; tok.body.scale.set(1); tok.busy = false; });
            }
            this.lastBlow = null;
            const decoys = [0, 1].map((i) => {
              const off = { ...tgt, x: tgt.x + (Math.random() - 0.5) * 0.9, y: tgt.y + (i ? 0.35 : -0.35) };
              return this.tween(70 + i * 70, () => {}).then(() => this.projectile(u, off, this.colors[u.side], 3, true)).then(() => this.decal('arrow', this.center(off.x, off.y).x, this.center(off.x, off.y).y));
            });
            await Promise.all([this.projectile(u, tgt, this.colors[u.side], 3, true), ...decoys]);
          }
          break;
        }
        case 'spell': {
          const tgt = unitById(b, e.target);
          const color = e.spell === 'fireball' ? 0x9fd4ff : e.spell === 'heal' ? 0x7ee07e : e.spell === 'bind' ? 0xbfe8ff : 0xb07cff;
          if (e.spell === 'summon') { sound.play('spell'); if (tok) this.burst(tok.root.x, tok.root.y - this.cell * 0.3, 0xffd34d, 16); }
          else if (u && tgt) { sound.play(e.spell === 'heal' ? 'heal' : 'spell'); await this.projectile(u, tgt, color, 7); }
          break;
        }
        case 'hit':
          if (tok) {
            sound.play('hit');
            const gore = prefs.gore === 'full';
            const big = e.dmg >= 2;
            this.float(big ? `-${e.dmg}!` : `-${e.dmg}`, tok.root.x, tok.root.y, big ? 0xff4a3a : 0xff7a6a, big ? 1.35 : 1);
            const away = u ? (u.side === 1 ? 1 : -1) : 1;
            this.spray(tok.root.x, tok.root.y - this.cell * 0.15, away, Math.round((6 + e.dmg * 2) * (gore ? 1.6 : 0.4)));
            if (gore) {
              this.bloodDecal(tok.root.x, tok.root.y, 3 + e.dmg * 2);
              if (big || sometimes(0.25)) this.chunks(tok.root.x, tok.root.y - this.cell * 0.1, away, big ? 3 : 1);
            } else this.bloodDecal(tok.root.x, tok.root.y, 1);
            // An arrow that found its mark stays in it.
            if (this.lastShotAt && !this.lastShotMagic && this.lastBlow === null) this.stickArrow(tok, u);
            if (big) void this.shake(5, 160);
            const hx = tok.root.x;
            tok.busy = true;
            // Flinch: a white flash, then red; knocked back, and a wobble as they find their feet.
            await this.tween(300, (k) => {
              tok.body.tint = k < 0.12 ? 0xffffff : k < 0.5 ? 0xff5040 : 0xffffff;
              tok.body.alpha = k < 0.12 ? 0.6 : 1;
              // Knocked back fast, then eased home.
              const kb = k < 0.25 ? easeOut(k / 0.25) : 1 - easeInOut((k - 0.25) / 0.75);
              tok.root.x = hx + away * kb * this.cell * (big ? 0.18 : 0.11) + Math.sin(k * Math.PI * 6) * (1 - k) * this.cell * 0.03;
              tok.body.rotation = away * kb * 0.18 + Math.sin(k * Math.PI * 3) * (1 - k) * 0.08;
              tok.body.scale.set(1 + kb * 0.06, 1 - kb * 0.08);
            });
            tok.root.x = hx;
            tok.body.rotation = 0;
            tok.body.scale.set(1);
            tok.body.alpha = 1;
            tok.busy = false;
            tok.body.tint = 0xffffff;
            if (u) {
              this.drawToken(tok, u, u.id === b.activeId, false);
              if (u.hp > 0 && sometimes(tok.arrows >= 3 ? 0.5 : 0.22)) this.say(tok, u, tok.arrows >= 3 ? 'pincushion' : 'hurt');
            }
          }
          break;
        case 'miss':
          if (tok && this.lastBlow) { this.sparks(this.lastBlow.x, this.lastBlow.y, this.lastBlow.dir); sound.play('clash'); }
          if (tok) this.float(this.lastBlow ? 'parried' : 'miss', tok.root.x, tok.root.y, 0xdddddd);
          if (tok && this.lastShotAt) this.decal('arrow', tok.root.x, tok.root.y);
          if (tok && u && sometimes(0.15)) this.say(tok, u, 'miss');
          await this.tween(60, () => {});
          break;
        case 'bound':
          if (tok && u) { this.float('bound!', tok.root.x, tok.root.y, 0xbfe8ff); this.burst(tok.root.x, tok.root.y + this.cell * 0.2, 0xd8f2ff, 12); this.drawToken(tok, u, false, false); }
          break;
        case 'arrive': {
          // Down out of the sky.
          if (!u) break;
          const nt = this.makeToken(u);
          this.drawToken(nt, u, false, false);
          const y1 = nt.root.y;
          await this.tween(480, (k) => { if (!e.dark) nt.root.y = y1 - this.cell * 3 * (1 - k); nt.root.alpha = Math.min(1, k * 2); }, easeOut);
          nt.root.y = y1;
          sound.play('hit');
          this.burst(nt.root.x, y1 + this.cell * 0.25, 0xd8c8a0, 14);
          break;
        }
        case 'heal':
          if (tok) { this.float('+', tok.root.x, tok.root.y, 0x7ee07e); this.burst(tok.root.x, tok.root.y, 0x9ff0a0, 10); }
          break;
        case 'die':
          sound.play(u && WILD.has(u.type) ? 'beast' : 'death');
          if (tok && u) await this.die(tok, u);
          else if (u) { const z = this.center(u.x, u.y); this.decal('fallen', z.x, z.y, this.colors[u.side], { type: u.type, side: u.side, lady: u.lady }); }
          break;
        case 'flee':
          if (tok && u && sometimes(0.6)) this.say(tok, u, 'flee', true);
          if (tok) {
            const x0 = tok.root.x;
            const dir = u?.side === 1 ? 1 : -1;
            tok.busy = true;
            tok.body.scale.x = dir;
            await this.tween(420, (k) => {
              tok.root.x = x0 + dir * this.cell * 1.4 * k;
              tok.body.y = tok.foot - Math.abs(Math.sin(k * Math.PI * 4)) * this.cell * 0.1;
              tok.root.alpha = 1 - k;
            });
          }
          break;
        case 'bash': {
          if (!tok || this.battle?.wallX == null) break;
          if (u && sometimes(0.2)) this.say(tok, u, 'bash');
          const home = { x: tok.root.x, y: tok.root.y }, z = this.center(this.battle.wallX, e.y);
          tok.busy = true;
          await this.tween(140, (k) => { tok.body.rotation = -0.3 * k; tok.root.position.set(home.x - (z.x - home.x) * 0.08 * k, home.y - (z.y - home.y) * 0.08 * k); });
          sound.play('hit');
          await this.tween(90, (k) => { tok.body.rotation = -0.3 + 0.7 * k; tok.root.position.set(home.x + (z.x - home.x) * 0.4 * k, home.y + (z.y - home.y) * 0.4 * k); });
          this.splinters(z.x - this.cell * 0.1, z.y, 7);
          await this.shake(4, 160);
          await this.tween(140, (k) => { tok.body.rotation = 0.4 * (1 - k); tok.root.position.set(home.x + (z.x - home.x) * 0.4 * (1 - k), home.y + (z.y - home.y) * 0.4 * (1 - k)); });
          tok.root.position.set(home.x, home.y);
          tok.body.rotation = 0;
          tok.busy = false;
          break;
        }
        case 'gate':
          if (this.battle) this.drawWall(this.battle);
          break;
        case 'breach': {
          if (!this.battle || this.battle.wallX === null) break;
          const z = this.center(this.battle.wallX, e.y);
          sound.play('build');
          this.drawWall(this.battle);
          this.splinters(z.x, z.y, 18);
          this.dust(z.x, z.y + this.cell * 0.2, 8);
          this.float('The gate breaks!', z.x, z.y, 0xffc070);
          await this.shake(9, 380);
          break;
        }
        case 'retreat': {
          sound.play('horn');
          this.float('Retreat!', (e.side === 0 ? 2 : BW - 2) * this.cell, this.cell * 0.9, 0xffd0a0, 1.3);
          await this.tween(450, () => {});
          break;
        }
        case 'ladder': {
          // A ladder against the wall that stays there: a way over for both sides from now on.
          if (this.battle?.wallX == null) break;
          this.drawLadder(this.battle.wallX, e.y);
          sound.play('hit');
          this.float('a ladder!', this.center(this.battle.wallX, e.y).x, this.center(this.battle.wallX, e.y).y - this.cell * 0.4, 0xffe0a0);
          break;
        }
        case 'sally': {
          sound.play('horn');
          const b2 = this.battle;
          const shouter = b2 && b2.units.find((x) => x.side === 1 && x.state !== 'dead' && x.state !== 'fled');
          if (shouter && this.tokens.get(shouter.id)) this.say(this.tokens.get(shouter.id)!, shouter, 'sally', true);
          if (b2?.wallX != null) this.float(b2.gated ? 'The gates open: they sally out!' : 'They charge out of the gateways!', this.center(b2.wallX, 0).x, this.cell * 0.9, 0xffe0a0);
          await this.tween(500, () => {});
          break;
        }
        case 'round':
          break;
      }
    }
  }
}

// ─── Easing ──────────────────────────────────────────────────────────────

/** Those who do not cry out like people. */
const WILD: ReadonlySet<string> = new Set(['wolf', 'wyrm', 'serpent', 'spider', 'bear', 'kraken', 'drake', 'troll', 'ogre', 'giant']);
const easeInOut = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
const easeOut = (k: number) => 1 - (1 - k) ** 3;
const easeIn = (k: number) => k * k * k;
const easeInOutSine = (k: number) => -(Math.cos(Math.PI * k) - 1) / 2;

/** A point at t (0..1, by segment count) along a Catmull-Rom curve through the points. */
function catmull(pts: { x: number; y: number }[], t: number): { x: number; y: number } {
  const n = pts.length - 1;
  if (n <= 0) return pts[0];
  const f = Math.min(n - 1e-6, Math.max(0, t * n));
  const i = Math.floor(f), u = f - i;
  const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n, i + 2)];
  const c = (a: number, b: number, c2: number, d: number) =>
    0.5 * (2 * b + (-a + c2) * u + (2 * a - 5 * b + 4 * c2 - d) * u * u + (-a + 3 * b - 3 * c2 + d) * u * u * u);
  return { x: c(p0.x, p1.x, p2.x, p3.x), y: c(p0.y, p1.y, p2.y, p3.y) };
}

// Draws a tactical battle and animates its events. Reads the Battle, never changes it.

import { Application, Container, Graphics, Text } from 'pixi.js';
import { BH, BW, type Battle, type BattleEvent, type BUnit, unitById } from '../core/battle';
import { tileHash } from '../core/rng';
import { TERRAIN } from '../data/terrain';
import { drawFigure } from './figures';
import { sound } from '../audio/sound';

export interface Highlights {
  moves: { x: number; y: number }[];
  melee: number[];
  shoot: number[];
  spell: number[];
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
}

function shade(color: number, amt: number): number {
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(c * (1 + amt))));
  return (f((color >> 16) & 255) << 16) | (f((color >> 8) & 255) << 8) | f(color & 255);
}

export class BattleView {
  readonly app = new Application();
  private field = new Container();
  private ground = new Graphics();
  private hl = new Graphics();
  private tokensLayer = new Container();
  private fx = new Container();
  private tokens = new Map<number, Token>();
  private cell = 56;
  private colors: [number, number] = [0x3d7fe0, 0xd8d2c4];
  private ready = false;
  private battle: Battle | null = null;
  /** Animation speed multiplier (higher = faster). */
  speed = 1;

  onCell: (x: number, y: number) => void = () => {};
  onHoverCell: (x: number, y: number) => void = () => {};

  async init(parent: HTMLElement): Promise<void> {
    if (this.ready) return;
    await this.app.init({ resizeTo: parent, backgroundAlpha: 0, antialias: true, resolution: window.devicePixelRatio || 1, autoDensity: true });
    parent.appendChild(this.app.canvas);
    this.field.addChild(this.ground, this.hl, this.tokensLayer, this.fx);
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
      if (c && e.button === 0) this.onCell(c.x, c.y);
    });
    canvas.addEventListener('pointermove', (e) => {
      const c = cellAt(e);
      if (c) this.onHoverCell(c.x, c.y);
    });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    this.app.ticker.add(() => this.pulse());
    window.addEventListener('resize', () => this.battle && this.layout(this.battle));
    this.ready = true;
  }

  /** Start showing a battle. colors: [attacker, defender]. */
  show(b: Battle, colors: [number, number]): void {
    this.battle = b;
    this.colors = colors;
    for (const t of this.tokens.values()) t.root.destroy({ children: true });
    this.tokens.clear();
    this.fx.removeChildren().forEach((c) => c.destroy());
    this.layout(b);
  }

  private layout(b: Battle): void {
    const w = this.app.screen.width, h = this.app.screen.height;
    this.cell = Math.floor(Math.min((w - 40) / BW, (h - 40) / BH, 84));
    this.field.position.set(Math.floor((w - this.cell * BW) / 2), Math.floor((h - this.cell * BH) / 2));
    this.drawGround(b);
    this.sync(b);
  }

  private drawGround(b: Battle): void {
    const g = this.ground, c = this.cell;
    g.clear();
    const base = TERRAIN[b.terrain].color;
    for (let y = 0; y < BH; y++)
      for (let x = 0; x < BW; x++) {
        const v = (tileHash(x, y, 7) - 0.5) * 0.12 + ((x + y) % 2 ? 0.03 : -0.03);
        g.rect(x * c, y * c, c, c).fill(shade(base, v));
      }
    // Deployment zones, faintly tinted.
    g.rect(0, 0, c * 2, c * BH).fill({ color: this.colors[0], alpha: 0.08 });
    g.rect(c * 9, 0, c * 3, c * BH).fill({ color: this.colors[1], alpha: 0.08 });
    for (let x = 0; x <= BW; x++) g.moveTo(x * c, 0).lineTo(x * c, BH * c);
    for (let y = 0; y <= BH; y++) g.moveTo(0, y * c).lineTo(BW * c, y * c);
    g.stroke({ width: 1, color: 0x000000, alpha: 0.12 });

    for (const i of b.obstacles) {
      const x = (i % BW) * c + c / 2, y = Math.floor(i / BW) * c + c / 2;
      if (b.terrain === 'forest') {
        g.rect(x - 2, y + c * 0.12, 4, c * 0.18).fill(0x4a3520);
        g.poly([x, y - c * 0.38, x - c * 0.26, y + c * 0.16, x + c * 0.26, y + c * 0.16]).fill(0x2d5a2b);
        g.poly([x, y - c * 0.42, x - c * 0.18, y - c * 0.08, x + c * 0.18, y - c * 0.08]).fill(0x3a6e36);
      } else {
        g.ellipse(x, y + c * 0.08, c * 0.3, c * 0.22).fill(0x77736d).stroke({ width: 2, color: 0x4b4844 });
        g.ellipse(x - c * 0.06, y, c * 0.14, c * 0.08).fill({ color: 0xffffff, alpha: b.terrain === 'tundra' || b.terrain === 'mountains' ? 0.7 : 0.15 });
      }
    }

    if (b.wallX !== null) {
      const stone = b.wall >= 0.3;
      const wx = b.wallX * c + c * 0.82;
      for (let y = 0; y < BH; y++) {
        if (b.gates.includes(y)) {
          // An open gate: two posts and a lintel, swung-open doors.
          const top = y * c + 2, bot = y * c + c - 2;
          g.rect(wx - c * 0.12, top, c * 0.24, c * 0.12).fill(stone ? 0x8c8478 : 0x7a5634).stroke({ width: 1, color: 0x3d2a17 });
          g.rect(wx - c * 0.12, bot - c * 0.12, c * 0.24, c * 0.12).fill(stone ? 0x8c8478 : 0x7a5634).stroke({ width: 1, color: 0x3d2a17 });
          g.poly([wx - c * 0.06, top + c * 0.12, wx - c * 0.32, top + c * 0.02, wx - c * 0.32, top + c * 0.3, wx - c * 0.06, top + c * 0.32]).fill(0x5d3a20).stroke({ width: 1, color: 0x2b1a0c });
          g.poly([wx - c * 0.06, bot - c * 0.12, wx - c * 0.32, bot - c * 0.02, wx - c * 0.32, bot - c * 0.3, wx - c * 0.06, bot - c * 0.32]).fill(0x5d3a20).stroke({ width: 1, color: 0x2b1a0c });
          continue;
        }
        if (stone) {
          g.rect(wx - c * 0.1, y * c + 2, c * 0.2, c - 4).fill(0x8c8478).stroke({ width: 1.5, color: 0x4f4a43 });
          g.moveTo(wx - c * 0.1, y * c + c / 2).lineTo(wx + c * 0.1, y * c + c / 2).stroke({ width: 1, color: 0x4f4a43 });
        } else {
          for (let k = 0; k < 3; k++) {
            const py = y * c + (k + 0.5) * (c / 3);
            g.roundRect(wx - c * 0.08, py - c * 0.15, c * 0.16, c * 0.3, 3).fill(0x7a5634).stroke({ width: 1, color: 0x3d2a17 });
          }
        }
      }
    }
  }

  private makeToken(u: BUnit): Token {
    const root = new Container();
    const body = new Graphics();
    const hpBar = new Graphics();
    root.addChild(body, hpBar);
    this.tokensLayer.addChild(root);
    const foot = this.cell * 0.36 * 0.75;
    body.pivot.set(0, foot);
    body.y = foot;
    const t: Token = { root, body, hpBar, foot };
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
    drawFigure(t.body, u.type, done ? shade(color, -0.35) : color, r * 1.2, dir, 0, -r * 0.12);
    t.body.alpha = done ? 0.75 : 1;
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
    mark(h.melee, 0xe05a4a);
    mark(h.shoot, 0xe8c46a);
    mark(h.spell, 0xb07cff);
    if (hover) g.rect(hover.x * c + 1, hover.y * c + 1, c - 2, c - 2).stroke({ width: 1.5, color: 0xffffff, alpha: 0.5 });
  }

  private pulse(): void {
    const b = this.battle;
    if (!b) return;
    const now = performance.now();
    // Everyone breathes a little, out of step with each other.
    for (const [id, t] of this.tokens) {
      if (t.busy) continue;
      const k = Math.sin(now / 700 + id * 1.9);
      t.body.scale.set(1 - k * 0.012, 1 + k * 0.025);
    }
    if (b.activeId === null) return;
    const t = this.tokens.get(b.activeId);
    if (t) t.body.alpha = 0.8 + 0.2 * Math.sin(now / 160);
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

  // ─── Animation ─────────────────────────────────────────────────────────

  private tween(ms: number, step: (k: number) => void): Promise<void> {
    const dur = ms / this.speed;
    return new Promise((resolve) => {
      const start = performance.now();
      const tick = () => {
        const k = Math.min(1, (performance.now() - start) / dur);
        step(k);
        if (k >= 1) { this.app.ticker.remove(tick); resolve(); }
      };
      this.app.ticker.add(tick);
    });
  }

  private center(x: number, y: number) {
    return { x: x * this.cell + this.cell / 2, y: y * this.cell + this.cell / 2 };
  }

  private float(text: string, x: number, y: number, color: number): void {
    const t = new Text({ text, style: { fontFamily: 'Georgia, serif', fontSize: Math.round(this.cell * 0.32), fontWeight: 'bold', fill: color, stroke: { color: 0x000000, width: 3 } } });
    t.anchor.set(0.5);
    t.position.set(x, y - this.cell * 0.3);
    this.fx.addChild(t);
    void this.tween(700, (k) => {
      t.y = y - this.cell * (0.3 + 0.4 * k);
      t.alpha = 1 - k;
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
    for (const e of events) {
      const tok = 'id' in e ? this.tokens.get(e.id) : undefined;
      const u = 'id' in e ? unitById(b, e.id) : undefined;
      switch (e.t) {
        case 'move': {
          if (!tok) break;
          const from = { x: tok.root.x, y: tok.root.y }, to = this.center(e.x, e.y);
          tok.busy = true;
          this.dust(from.x, from.y + this.cell * 0.3, 3);
          await this.tween(240, (k) => {
            const m = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
            tok.root.position.set(from.x + (to.x - from.x) * m, from.y + (to.y - from.y) * m);
            // Two strides: a hop and a lean with each.
            tok.body.y = tok.foot - Math.abs(Math.sin(k * Math.PI * 2)) * this.cell * 0.1;
            tok.body.rotation = Math.sin(k * Math.PI * 2) * 0.1;
            tok.body.scale.set(1);
          });
          tok.body.y = tok.foot;
          tok.body.rotation = 0;
          tok.busy = false;
          this.dust(to.x, to.y + this.cell * 0.3, 2);
          break;
        }
        case 'melee': {
          const tgt = unitById(b, e.target);
          if (!tok || !tgt) break;
          const home = { x: tok.root.x, y: tok.root.y }, z = this.center(tgt.x, tgt.y);
          const dir = z.x >= home.x ? 1 : -1;
          tok.busy = true;
          // Wind up (lean back), lunge, strike, and step back.
          await this.tween(120, (k) => { tok.body.rotation = -dir * 0.22 * k; tok.root.position.set(home.x - (z.x - home.x) * 0.06 * k, home.y - (z.y - home.y) * 0.06 * k); });
          sound.play('clash');
          await this.tween(90, (k) => { tok.body.rotation = -dir * 0.22 + dir * 0.5 * k; tok.root.position.set(home.x + (z.x - home.x) * 0.42 * k, home.y + (z.y - home.y) * 0.42 * k); });
          this.slash(z.x, z.y, dir);
          this.burst((home.x + z.x) / 2 + (z.x - home.x) * 0.3, (home.y + z.y) / 2, 0xffe08a, 6);
          await this.tween(150, (k) => { tok.body.rotation = dir * 0.28 * (1 - k); tok.root.position.set(home.x + (z.x - home.x) * 0.42 * (1 - k), home.y + (z.y - home.y) * 0.42 * (1 - k)); });
          tok.root.position.set(home.x, home.y);
          tok.body.rotation = 0;
          tok.busy = false;
          break;
        }
        case 'shoot': {
          const tgt = unitById(b, e.target);
          if (u && tgt) {
            sound.play('arrow');
            if (tok) { tok.busy = true; await this.tween(90, (k) => { tok.body.scale.set(1 - 0.08 * k, 1 + 0.04 * k); }); tok.body.scale.set(1); tok.busy = false; }
            await this.projectile(u, tgt, this.colors[u.side], 3, true);
          }
          break;
        }
        case 'spell': {
          const tgt = unitById(b, e.target);
          const color = e.spell === 'fireball' ? 0x9fd4ff : e.spell === 'heal' ? 0x7ee07e : 0xb07cff;
          if (u && tgt) { sound.play(e.spell === 'heal' ? 'heal' : 'spell'); await this.projectile(u, tgt, color, 7); }
          break;
        }
        case 'hit':
          if (tok) {
            sound.play('hit');
            this.float(`-${e.dmg}`, tok.root.x, tok.root.y, 0xff7a6a);
            this.burst(tok.root.x, tok.root.y - this.cell * 0.1, 0xc0302a, 5);
            const hx = tok.root.x;
            tok.busy = true;
            // Flinch: a red flash and a shake.
            await this.tween(200, (k) => {
              tok.body.tint = k < 0.45 ? 0xff6050 : 0xffffff;
              tok.root.x = hx + Math.sin(k * Math.PI * 6) * (1 - k) * this.cell * 0.07;
              tok.body.rotation = Math.sin(k * Math.PI * 3) * (1 - k) * 0.12;
            });
            tok.root.x = hx;
            tok.body.rotation = 0;
            tok.busy = false;
            tok.body.tint = 0xffffff;
            if (u) this.drawToken(tok, u, u.id === b.activeId, false);
          }
          break;
        case 'miss':
          if (tok) this.float('miss', tok.root.x, tok.root.y, 0xdddddd);
          await this.tween(60, () => {});
          break;
        case 'heal':
          if (tok) { this.float('+', tok.root.x, tok.root.y, 0x7ee07e); this.burst(tok.root.x, tok.root.y, 0x9ff0a0, 10); }
          break;
        case 'die':
          sound.play('death');
          if (tok) {
            tok.busy = true;
            const fall = u?.side === 1 ? 1 : -1;
            const y0 = tok.root.y;
            // Topple over backwards, then fade into the ground.
            await this.tween(300, (k) => { const e2 = k * k; tok.body.rotation = fall * e2 * 1.45; tok.root.y = y0 + e2 * this.cell * 0.12; });
            this.dust(tok.root.x, tok.root.y + this.cell * 0.2, 4);
            await this.tween(260, (k) => { tok.root.alpha = 1 - k; });
          }
          break;
        case 'flee':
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
        case 'round':
          break;
      }
    }
  }
}

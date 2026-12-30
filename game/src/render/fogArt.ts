// Unexplored lands are shown as an old chart drawn by people who had never been there:
// coastlines roughly where they are, but bent and wrong, islands that do not exist,
// rhumb lines, beasts of the sagas, wind heads, towns that are only rumour, names cut in runes.
// The chart is drawn once per game; only the mask of what is unexplored changes.

import { Container, Graphics, Sprite, Text, Texture, type Renderer } from 'pixi.js';
import { Baked, type Box } from './baked';
import { idx, inBounds } from '../core/grid';
import { activeMod } from '../core/mods';
import { lang, translate } from '../i18n/i18n';
import { makeRng, tileHash } from '../core/rng';
import type { GameState } from '../core/types';
import { mix, smoothNoise, TILE } from './terrainArt';
import { carve, dragon, floes, giant, GREEN, hall, INK, ink, knotBorder, maelstrom, mermaid, PAPER, quarterRune, RED, runestone, stoneShip, stronghold, trolls, wolf, worldTree } from './chartArt';
import { CHART, type Beast } from './chartWords';

const SEA = 0xa9bfae;

export class FogArt {
  readonly root = new Container();
  readonly chart: Baked;
  private labels: Container[] = [];
  private explored: number[] = [];
  private wide = 0;
  private high = 0;
  private maskG = new Graphics();
  private edgeG = new Graphics();
  /** The dusky veil over land explored but out of sight: one pixel per tile, smoothed as it is scaled up. */
  private veil = new Sprite();
  private chartFor = '';
  private key = '';

  constructor(renderer: () => Renderer) {
    this.chart = new Baked(renderer);
    this.chart.mask = this.maskG;
    this.root.addChild(this.veil, this.chart, this.maskG, this.edgeG);
  }

  /** Is there a tile in this box, in map pixels, that the viewer has (or has not) explored? */
  holds(b: Box, seen: boolean): boolean {
    const x1 = Math.min(this.wide - 1, Math.floor((b.x1 - 0.01) / TILE)), y1 = Math.min(this.high - 1, Math.floor((b.y1 - 0.01) / TILE));
    for (let y = Math.max(0, Math.floor(b.y0 / TILE)); y <= y1; y++)
      for (let x = Math.max(0, Math.floor(b.x0 / TILE)); x <= x1; x++) if (!!this.explored[y * this.wide + x] === seen) return true;
    return false;
  }

  reset(): void { this.chartFor = ''; this.key = ''; }

  draw(s: GameState, viewer: number, explored: number[], vis: Uint8Array): void {
    const chartKey = `${activeMod()}:${lang}:${s.settings.seed}:${s.settings.world ?? 'random'}:${s.width}x${s.height}`;
    if (chartKey !== this.chartFor) { this.buildChart(s); this.chartFor = chartKey; this.key = ''; }
    let a = 0, b = 0;
    for (let i = 0; i < explored.length; i++) {
      if (explored[i]) a = (a * 31 + i) | 0;
      if (vis[i]) b = (b * 17 + i) | 0;
    }
    this.explored = explored;
    this.wide = s.width;
    this.high = s.height;
    const key = `${viewer}:${a}:${b}`;
    if (key === this.key) return;
    this.key = key;
    this.drawMask(s, explored);
    this.drawEdge(s, explored, vis);
  }

  // ─── The chart ──────────────────────────────────────────────────────────

  private buildChart(s: GameState): void {
    const g = new Graphics();
    const W = s.width, H = s.height;
    const rng = makeRng(s.settings.seed ^ 0x5eaf00d);
    const isLand = (x: number, y: number) => (inBounds(s, x, y) && s.terrain[idx(s, x, y)] !== 'ocean' ? 1 : 0);

    // Phantom islands, and lands that are missing.
    const phantoms: [number, number, number, number][] = [];
    // Europe was known in outline: the chart is truer there, and its only rumours are islands at sea.
    const known = s.settings.world === 'europe';
    const nPh = known ? 3 : Math.max(3, Math.round((W * H) / 400));
    for (let k = 0; k < nPh; k++) {
      const p: [number, number, number, number] = [rng() * W, rng() * H, 1.2 + rng() * 2.6, known || rng() < 0.75 ? 1 : -1];
      if (known && isLand(Math.floor(p[0]), Math.floor(p[1]))) continue;
      phantoms.push(p);
    }

    // The cartographer's idea of land: the truth, bent by a slow warp, plus rumour.
    const warp = known ? 0.9 : 2.4;
    const field = (u: number, v: number) => {
      const wu = u + (smoothNoise(u, v, 7, 401) - 0.5) * warp * 2;
      const wv = v + (smoothNoise(u, v, 7, 409) - 0.5) * warp * 2;
      const fx = wu - 0.5, fy = wv - 0.5;
      const x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0;
      const top = isLand(x0, y0) + (isLand(x0 + 1, y0) - isLand(x0, y0)) * tx;
      const bot = isLand(x0, y0 + 1) + (isLand(x0 + 1, y0 + 1) - isLand(x0, y0 + 1)) * tx;
      let f = top + (bot - top) * ty - 0.5 + (smoothNoise(u, v, 1.6, 419) - 0.5) * 0.7;
      for (const [px, py, r, sign] of phantoms) {
        const d2 = ((u - px) ** 2 + (v - py) ** 2) / (r * r);
        if (d2 < 4) f += sign * Math.exp(-d2) * 1.1;
      }
      return f;
    };

    // Paper with stains: sea wash and land parchment are separated by the contour.
    const SUB = 2, P = TILE / SUB;
    const GW = W * SUB + 1, GH = H * SUB + 1;
    const val = new Float32Array(GW * GH);
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) val[j * GW + i] = field(i / SUB, j / SUB);
    const stain = (x: number, y: number, base: number) =>
      mix(base, 0xb8995e, smoothNoise(x, y, 5, 431) * 0.35 + smoothNoise(x, y, 13, 433) * 0.2);
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) g.rect(x * TILE, y * TILE, TILE, TILE).fill(stain(x, y, SEA));

    const segs: number[][] = [];
    for (let j = 0; j < GH - 1; j++)
      for (let i = 0; i < GW - 1; i++) {
        const c = [val[j * GW + i], val[j * GW + i + 1], val[(j + 1) * GW + i + 1], val[(j + 1) * GW + i]];
        const inside = c.map((v) => v > 0);
        const px = i * P, py = j * P;
        const corners: [number, number][] = [[px, py], [px + P, py], [px + P, py + P], [px, py + P]];
        const color = stain(Math.floor(i / SUB), Math.floor(j / SUB), PAPER);
        if (inside.every(Boolean)) { g.rect(px, py, P + 0.5, P + 0.5).fill(color); continue; }
        if (!inside.some(Boolean)) continue;
        const poly: number[] = [];
        const line: [number, number][] = [];
        for (let k = 0; k < 4; k++) {
          const n = (k + 1) % 4;
          if (inside[k]) poly.push(...corners[k]);
          if (inside[k] !== inside[n]) {
            const t = c[k] / (c[k] - c[n]);
            const p: [number, number] = [corners[k][0] + (corners[n][0] - corners[k][0]) * t, corners[k][1] + (corners[n][1] - corners[k][1]) * t];
            poly.push(...p);
            line.push(p);
          }
        }
        g.poly(poly).fill(color);
        if (line.length >= 2) segs.push([...line[0], ...line[1]]);
        if (line.length === 4) segs.push([...line[2], ...line[3]]);
      }
    const landAt = (u: number, v: number) => field(u, v) > 0;

    // Shaded water along the coasts, then the inked shore.
    for (const [w, color, alpha] of [[14, 0x7a907a, 0.16], [7, 0x6a806a, 0.22], [1.8, INK, 0.9]] as const) {
      g.beginPath();
      for (const [ax, ay, bx, by] of segs) g.moveTo(ax, ay).lineTo(bx, by);
      g.stroke({ width: w, color, alpha, cap: 'round', join: 'round' });
    }
    g.beginPath();

    // Rhumb lines from two wind roses, in black, red and green ink, as on a portolan chart.
    const roses: [number, number][] = [];
    for (let tries = 0; tries < 400 && roses.length < 2; tries++) {
      const x = 4 + rng() * (W - 8), y = 4 + rng() * (H - 8);
      if (landAt(x, y)) continue;
      if (roses.some(([rx, ry]) => Math.hypot(rx - x, ry - y) < Math.min(W, H) * 0.5)) continue;
      roses.push([x, y]);
    }
    const reach = Math.hypot(W, H) * TILE;
    for (const [rx, ry] of roses) {
      for (let k = 0; k < 16; k++) {
        const a = (k * Math.PI) / 8;
        g.moveTo(rx * TILE, ry * TILE).lineTo(rx * TILE + Math.cos(a) * reach, ry * TILE + Math.sin(a) * reach);
        g.stroke({ width: k % 2 ? 0.8 : 1.1, color: k % 4 === 0 ? INK : k % 4 === 2 ? RED : GREEN, alpha: 0.28 });
        g.beginPath();
      }
    }

    // Waves on the open sea.
    g.beginPath();
    for (let y = 0; y < H; y += 2)
      for (let x = (y / 2) % 2; x < W; x += 2) {
        const u = x + tileHash(x, y, 441) * 1.5, v = y + tileHash(x, y, 443) * 1.5;
        if (landAt(u, v) || landAt(u + 0.6, v) || tileHash(x, y, 445) < 0.3) continue;
        const cx = u * TILE, cy = v * TILE;
        for (const dy of [0, 5]) {
          g.moveTo(cx - 10, cy + dy);
          g.quadraticCurveTo(cx - 6, cy + dy - 4, cx - 2, cy + dy).quadraticCurveTo(cx + 2, cy + dy - 4, cx + 6, cy + dy);
        }
      }
    g.stroke({ width: 1, color: INK, alpha: 0.38, cap: 'round' });
    g.beginPath();

    // The land: mountains and woods where the travellers' tales put them (roughly).
    const warped = (x: number, y: number) => {
      const wx = Math.round(x + (smoothNoise(x, y, 7, 401) - 0.5) * warp * 2 - 0.5);
      const wy = Math.round(y + (smoothNoise(x, y, 7, 409) - 0.5) * warp * 2 - 0.5);
      return inBounds(s, wx, wy) ? s.terrain[idx(s, wx, wy)] : 'ocean';
    };
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const u = x + 0.5, v = y + 0.5;
        if (!landAt(u, v) || tileHash(x, y, 451) < 0.62) continue;
        const t = warped(u, v);
        const cx = x * TILE + 8 + tileHash(x, y, 453) * 24, cy = y * TILE + 10 + tileHash(x, y, 455) * 20;
        if (t === 'mountains' || t === 'hills' || (t === 'ocean' && tileHash(x, y, 457) < 0.3)) mountain(g, cx, cy, t === 'hills' ? 0.7 : 1);
        else if (t === 'forest' || (t === 'tundra' && tileHash(x, y, 459) < 0.3)) trees(g, cx, cy);
        else if (tileHash(x, y, 461) < 0.12) tuft(g, cx, cy);
      }

    // Towns known only from rumour.
    const labels: Container[] = [];
    const taken: [number, number][] = [...roses];
    // Room for the title in its corner, and for the wind heads and their names.
    for (const dx of [-7.5, -5, -2.5]) taken.push([W + dx, H - 2.8]);
    taken.push([W / 2, 1.3], [W / 2, H - 1.3], [1.3, H / 2], [W - 1.3, H / 2]);
    const free = (x: number, y: number, d: number) => taken.every(([tx, ty]) => Math.hypot(tx - x, ty - y) >= d);
    const towns = [...CHART.towns].sort(() => rng() - 0.5).slice(0, Math.max(3, Math.round((W * H) / 300)));
    for (const name of towns) {
      for (let tries = 0; tries < 60; tries++) {
        const x = 2 + rng() * (W - 4), y = 2 + rng() * (H - 4);
        if (!landAt(x, y) || !free(x, y, 6)) continue;
        if (CHART.runes) stronghold(g, x * TILE, y * TILE); else town(g, x * TILE, y * TILE, rng);
        labels.push(label(name, x * TILE, y * TILE + 16, 12, INK, true));
        taken.push([x, y]);
        break;
      }
    }

    // Beasts of the deep and of the wild. Each is named where it is first drawn, and one carries the warning.
    let warned = false;
    const named = new Set<Beast>();
    const place = (n: number, gap: number, fits: (x: number, y: number) => boolean, put: (k: number, cx: number, cy: number, d: number) => Beast | null) => {
      for (let k = 0; k < n; k++)
        for (let tries = 0; tries < 80; tries++) {
          const x = 2.5 + rng() * (W - 5), y = 2.5 + rng() * (H - 5);
          if (!fits(x, y) || !free(x, y, gap)) continue;
          const cx = x * TILE, cy = y * TILE, beast = put(k, cx, cy, rng() < 0.5 ? 1 : -1);
          if (beast && !named.has(beast)) {
            named.add(beast);
            labels.push(label(CHART.beasts[beast], cx, cy + 16, 11, INK, true));
          } else if (beast && beast !== 'ship' && !warned) {
            warned = true;
            labels.push(legend(CHART.warning, cx, cy + 26, 15, RED));
          }
          taken.push([x, y]);
          break;
        }
    };
    const sea = (x: number, y: number) => !landAt(x, y) && !landAt(x + 1.2, y) && !landAt(x - 1.2, y) && !landAt(x, y + 1) && !landAt(x, y - 0.8);
    const land = (x: number, y: number) => landAt(x, y) && landAt(x + 0.8, y) && landAt(x - 0.8, y) && landAt(x, y - 0.8) && landAt(x, y + 0.5);
    place(Math.max(4, Math.round((W * H) / 230)), 4.5, sea, (k, cx, cy, d) => {
      switch (k % 6) {
        case 0: serpent(g, cx, cy, d); return 'serpent';
        case 1: maelstrom(g, cx, cy); return 'maelstrom';
        case 2: whale(g, cx, cy, d); return 'whale';
        case 3: ship(g, cx, cy, d); return 'ship';
        case 4: kraken(g, cx, cy); return 'kraken';
        default: mermaid(g, cx, cy, d); return 'mermaid';
      }
    });
    place(Math.max(3, Math.round((W * H) / 260)), 4, land, (k, cx, cy, d) => {
      switch (k % 5) {
        case 0: if (named.has('tree')) { hall(g, cx, cy); return null; } worldTree(g, cx, cy); return 'tree';
        case 1: dragon(g, cx, cy, d); return 'dragon';
        case 2: giant(g, cx, cy, d); return 'giant';
        case 3: wolf(g, cx, cy, d); return 'wolf';
        default: trolls(g, cx, cy); return 'troll';
      }
    });
    // Smaller things: graves, stones, lone halls, and ice in the far north.
    place(Math.max(3, Math.round((W * H) / 240)), 2.6, land, (k, cx, cy) => {
      if (k % 3 === 0) { if (CHART.runes) runestone(g, cx, cy); else tuft(g, cx, cy); } else if (k % 3 === 1) hall(g, cx, cy); else stoneShip(g, cx, cy);
      return null;
    });
    place(Math.max(2, Math.round(W / 10)), 3, (x, y) => y < H * 0.2 && sea(x, y), (k, cx, cy) => { floes(g, cx, cy, k % 3 === 1); return null; });

    // Names of seas and lands that no one has seen.
    const seaNames = [...CHART.seas].sort(() => rng() - 0.5);
    const landNames = [...CHART.lands].sort(() => rng() - 0.5);
    const nNames = Math.max(4, Math.round((W * H) / 330));
    for (let k = 0; k < nNames; k++) {
      for (let tries = 0; tries < 60; tries++) {
        const x = 3 + rng() * (W - 6), y = 3 + rng() * (H - 6);
        if (!free(x, y, 4.5)) continue;
        const onLand = landAt(x, y) && landAt(x - 2, y) && landAt(x + 2, y);
        const onSea = !landAt(x, y) && !landAt(x - 2, y) && !landAt(x + 2, y);
        if (!onLand && !onSea) continue;
        const name = onLand ? landNames.pop() : seaNames.pop();
        if (!name) continue;
        const big = name === name.toUpperCase();
        const t = legend(name, x * TILE, y * TILE, big ? 26 : 19, onLand ? RED : INK);
        t.rotation = (rng() - 0.5) * 0.2;
        labels.push(t);
        taken.push([x - 2.5, y], [x, y], [x + 2.5, y]);
        break;
      }
    }

    // What the travellers said, between everything else.
    const remarks = [...CHART.remarks].sort(() => rng() - 0.5);
    place(Math.min(remarks.length, Math.max(3, Math.round((W * H) / 500))), 3.4, land, (k, cx, cy) => { labels.push(label(remarks[k], cx, cy, 11, RED, true)); return null; });

    knotBorder(g, W * TILE, H * TILE);
    // Wind heads at the edges, puffing towards the middle of the world: north, east, south, west.
    ([[W / 2, 1.3, Math.PI / 2], [W - 1.3, H / 2, Math.PI], [W / 2, H - 1.3, -Math.PI / 2], [1.3, H / 2, 0]] as const).forEach(([x, y, a], k) => {
      windHead(g, x * TILE, y * TILE, a);
      const flat = k % 2 === 0;
      labels.push(label(CHART.winds[k], (x + (flat ? 1.15 : k === 3 ? 0.5 : -0.5)) * TILE, (y + (flat ? 0 : 0.7)) * TILE, 11, INK, true));
    });

    // Wind roses on top of their lines.
    for (const [rx, ry] of roses) {
      rose(g, rx * TILE, ry * TILE, 46);
      for (let k = 0; k < 4; k++) {
        const x = rx * TILE + [0, 1, 0, -1][k] * 64, y = ry * TILE + [-1, 0, 1, 0][k] * 64;
        if (!quarterRune(g, k, x, y)) labels.push(label(CHART.quarters[k], x, y, 14, k ? INK : RED, false));
      }
    }

    // A cartouche with the chart's title.
    const tx = (W - 5) * TILE, ty = (H - 2.8) * TILE;
    cartouche(g, tx, ty);
    labels.push(legend(CHART.title[0], tx, ty - 10, 17, INK), label(CHART.title[1], tx, ty + 20, 12, RED, true));

    this.chart.take(g, W * TILE, H * TILE, labels);
    g.destroy();
    for (const t of this.labels) t.destroy();
    this.labels = labels;
  }

  // ─── What is still unknown ──────────────────────────────────────────────

  private drawMask(s: GameState, explored: number[]): void {
    const m = this.maskG;
    m.clear();
    for (let y = 0; y < s.height; y++) {
      let run = -1;
      for (let x = 0; x <= s.width; x++) {
        const un = x < s.width && !explored[idx(s, x, y)];
        if (un && run < 0) run = x;
        if (!un && run >= 0) { m.rect(run * TILE, y * TILE, (x - run) * TILE, TILE); run = -1; }
      }
    }
    m.fill(0xffffff);
  }

  private drawEdge(s: GameState, explored: number[], vis: Uint8Array): void {
    const g = this.edgeG;
    g.clear();
    const W = s.width, H = s.height;
    const unexplored = (x: number, y: number) => inBounds(s, x, y) && !explored[idx(s, x, y)];
    // A browned, burnt rim on the chart side of the edge.
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        if (!unexplored(x, y)) continue;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          if (!inBounds(s, x + dx, y + dy) || unexplored(x + dx, y + dy)) continue;
          const px = x * TILE, py = y * TILE;
          for (const [w, a] of [[10, 0.12], [5, 0.16]] as const) {
            const ex = dx > 0 ? px + TILE - w : px, ey = dy > 0 ? py + TILE - w : py;
            g.rect(dx ? ex : px, dy ? ey : py, dx ? w : TILE, dy ? w : TILE).fill({ color: 0x6b4a22, alpha: a });
          }
        }
      }
    // The torn, inked edge.
    g.beginPath();
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        if (!unexplored(x, y)) continue;
        const px = x * TILE, py = y * TILE;
        const wob = (k: number) => (tileHash(x, y, 260 + k) - 0.5) * 4;
        if (inBounds(s, x + 1, y) && !unexplored(x + 1, y)) g.moveTo(px + TILE + wob(0), py).lineTo(px + TILE + wob(1), py + TILE / 2).lineTo(px + TILE + wob(2), py + TILE);
        if (inBounds(s, x - 1, y) && !unexplored(x - 1, y)) g.moveTo(px + wob(3), py).lineTo(px + wob(4), py + TILE / 2).lineTo(px + wob(5), py + TILE);
        if (inBounds(s, x, y + 1) && !unexplored(x, y + 1)) g.moveTo(px, py + TILE + wob(6)).lineTo(px + TILE / 2, py + TILE + wob(7)).lineTo(px + TILE, py + TILE + wob(8));
        if (inBounds(s, x, y - 1) && !unexplored(x, y - 1)) g.moveTo(px, py + wob(9)).lineTo(px + TILE / 2, py + wob(10)).lineTo(px + TILE, py + wob(11));
      }
    g.stroke({ width: 1.8, color: 0x3d2c18, alpha: 0.75, cap: 'round', join: 'round' });
    g.beginPath();

    // Explored but out of sight: a dusky veil that fades in softly at the edge of sight.
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d')!;
    const img = ctx.createImageData(W, H);
    for (let i = 0; i < W * H; i++) {
      img.data[i * 4] = 0x1b; img.data[i * 4 + 1] = 0x1a; img.data[i * 4 + 2] = 0x22;
      img.data[i * 4 + 3] = explored[i] && !vis[i] ? Math.round(255 * 0.33) : 0;
    }
    ctx.putImageData(img, 0, 0);
    const old = this.veil.texture;
    const tex = Texture.from(c, true);
    tex.source.scaleMode = 'linear';
    this.veil.texture = tex;
    this.veil.width = W * TILE;
    this.veil.height = H * TILE;
    if (old && old !== Texture.EMPTY) old.destroy(true);
  }
}

// ─── Chart drawings ─────────────────────────────────────────────────────────

function label(text: string, x: number, y: number, size: number, color: number, italic: boolean): Text {
  const t = new Text({
    text: translate(text),
    style: { fontFamily: 'Georgia, "Times New Roman", serif', fontSize: size, fontStyle: italic ? 'italic' : 'normal', fill: color, letterSpacing: 1, stroke: { color: PAPER, width: 3, alpha: 0.7 } },
  });
  t.anchor.set(0.5);
  t.position.set(x, y);
  t.alpha = 0.85;
  return t;
}

/** A great name: in runes, or in the old spelling, with the reading beneath it in small letters. */
function legend(name: string, x: number, y: number, size: number, color: number): Container {
  const c = new Container();
  const reading = translate(name), old = CHART.old[name];
  const big = name === name.toUpperCase();
  let under = size * 0.95;
  if (CHART.runes) {
    const g = new Graphics();
    carve(g, name, size, color);
    c.addChild(g);
  } else {
    const t = label(name, 0, 0, size * 0.85, color, false);
    t.text = old ?? reading;
    t.style.letterSpacing = big ? 4 : 2;
    c.addChild(t);
    under = size * 0.85;
    // A Russian reads the old spelling well enough, and a name without one is a reading already.
    if (lang === 'ru' || !old) under = 0;
  }
  if (under) {
    const t = label(name, 0, under, Math.max(11, size * 0.55), color, true);
    if (big) t.style.letterSpacing = 3;
    c.addChild(t);
  }
  c.position.set(x, y);
  return c;
}

function mountain(g: Graphics, cx: number, cy: number, k: number): void {
  const w = 11 * k, h = 14 * k;
  g.poly([cx - w, cy + 6, cx, cy + 6 - h, cx + w, cy + 6]).fill({ color: 0xd8c08a, alpha: 0.9 });
  g.poly([cx, cy + 6 - h, cx + w, cy + 6, cx + w * 0.2, cy + 6]).fill({ color: 0x9a7a4a, alpha: 0.55 });
  g.beginPath();
  g.moveTo(cx - w, cy + 6).lineTo(cx, cy + 6 - h).lineTo(cx + w, cy + 6);
  ink(g, 1.2);
  for (let k2 = 1; k2 <= 3; k2++) g.moveTo(cx + w * 0.15 * k2, cy + 6 - h + h * 0.3 * k2).lineTo(cx + w * 0.3 * k2, cy + 5);
  ink(g, 0.7, 0.55);
}

function trees(g: Graphics, cx: number, cy: number): void {
  for (const [dx, dy, r] of [[-7, 2, 4.5], [0, -3, 5.5], [7, 2, 4.5]] as const) {
    g.moveTo(cx + dx, cy + dy + r).lineTo(cx + dx, cy + dy + r + 5);
    ink(g, 1.1);
    g.circle(cx + dx, cy + dy, r).fill({ color: GREEN, alpha: 0.55 }).stroke({ width: 1, color: INK, alpha: 0.8 });
  }
}

function tuft(g: Graphics, cx: number, cy: number): void {
  g.moveTo(cx - 4, cy).lineTo(cx - 2, cy - 5).moveTo(cx, cy).lineTo(cx, cy - 6).moveTo(cx + 4, cy).lineTo(cx + 2, cy - 5);
  ink(g, 0.9, 0.6);
}

function town(g: Graphics, cx: number, cy: number, rng: () => number): void {
  if (rng() < 0.5) {
    g.rect(cx - 10, cy - 4, 20, 10).fill(0xf0e4c4).stroke({ width: 1, color: INK });
    for (let k = -10; k < 10; k += 4) g.rect(cx + k, cy - 7, 2.4, 3).fill(0xf0e4c4).stroke({ width: 0.8, color: INK });
  }
  for (const [dx, h] of [[-5, 16], [5, 12]] as const) {
    g.rect(cx + dx - 3, cy - h, 6, h + 6).fill(0xf0e4c4).stroke({ width: 1, color: INK });
    g.poly([cx + dx - 4.5, cy - h, cx + dx, cy - h - 8, cx + dx + 4.5, cy - h]).fill(RED).stroke({ width: 1, color: INK });
  }
  g.moveTo(cx - 5, cy - 24).lineTo(cx - 5, cy - 30);
  ink(g, 0.9);
  g.poly([cx - 5, cy - 30, cx + 1, cy - 28, cx - 5, cy - 26]).fill(RED);
}

function serpent(g: Graphics, cx: number, cy: number, d: number): void {
  for (let k = 0; k < 3; k++) {
    const x = cx - d * 22 + d * k * 14;
    g.moveTo(x - 6, cy).quadraticCurveTo(x, cy - 14, x + 6, cy);
    g.stroke({ width: 5, color: 0x4a7a5a, cap: 'round' });
    g.beginPath();
    g.moveTo(x - 6, cy).quadraticCurveTo(x, cy - 14, x + 6, cy);
    ink(g, 1, 0.8);
  }
  const hx = cx + d * 22;
  g.moveTo(hx - d * 4, cy).quadraticCurveTo(hx, cy - 22, hx + d * 9, cy - 20);
  g.stroke({ width: 5, color: 0x4a7a5a, cap: 'round' });
  g.beginPath();
  g.poly([hx + d * 6, cy - 24, hx + d * 18, cy - 21, hx + d * 6, cy - 16]).fill(0x4a7a5a).stroke({ width: 1, color: INK });
  g.circle(hx + d * 9, cy - 21, 1.2).fill(INK);
  g.moveTo(hx + d * 18, cy - 21).lineTo(hx + d * 24, cy - 22).moveTo(hx + d * 24, cy - 22).lineTo(hx + d * 27, cy - 25).moveTo(hx + d * 24, cy - 22).lineTo(hx + d * 27, cy - 19);
  ink(g, 1, 0.9, RED);
  for (let k = 0; k < 4; k++) g.moveTo(cx - 34 + k * 20, cy + 3).quadraticCurveTo(cx - 28 + k * 20, cy, cx - 22 + k * 20, cy + 3);
  ink(g, 0.8, 0.5);
}

function whale(g: Graphics, cx: number, cy: number, d: number): void {
  g.moveTo(cx - d * 24, cy).quadraticCurveTo(cx - d * 20, cy - 16, cx + d * 4, cy - 14).quadraticCurveTo(cx + d * 22, cy - 12, cx + d * 22, cy)
    .closePath().fill(0x7a8a9a).stroke({ width: 1.2, color: INK });
  g.poly([cx - d * 22, cy - 2, cx - d * 34, cy - 12, cx - d * 32, cy + 2]).fill(0x7a8a9a).stroke({ width: 1, color: INK });
  g.circle(cx + d * 12, cy - 8, 1.4).fill(INK);
  g.moveTo(cx + d * 4, cy - 4).lineTo(cx + d * 20, cy - 4);
  ink(g, 0.8);
  g.moveTo(cx + d * 2, cy - 15).quadraticCurveTo(cx - d * 4, cy - 28, cx - d * 8, cy - 26).moveTo(cx + d * 2, cy - 15).quadraticCurveTo(cx + d * 8, cy - 30, cx + d * 12, cy - 27);
  ink(g, 1, 0.7, 0x3a6a8a);
  for (let k = 0; k < 3; k++) g.moveTo(cx - 30 + k * 22, cy + 2).quadraticCurveTo(cx - 24 + k * 22, cy - 1, cx - 18 + k * 22, cy + 2);
  ink(g, 0.8, 0.5);
}

function kraken(g: Graphics, cx: number, cy: number): void {
  for (let k = 0; k < 5; k++) {
    const x = cx - 24 + k * 12, h = 14 + (k % 2) * 8;
    g.moveTo(x, cy).quadraticCurveTo(x - 6, cy - h * 0.6, x + 2, cy - h).quadraticCurveTo(x + 6, cy - h - 4, x + 3, cy - h - 6);
    g.stroke({ width: 4, color: 0x8a4a5a, cap: 'round' });
    g.beginPath();
    for (let j = 1; j < 4; j++) g.circle(x - 1 + j * 0.5, cy - (h * j) / 4, 0.9).fill({ color: 0xf0d0d0, alpha: 0.8 });
  }
  for (let k = 0; k < 4; k++) g.moveTo(cx - 30 + k * 16, cy + 3).quadraticCurveTo(cx - 24 + k * 16, cy, cx - 18 + k * 16, cy + 3);
  ink(g, 0.8, 0.5);
}

function ship(g: Graphics, cx: number, cy: number, d: number): void {
  g.moveTo(cx - 18, cy).quadraticCurveTo(cx, cy + 9, cx + 18, cy).lineTo(cx + 15, cy + 3).quadraticCurveTo(cx, cy + 10, cx - 15, cy + 3).closePath()
    .fill(0x8a5a2a).stroke({ width: 1, color: INK });
  g.moveTo(cx + d * 18, cy).quadraticCurveTo(cx + d * 24, cy - 6, cx + d * 20, cy - 10);
  ink(g, 1.6, 0.9);
  g.moveTo(cx, cy + 4).lineTo(cx, cy - 22);
  ink(g, 1.2);
  g.rect(cx - 9, cy - 21, 18, 14).fill(0xf0e4c4).stroke({ width: 1, color: INK });
  g.rect(cx - 3, cy - 21, 6, 14).fill(RED);
}

function windHead(g: Graphics, cx: number, cy: number, a: number): void {
  const dx = Math.cos(a), dy = Math.sin(a);
  for (const off of [-6, 0, 6]) {
    const ox = -dy * off, oy = dx * off;
    g.moveTo(cx + dx * 14 + ox, cy + dy * 14 + oy).quadraticCurveTo(cx + dx * 30 + ox * 1.6 - dy * 4, cy + dy * 30 + oy * 1.6 + dx * 4, cx + dx * 46 + ox * 2.2, cy + dy * 46 + oy * 2.2);
  }
  ink(g, 1, 0.5);
  g.circle(cx, cy, 12).fill(0xf0d8b8).stroke({ width: 1.2, color: INK });
  for (let k = 0; k < 9; k++) {
    const t = a + Math.PI * 0.55 + (k / 8) * Math.PI * 0.9;
    g.circle(cx + Math.cos(t) * 13, cy + Math.sin(t) * 13, 3.2).fill(0xc8a060).stroke({ width: 0.8, color: INK });
  }
  g.circle(cx + dx * 5 - dy * 4, cy + dy * 5 + dx * 4, 3).fill({ color: 0xe08a7a, alpha: 0.6 });
  g.circle(cx + dx * 5 + dy * 4, cy + dy * 5 - dx * 4, 3).fill({ color: 0xe08a7a, alpha: 0.6 });
  g.circle(cx - dy * 4, cy + dx * 4, 1).fill(INK);
  g.circle(cx + dy * 4, cy - dx * 4, 1).fill(INK);
  g.circle(cx + dx * 9, cy + dy * 9, 1.8).fill(INK);
}

function rose(g: Graphics, cx: number, cy: number, r: number): void {
  g.circle(cx, cy, r * 0.42).fill({ color: PAPER, alpha: 0.9 });
  for (let k = 0; k < 16; k++) {
    const a = (k * Math.PI) / 8 - Math.PI / 2;
    const len = k % 4 === 0 ? r : k % 2 === 0 ? r * 0.7 : r * 0.45;
    const wid = k % 4 === 0 ? 0.16 : 0.12;
    const color = k % 4 === 0 ? (k === 0 ? RED : INK) : k % 2 === 0 ? GREEN : 0xc8a060;
    g.poly([cx, cy, cx + Math.cos(a - wid) * r * 0.22, cy + Math.sin(a - wid) * r * 0.22, cx + Math.cos(a) * len, cy + Math.sin(a) * len,
      cx + Math.cos(a + wid) * r * 0.22, cy + Math.sin(a + wid) * r * 0.22]).fill(color).stroke({ width: 0.8, color: INK });
  }
  g.circle(cx, cy, r * 0.12).fill(0xd9b44a).stroke({ width: 1, color: INK });
  g.poly([cx, cy - r - 10, cx - 4, cy - r - 2, cx, cy - r + 2, cx + 4, cy - r - 2]).fill(RED).stroke({ width: 0.8, color: INK });
}

function cartouche(g: Graphics, cx: number, cy: number): void {
  const w = 220, h = 64;
  g.roundRect(cx - w / 2, cy - h / 2, w, h, 6).fill(0xf2e6c4).stroke({ width: 1.4, color: INK });
  g.roundRect(cx - w / 2 + 4, cy - h / 2 + 4, w - 8, h - 8, 4).stroke({ width: 0.8, color: RED });
  for (const d of [-1, 1]) {
    const x = cx + d * (w / 2);
    g.moveTo(x, cy - h / 2).quadraticCurveTo(x + d * 14, cy - h / 2 - 6, x + d * 10, cy - h / 2 + 8).quadraticCurveTo(x + d * 4, cy - h / 2 + 12, x, cy - h / 2 + 6);
    g.moveTo(x, cy + h / 2).quadraticCurveTo(x + d * 14, cy + h / 2 + 6, x + d * 10, cy + h / 2 - 8).quadraticCurveTo(x + d * 4, cy + h / 2 - 12, x, cy + h / 2 - 6);
    ink(g, 1.2, 0.9);
  }
}

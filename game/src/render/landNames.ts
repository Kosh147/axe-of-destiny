// The names of ranges, woods, hills and moors, of rivers, bays and straits, in pale letters that bend with them, as on the
// maps in old story books. Each name is painted once, on a canvas of its own, and then only shown.

import { Container, Sprite, Texture } from 'pixi.js';
import type { GameState } from '../core/types';
import { regionsOf, seenOf, type Region } from '../core/regions';
import { watersOf, type Water } from '../core/waters';
import { translate } from '../i18n/i18n';
import { TILE } from './terrainArt';

interface Letter { ch: string; x: number; y: number; turn: number }
interface Name { text: string; size: number; letters: Letter[]; water: boolean }
interface Line { at: (t: number) => { x: number; y: number }; from: number; to: number; thick: number }

const font = (size: number) => `italic 600 ${size}px "Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif`;
/** So much of a land must be known before its name is written on the map. */
const KNOWN = 0.3;
/** Letters are painted this much larger than they stand on the map, to stay sharp close by. */
const SHARP = 2;

let ruler: CanvasRenderingContext2D | null = null;
const widthOf = (ch: string, size: number): number => {
  ruler ??= document.createElement('canvas').getContext('2d')!;
  ruler.font = font(size);
  return ruler.measureText(ch).width;
};

/** The line that a land lies along: a bow through its tiles, from one end to the other, in map pixels. */
function spine(s: GameState, r: { tiles: number[] }): Line {
  const pts = r.tiles.map((i) => [(i % s.width) * TILE + TILE / 2, Math.floor(i / s.width) * TILE + TILE / 2]), n = pts.length;
  const mx = pts.reduce((q, p) => q + p[0], 0) / n, my = pts.reduce((q, p) => q + p[1], 0) / n;
  let xx = 0, yy = 0, xy = 0;
  for (const [x, y] of pts) { xx += (x - mx) ** 2; yy += (y - my) ** 2; xy += (x - mx) * (y - my); }
  // Lying down is easier to read than standing up: the land must be a good deal taller than wide to turn the name.
  let ang = 0.5 * Math.atan2(2 * xy, xx * 1.5 - yy);
  if (ang > Math.PI / 2) ang -= Math.PI; else if (ang <= -Math.PI / 2) ang += Math.PI;
  const c = Math.cos(ang), d = Math.sin(ang);
  const uv = pts.map(([x, y]) => [(x - mx) * c + (y - my) * d, -(x - mx) * d + (y - my) * c]);
  // v = a + b·u + k·u², by least squares.
  const S = [0, 1, 2, 3, 4].map((e) => uv.reduce((q, [u]) => q + (u / 100) ** e, 0)), V = [0, 1, 2].map((e) => uv.reduce((q, [u, v]) => q + v * (u / 100) ** e, 0));
  const det = (m: number[][]) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
  const M = [[S[0], S[1], S[2]], [S[1], S[2], S[3]], [S[2], S[3], S[4]]], D = det(M);
  const col = (k: number) => det(M.map((row, i) => row.map((v, j) => (j === k ? V[i] : v)))) / D;
  let [a, b, k] = Math.abs(D) > 1e-6 ? [col(0), col(1), col(2)] : [0, 0, 0];
  const us = uv.map(([u]) => u).sort((p, q) => p - q), from = us[Math.floor(n * 0.04)] - TILE * 0.3, to = us[Math.ceil(n * 0.96) - 1] + TILE * 0.3, half = Math.max(1, (to - from) / 200);
  // Enough of a bow to please the eye, never so much that the letters fall over.
  const most = 0.42 / half;
  b = Math.max(-0.25, Math.min(0.25, b / 100)) * 100;
  k = Math.max(-most * 50, Math.min(most * 50, k));
  if (Math.abs(k) * 2 * half < 14) k = (k < 0 ? -1 : 1) * 7 / half;
  const f = (u: number) => a + b * (u / 100) + k * (u / 100) ** 2;
  const thick = 2 * Math.sqrt(uv.reduce((q, [u, v]) => q + (v - f(u)) ** 2, 0) / n) + TILE / 2;
  return { at: (u) => ({ x: mx + u * c - f(u) * d, y: my + u * d + f(u) * c }), from, to, thick };
}

/** The line a river follows, smoothed, always read from left to right. */
function bed(s: GameState, r: Water): Line {
  const raw = r.tiles.map((i) => ({ x: (i % s.width) * TILE + TILE / 2, y: Math.floor(i / s.width) * TILE + TILE / 2 }));
  if (raw[0].x > raw[raw.length - 1].x) raw.reverse();
  const pts = raw.map((_, i) => { const w = raw.slice(Math.max(0, i - 2), i + 3); return { x: w.reduce((q, p) => q + p.x, 0) / w.length, y: w.reduce((q, p) => q + p.y, 0) / w.length }; });
  const far = [0];
  for (let i = 1; i < pts.length; i++) far.push(far[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  const at = (u: number) => {
    let i = far.findIndex((d) => d > u);
    // Beyond either end the line goes straight on.
    if (i < 0) i = pts.length - 1;
    i = Math.max(1, i);
    const t = (u - far[i - 1]) / Math.max(1, far[i] - far[i - 1]);
    return { x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * t, y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * t };
  };
  return { at, from: 0, to: far[far.length - 1], thick: TILE };
}

/** Where every letter stands. `taken` holds the letters already on the map. */
function layout(s: GameState, r: Region | Water, taken: { x: number; y: number }[]): Name {
  const text = translate(r.name), chars = [...text], river = r.kind === 'river', water = river || ['bay', 'strait', 'lake', 'sea'].includes(r.kind), line = river ? bed(s, r as Water) : spine(s, r), long = line.to - line.from;
  const wide = chars.reduce((q, ch) => q + widthOf(ch, 100), 0) / 100;
  const size = river ? 14 : water ? Math.max(15, Math.min(r.kind === 'sea' ? 34 : 24, long / (wide * 1.12), 8 + line.thick * 0.28)) : Math.max(17, Math.min(r.kind === 'mountains' ? 46 : 38, long / (wide * 1.12), 12 + line.thick * 0.32));
  const gap = Math.max(size * 0.06, Math.min(size * (river ? 0.25 : water ? 0.7 : 1.1), (long * 0.94 - wide * size) / Math.max(1, chars.length - 1)));
  const whole = wide * size + gap * (chars.length - 1), mid = (line.from + line.to) / 2;
  const place = (shift: number, along = 0): Letter[] => {
    const out: Letter[] = [];
    let u = mid - whole / 2 + along;
    for (const ch of chars) {
      const w = widthOf(ch, size), p = line.at(u + w / 2), q = line.at(u + w / 2 + 2), turn = Math.atan2(q.y - p.y, q.x - p.x);
      // Along the bow a step covers less ground than along the straight.
      const slope = 2 / Math.max(2, Math.hypot(q.x - p.x, q.y - p.y));
      out.push({ ch, x: p.x - Math.sin(turn) * shift, y: p.y + Math.cos(turn) * shift, turn });
      u += (w + gap) * slope;
    }
    return out;
  };
  // The names of waters keep off the land, wherever on the water they are.
  const own = new Set(r.tiles), fits = (x: number, y: number) => (river ? s.terrain[y * s.width + x] !== 'ocean' : water ? s.terrain[y * s.width + x] === 'ocean' : own.has(y * s.width + x));
  /** How badly the letters lie: over towns and their names, over other names, off their land. */
  const harm = (ls: Letter[]) => ls.reduce((q, l) => {
    if (l.ch === ' ') return q;
    const tx = Math.floor(l.x / TILE), ty = Math.floor(l.y / TILE);
    if (tx < 0 || ty < 0 || tx >= s.width || ty >= s.height) return q + 8;
    return q + (fits(tx, ty) ? 0 : water ? 1.5 : 0.7)
      + s.settlements.filter((o) => Math.abs(o.x * TILE + TILE / 2 - l.x) < TILE * 0.7 && Math.abs(o.y * TILE + TILE * 0.6 - l.y) < TILE * 0.6).length * 1.6
      + (taken.some((o) => Math.hypot(o.x - l.x, o.y - l.y) < size * 1.9) ? 5 : 0);
  }, 0);
  let best = place(0), least = harm(best);
  if (river) {
    // Beside the water, on either bank, at whatever stretch has room.
    least = Infinity;
    const slack = Math.max(0, (long - whole) / 2);
    for (const along of [0, -0.33, 0.33, -0.66, 0.66, -1, 1]) for (const shift of [-15, 17]) {
      const ls = place(shift, along * slack), bends = ls.slice(1).reduce((q, l, i) => q + Math.max(0, Math.abs(l.turn - ls[i].turn) - 0.25), 0), h = harm(ls) + bends * 3 + Math.abs(along);
      if (h < least) { best = ls; least = h; }
    }
  } else for (const shift of [0.4, -0.4, 0.8, -0.8, 1.2, -1.2, 1.7, -1.7, 2.3, -2.3]) {
    const ls = place(shift * TILE), h = harm(ls) + Math.abs(shift) * 1.2;
    if (h < least) { best = ls; least = h; }
  }
  taken.push(...best.filter((l) => l.ch !== ' '));
  return { text, size, letters: best, water };
}

function write(n: Name): Sprite {
  const pad = n.size, xs = n.letters.map((l) => l.x), ys = n.letters.map((l) => l.y);
  const x0 = Math.min(...xs) - pad, y0 = Math.min(...ys) - pad, w = Math.max(...xs) + pad - x0, h = Math.max(...ys) + pad - y0;
  const c = document.createElement('canvas');
  c.width = Math.ceil(w * SHARP);
  c.height = Math.ceil(h * SHARP);
  const g = c.getContext('2d')!;
  g.font = font(n.size);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineJoin = 'round';
  // A dark breath around the letters first, then the letters: no letter darkens its neighbour.
  for (const ink of [true, false]) for (const l of n.letters) {
    g.setTransform(SHARP, 0, 0, SHARP, (l.x - x0) * SHARP, (l.y - y0) * SHARP);
    g.rotate(l.turn);
    if (ink) { g.lineWidth = n.size * 0.17; g.strokeStyle = n.water ? 'rgba(14,34,56,0.4)' : 'rgba(38,26,12,0.5)'; g.strokeText(l.ch, 0, 0); }
    else { g.fillStyle = n.water ? 'rgba(208,228,240,0.78)' : '#f7ecca'; g.fillText(l.ch, 0, 0); }
  }
  const sprite = new Sprite(Texture.from(c, true));
  sprite.position.set(x0, y0);
  sprite.scale.set(1 / SHARP);
  return sprite;
}

export class LandNames {
  readonly root = new Container();
  private world: GameState['terrain'] | null = null;
  private names = new Map<Region | Water, Name>();
  private shown = new Map<Region | Water, Sprite>();
  private tongue = '';

  /** Show the names of the lands that this player knows. */
  refresh(s: GameState, viewer: number): void {
    const lands = regionsOf(s), all = [...lands, ...watersOf(s)], tongue = all.map((r) => translate(r.name)).join('|');
    if (this.world !== s.terrain || this.tongue !== tongue) {
      this.world = s.terrain;
      this.tongue = tongue;
      for (const q of this.shown.values()) q.destroy({ texture: true, textureSource: true });
      this.shown.clear();
      this.names.clear();
      const taken: { x: number; y: number }[] = [];
      for (const list of [lands, watersOf(s)]) for (const r of [...list].sort((a, b) => b.tiles.length - a.tiles.length)) this.names.set(r, layout(s, r, taken));
    }
    const p = s.players[viewer];
    for (const r of all) {
      const known = !!p && (('tale' in r && p.lands?.includes(r.id)) || seenOf(p, r) >= KNOWN);
      let q = this.shown.get(r);
      if (known && !q) {
        q = write(this.names.get(r)!);
        this.root.addChild(q);
        this.shown.set(r, q);
      }
      if (q) q.visible = known;
    }
  }

  /** From far off the names are what one reads; close by they give way to what is going on. */
  zoom(scale: number): void {
    this.root.alpha = Math.max(0.35, Math.min(0.92, 1.24 - scale * 0.42));
  }
}

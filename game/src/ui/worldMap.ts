// The world in small: the corner map, and the larger one in the realm window.
// It shows only what the chieftain knows, and nothing that the big map would keep back.

import { idx } from '../core/grid';
import type { GameState } from '../core/types';
import { visibleSet } from '../core/world';
import { TERRAIN } from '../data/terrain';
import { scorch } from '../render/terrainArt';

const hex = (n: number) => `#${n.toString(16).padStart(6, '0')}`;

/** Known land and sea, settlements in their owners\u2019 colours, castles, lairs and the bands in sight, `k` pixels to a tile. */
export function paintWorld(s: GameState, viewer: number, k: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = s.width * k;
  c.height = s.height * k;
  const g = c.getContext('2d')!;
  g.fillStyle = '#14100b';
  g.fillRect(0, 0, c.width, c.height);
  const { explored } = s.players[viewer], sees = visibleSet(s, viewer);
  for (let y = 0; y < s.height; y++) for (let x = 0; x < s.width; x++) {
    const i = idx(s, x, y);
    if (!explored[i]) continue;
    g.fillStyle = hex(TERRAIN[s.terrain[i]].color);
    g.fillRect(x * k, y * k, k, k);
    const burnt = s.terrain[i] === 'ocean' ? 0 : scorch(s, x, y);
    if (burnt) { g.fillStyle = `rgba(70, 54, 48, ${(burnt * 0.8).toFixed(2)})`; g.fillRect(x * k, y * k, k, k); }
  }
  const mark = (x: number, y: number, fill: string, r: number, round = false) => {
    const cx = (x + 0.5) * k, cy = (y + 0.5) * k;
    g.beginPath();
    if (round) g.arc(cx, cy, r, 0, 7); else g.rect(cx - r, cy - r, r * 2, r * 2);
    g.fillStyle = fill;
    g.fill();
    g.lineWidth = Math.max(1, k / 4);
    g.strokeStyle = '#120c06';
    g.stroke();
  };
  const known = (p: { x: number; y: number }) => !!explored[idx(s, p.x, p.y)];
  for (const l of s.lairs) if (l.roams ? sees[idx(s, l.x, l.y)] : known(l)) mark(l.x, l.y, l.roams ? '#b3261e' : '#1c1c1c', k * (l.roams ? 0.6 : 0.45), true);
  for (const h of s.castles) if (known(h)) mark(h.x, h.y, h.owner === null ? '#9a958a' : hex(s.players[h.owner].color), k * 0.5);
  for (const t of s.settlements) if (known(t)) {
    const own = t.owner !== null, seat = own && s.players[t.owner!].capitalId === t.id;
    mark(t.x, t.y, own ? hex(s.players[t.owner!].color) : '#e8dcc0', k * (seat ? 1.25 : own ? 0.9 : 0.6));
    if (seat) { g.fillStyle = '#fff'; g.fillRect((t.x + 0.5) * k - k * 0.35, (t.y + 0.5) * k - k * 0.35, k * 0.7, k * 0.7); }
  }
  if (s.fireMountain && known(s.fireMountain)) {
    // The Fire Mountain.
    const cx = (s.fireMountain.x + 0.5) * k, cy = (s.fireMountain.y + 0.5) * k, r = k * 1.5;
    g.beginPath(); g.moveTo(cx - r, cy + r * 0.8); g.lineTo(cx, cy - r); g.lineTo(cx + r, cy + r * 0.8); g.closePath();
    g.fillStyle = '#ff7a2a'; g.fill(); g.lineWidth = Math.max(1, k / 3); g.strokeStyle = '#1a0c06'; g.stroke();
  }
  for (const a of s.armies) if (a.owner === viewer || sees[idx(s, a.x, a.y)]) mark(a.x, a.y, hex(s.players[a.owner].color), k * 0.7, true);
  return c;
}

export interface Glass { x: number; y: number; w: number; h: number }

/** A canvas that shows the world, frames what the big map shows, and answers a click or a drag with a tile. */
export class WorldMap {
  private base: HTMLCanvasElement | null = null;
  private k = 1;
  private last = '';

  constructor(readonly canvas: HTMLCanvasElement, private go: (x: number, y: number, done: boolean) => void) {
    let held = false;
    const at = (e: PointerEvent, done: boolean) => {
      const r = canvas.getBoundingClientRect(), s = this.size;
      if (!s || !r.width) return;
      const f = (v: number, n: number) => Math.min(n - 1, Math.max(0, Math.floor(v * n)));
      this.go(f((e.clientX - r.left) / r.width, s.w), f((e.clientY - r.top) / r.height, s.h), done);
    };
    canvas.addEventListener('pointerdown', (e) => { held = true; canvas.setPointerCapture(e.pointerId); at(e, false); });
    canvas.addEventListener('pointermove', (e) => { if (held) at(e, false); });
    canvas.addEventListener('pointerup', (e) => { if (held) at(e, true); held = false; });
    canvas.addEventListener('pointercancel', () => { held = false; });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  private size: { w: number; h: number } | null = null;

  /** Draw the world anew, about `width` points wide. */
  update(s: GameState, viewer: number, width: number): void {
    this.size = { w: s.width, h: s.height };
    this.k = Math.max(1, Math.round((width * Math.min(2, window.devicePixelRatio || 1)) / s.width));
    this.base = paintWorld(s, viewer, this.k);
    this.canvas.width = this.base.width;
    this.canvas.height = this.base.height;
    this.canvas.classList.toggle('tall', s.height > s.width);
    this.last = '';
  }

  /** Move the frame; nothing is drawn while it stands still. */
  frame(v: Glass): void {
    const key = `${v.x.toFixed(1)},${v.y.toFixed(1)},${v.w.toFixed(1)},${v.h.toFixed(1)}`;
    if (!this.base || key === this.last) return;
    this.last = key;
    const g = this.canvas.getContext('2d')!, k = this.k;
    g.drawImage(this.base, 0, 0);
    g.lineWidth = Math.max(1.5, k * 0.6);
    g.strokeStyle = '#ffe9a8';
    g.strokeRect(v.x * k, v.y * k, v.w * k, v.h * k);
  }
}

// The chart of a den (core/dens.ts), drawn as one would scratch it into a stone on the way: chambers, the passages
// between them, and how far somebody has come. The open ones bear the numbers of the list beneath.

import { openRooms } from '../core/dens';
import type { DenRoom, Lair, LairKind } from '../core/types';
import { icon } from './icons';

const ROCK: Record<LairKind, [string, string]> = {
  wolves: ['#3d3227', '#8a7355'], barrow: ['#353b3d', '#87908c'], trollDen: ['#35312c', '#837866'], wyrm: ['#3b2822', '#9a6a4c'], raiders: ['#35312c', '#837866'],
};
const H = 220, COL = 104, R = 31;

const dice = (a: number, b: number) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };

/** An uneven ring, always the same for the same chamber. */
function hollow(x: number, y: number, r: number, seed: number): string {
  const n = 11, p = Array.from({ length: n }, (_, k) => { const a = (k / n) * Math.PI * 2, d = r * (0.84 + dice(seed, k) * 0.34); return [x + Math.cos(a) * d * 1.12, y + Math.sin(a) * d]; });
  const mid = (i: number) => { const [a, b] = [p[i % n], p[(i + 1) % n]]; return `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`; };
  return `M${mid(n - 1)} ${p.map((q, i) => `Q${q[0].toFixed(1)} ${q[1].toFixed(1)} ${mid(i)}`).join(' ')}Z`;
}

export function denMap(l: Lair): string {
  const rooms = l.rooms!, open = openRooms(rooms), deep = rooms[rooms.length - 1].d, W = COL * (deep + 1) + 70, [rock, floor] = ROCK[l.kind];
  const wide = (d: number) => rooms.filter((r) => r.d === d).length;
  const at = rooms.map((r, i) => {
    const n = wide(r.d);
    return { x: 84 + r.d * COL + (dice(l.id, i) - 0.5) * 18, y: H / 2 + (r.row - (n - 1) / 2) * 104 + (dice(l.id, i + 40) - 0.5) * (n === 1 ? 46 : 16) };
  });
  const way = (a: { x: number; y: number }, b: { x: number; y: number }, k: number) =>
    `M${a.x.toFixed(1)} ${a.y.toFixed(1)} Q${((a.x + b.x) / 2).toFixed(1)} ${((a.y + b.y) / 2 + (dice(l.id + k, 9) - 0.5) * 34).toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
  const mouth = { x: 4, y: at[0].y + 14 };
  const ways = [{ d: way(mouth, at[0], 99), seen: true }, ...rooms.flatMap((r, i) => r.to.map((j) => ({ d: way(at[i], at[j], i * 9 + j), seen: !!r.done })))];
  const scratches = Array.from({ length: 46 }, (_, k) => {
    const x = dice(k, l.id) * W, y = dice(l.id, k + 7) * H, s = 5 + dice(k, 3) * 9;
    return `M${x.toFixed(0)} ${y.toFixed(0)}l${s.toFixed(0)} ${((dice(k, 5) - 0.5) * 7).toFixed(0)}`;
  }).join('');
  const room = (r: DenRoom, i: number) => {
    const { x, y } = at[i], n = open.indexOf(i), big = r.k === 'master' ? R * 1.22 : R, cls = r.done ? 'done' : n >= 0 ? 'open' : 'dark';
    const mark = r.done ? icon('done') : n >= 0 || r.k === 'master' ? icon(r.k === 'master' ? 'crown' : n >= 0 && r.k === 'quest' ? 'quest' : 'help') : '';
    return `<g class="room ${cls}" ${n >= 0 ? `data-room="${i}"` : ''}><path d="${hollow(x, y, big, l.id * 3 + i)}"/>
      ${n >= 0 ? `<text x="${x.toFixed(1)}" y="${(y + 9).toFixed(1)}" data-raw>${n + 1}</text>` : mark ? `<svg x="${(x - 11).toFixed(1)}" y="${(y - 11).toFixed(1)}" width="22" height="22">${mark}</svg>` : ''}</g>`;
  };
  return `<svg class="den-map" viewBox="0 0 ${W} ${H}" style="--rock:${rock};--floor:${floor}" role="img" aria-hidden="true">
    <rect width="${W}" height="${H}" rx="8" class="rock"/><path d="${scratches}" class="scratch"/>
    ${ways.map((w) => `<path d="${w.d}" class="way-edge"/>`).join('')}${ways.map((w) => `<path d="${w.d}" class="way ${w.seen ? 'seen' : ''}"/>`).join('')}
    ${rooms.map(room).join('')}</svg>`;
}

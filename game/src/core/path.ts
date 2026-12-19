import { DIRS, idx, inBounds } from './grid';
import type { Army, GameState, Point } from './types';
import { hostileAt, stepCost } from './world';

export interface PathStep extends Point {
  /** Cumulative cost from the start. */
  cost: number;
}

/**
 * A* over the 8-way grid. Hostile tiles may only be the final step (= an attack).
 * Returns the steps after the start, or null if unreachable.
 */
export function findPath(s: GameState, a: Army, tx: number, ty: number): PathStep[] | null {
  if (!inBounds(s, tx, ty) || (a.x === tx && a.y === ty)) return null;
  const n = s.width * s.height;
  const g = new Float64Array(n).fill(Infinity);
  const from = new Int32Array(n).fill(-1);
  const closed = new Uint8Array(n);
  const start = idx(s, a.x, a.y);
  const goal = idx(s, tx, ty);
  const h = (i: number) => Math.max(Math.abs((i % s.width) - tx), Math.abs(Math.floor(i / s.width) - ty));

  // Small binary heap of [f, index].
  const heap: [number, number][] = [];
  const push = (f: number, i: number) => {
    heap.push([f, i]);
    let c = heap.length - 1;
    while (c > 0) {
      const p = (c - 1) >> 1;
      if (heap[p][0] <= heap[c][0]) break;
      [heap[p], heap[c]] = [heap[c], heap[p]];
      c = p;
    }
  };
  const pop = (): [number, number] => {
    const top = heap[0];
    const last = heap.pop()!;
    if (heap.length) {
      heap[0] = last;
      let c = 0;
      for (;;) {
        const l = c * 2 + 1, r = l + 1;
        let m = c;
        if (l < heap.length && heap[l][0] < heap[m][0]) m = l;
        if (r < heap.length && heap[r][0] < heap[m][0]) m = r;
        if (m === c) break;
        [heap[m], heap[c]] = [heap[c], heap[m]];
        c = m;
      }
    }
    return top;
  };

  g[start] = 0;
  push(h(start), start);
  while (heap.length) {
    const [, cur] = pop();
    if (closed[cur]) continue;
    closed[cur] = 1;
    if (cur === goal) break;
    const cx = cur % s.width, cy = Math.floor(cur / s.width);
    // Warriors without a ship who step aboard one at sea go no further on foot.
    if (!a.ship && !a.sky && cur !== start && s.terrain[cur] === 'ocean') continue;
    for (const d of DIRS) {
      const nx = cx + d.x, ny = cy + d.y;
      if (!inBounds(s, nx, ny)) continue;
      const ni = idx(s, nx, ny);
      if (closed[ni]) continue;
      if (ni !== goal && hostileAt(s, a.owner, nx, ny)) continue;
      const c = stepCost(s, a, nx, ny);
      if (!isFinite(c)) continue;
      const ng = g[cur] + c;
      if (ng < g[ni]) {
        g[ni] = ng;
        from[ni] = cur;
        push(ng + h(ni), ni);
      }
    }
  }
  if (!isFinite(g[goal])) return null;

  const steps: PathStep[] = [];
  for (let i = goal; i !== start; i = from[i]) steps.push({ x: i % s.width, y: Math.floor(i / s.width), cost: g[i] });
  return steps.reverse();
}

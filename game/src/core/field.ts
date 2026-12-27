// The lie of the land on a battlefield. Every kind of country has a field of its own: open meadow, dense
// wood, ridges, a pass between cliffs, frozen pools, and a stream with fords where a river runs.

import { BH, BW } from './battleSize';
import type { TerrainId } from './types';

export interface Field {
  /** Trees, rocks and cliffs: nobody passes, arrows do. */
  obstacles: number[];
  /** Streams and ice too thin to bear a warrior: the same, but drawn as water. */
  water: number[];
  /** Shallows where the stream can be crossed. */
  fords: number[];
  /** Raised ground (Extended): better blows and shots against those below. */
  high: number[];
  /** Undergrowth and drifts (Extended): harder to hit with arrows from afar. */
  cover: number[];
  /** Cliffs among the obstacles, for the drawing. */
  cliffs: number[];
  /** The row where a road crosses the stream on a bridge. */
  bridge?: number;
  /** Rows where a boarding plank joins two ships. */
  planks?: number[];
}

export interface FieldOptions {
  terrain: TerrainId;
  /** Fought before walls: the ground there has been cleared of cliffs and streams. */
  walled: boolean;
  river?: boolean;
  road?: boolean;
  /** Raised ground and cover (Extended rules). */
  footing: boolean;
  /** Behind the walls: no country, but something built or dug. */
  inside?: Inside;
}

/** Where the last defenders of a place make their stand. */
export type Inside = 'plaza' | 'keep' | 'cloister' | 'den';

/** The two lines draw up in columns 0–1 and 9–11; all the rest lies between. */
const LEFT = 3, RIGHT = 7;
const at = (x: number, y: number) => y * BW + x;

/** The column of a ship's rail on the attackers' side; the other ship is its mirror image. */
export const RAIL = 4;

/** Two longships side by side, a strip of sea between them, and two or three planks thrown across.
 * Prow and stern are narrower than the deck amidships. */
export function layShips(rand: () => number): Field {
  const planks = rand() < 0.6 ? [1, rand() < 0.5 ? 3 : 4, 6] : [rand() < 0.5 ? 1 : 2, rand() < 0.5 ? 5 : 6];
  const water: number[] = [];
  for (const y of [0, BH - 1]) for (const x of [0, RAIL, BW - 1 - RAIL, BW - 1]) water.push(at(x, y));
  for (let y = 0; y < BH; y++) if (!planks.includes(y)) for (let x = RAIL + 1; x < BW - 1 - RAIL; x++) water.push(at(x, y));
  return { obstacles: [], water, fords: [], high: [], cover: [], cliffs: [], planks };
}

export function layField(rand: () => number, o: FieldOptions): Field {
  const f: Field = { obstacles: [], water: [], fords: [], high: [], cover: [], cliffs: [] };
  if (o.inside && o.inside !== 'den') return layInside(rand, o.inside, o.footing);
  if (o.terrain === 'ocean') return f;
  const int = (lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo + 1));
  const right = o.walled ? RIGHT - 1 : RIGHT;
  const taken = (i: number) => f.obstacles.includes(i) || f.water.includes(i) || f.fords.includes(i) || f.high.includes(i) || f.cover.includes(i);
  const scatter = (into: number[], n: number) => {
    for (let k = 0, done = 0; k < n * 4 && done < n; k++) {
      const i = at(int(LEFT, right), int(0, BH - 1));
      if (!taken(i)) { into.push(i); done++; }
    }
  };
  /** A patch of `n` squares that hang together. */
  const patch = (into: number[], n: number) => {
    const p = [at(int(LEFT, right), int(1, BH - 2))];
    for (let k = 0; k < n * 6 && p.length < n; k++) {
      const from = p[Math.floor(rand() * p.length)];
      const x = (from % BW) + int(-1, 1), y = Math.floor(from / BW) + int(-1, 1);
      if (x >= LEFT && x <= right && y >= 0 && y < BH && !p.includes(at(x, y))) p.push(at(x, y));
    }
    for (const i of p) if (!taken(i)) into.push(i);
  };

  if (o.inside) {
    scatter(f.obstacles, 6);
    if (o.footing) patch(f.high, 4);
    while (!crossable(f)) f.obstacles.pop();
    return f;
  }
  if (o.river && !o.walled) {
    // The stream winds from edge to edge; three fords, well apart, lead across.
    let x = int(LEFT + 1, RIGHT - 1);
    const rows: number[][] = [];
    for (let y = 0; y < BH; y++) {
      const was = x;
      x = Math.min(RIGHT - 1, Math.max(LEFT + 1, x + int(-1, 1)));
      rows.push(was === x ? [x] : [was, x]);
    }
    const fords = [int(0, 1), int(3, 4), int(6, 7)];
    if (o.road) f.bridge = fords[1];
    rows.forEach((xs, y) => { for (const q of xs) (fords.includes(y) ? f.fords : f.water).push(at(q, y)); });
  }
  switch (o.terrain) {
    case 'forest':
      scatter(f.obstacles, f.water.length ? 5 : 9);
      if (o.footing) scatter(f.cover, 7);
      break;
    case 'hills':
      if (o.footing) { patch(f.high, 6); patch(f.high, 5); }
      scatter(f.obstacles, 4);
      break;
    case 'mountains':
      // A pass: cliffs lean in from both sides.
      if (!o.walled && !f.water.length) for (let x = LEFT; x <= RIGHT; x++) {
        const mid = x === LEFT || x === RIGHT ? 0 : 1;
        for (const [edge, step] of [[0, 1], [BH - 1, -1]])
          for (let k = 0; k < (mid && rand() < 0.65 ? 2 : 1); k++) { f.obstacles.push(at(x, edge + step * k)); f.cliffs.push(at(x, edge + step * k)); }
      }
      if (o.footing) patch(f.high, 4);
      scatter(f.obstacles, 3);
      break;
    case 'tundra':
      if (!o.walled && !f.water.length) { patch(f.water, 4); patch(f.water, 3); }
      if (o.footing) scatter(f.cover, 4);
      scatter(f.obstacles, 2);
      break;
    default:
      if (o.footing) patch(f.cover, 4);
      scatter(f.obstacles, 2);
  }
  // However it falls out, there is a way across: stones give way until there is.
  while (!crossable(f)) {
    const loose = f.obstacles.findIndex((i) => !f.cliffs.includes(i));
    if (loose >= 0) f.obstacles.splice(loose, 1);
    else if (f.water.length) f.water.pop();
    else break;
  }
  return f;
}

/** A market square with its well and stalls, a pillared hall with a dais, a cloister round its garden. */
function layInside(rand: () => number, inside: Inside, footing: boolean): Field {
  const f: Field = { obstacles: [], water: [], fords: [], high: [], cover: [], cliffs: [] };
  const mid = BH / 2;
  if (inside === 'plaza') {
    // The well in the middle, and stalls left standing where they were.
    f.obstacles.push(at(5, mid - 1));
    const stalls = [at(4, 0), at(6, 1), at(3, mid + 1), at(6, BH - 2), at(4, BH - 1), at(7, mid + 1)];
    for (const i of stalls) if (rand() < 0.65) f.obstacles.push(i);
    // The steps of the hall.
    if (footing) f.high.push(at(8, mid - 1), at(8, mid));
  } else if (inside === 'keep') {
    for (const x of [3, 5, 7]) f.obstacles.push(at(x, 1), at(x, BH - 2));
    if (footing) for (let y = mid - 2; y < mid + 2; y++) f.high.push(at(8, y));
  } else {
    for (const x of [3, 7]) f.obstacles.push(at(x, 1), at(x, BH - 2));
    f.obstacles.push(at(5, mid - 1));
    if (footing) for (let y = mid - 2; y < mid + 2; y++) for (const x of [4, 5, 6]) if (!f.obstacles.includes(at(x, y))) f.cover.push(at(x, y));
  }
  return f;
}

/** Can warriors get from one line to the other, on a front of at least two squares at every step? */
export function crossable(f: Pick<Field, 'obstacles' | 'water'>): boolean {
  const shut = new Set([...f.obstacles, ...f.water]);
  const seen = new Set<number>(), queue: number[] = [];
  for (let y = 0; y < BH; y++) if (!shut.has(at(2, y))) { seen.add(at(2, y)); queue.push(at(2, y)); }
  while (queue.length) {
    const i = queue.pop()!, x = i % BW, y = Math.floor(i / BW);
    if (x === 8) return [...Array(RIGHT - LEFT + 1).keys()].every((k) => {
      let open = 0;
      for (let r = 0; r < BH; r++) if (!shut.has(at(LEFT + k, r))) open++;
      return open >= 2;
    });
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
      const nx = x + dx, ny = y + dy, n = at(nx, ny);
      if (nx < 2 || nx > 8 || ny < 0 || ny >= BH || shut.has(n) || seen.has(n)) continue;
      seen.add(n);
      queue.push(n);
    }
  }
  return false;
}

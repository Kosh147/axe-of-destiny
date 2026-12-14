import type { GameState, Point } from './types';

/** 8-way movement, like the original board. */
export const DIRS: readonly Point[] = [
  { x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 },
  { x: 1, y: 1 }, { x: 1, y: -1 }, { x: -1, y: 1 }, { x: -1, y: -1 },
];

type Dims = Pick<GameState, 'width' | 'height'>;

export const idx = (s: Dims, x: number, y: number) => y * s.width + x;
export const inBounds = (s: Dims, x: number, y: number) => x >= 0 && y >= 0 && x < s.width && y < s.height;
export const chebyshev = (a: Point, b: Point) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));

export function* neighbors(s: Dims, x: number, y: number): Generator<Point> {
  for (const d of DIRS) {
    const nx = x + d.x, ny = y + d.y;
    if (inBounds(s, nx, ny)) yield { x: nx, y: ny };
  }
}

export function* area(s: Dims, x: number, y: number, r: number): Generator<Point> {
  for (let dy = -r; dy <= r; dy++)
    for (let dx = -r; dx <= r; dx++) {
      const nx = x + dx, ny = y + dy;
      if (inBounds(s, nx, ny)) yield { x: nx, y: ny };
    }
}

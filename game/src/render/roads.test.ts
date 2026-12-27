import { describe, expect, it } from 'vitest';
import { newGame } from '../core/newGame';
import { idx } from '../core/grid';
import { layRoads, roadEdges } from './roads';
import type { RiverLine } from './terrainArt';

const TILE = 40;
function field() {
  const s = newGame({ mapSize: 'small', seed: 5, humans: 1, names: [], goal: 'saga', shortGoal: 10, difficulty: 'normal', rules: 'core' });
  s.roads.fill(0); s.settlements = []; s.castles = [];
  for (let x = 4; x < 12; x++) s.roads[idx(s, x, 6)] = 1;
  return s;
}
const dry = () => true;

describe('roads', () => {
  it('wind, but hold together from tile to tile', () => {
    const s = field(), net = layRoads(s, { dry, rivers: [] }, TILE);
    expect(net.edges).toHaveLength(7);
    for (const { a, b, pts } of net.edges) {
      expect(pts[0]).toEqual(net.at(a));
      for (const k of [0, 1]) expect(pts[pts.length - 1][k]).toBeCloseTo(net.at(b)[k], 6);
      expect(net.way(b, a)).toEqual([...pts].reverse());
      // Never far from the tiles they run through.
      for (const [, y] of pts) expect(Math.abs(y - 6.5 * TILE)).toBeLessThan(TILE * 0.75);
    }
    const ys = net.edges.flatMap((e) => e.pts.map((p) => p[1]));
    expect(Math.max(...ys) - Math.min(...ys)).toBeGreaterThan(8);
  });
  it('keep to the middle of the tile where there is water about', () => {
    const net = layRoads(field(), { dry: () => false, rivers: [] }, TILE);
    for (const { pts } of net.edges) for (const [, y] of pts) expect(y).toBeCloseTo(6.5 * TILE, 6);
  });
  it('cross every river on one bridge, of stone if the river is great', () => {
    const river = (x: number, flow: number): RiverLine => ({ pts: Array.from({ length: 81 }, (_, k) => [x * TILE, (2 + k / 10) * TILE]), width: Array(81).fill(4), flow: Array(81).fill(flow) });
    const net = layRoads(field(), { dry, rivers: [river(6.1, 3), river(9.2, 20)] }, TILE);
    expect(net.bridges.map((b) => b.stone).sort()).toEqual([false, true]);
  });
  it('cut no corners', () => {
    const s = field();
    s.roads[idx(s, 5, 7)] = 1;
    expect(roadEdges(s).filter(([a, b]) => [a, b].includes(idx(s, 5, 7)))).toEqual([[idx(s, 5, 6), idx(s, 5, 7)]]);
  });
});

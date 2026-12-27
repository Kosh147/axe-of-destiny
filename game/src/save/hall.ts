// The hall of fame of this browser: the best sagas ever finished here.

import { modOf } from '../core/mods';
import { scoreOf } from '../core/score';
import type { Difficulty, GameState, PathId, Rules } from '../core/types';

const KEY = 'axe-of-destiny-hall';
const KEEP = 20;

export interface HallEntry {
  /** The game and the player in it: a saga told twice counts once, by its better end. */
  id: string;
  name: string; path: PathId; color: number;
  rules: Rules; mod: string; difficulty: Difficulty;
  score: number; title: string; won: boolean; year: number; turn: number; at: number;
  /** Seconds at the table, for sagas begun since 0.33. */
  played?: number;
}

/** Every table has its own kind of game. */
export const tableId = (e: { rules: Rules; mod: string }) => (e.rules === 'core' ? 'core' : e.mod);

export function hall(): HallEntry[] {
  try { const all = JSON.parse(localStorage.getItem(KEY) ?? '[]'); return Array.isArray(all) ? all : []; } catch { return []; }
}

export function entriesOf(s: GameState, at: number): HallEntry[] {
  return s.players.filter((p) => p.kind === 'human').map((p) => {
    const score = scoreOf(s, p.id);
    return {
      id: `${s.gameId ?? s.settings.seed}:${p.id}`, name: p.name, path: p.path, color: p.color, rules: s.settings.rules, mod: modOf(s.settings),
      difficulty: s.settings.difficulty ?? 'normal', score: score.total, title: score.title, won: s.winner === p.id, year: s.year, turn: s.turn, at, played: s.played,
    };
  });
}

/** Add new entries to the old: the better of two ends of one saga, the best KEEP of each table. */
export function enter(old: HallEntry[], fresh: HallEntry[]): HallEntry[] {
  const best = new Map(old.map((e) => [e.id, e]));
  for (const e of fresh) if (!best.has(e.id) || best.get(e.id)!.score < e.score) best.set(e.id, e);
  const count = new Map<string, number>();
  return [...best.values()].sort((a, b) => b.score - a.score || a.at - b.at).filter((e) => {
    const n = (count.get(tableId(e)) ?? 0) + 1;
    count.set(tableId(e), n);
    return n <= KEEP;
  });
}

/** Write a finished game into the hall. */
export function record(s: GameState): void {
  try { localStorage.setItem(KEY, JSON.stringify(enter(hall(), entriesOf(s, Date.now())))); } catch { /* private mode */ }
}

/** The place of a saga in its table, from 1; 0 if it is not there. */
export function placeOf(id: string): number {
  const all = hall(), e = all.find((x) => x.id === id);
  return e ? all.filter((x) => tableId(x) === tableId(e)).indexOf(e) + 1 : 0;
}

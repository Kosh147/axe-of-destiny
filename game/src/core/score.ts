// What a saga is worth when it ends, and the title it earns.

import { GLORY_START } from './glory';
import { moddable } from './mods';
import type { Difficulty, GameState } from './types';

export const SCORE = moddable('score', {
  glory: 10, settlement: 20, lair: 30, victory: 1000,
  /** For a victory: so much for every month it came before this one. */
  haste: { before: 150, each: 10 },
  difficulty: { easy: 0.75, normal: 1, hard: 1.5, mythic: 2 } as Record<Difficulty, number>,
});

/** The least score for each title, the highest first. */
export const TITLES = moddable('titles', [
  { from: 7500, name: 'Chosen of the Gods' },
  { from: 5000, name: 'Name on every tongue' },
  { from: 3000, name: 'Ruler of note' },
  { from: 1800, name: 'Chieftain of renown' },
  { from: 900, name: 'Known in three valleys' },
  { from: 300, name: 'Remembered at home' },
  { from: 0, name: 'Forgotten by the skalds' },
]);

export interface ScorePart { key: 'glory' | 'settlement' | 'lair' | 'victory' | 'haste'; count: number; points: number }
export interface Score { parts: ScorePart[]; factor: number; total: number; title: string }

export const titleFor = (total: number): string => TITLES.find((t) => total >= t.from)!.name;

export function scoreOf(s: GameState, player: number): Score {
  const p = s.players[player], won = s.winner === player;
  const count = {
    glory: Math.max(0, p.glory - GLORY_START),
    settlement: s.settlements.filter((t) => t.owner === player).length,
    lair: p.stats.lairsCleared,
    victory: won ? 1 : 0,
    haste: won ? Math.max(0, SCORE.haste.before - s.turn) : 0,
  };
  const each = { glory: SCORE.glory, settlement: SCORE.settlement, lair: SCORE.lair, victory: SCORE.victory, haste: SCORE.haste.each };
  const parts = (Object.keys(count) as ScorePart['key'][])
    .map((key) => ({ key, count: count[key], points: count[key] * each[key] })).filter((x) => x.count > 0);
  // A difficulty of one's own making counts as Normal at the most.
  const level = SCORE.difficulty[s.settings.difficulty ?? 'normal'], factor = s.settings.tuning ? Math.min(1, level) : level;
  const total = Math.round(parts.reduce((n, x) => n + x.points, 0) * factor);
  return { parts, factor, total, title: titleFor(total) };
}

// The news that chieftains hear. A line may carry the place it speaks of, so that the reader can go and look.

import type { GameState } from './types';

const MARK = '\t@';

/** Tell a chieftain something, and where it happened. */
export function report(s: GameState, player: number, msg: string, at?: { x: number; y: number } | null): void {
  (s.reports[player] ??= []).push(at ? `${msg}${MARK}${at.x},${at.y}` : msg);
}

/** A line of news taken apart again: its words, and its place if it has one. */
export function readReport(line: string): { text: string; at?: { x: number; y: number } } {
  const i = line.lastIndexOf(MARK);
  if (i < 0) return { text: line };
  const [x, y] = line.slice(i + MARK.length).split(',').map(Number);
  return { text: line.slice(0, i), at: { x, y } };
}

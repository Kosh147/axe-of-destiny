// The odder things that gods ask for (0.39): errands, feasts, riddles, quiet months, an empty purse and deeds of daring.
// What counts towards them is counted here; core/quests.ts judges it. Only people are asked for these: see `plain`.

import type { Objective, QuestDef } from '../content/quests';
import { ERRAND_NEWS, NAGS, RIDDLES } from '../content/tasks';
import { disc, idx } from './grid';
import { report } from './news';
import { rand } from './rng';
import type { GameState, Player, StatKey } from './types';
import { exhaust, settlementAt, settlementById } from './world';

/** A feast: how many must sit down to it, and what it costs. */
export const FEAST_GUESTS = 8, FEAST_COST = 100;
/** No more than this in the chest is poverty. */
export const POOR = 30;

export const tally = (p: Player, k: StatKey, n = 1) => { p.stats[k] = (p.stats[k] ?? 0) + n; };
const asks = (o: Objective, k: StatKey) => o.type === 'stat' && o.stat === k;

/** Nothing is left of the last quest. */
export function freshStart(p: Player): void {
  for (const k of ['struck', 'conquered', 'seats', 'since', 'plain', 'mark', 'fought', 'feastAt', 'riddle', 'riddleAt', 'riddled'] as const) delete p.quest[k];
}

/** What is told of a battle won by those who attacked. */
export function braveDeeds(p: Player, ours: number, theirs: number, lost: number, lone: boolean): void {
  if (theirs > ours) tally(p, 'outnumbered');
  if (theirs >= 3 && !lost) tally(p, 'unscathed');
  if (theirs >= 2 && lone) tally(p, 'loneHero');
}

// ─── Errands ───────────────────────────────────────────────────────────────

const steps = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));

/** All that can be walked to from here. */
function walkable(s: GameState, x: number, y: number): Uint8Array {
  const seen = new Uint8Array(s.terrain.length), queue = [idx(s, x, y)];
  seen[queue[0]] = 1;
  for (let i = queue.pop(); i !== undefined; i = queue.pop())
    for (const n of disc(s, i % s.width, Math.floor(i / s.width), 1)) {
      const k = idx(s, n.x, n.y);
      if (!seen[k] && s.terrain[k] !== 'ocean') { seen[k] = 1; queue.push(k); }
    }
  return seen;
}

/** The god names a place: farther off for each errand done, and on the same land if there is one. */
export function appoint(s: GameState, player: number): void {
  const p = s.players[player], from = settlementById(s, p.capitalId) ?? s.armies.find((a) => a.owner === player);
  delete p.quest.mark;
  if (!from) return;
  const done = (p.stats.errands ?? 0) - (p.quest.baseline.errands ?? 0), far = 9 + done * 4;
  const land = walkable(s, from.x, from.y), mine = s.armies.filter((a) => a.owner === player);
  const free = s.settlements.filter((t) => t.owner !== player && steps(t, from) > 4 && !mine.some((a) => steps(a, t) <= 2));
  const near = free.filter((t) => land[idx(s, t.x, t.y)]);
  const list = (near.length ? near : free).sort((a, b) => Math.abs(steps(a, from) - far) - Math.abs(steps(b, from) - far)).slice(0, 4);
  const to = list[Math.floor(rand(s) * list.length)];
  if (!to) { tally(p, 'errands'); return; } // the whole world is yours: nobody is left to be told anything
  p.quest.mark = { x: to.x, y: to.y, name: to.name };
  for (const t of disc(s, to.x, to.y, 1)) p.explored[idx(s, t.x, t.y)] = 1;
  report(s, player, `You are to carry a message to ${to.name}. A group beside it is near enough to shout.`, to);
}

/** Has anyone come within shouting distance? */
function deliver(s: GameState, player: number, target: number): void {
  const p = s.players[player], m = p.quest.mark;
  if (!m) return appoint(s, player);
  if (!s.armies.some((a) => a.owner === player && steps(a, m) <= 1)) return;
  tally(p, 'errands');
  delete p.quest.mark;
  report(s, player, ERRAND_NEWS[Math.floor(rand(s) * ERRAND_NEWS.length)].replaceAll('{place}', m.name), m);
  if ((p.stats.errands ?? 0) - (p.quest.baseline.errands ?? 0) < target) appoint(s, player);
}

/** What the month adds to the quest in hand. */
export function countMonth(s: GameState, player: number, o: Objective): void {
  const p = s.players[player];
  if (asks(o, 'errands')) deliver(s, player, (p.quest.goal ?? (o as { count: number }).count));
  if (asks(o, 'poorMonths') && p.gold <= POOR) tally(p, 'poorMonths');
  if (asks(o, 'quietMonths')) {
    if (!p.quest.fought) tally(p, 'quietMonths');
    else {
      if ((p.stats.quietMonths ?? 0) > (p.quest.baseline.quietMonths ?? 0)) report(s, player, 'So much for the quiet months. The count begins again.');
      p.quest.baseline.quietMonths = p.stats.quietMonths ?? 0;
    }
  }
  delete p.quest.fought;
}

/** A god who is kept waiting says so, and not always politely. */
export function nag(s: GameState, player: number, q: QuestDef): void {
  const p = s.players[player], months = s.turn - (p.quest.since ?? s.turn);
  if (p.kind === 'ai' || months < 8 || months % 8) return;
  report(s, player, NAGS[Math.floor(rand(s) * NAGS.length)].replaceAll('{god}', q.god));
}

// ─── What the chieftain does with their own hands ──────────────────────────

/** Why no feast can be held, or null. */
export function cannotFeast(s: GameState, player: number): string | null {
  const p = s.players[player], hall = settlementById(s, p.capitalId);
  if (!hall) return 'You have no hall to feast in.';
  if (p.quest.feastAt === s.turn) return 'Everyone is still under the table. Try again next month.';
  if (p.gold < FEAST_COST) return `A feast costs ${FEAST_COST} gold.`;
  const guests = s.armies.filter((a) => a.owner === player && a.x === hall.x && a.y === hall.y).reduce((n, a) => n + a.units.length, 0);
  return guests < FEAST_GUESTS ? `Only ${guests} warriors are in ${hall.name}. A feast needs ${FEAST_GUESTS}.` : null;
}

export function throwFeast(s: GameState, player: number): string | null {
  const why = cannotFeast(s, player), p = s.players[player];
  if (why) return why;
  p.gold -= FEAST_COST;
  p.quest.feastAt = s.turn;
  tally(p, 'feasts');
  const hall = settlementById(s, p.capitalId)!;
  // Nobody marches anywhere after that.
  for (const a of s.armies) if (a.owner === player && a.x === hall.x && a.y === hall.y) exhaust(a);
  return null;
}

/** The artefacts a chieftain can lay hands on. */
export const treasuresOf = (s: GameState, player: number) => s.items.filter((it) => it.artefact && (it.holder !== null
  ? s.armies.some((a) => a.owner === player && a.units.some((u) => u.id === it.holder)) : settlementAt(s, it.x, it.y)?.owner === player));

export function giveTreasure(s: GameState, player: number, item: number): string | null {
  if (!treasuresOf(s, player).some((it) => it.id === item)) return 'You have no such thing.';
  s.items = s.items.filter((it) => it.id !== item);
  tally(s.players[player], 'treasures');
  return null;
}

/** The riddle that waits, or null if the god has heard enough for this month. The answers stand in an order of their own; `right` is the place of the true one. */
export function riddleNow(s: GameState, player: number): { text: string; answers: string[]; right: number } | null {
  const k = s.players[player].quest;
  if (k.riddleAt === s.turn) return null;
  if (k.riddle === undefined) {
    const fresh = RIDDLES.map((_, i) => i).filter((i) => !k.riddled?.includes(i));
    k.riddle = fresh.length ? fresh[Math.floor(rand(s) * fresh.length)] : 0;
    (k.riddled ??= []).push(k.riddle);
  }
  const r = RIDDLES[k.riddle % RIDDLES.length], shift = (k.riddle * 7 + player + s.settings.seed) % r.answers.length;
  const answers = r.answers.map((_, i) => r.answers[(i + shift) % r.answers.length]);
  return { text: r.text, answers, right: answers.indexOf(r.answers[0]) };
}

/** One answer a month. True if it was the right one. */
export function answerRiddle(s: GameState, player: number, answer: number): boolean {
  const r = riddleNow(s, player), p = s.players[player];
  if (!r) return false;
  p.quest.riddleAt = s.turn;
  delete p.quest.riddle;
  if (answer !== r.right) return false;
  tally(p, 'riddles');
  return true;
}

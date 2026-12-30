// Quest engine: which quests are open, progress, completion and rewards.
// The quests themselves are data in content/quests.ts.

import { CLASSIC_TALES, CLASSIC_TASKS } from '../content/classicQuests';
import { FINAL_WAYS, HOLD, QUEST_BY_ID, QUESTS, type Objective, type QuestDef, type Reward } from '../content/quests';
import { gloryFor } from './glory';
import { disc, idx } from './grid';
import { appoint, countMonth, FEAST_GUESTS, freshStart, nag, POOR } from './tasks';
import { artefactCount, describeItem } from './items';
import { hoardArtefact, newLair } from './lairs';
import { report } from './news';
import { rand } from './rng';
import { economy, militiaTypeFor, monasteryGuard, sizeOf } from './settlement';
import type { GameState, PathId, Player, ShipMagic, StatKey, UnitType } from './types';
import { godHome } from '../content/gods';
import { armiesAt, makeUnit, newId, reveal, settlementById } from './world';
import { difficultyOf } from '../data/difficulty';
import { ARMY_MAX, giftKind, isHero, nameOf } from '../data/units';

export type QuestStatus = 'locked' | 'available' | 'active' | 'completed';

/** Is the extended ruleset in play (settlement buildings, shut gates and ladders)? */
export const extendedRules = (s: GameState) => (s.settings.rules ?? 'extended') === 'extended';

/** Quests that make sense under the game's rules. Both rulesets now have lairs, so every quest is in play. */
export const questInPlay = (_s: GameState | undefined, _q: QuestDef) => true;

export const questsForPath = (p: Player, s?: GameState) => QUESTS.filter((q) => q.path === p.path && questInPlay(s, q));

export function questStatus(p: Player, q: QuestDef): QuestStatus {
  if (p.quest.completed.includes(q.id)) return 'completed';
  if (p.quest.active === q.id) return 'active';
  return missingFor(p, q).length ? 'locked' : 'available';
}

/** A god of another people: may be served for the gifts, but never has to be. */
export const optionalQuest = (q: QuestDef) => godHome(q.god, q.path) !== q.path;

/** The gods still to be satisfied before this one will speak: all of the Path's own people on the tiers below. */
export const missingFor = (p: Player, q: QuestDef): QuestDef[] =>
  QUESTS.filter((o) => o.path === q.path && o.tier < q.tier && !optionalQuest(o) && !p.quest.completed.includes(o.id));

export const availableQuests = (p: Player, s?: GameState) => questsForPath(p, s).filter((q) => questStatus(p, q) === 'available');

/** What the god asks of this chieftain: Classic, computer chieftains, and quests older than their new task, keep to the plain one. */
export const objectiveOf = (s: GameState, p: Player, q: QuestDef): Objective =>
  (!extendedRules(s) && p.kind === 'human' && !(p.quest.plain && p.quest.active === q.id) && CLASSIC_TASKS[q.id]) ||
  (q.plain && (!extendedRules(s) || p.kind === 'ai' || (p.quest.plain && p.quest.active === q.id)) ? q.plain : q.objective);
/** The name of a quest and its tale, as this game tells it. */
export const taleOf = (s: GameState, q: QuestDef): { title: string; text: string } => {
  // Taken before Classic asked for great places: the tale that goes with its old task.
  if (extendedRules(s) || (CLASSIC_TASKS[q.id] && s.players[s.current].quest.active === q.id && s.players[s.current].quest.plain)) return q;
  return CLASSIC_TALES[q.id] ?? q;
};
export const activeTask = (s: GameState, p: Player): Objective | undefined => { const q = activeQuest(p); return q && objectiveOf(s, p, q); };

const seeksSeat = (q: QuestDef) => q.objective.type === 'dominion' || (q.objective.type === 'stat' && q.objective.stat === 'capitalsTaken');
const rivalSeats = (s: GameState, player: number) =>
  s.players.filter((o) => o.id !== player && o.alive && !s.players[player].quest.seats?.includes(o.id)).map((o) => settlementById(s, o.capitalId)).filter((t) => !!t);

/** The god shows where the nearest rival has his seat. */
function showSeat(s: GameState, player: number, q: QuestDef): void {
  const p = s.players[player], home = settlementById(s, p.capitalId);
  const far = (t: { x: number; y: number }) => (home ? Math.hypot(t.x - home.x, t.y - home.y) : 0);
  const seat = rivalSeats(s, player).sort((a, b) => far(a) - far(b))[0];
  if (!seat) return;
  for (const t of disc(s, seat.x, seat.y, 2)) p.explored[idx(s, t.x, t.y)] = 1;
  report(s, player, `${q.god} shows you the nearest of your rivals’ capitals: ${seat.name}.`, seat);
}

const plundered = (p: Player, id: number) => !!p.quest.struck?.some((k) => k.holy && k.id === id);

/** A god who asks for monasteries points them out. When too few are left in the world, monks raise a new house in some
 * quiet place that nobody rules. */
function showMonasteries(s: GameState, player: number, count: number): void {
  const p = s.players[player], home = settlementById(s, p.capitalId);
  const far = (t: { x: number; y: number }) => (home ? Math.hypot(t.x - home.x, t.y - home.y) : 0);
  const left = () => s.settlements.filter((t) => t.monastery && !plundered(p, t.id)).sort((a, b) => far(a) - far(b));
  while (left().length < count) {
    const quiet = s.settlements.filter((t) => t.owner === null && !t.monastery && t.pop < 25 && !armiesAt(s, t.x, t.y).length).sort((a, b) => a.pop - b.pop).slice(0, 8);
    const site = quiet[Math.floor(rand(s) * quiet.length)];
    if (!site) break;
    Object.assign(site, { monastery: true, pop: 6 + Math.floor(rand(s) * 7), treasury: Math.max(40, site.treasury), built: [], sacked: 0, peace: 0, militia: monasteryGuard().map((t) => makeUnit(s, t)) });
    report(s, player, `Monks have raised a house in ${site.name}, and carry their silver there.`, site);
  }
  for (const t of left().slice(0, count)) for (const c of disc(s, t.x, t.y, 1)) p.explored[idx(s, c.x, c.y)] = 1;
}

/** A god who asks for great places brought low names them: the nearest that are large enough. Where the world has too few,
 * the largest of the independent ones have grown rich on trade in the meantime, and keep men enough to guard it. */
function showGreat(s: GameState, player: number, families: number, count: number): void {
  const p = s.players[player], home = settlementById(s, p.capitalId);
  const far = (t: { x: number; y: number }) => (home ? Math.hypot(t.x - home.x, t.y - home.y) : 0);
  const foreign = () => s.settlements.filter((t) => t.owner !== player && !t.monastery);
  const great = () => foreign().filter((t) => t.pop >= families);
  // One more than asked, so that there is a choice.
  while (great().length < count + 1) {
    const next = foreign().filter((t) => t.owner === null && t.pop > 0 && t.pop < families).sort((a, b) => b.pop - a.pop)[0];
    if (!next) break;
    next.pop = families + Math.floor(rand(s) * families * 0.1);
    const size = sizeOf(next.pop), cap = economy(s, next).militiaCap;
    next.militia = Array.from({ length: cap }, (_, i) => makeUnit(s, militiaTypeFor(i, size, next)));
    report(s, player, `Traders tell that ${next.name} has grown rich, and that ${next.pop} families live there now.`, next);
  }
  for (const t of great().sort((a, b) => far(a) - far(b)).slice(0, count + 1)) for (const c of disc(s, t.x, t.y, 1)) p.explored[idx(s, c.x, c.y)] = 1;
}

/** A god who asks for treasures tells where they lie: in the nearest dens. */
function showHoards(s: GameState, player: number, count: number): void {
  const p = s.players[player], home = settlementById(s, p.capitalId);
  const far = (t: { x: number; y: number }) => (home ? Math.hypot(t.x - home.x, t.y - home.y) : 0);
  const rich = () => s.lairs.filter((l) => l.treasure?.artefact);
  for (let k = 0; k < count && rich().length < count; k++) {
    const poor = s.lairs.filter((l) => !l.treasure?.artefact).sort((a, b) => far(a) - far(b))[0] ?? newLair(s);
    if (!poor) break;
    poor.treasure = hoardArtefact(() => rand(s));
  }
  for (const l of rich().sort((a, b) => far(a) - far(b)).slice(0, count)) for (const t of disc(s, l.x, l.y, 1)) p.explored[idx(s, t.x, t.y)] = 1;
}

/** What a chieftain has now of the thing a god asks to see; null for deeds, which are counted from the oath. */
function possessed(s: GameState, player: number, o: Objective): number | null {
  const p = s.players[player], owned = () => s.settlements.filter((t) => t.owner === player);
  const units = () => s.armies.filter((a) => a.owner === player).flatMap((a) => a.units);
  switch (o.type) {
    case 'settlements': return owned().length;
    case 'population': return owned().reduce((n, t) => n + t.pop, 0);
    case 'gold': return p.gold;
    case 'warriors': return units().length;
    case 'heroes': return units().filter((u) => isHero(u.type)).length;
    case 'artefacts': return artefactCount(s, player);
    case 'ships': return s.armies.filter((a) => a.owner === player && (a.ship || a.sky)).length + s.beached.filter((b) => b.owner === player).length;
    case 'sorts': return Math.max(0, ...s.armies.filter((a) => a.owner === player).map((a) => new Set(a.units.map((u) => u.type)).size));
    case 'city': return Math.max(0, ...owned().map((t) => t.pop));
    case 'castles': return s.castles.filter((c) => c.owner === player).length;
    case 'friends': return friendly(s, player).length;
    case 'explored': return Math.floor((p.explored.reduce((n, v) => n + v, 0) / p.explored.length) * 100);
    default: return null;
  }
}

const rivalsOf = (s: GameState, player: number) => s.players.filter((o) => o.id !== player && o.alive);
const friendly = (s: GameState, player: number) => rivalsOf(s, player).filter((o) => s.diplomacy.relations[player][o.id] === 'peace');

/** The gods ask less of players on the easier levels. Computer chieftains are always held to the tale. */
const lenience = (s: GameState, player: number) => (s.players[player].kind === 'ai' ? 1 : difficultyOf(s).quest);

const softer = new Map<string, Objective>();
/** The task of the tale, as large as this level of difficulty makes it. Single deeds and the last task stay as they are. */
export function softened(s: GameState, player: number, o: Objective): Objective {
  const k = lenience(s, player);
  if (k === 1 || o.type === 'dominion') return o;
  const key = `${k}:${JSON.stringify(o)}`, had = softer.get(key);
  if (had) return had;
  const least = (n: number, step = 1) => Math.max(1, Math.round((n * k) / step) * step);
  const made: Objective = o.type === 'explored' ? { ...o, percent: least(o.percent, 5) || 5 }
    : o.type === 'stat' ? { ...o, count: least(o.count, o.stat === 'offerings' || o.stat === 'goldGiven' ? 10 : 1), ...(o.or && { or: { ...o.or, count: least(o.or.count) } }) }
    // A pair of great places is a pair: only on the easiest level does the god make do with fewer.
    : o.type === 'conquer' ? (k < 0.6 ? { ...o, count: least(o.count) } : o)
    : { ...o, count: least(o.count, o.type === 'gold' ? 50 : o.type === 'population' ? 10 : 1) };
  softer.set(key, made);
  return made;
}

/** What a god asks of this chieftain. Nobody is thanked for what they had already: those who have as much as the
 * tale asks, or nearly, are asked for more, and the higher the god the more. */
export function goalOf(s: GameState, player: number, q: QuestDef): number {
  const o = softened(s, player, objectiveOf(s, s.players[player], q)), t = q.tier * lenience(s, player), have = possessed(s, player, o) ?? 0;
  // Computer chieftains cannot plan for it as people can: of them a little more than they have is enough.
  if (s.players[player].kind === 'ai' && possessed(s, player, o) !== null) return Math.min(Math.max(o.type === 'explored' ? o.percent : (o as { count: number }).count, have + 1), o.type === 'explored' ? 100 : Infinity);
  switch (o.type) {
    case 'settlements': {
      // Never more than the last task of all would ask.
      const world = Math.floor((s.settlements.filter((x) => !x.monastery && (x.pop > 0 || x.owner !== null)).length * 2) / 3);
      return Math.max(Math.min(o.count, Math.max(have + 1, world)), Math.min(have + 1 + Math.ceil(t / 2), Math.max(have + 1, world)));
    }
    case 'population': return Math.max(o.count, Math.ceil((have * (1.1 + t * 0.05)) / 10) * 10);
    case 'gold': return Math.max(o.count, Math.ceil((have + t * 150) / 50) * 50);
    case 'warriors': return Math.max(o.count, have + 2 * t);
    case 'ships': case 'castles': return Math.max(o.count, have + 1);
    case 'sorts': return Math.max(o.count, Math.min(ARMY_MAX, have + 1));
    case 'city': return Math.max(o.count, have + 3 * Math.ceil(t));
    // Never more than the world has to offer.
    case 'friends': return Math.max(1, Math.min(Math.max(o.count, have + 1), rivalsOf(s, player).length));
    case 'heroes': return Math.max(o.count, have + (t >= 4 ? 2 : 1));
    case 'artefacts': return Math.max(o.count, have + Math.max(1, t - 2));
    case 'explored': return Math.max(o.percent, Math.min(have + 5 + 2 * t, Math.ceil(have + (100 - have) / 2)));
    default: return 'count' in o ? o.count : 0;
  }
}

/** The other way to do the last task: how much of it this chieftain must hold. It is agreed when the task is taken, and
 * grows with what is there already, so that nobody is done on the day he begins. */
function wayCount(s: GameState, player: number): number {
  const p = s.players[player], o = FINAL_WAYS[p.path] as Objective & { count: number }, have = possessed(s, player, o) ?? 0, k = Math.max(0.8, lenience(s, player));
  const least = o.count * k;
  switch (o.type) {
    // Two families in five of all that live in the world.
    case 'population': return Math.ceil(Math.max(least, s.settlements.reduce((n, t) => n + (t.monastery ? 0 : t.pop), 0) * 0.4 * k, have * 1.4) / 10) * 10;
    case 'gold': return Math.ceil((least + have) / 100) * 100;
    case 'artefacts': return Math.ceil(Math.max(least, have + 4));
    default: return Math.ceil(Math.max(least, have * 1.5));
  }
}
export function secondWay(s: GameState, player: number): { task: string; value: number; target: number; held: number; hold: number } {
  const p = s.players[player], q = activeQuest(p), o = FINAL_WAYS[p.path], target = (q?.final && p.quest.way) || wayCount(s, player);
  return { task: describeObjective({ ...o, count: target } as Objective), value: possessed(s, player, o) ?? 0, target, held: p.quest.held ?? 0, hold: HOLD };
}

/** The end of a month with the last task in hand: is the other way held, and for how long? True when it is done. */
function heldLongEnough(s: GameState, player: number): boolean {
  const p = s.players[player];
  p.quest.way ??= wayCount(s, player);
  const w = secondWay(s, player);
  if (w.value < w.target) {
    if (p.quest.held) report(s, player, 'You no longer hold what the last task asks for: the months are counted from the beginning.');
    delete p.quest.held;
    return false;
  }
  p.quest.held = (p.quest.held ?? 0) + 1;
  if (p.quest.held === 1) for (const o of s.players) if (o.alive && o.id !== player)
    report(s, o.id, `${p.name} has done what the last task asks for: “${w.task}”. In ${HOLD - 1} months it will be too late to take it from them.`);
  return p.quest.held >= HOLD;
}

export function chooseQuest(s: GameState, player: number, id: string): string | null {
  const p = s.players[player];
  const q = QUEST_BY_ID.get(id);
  if (!q || q.path !== p.path || !questInPlay(s, q)) return 'Unknown quest.';
  if (p.quest.active) return 'Finish your current quest first.';
  if (questStatus(p, q) !== 'available') return 'That god will not speak with you yet.';
  p.quest.active = id;
  p.quest.baseline = { ...p.stats };
  freshStart(p);
  p.quest.goal = goalOf(s, player, q);
  p.quest.since = s.turn;
  if (q.final) p.quest.way = wayCount(s, player);
  if (q.final) for (const o of s.players) if (o.id !== player && o.alive)
    (s.reports[o.id] ??= []).push(`${q.god} has set ${p.name} the last task of all: \u201c${describeObjective(softened(s, player, q.objective))}\u201d, or \u201c${secondWay(s, player).task}\u201d for ${HOLD} months. Once it is done, the saga is theirs.`);
  // A god who asks for monsters slain sees to it that there are some, and shows where they lair.
  const mine = objectiveOf(s, p, q), task = softened(s, player, mine);
  if (task.type === 'stat' && task.stat === 'lairsCleared') {
    const enough = task.count + 1;
    // Wyrms do not count: few can face one.
    for (let k = 0; k < 12 && s.lairs.filter((l) => l.kind !== 'wyrm').length < enough; k++) if (!newLair(s)) break;
    const home = settlementById(s, p.capitalId);
    if (home) for (const l of [...s.lairs].sort((a, b) => Math.hypot(a.x - home.x, a.y - home.y) - Math.hypot(b.x - home.x, b.y - home.y)).slice(0, task.count + 1))
      for (const t of disc(s, l.x, l.y, 1)) p.explored[idx(s, t.x, t.y)] = 1;
  }
  if (task.type === 'stat' && task.stat === 'monasteries') showMonasteries(s, player, task.count);
  if (task.type === 'conquer') showGreat(s, player, task.families, task.count);
  if (mine.type === 'artefacts') showHoards(s, player, p.quest.goal! - artefactCount(s, player));
  if (task.type === 'stat' && task.stat === 'treasures') showHoards(s, player, task.count - artefactCount(s, player));
  if (task.type === 'stat' && task.stat === 'errands') appoint(s, player);
  // And one who asks for a rival's seat shows the nearest.
  if (seeksSeat(q)) showSeat(s, player, q);
  return null;
}

export const activeQuest = (p: Player) => (p.quest.active ? QUEST_BY_ID.get(p.quest.active) : undefined);

/** How near a chieftain is to the mastery of the world: settlements ruled and needed, rivals brought down and living. */
export function dominionOf(s: GameState, player: number, [a, b]: [number, number]): { towns: number; need: number; seats: number; rivals: number } {
  const p = s.players[player], living = s.players.filter((o) => o.id !== player && o.alive);
  // Monasteries cannot be ruled, so they do not count.
  const peopled = s.settlements.filter((t) => !t.monastery && (t.pop > 0 || t.owner !== null));
  return {
    towns: peopled.filter((t) => t.owner === player).length, need: Math.max(1, Math.ceil((peopled.length * a) / b)),
    seats: living.filter((o) => p.quest.seats?.includes(o.id)).length, rivals: living.length,
  };
}

/** Current and target values of a quest objective. */
export function progress(s: GameState, player: number, told: Objective): { value: number; target: number } {
  const p = s.players[player];
  const have = possessed(s, player, told);
  if (have !== null) return { value: have, target: askedOf(s, player, told) };
  const o = softened(s, player, told);
  switch (o.type) {
    case 'stat': {
      const done = (k: StatKey) => (p.stats[k] ?? 0) - (p.quest.baseline[k] ?? 0);
      // Either will do: the lesser deeds are counted until the great one is done.
      if (o.or && done(o.stat) < o.count) {
        const { families, count } = o.or;
        return { value: families ? (p.quest.struck ?? []).filter((k) => !k.holy && k.pop >= families).length : done(o.or.stat), target: count };
      }
      return { value: done(o.stat), target: o.count };
    }
    case 'conquer': return { value: (p.quest.conquered ?? []).filter((k) => k.pop >= o.families).length, target: o.count };
    case 'dominion': {
      const d = dominionOf(s, player, o.share);
      return d.seats >= d.rivals ? { value: d.need, target: d.need } : { value: d.towns, target: d.need };
    }
    default: return { value: 0, target: 1 };
  }
}

/** How much of it: what was agreed when the quest in hand was taken, or what would be asked now. */
function askedOf(s: GameState, player: number, o: Objective): number {
  const p = s.players[player], active = activeQuest(p), base = 'percent' in o ? o.percent : 'count' in o ? o.count : 0;
  if (active && objectiveOf(s, p, active) === o) return p.quest.goal ?? base;
  const q = QUESTS.find((x) => x.objective === o || x.plain === o || CLASSIC_TASKS[x.id] === o);
  return q ? goalOf(s, player, q) : base;
}

/** The task as this chieftain would have to do it. */
export function taskOf(s: GameState, player: number, q: QuestDef): string {
  const o = objectiveOf(s, s.players[player], q);
  if (possessed(s, player, o) === null) return describeObjective(softened(s, player, o));
  const n = askedOf(s, player, o);
  return describeObjective((o.type === 'explored' ? { ...o, percent: n } : { ...o, count: n }) as Objective);
}

/** Has the god asked for more than the tale says, because so much was there already? */
export function raisedTask(s: GameState, player: number, q: QuestDef): boolean {
  const told = objectiveOf(s, s.players[player], q), o = softened(s, player, told);
  return possessed(s, player, o) !== null && askedOf(s, player, told) > ('percent' in o ? o.percent : (o as { count: number }).count);
}

const STAT_TEXT: Record<StatKey, [string, string]> = {
  raids: ['Raid, sack, burn or seize a settlement', 'times'],
  burns: ['Burn a settlement to the ground', 'times'],
  sacks: ['Sack a settlement', 'times'],
  battlesWon: ['Win a battle', 'times'],
  colonies: ['Found a new colony (colonise an empty site or settle a conquered one)', 'times'],
  capitalsTaken: ['Take, sack or burn a rival’s capital', 'times'],
  rivalTowns: ['Take, sack or burn a rival’s settlement', 'times'],
  monasteries: ['Plunder a monastery', 'times'],
  daughtersGiven: ['Give a daughter in marriage to the god', ''],
  offerings: ['Offer gold at the god’s altar', 'gold'],
  lairsCleared: ['Clear a monster lair', 'times'],
  outnumbered: ['Attack more warriors than you have brought, and win', 'times'],
  unscathed: ['Attack three enemies or more, and win without losing anyone', 'times'],
  loneHero: ['Let a hero go alone against two enemies or more, and win', 'times'],
  errands: ['Carry the god’s word to a distant place', ''], feasts: [`Throw a feast in your capital for ${FEAST_GUESTS} warriors or more`, 'times'],
  treasures: ['Give the god one of your artefacts', ''], goldGiven: ['', ''], quietMonths: ['', ''], poorMonths: ['', ''], riddles: ['Answer a riddle', ''],
};

export function describeObjective(o: Objective): string {
  switch (o.type) {
    case 'stat': {
      const [text, unit] = STAT_TEXT[o.stat];
      if (o.or) return o.or.families ? `${text}, or ${o.or.count} of their settlements with ${o.or.families} families or more` : `${text}, or take, sack or burn ${o.or.count} settlements of rivals`;
      if (o.stat === 'monasteries') return `Plunder ${o.count} different monasteries`;
      if (o.stat === 'offerings') return `Offer ${o.count} gold at the god’s altar`;
      if (o.stat === 'goldGiven') return `Give the other chieftains ${o.count} gold as gifts`;
      if (o.stat === 'quietMonths') return `Attack nobody for ${o.count} months in a row`;
      if (o.stat === 'poorMonths') return `End ${o.count} months with no more than ${POOR} gold in your treasury`;
      if (o.count === 1) return text;
      if (o.stat === 'errands') return `Carry the god’s word to ${o.count} distant places, one after another`;
      if (o.stat === 'treasures') return `Give the god ${o.count} of your artefacts`;
      if (o.stat === 'riddles') return `Answer ${o.count} riddles`;
      return `${text} ${o.count} ${unit}`.trim();
    }
    case 'conquer': return o.count === 1 ? `Sack, burn or settle a place of ${o.families} families or more` : `Sack, burn or settle ${o.count} places of ${o.families} families or more each`;
    case 'settlements': return `Rule ${o.count} settlements`;
    case 'population': return `Rule ${o.count} families`;
    case 'gold': return `Hold ${o.count} gold in your treasury`;
    case 'warriors': return `Command ${o.count} warriors`;
    case 'heroes': return `Lead ${o.count} heroes`;
    case 'artefacts': return `Hold ${o.count} artefacts at once`;
    case 'ships': return `Own ${o.count} ships`;
    case 'sorts': return `Gather ${o.count} different kinds of warriors in one group`;
    case 'city': return `Let one of your settlements grow to ${o.count} families`;
    case 'castles': return o.count === 1 ? 'Hold a castle' : `Hold ${o.count} castles`;
    case 'friends': return o.count === 1 ? 'Be at peace with a rival' : `Be at peace with ${o.count} rivals`;
    case 'dominion': return 'Rule two thirds of all settlements where people live, or take, sack or burn the capital of every living rival';
    case 'explored': return `Explore ${o.percent}% of the world`;
  }
}

/** What the magic ships are called. */
export const SHIP_NAMES: Record<ShipMagic, string> = { river: 'A river ship', storm: 'A storm ship' };

/** `giver` is the people of the god who gives it: the warriors are theirs. */
export function describeReward(r: Reward, giver?: PathId): string {
  const kind = (t: { unit: UnitType }) => (giver ? giftKind(giver, t.unit) : t.unit);
  switch (r.type) {
    case 'item': return `${r.item.name} (${describeItem(r.item)})`;
    case 'units': return `${r.count} ${nameOf(kind(r), giver, r.count)}`;
    case 'unlock': return `${nameOf(kind(r), giver, 2)} may be recruited`;
    case 'skyship': return 'A flying ship';
    case 'ship': return SHIP_NAMES[r.magic];
    case 'gold': return `${r.amount} gold`;
    case 'blessing': return `${r.blessing.name} (+1 ${r.blessing.yield} on ${r.blessing.terrain === 'grass' ? 'grassland' : r.blessing.terrain === 'river' ? 'rivers' : r.blessing.terrain})`;
    case 'reveal': return 'Knowledge of distant lands';
  }
}

/** Does the quest in hand ask for this deed? */
export const seeks = (s: GameState, p: Player, stat: StatKey) => { const o = activeTask(s, p); return o?.type === 'stat' && o.stat === stat; };

/** Quest actions the player performs directly (gifts to the god). */
export function giveDaughter(s: GameState, player: number): string | null {
  const p = s.players[player];
  const q = activeQuest(p);
  if (!q || !seeks(s, p, 'daughtersGiven')) return 'No god has asked for a bride.';
  if (p.daughters <= 0) return 'You have no unwed daughter at home.';
  p.daughters--;
  p.stats.daughtersGiven++;
  return null;
}

export function makeOffering(s: GameState, player: number): string | null {
  const p = s.players[player];
  const q = activeQuest(p);
  if (!q || !seeks(s, p, 'offerings')) return 'No god has asked for an offering.';
  const { value, target } = progress(s, player, activeTask(s, p)!);
  const owed = Math.max(0, target - value);
  if (!owed) return 'The god has had enough silver.';
  const pay = Math.min(owed, p.gold);
  if (pay <= 0) return 'You have no gold to offer.';
  p.gold -= pay;
  p.stats.offerings += pay;
  return null;
}

function grant(s: GameState, player: number, r: Reward, giver: PathId): void {
  const p = s.players[player];
  const cap = settlementById(s, p.capitalId);
  switch (r.type) {
    case 'gold':
      p.gold += r.amount;
      break;
    case 'unlock':
      if (!p.unlocked.includes(r.unit)) p.unlocked.push(r.unit);
      // A first band comes at once, so the new warriors can be hired this very year.
      p.volunteers[r.unit] = Math.max(2, (p.volunteers[r.unit] ?? 0) + 1);
      break;
    case 'blessing':
      p.blessings.push(r.blessing);
      break;
    case 'item': {
      // The gift is laid in the chieftain's hall; with no capital, in their largest settlement, or with an army.
      const hall = cap ?? s.settlements.filter((t) => t.owner === player).sort((a, b) => b.pop - a.pop)[0];
      const place = hall ?? s.armies.find((a) => a.owner === player);
      if (!place) break;
      s.items.push({ ...r.item, id: newId(s), holder: null, x: place.x, y: place.y });
      report(s, player, hall
        ? `${r.item.name} has been laid in your hall at ${hall.name}. Bring a hero there and open his gear to take it up.`
        : `${r.item.name} lies with your army. Open a hero's gear to take it up.`, place);
      break;
    }
    case 'units': {
      if (!cap) break;
      for (let i = 0; i < r.count; i++) {
        let army = armiesAt(s, cap.x, cap.y).find((a) => a.owner === player && a.units.length < ARMY_MAX);
        if (!army) {
          army = { id: newId(s), owner: player, x: cap.x, y: cap.y, units: [], ship: false, moves: 0 };
          s.armies.push(army);
        }
        army.units.push(makeUnit(s, giftKind(giver, r.unit)));
      }
      break;
    }
    case 'skyship': {
      // The biggest army at the capital (or, failing that, anywhere) takes to the air.
      const mine = s.armies.filter((a) => a.owner === player && a.units.length);
      const atCap = cap ? mine.filter((a) => a.x === cap.x && a.y === cap.y) : [];
      const army = [...(atCap.length ? atCap : mine)].sort((a, b) => b.units.length - a.units.length)[0];
      if (army) { army.ship = true; army.sky = true; delete army.magic; }
      break;
    }
    case 'ship': {
      // The largest crew at the capital that has nothing better takes it; otherwise it waits on the shore there.
      const here = s.armies.filter((a) => a.owner === player && (!cap || (a.x === cap.x && a.y === cap.y)) && !a.sky && !a.magic)
        .sort((a, b) => b.units.length - a.units.length)[0];
      if (here) { here.ship = true; here.magic = r.magic; }
      else if (cap) (s.beached ??= []).push({ id: newId(s), owner: player, x: cap.x, y: cap.y, sky: false, magic: r.magic });
      break;
    }
    case 'reveal':
      for (let k = 0; k < r.areas; k++) {
        const unseen = p.explored.flatMap((v, i) => (v ? [] : [i]));
        if (!unseen.length) break;
        const c = unseen[Math.floor(rand(s) * unseen.length)];
        for (const t of disc(s, c % s.width, Math.floor(c / s.width), 5)) p.explored[idx(s, t.x, t.y)] = 1;
      }
      break;
  }
}

/** End-of-turn check of the active quest. */
export function checkQuest(s: GameState, player: number): QuestDef | null {
  const p = s.players[player];
  // Only quests finished this turn are news: last year's must not be announced again.
  p.quest.justCompleted = [];
  const q = activeQuest(p);
  if (!q) return null;
  countMonth(s, player, activeTask(s, p)!);
  const { value, target } = progress(s, player, activeTask(s, p)!);
  if (value < target && !(q.final && heldLongEnough(s, player))) {
    nag(s, player, q);
    if (seeks(s, p, 'monasteries')) showMonasteries(s, player, target - value);
    // Seats fall and are moved: when no known place is a rival's capital any more, the god shows another.
    if (seeksSeat(q) && !rivalSeats(s, player).some((t) => p.explored[idx(s, t.x, t.y)])) showSeat(s, player, q);
    return null;
  }
  p.quest.active = null;
  p.quest.baseline = {};
  delete p.quest.goal;
  delete p.quest.way;
  delete p.quest.held;
  freshStart(p);
  p.quest.completed.push(q.id);
  p.quest.justCompleted.push(q.id);
  if (p.kind === 'human' && extendedRules(s)) (p.book ??= []).push({ turn: s.turn, k: 'quest', id: q.id });
  p.glory += gloryFor(q);
  const giver = godHome(q.god, q.path);
  for (const r of q.rewards) grant(s, player, r, giver);
  reveal(s, player);

  const gifts = q.rewards.map((r) => describeReward(r, giver));
  (s.reports[player] ??= []).push(`${q.god} ${q.epithet} is pleased: “${taleOf(s, q).title}” is complete.${gifts.length ? ` Gifts: ${gifts.join('; ')}.` : ''}`);
  for (const o of s.players) if (o.id !== player && o.alive)
    (s.reports[o.id] ??= []).push(`The skalds say ${p.name} has won the favour of ${q.god}.`);

  if (q.final) {
    s.over = true;
    s.winner = player;
    s.winReason = `${p.name} has completed the final quest of ${q.god} and is named the Chosen of the Gods.`;
  } else if (s.settings.goal === 'short' && p.quest.completed.length >= s.settings.shortGoal) {
    s.over = true;
    s.winner = player;
    s.winReason = `${p.name} has completed ${p.quest.completed.length} quests for the gods.`;
  }
  return q;
}

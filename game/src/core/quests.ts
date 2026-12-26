// Quest engine: which quests are open, progress, completion and rewards.
// The quests themselves are data in content/quests.ts.

import { QUEST_BY_ID, QUESTS, type Objective, type QuestDef, type Reward } from '../content/quests';
import { disc, idx } from './grid';
import { artefactCount, describeItem } from './items';
import { newLair } from './lairs';
import { rand } from './rng';
import type { GameState, PathId, Player, ShipMagic, StatKey, UnitType } from './types';
import { godHome } from '../content/gods';
import { armiesAt, makeUnit, newId, reveal, settlementById } from './world';
import { ARMY_MAX, giftKind, isHero, UNITS } from '../data/units';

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

/** The gods still to be satisfied before this one will speak: everyone on the tiers below. */
export const missingFor = (p: Player, q: QuestDef): QuestDef[] =>
  QUESTS.filter((o) => o.path === q.path && o.tier < q.tier && !p.quest.completed.includes(o.id));

export const availableQuests = (p: Player, s?: GameState) => questsForPath(p, s).filter((q) => questStatus(p, q) === 'available');

const seeksSeat = (q: QuestDef) => q.objective.type === 'stat' && q.objective.stat === 'capitalsTaken';
const rivalSeats = (s: GameState, player: number) =>
  s.players.filter((o) => o.id !== player && o.alive).map((o) => settlementById(s, o.capitalId)).filter((t) => !!t);

/** The god shows where the nearest rival has his seat. */
function showSeat(s: GameState, player: number, q: QuestDef): void {
  const p = s.players[player], home = settlementById(s, p.capitalId);
  const far = (t: { x: number; y: number }) => (home ? Math.hypot(t.x - home.x, t.y - home.y) : 0);
  const seat = rivalSeats(s, player).sort((a, b) => far(a) - far(b))[0];
  if (!seat) return;
  for (const t of disc(s, seat.x, seat.y, 2)) p.explored[idx(s, t.x, t.y)] = 1;
  (s.reports[player] ??= []).push(`${q.god} shows you the nearest of your rivals’ capitals: ${seat.name}.`);
}

export function chooseQuest(s: GameState, player: number, id: string): string | null {
  const p = s.players[player];
  const q = QUEST_BY_ID.get(id);
  if (!q || q.path !== p.path || !questInPlay(s, q)) return 'Unknown quest.';
  if (p.quest.active) return 'Finish your current quest first.';
  if (questStatus(p, q) !== 'available') return 'That god will not speak with you yet.';
  p.quest.active = id;
  p.quest.baseline = { ...p.stats };
  if (q.final) for (const o of s.players) if (o.id !== player && o.alive)
    (s.reports[o.id] ??= []).push(`${q.god} has set ${p.name} the last task of all: \u201c${describeObjective(q.objective)}\u201d. Once it is done, the saga is theirs.`);
  // A god who asks for monsters slain sees to it that there are some, and shows where they lair.
  if (q.objective.type === 'stat' && q.objective.stat === 'lairsCleared') {
    const enough = q.objective.count + 1;
    // Wyrms do not count: few can face one.
    for (let k = 0; k < 12 && s.lairs.filter((l) => l.kind !== 'wyrm').length < enough; k++) if (!newLair(s)) break;
    const home = settlementById(s, p.capitalId);
    if (home) for (const l of [...s.lairs].sort((a, b) => Math.hypot(a.x - home.x, a.y - home.y) - Math.hypot(b.x - home.x, b.y - home.y)).slice(0, q.objective.count + 1))
      for (const t of disc(s, l.x, l.y, 1)) p.explored[idx(s, t.x, t.y)] = 1;
  }
  // And one who asks for a rival's seat shows the nearest.
  if (seeksSeat(q)) showSeat(s, player, q);
  return null;
}

export const activeQuest = (p: Player) => (p.quest.active ? QUEST_BY_ID.get(p.quest.active) : undefined);

/** Current and target values of a quest objective. */
export function progress(s: GameState, player: number, o: Objective): { value: number; target: number } {
  const p = s.players[player];
  const owned = s.settlements.filter((t) => t.owner === player);
  const units = s.armies.filter((a) => a.owner === player).flatMap((a) => a.units);
  switch (o.type) {
    case 'stat': {
      const done = (k: StatKey) => (p.stats[k] ?? 0) - (p.quest.baseline[k] ?? 0);
      // Either will do: the lesser deeds are counted until the great one is done.
      if (o.or && done(o.stat) < o.count) return { value: done(o.or.stat), target: o.or.count };
      return { value: done(o.stat), target: o.count };
    }
    case 'settlements': return { value: owned.length, target: o.count };
    case 'population': return { value: owned.reduce((n, t) => n + t.pop, 0), target: o.count };
    case 'gold': return { value: p.gold, target: o.count };
    case 'warriors': return { value: units.length, target: o.count };
    case 'heroes': return { value: units.filter((u) => isHero(u.type)).length, target: o.count };
    case 'artefacts': return { value: artefactCount(s, player), target: o.count };
    case 'explored': {
      const pct = Math.floor((p.explored.reduce((n, v) => n + v, 0) / p.explored.length) * 100);
      return { value: pct, target: o.percent };
    }
  }
}

const STAT_TEXT: Record<StatKey, [string, string]> = {
  raids: ['Raid, sack, burn or seize a settlement', 'times'],
  burns: ['Burn a settlement to the ground', 'times'],
  sacks: ['Sack a settlement', 'times'],
  battlesWon: ['Win a battle', 'times'],
  colonies: ['Found a new colony (colonise an empty site or settle a conquered one)', 'times'],
  capitalsTaken: ['Take, sack or burn a rival’s capital', 'times'],
  rivalTowns: ['Take, sack or burn a rival’s settlement', 'times'],
  daughtersGiven: ['Give a daughter in marriage to the god', ''],
  offerings: ['Offer gold at the god’s altar', 'gold'],
  lairsCleared: ['Clear a monster lair', 'times'],
};

export function describeObjective(o: Objective): string {
  switch (o.type) {
    case 'stat': {
      const [text, unit] = STAT_TEXT[o.stat];
      if (o.or) return `${text}, or take, sack or burn ${o.or.count} settlements of rivals`;
      if (o.stat === 'offerings') return `Offer ${o.count} gold at the god’s altar`;
      if (o.count === 1) return text;
      return `${text} ${o.count} ${unit}`.trim();
    }
    case 'settlements': return `Rule ${o.count} settlements`;
    case 'population': return `Rule ${o.count} families`;
    case 'gold': return `Hold ${o.count} gold in your treasury`;
    case 'warriors': return `Command ${o.count} warriors`;
    case 'heroes': return `Lead ${o.count} heroes`;
    case 'artefacts': return `Hold ${o.count} artefacts at once`;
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
    case 'units': return `${r.count} ${r.count === 1 ? UNITS[kind(r)].name : UNITS[kind(r)].plural}`;
    case 'unlock': return `${UNITS[kind(r)].plural} may be recruited`;
    case 'skyship': return 'A flying ship';
    case 'ship': return SHIP_NAMES[r.magic];
    case 'gold': return `${r.amount} gold`;
    case 'blessing': return `${r.blessing.name} (+1 ${r.blessing.yield} on ${r.blessing.terrain === 'grass' ? 'grassland' : r.blessing.terrain})`;
    case 'reveal': return 'Knowledge of distant lands';
  }
}

export const victoryPointsFor = (q: QuestDef) => (q.final ? 100 : q.tier * 10);

/** Quest actions the player performs directly (gifts to the god). */
export function giveDaughter(s: GameState, player: number): string | null {
  const p = s.players[player];
  const q = activeQuest(p);
  if (!q || q.objective.type !== 'stat' || q.objective.stat !== 'daughtersGiven') return 'No god has asked for a bride.';
  if (p.daughters <= 0) return 'You have no unwed daughter at home.';
  p.daughters--;
  p.stats.daughtersGiven++;
  return null;
}

export function makeOffering(s: GameState, player: number): string | null {
  const p = s.players[player];
  const q = activeQuest(p);
  if (!q || q.objective.type !== 'stat' || q.objective.stat !== 'offerings') return 'No god has asked for an offering.';
  const { value, target } = progress(s, player, q.objective);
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
      (s.reports[player] ??= []).push(hall
        ? `${r.item.name} has been laid in your hall at ${hall.name}. Bring a hero there and open his gear to take it up.`
        : `${r.item.name} lies with your army. Open a hero's gear to take it up.`);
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
  const { value, target } = progress(s, player, q.objective);
  if (value < target) {
    // Seats fall and are moved: when no known place is a rival's capital any more, the god shows another.
    if (seeksSeat(q) && !rivalSeats(s, player).some((t) => p.explored[idx(s, t.x, t.y)])) showSeat(s, player, q);
    return null;
  }
  p.quest.active = null;
  p.quest.baseline = {};
  p.quest.completed.push(q.id);
  p.quest.justCompleted.push(q.id);
  p.victoryPoints += victoryPointsFor(q);
  const giver = godHome(q.god, q.path);
  for (const r of q.rewards) grant(s, player, r, giver);
  reveal(s, player);

  const gifts = q.rewards.map((r) => describeReward(r, giver));
  (s.reports[player] ??= []).push(`${q.god} ${q.epithet} is pleased: “${q.title}” is complete.${gifts.length ? ` Gifts: ${gifts.join('; ')}.` : ''}`);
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

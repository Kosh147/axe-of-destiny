// Dens from the inside (Extended). A den is a small chart of chambers. One band goes in, alone, and only one a month;
// after every chamber it may go deeper or come out with what it carries. What it carries is its own only once it is
// out: if nobody comes back, gold and gear lie where the last of them fell, for whoever goes in next. The beasts are
// those of the den itself (`Lair.units`), shared out among the chambers, so that roaming, growth and the computer's
// chieftains, who settle a den in one fight (actions.ts), need to know nothing of this.

import { CHAIN_STEPS } from '../content/chains';
import { DEN_MASTERS, DEN_SIGNS, DEN_TALES, WYRM_GOLD, type DenEffects, type DenOption, type DenTale } from '../content/dens';
import { ARMY_MAX, UNITS, rankOf } from '../data/units';
import { clearLair } from './actions';
import { autoResolve, battleResult, createBattle, type Battle, type BattleResult, type Side } from './battle';
import { answerMeeting, barred, befall, worth } from './encounters';
import { ranAway } from './glory';
import { idx } from './grid';
import { heroesWon } from './heroes';
import { dropItemsOfDead, pickUpItems, raiseFallen, unitStats } from './items';
import { LAIRS, lairName } from './lairs';
import { report } from './news';
import { activeTask, extendedRules } from './quests';
import { denLoot, FIND, seekRelic } from './relics';
import { rand } from './rng';
import { captureShip } from './ships';
import { braveDeeds } from './tasks';
import type { Army, DenRoom, DenVisit, GameState, Lair, LairKind, Unit, UnitType } from './types';
import { armyById, exhaust, lairAt, makeUnit, newId, reveal, woundedBy } from './world';
import { victoryDraws } from './volunteers';

type RoomKind = DenRoom['k'];
/** How many chambers lie beside each other at every depth, and what is in those between the mouth and the master. */
const PLANS: Record<LairKind, { widths: number[]; deck: RoomKind[] }> = {
  wolves: { widths: [1, 2, 1], deck: ['guards', 'captive'] },
  barrow: { widths: [1, 2, 2, 1], deck: ['guards', 'tale', 'hoard', 'spring', 'tale'] },
  trollDen: { widths: [1, 2, 2, 2, 1], deck: ['guards', 'hoard', 'captive', 'guards', 'spring', 'tale'] },
  wyrm: { widths: [1, 2, 2, 2, 2, 1], deck: ['hoard', 'tale', 'guards', 'captive', 'hoard', 'spring', 'guards', 'tale'] },
  raiders: { widths: [1], deck: [] },
};
/** Those who live in the outer chambers, whom nobody sees from outside: fights one after another are easier than one. */
const MORE: Record<LairKind, [UnitType, number][]> = {
  wolves: [['wolf', 2]], barrow: [['draugr', 2]], trollDen: [['wolf', 2]], wyrm: [['draugr', 5]], raiders: [],
};
/** What the chambers themselves hold, over and above the hoard, is kept small: the sum is meant to be about what the den was worth. */
const FINDS = 0.4;
/** The part of the hoard that lies under the master. */
const UNDER = { wyrm: 0.65, others: 0.5 };
/** Up to so much noise, what sleeps goes on sleeping. */
const DEAF = 2;

export const isDen = (s: GameState, l: Lair | undefined): l is Lair => !!l && !l.roams && extendedRules(s);

const might = (s: GameState, units: Unit[]) => units.reduce((n, u) => { const st = unitStats(s, u); return n + (st.melee + st.missile) * Math.max(1, st.hp - (u.wounds ?? 0)); }, 0);

// ─── The chart ─────────────────────────────────────────────────────────────

/** Does this chieftain look for treasures for a god? */
const seeks = (s: GameState, player: number) => { const o = activeTask(s, s.players[player]); return o?.type === 'artefacts' || (o?.type === 'stat' && o.stat === 'treasures'); };

/** The chambers as this chieftain finds them: drawn once, and kept until the den forgets. */
export function chart(s: GameState, l: Lair, player: number): DenRoom[] {
  if (l.rooms) return l.rooms;
  const plan = PLANS[l.kind], pick = <T>(list: T[]) => list[Math.floor(rand(s) * list.length)];
  if (!l.manned) {
    for (const [type, n] of MORE[l.kind]) for (let k = 0; k < n; k++) l.units.unshift(makeUnit(s, type));
    l.manned = true;
  }
  let chief = l.units.find((u) => u.chief);
  if (!chief) { chief = [...l.units].sort((a, b) => rankOf(b.type) - rankOf(a.type))[0]; if (chief) chief.chief = l.kind; }
  // The master stands last: those who go abroad or stand at the mouth are the others.
  l.units = [...l.units.filter((u) => u !== chief), ...(chief ? [chief] : [])];

  const rooms: DenRoom[] = plan.widths.flatMap((w, d) => Array.from({ length: w }, (_, row): DenRoom => ({ k: 'guards', d, row, to: [] })));
  const at = (d: number) => rooms.map((_, i) => i).filter((i) => rooms[i].d === d), deep = plan.widths.length - 1;
  for (let d = 0; d < deep; d++) for (const i of at(d)) {
    const next = at(d + 1), straight = next[Math.min(rooms[i].row, next.length - 1)];
    rooms[i].to = next.filter((j) => j === straight || at(d).length === 1 || rand(s) < 0.6);
  }
  rooms[rooms.length - 1].k = 'master';
  const deck = [...plan.deck], between = rooms.filter((r) => r.d > 0 && r.d < deep);
  if (l.kind === 'wolves') { if (rand(s) < 0.3) deck[1] = pick(['spring', 'tale']); }
  for (const r of between) r.k = deck.splice(Math.floor(rand(s) * deck.length), 1)[0] ?? 'guards';

  // What somebody was sent for lies in a chamber of its own, and so does a part of a tale.
  const owner = s.players[player], last = at(deep - 1).map((i) => rooms[i]);
  if (l.treasure) {
    const own = l.treasure.artefact && seeks(s, player) && last.length > 1 ? last.find((r) => r.k !== 'guards') : undefined;
    if (own) own.k = 'quest';
    (own ?? rooms[rooms.length - 1]).prize = true;
  }
  if (owner.tale?.den && owner.tale.x === l.x && owner.tale.y === l.y) {
    const r = last.find((o) => o.k !== 'quest' && o.k !== 'guards') ?? last.find((o) => o.k !== 'quest') ?? last[0];
    r.k = 'tale';
    r.tale = owner.tale.step;
  }

  // The best of the beasts stay with their master; the others are spread over the chambers they keep.
  const posts = rooms.filter((r) => r.k === 'guards'), others = l.units.filter((u) => u !== chief).map((u) => u.id);
  const court = Math.min(ARMY_MAX - 1, Math.max(0, Math.min(others.length - posts.length, Math.round(others.length * 0.35))));
  const master = rooms[rooms.length - 1];
  master.foes = [...(court ? others.splice(-court) : []), ...(chief ? [chief.id] : [])];
  for (const r of posts) r.foes = [];
  for (let k = 0; others.length && k < 64; k++) { const r = posts[k % posts.length]; if (r.foes!.length < ARMY_MAX) r.foes!.push(others.shift()!); }

  const used = new Set<string>();
  for (const r of rooms) {
    if (!r.tale && (r.k === 'tale' || r.k === 'captive' || r.k === 'spring')) r.tale = drawTale(s, l.kind, r.k, used);
    // Nobody is left to keep this one.
    if (r.k === 'guards' && !r.foes!.length) { delete r.foes; r.k = 'tale'; r.tale = drawTale(s, l.kind, 'tale', used); }
  }

  // The most of the gold lies under the master; the chests have more of the rest than the guards.
  const share = rooms.filter((r) => r.k === 'hoard' || r.k === 'guards'), parts = share.reduce((n, r) => n + (r.k === 'hoard' ? 3 : 1), 0);
  let left = l.gold;
  for (const r of share) { r.gold = Math.floor((l.gold * (1 - (l.kind === 'wyrm' ? UNDER.wyrm : UNDER.others)) * (r.k === 'hoard' ? 3 : 1)) / parts); left -= r.gold; }
  master.gold = left;

  // Things that lie about in here from before.
  const lost = s.items.filter((it) => it.holder === null && it.x === l.x && it.y === l.y).map((it) => it.id);
  if (lost.length) pick(rooms.slice(1)).gear = lost;
  return (l.rooms = rooms);
}

function drawTale(s: GameState, kind: LairKind, k: RoomKind, used: Set<string>): string {
  const all = Object.keys(DEN_TALES).filter((id) => DEN_TALES[id].k === k && (!DEN_TALES[id].dens || DEN_TALES[id].dens!.includes(kind)));
  const open = all.filter((id) => !used.has(id)), list = open.length ? open : all;
  const weight = (id: string) => DEN_TALES[id].weight ?? 1;
  let roll = rand(s) * list.reduce((n, id) => n + weight(id), 0);
  const id = list.find((x) => (roll -= weight(x)) < 0) ?? list[0];
  used.add(id);
  return id;
}

/** The chambers one could step into now: the mouth, and whatever lies behind a chamber already seen to. */
export const openRooms = (rooms: DenRoom[]): number[] =>
  rooms.map((_, i) => i).filter((i) => !rooms[i].done && (i === 0 || rooms.some((r) => r.done && r.to.includes(i))));

export const foesIn = (l: Lair, r: DenRoom): Unit[] => l.units.filter((u) => r.foes?.includes(u.id));

/** What is noticed of a chamber from the one before it. */
export function signOf(l: Lair, i: number): string {
  const r = l.rooms![i], pick = (list: string[]) => list[(l.id + i) % list.length];
  if (r.done) return DEN_SIGNS.done;
  switch (r.k) {
    case 'master': return DEN_MASTERS[l.kind].sign;
    case 'guards': return pick(r.foes!.length > 3 ? DEN_SIGNS.many : DEN_SIGNS.few);
    case 'hoard': return pick(DEN_SIGNS.hoard);
    case 'quest': return pick(DEN_SIGNS.quest);
    default: return (CHAIN_STEPS[r.tale!] ?? DEN_TALES[r.tale!]).sign;
  }
}

/** How it looks for this band: 0 easy, 1 it will cost blood, 2 few would come back. */
export function danger(s: GameState, l: Lair, a: Army): 0 | 1 | 2 {
  const won = rehearsed(s, l, l.rooms![l.rooms!.length - 1], a, 9), odds = might(s, a.units) / Math.max(1, might(s, l.units));
  return won >= 0.85 && odds >= 0.8 ? 0 : won >= 0.4 ? 1 : 2;
}

/** How often this band would win the fight in a chamber, tried with other dice than the real ones. */
function rehearsed(s: GameState, l: Lair, r: DenRoom, a: Army, n = 5): number {
  let won = 0;
  for (let k = 0; k < n; k++) {
    const t: GameState = { ...s, rng: (s.rng ^ (0x9e3779b9 * (k + 1))) | 0, items: structuredClone(s.items) };
    const b = createBattle(t, structuredClone(a.units), structuredClone(foesIn(l, r)), { terrain: 'hills', wall: 0, humanSide: null, inside: 'den', den: l.kind, bless: l.visit?.bless, asleep: r.k === 'master' && sleeps(l) });
    autoResolve(b, t);
    if (battleResult(b).attackerWon) won++;
  }
  return won / n;
}

// ─── Going in and coming out ───────────────────────────────────────────────

/** Why nobody can go in now, if it is so. */
export const closedDen = (s: GameState, l: Lair): string | null =>
  (l.seen === s.turn && !l.visit ? 'A band has been in there this month, and everything is awake. Come back next month.' : null);

/** The band goes in; for this month that is all it does. */
export function enterDen(s: GameState, armyId: number, l: Lair): DenVisit | null {
  const a = armyById(s, armyId);
  if (!a || !isDen(s, l) || l.visit || closedDen(s, l)) return null;
  chart(s, l, a.owner);
  // Newcomers who have moved in since the chart was drawn stand with the first guards who have room.
  const known = new Set(l.rooms!.flatMap((r) => r.foes ?? [])), master = l.rooms![l.rooms!.length - 1];
  for (const u of l.units) if (!known.has(u.id)) (l.rooms!.find((r) => r.k === 'guards' && !r.done && r.foes!.length < ARMY_MAX) ?? (master.foes!.length < ARMY_MAX ? master : undefined))?.foes!.push(u.id);
  exhaust(a);
  a.dest = undefined;
  l.seen = s.turn;
  s.players[a.owner].quest.fought = true;
  return (l.visit = { army: a.id, owner: a.owner, size: a.units.length, gold: 0, slain: 0, lost: 0, noise: 0 });
}

/** Out again, with what they carry. Returns the gold that they bring. */
export function leaveDen(s: GameState, l: Lair): number {
  const v = l.visit;
  if (!v) return 0;
  delete l.visit;
  const gold = denLoot(s, v.owner, v.gold);
  s.players[v.owner].gold += gold;
  if (gold) report(s, v.owner, `Your warriors came back out of a den (${lairName(l)}) with ${gold} gold.`, l);
  return gold;
}

/** Nobody spends the night down there. */
export function endVisits(s: GameState, player: number): void {
  for (const l of s.lairs) if (l.visit?.owner === player) leaveDen(s, l);
}

/** The den this chieftain's band is in, if it is in one. */
export const visiting = (s: GameState, player: number): Lair | undefined => s.lairs.find((l) => l.visit?.owner === player && armyById(s, l.visit.army));

/** What the others left here is taken up. */
function gather(s: GameState, a: Army, l: Lair, r: DenRoom): string[] {
  const v = l.visit!, said: string[] = [];
  if (r.purse) { v.gold += r.purse; said.push(`+${r.purse} gold`, 'It belonged to those who did not come out'); delete r.purse; }
  const mine = s.items.filter((it) => r.gear?.includes(it.id) && it.holder === null);
  delete r.gear;
  for (const it of mine) { it.x = a.x; it.y = a.y; }
  if (mine.length) { pickUpItems(s, a); said.push(...mine.map((it) => `★ ${it.name}`)); }
  return said;
}

function found(s: GameState, a: Army, l: Lair, r: DenRoom, gold = r.gold ?? 0): string[] {
  const v = l.visit!, said: string[] = [];
  if (gold) { v.gold += gold; said.push(`+${gold} gold`); }
  l.gold = Math.max(0, l.gold - (r.gold ?? 0));
  delete r.gold;
  if (r.prize && l.treasure) {
    s.items.push({ ...l.treasure, id: newId(s), holder: null, x: a.x, y: a.y });
    said.push(`★ ${l.treasure.name}`);
    l.treasure = null;
    pickUpItems(s, a);
  }
  delete r.prize;
  return said;
}

// ─── Fights ────────────────────────────────────────────────────────────────

export const sleeps = (l: Lair): boolean => l.kind === 'wyrm' && (l.visit?.noise ?? 0) <= DEAF;

export function prepareRoom(s: GameState, l: Lair, i: number, humanSide: Side | null): Battle {
  const a = armyById(s, l.visit!.army)!, r = l.rooms![i];
  return createBattle(s, a.units, foesIn(l, r), {
    terrain: s.terrain[idx(s, l.x, l.y)], wall: 0, humanSide, inside: 'den', den: l.kind, mobile: a.units.map((u) => u.id),
    bless: l.visit!.bless, asleep: r.k === 'master' && sleeps(l),
  });
}

export interface RoomFought {
  won: boolean;
  /** Somebody is left of the band. */
  alive: boolean;
  changes: string[];
  /** The master has fallen: the den is no more, and the band has come out with everything. */
  cleared?: { gold: number; relic: boolean; /** A part of a tale that nobody had come to yet. */ tale?: string };
  battle: BattleResult;
}

export function finishRoom(s: GameState, l: Lair, i: number, b: BattleResult): RoomFought {
  const v = l.visit!, a = armyById(s, v.army)!, r = l.rooms![i], p = s.players[v.owner];
  const dead = new Set([...a.units, ...l.units].map((u) => u.id).filter((id) => !b.survivors.has(id) && (r.foes!.includes(id) || a.units.some((u) => u.id === id))));
  const fallen = a.units.filter((u) => dead.has(u.id));
  a.units = a.units.filter((u) => !dead.has(u.id)).map((u) => woundedBy(u, b));
  l.units = l.units.filter((u) => !dead.has(u.id));
  v.slain += r.foes!.filter((id) => dead.has(id)).length;
  v.lost += fallen.length;
  r.foes = r.foes!.filter((id) => !dead.has(id));
  const alive = a.units.length > 0;

  if (!alive) {
    // Everything they had stays where they fell.
    const gear = s.items.filter((it) => it.holder !== null && dead.has(it.holder)).map((it) => it.id);
    dropItemsOfDead(s, dead, l.x, l.y);
    if (gear.length) (r.gear ??= []).push(...gear);
    if (v.gold) r.purse = (r.purse ?? 0) + v.gold;
    const left = v.gold > 0 || gear.length > 0;
    delete l.visit;
    captureShip(s, a, null);
    s.armies = s.armies.filter((o) => o !== a);
    report(s, v.owner, `None of them came out of the den (${lairName(l)}).${left ? ' What they carried lies there still, for whoever goes in next.' : ''}`, l);
    return { won: false, alive, changes: [], battle: b };
  }
  dropItemsOfDead(s, dead, a.x, a.y);
  pickUpItems(s, a);
  if (!b.attackerWon) {
    if (b.retreated?.[0]) { const lost = ranAway(s, v.owner); if (lost) report(s, v.owner, `Your warriors ran from the field, and it is talked of: glory −${lost}.`, l); }
    return { won: false, alive, changes: [], battle: b };
  }

  r.done = true;
  delete r.foes;
  v.noise++;
  raiseFallen(s, a, fallen);
  if (r.k !== 'master') return { won: true, alive, changes: [...found(s, a, l, r), ...gather(s, a, l, r)], battle: b };

  // The den is theirs. Those who kept the other chambers have run, each with what he could carry.
  const changes = gather(s, a, l, r), told = l.rooms!.find((o) => !o.done && o.tale && CHAIN_STEPS[o.tale])?.tale;
  const tale = told && p.tale?.step === told ? told : undefined;
  l.gold = v.gold + (r.gold ?? 0) + l.rooms!.reduce((n, o) => n + (o.purse ?? 0), 0);
  const { size, slain, lost } = v, finds = p.finds?.length ?? 0, prize = l.treasure?.name;
  delete l.visit;
  delete l.rooms;
  a.x = l.x;
  a.y = l.y;
  p.stats.battlesWon++;
  braveDeeds(p, size, slain, lost, size === 1 && !!UNITS[a.units[0].type].hero);
  victoryDraws(s, a.owner, slain);
  heroesWon(s, a.owner, a.units, a);
  const ownGold = p.gold;
  clearLair(s, a, l);
  const gold = p.gold - ownGold;
  reveal(s, a.owner);
  pickUpItems(s, a);
  if (prize) changes.push(`★ ${prize}`);
  return { won: true, alive, changes, cleared: { gold, relic: (p.finds?.length ?? 0) > finds, tale }, battle: b };
}

// ─── Chambers without a fight ──────────────────────────────────────────────

export interface RoomTold { title: string; text: string; changes: string[] }

/** Chests, and what one was sent for. In a wyrm's halls one may take only a little (`all` false). */
export function takeHoard(s: GameState, l: Lair, i: number, all = true): RoomTold {
  const r = l.rooms![i], a = armyById(s, l.visit!.army)!, gold = r.gold ?? 0;
  r.done = true;
  const changes = [...found(s, a, l, r, all ? gold : Math.ceil(gold / 2)), ...gather(s, a, l, r)];
  if (l.kind === 'wyrm' && all) l.visit!.noise += 2;
  // Old things lie in old graves.
  if (l.kind === 'barrow') {
    const p = s.players[a.owner], n = p.finds?.length ?? 0;
    seekRelic(s, a.owner, FIND.den, l);
    if ((p.finds?.length ?? 0) > n) changes.push('Something old lies among it: you will look at it at home');
  }
  return l.kind === 'wyrm' ? { title: WYRM_GOLD.title, text: (all ? WYRM_GOLD.all : WYRM_GOLD.some).text, changes } : { title: '', text: '', changes };
}

/** Why this cannot be chosen, if it cannot. */
export function barredHere(s: GameState, a: Army, o: DenOption): string | null {
  if (o.who === 'healer' && !a.units.some((u) => UNITS[u.type].traits?.includes('mends'))) return 'Only a healer can do this';
  if (o.who === 'wizard' && !a.units.some((u) => UNITS[u.type].carriesMagic && !UNITS[u.type].hero)) return 'Only a wizard can do this';
  return barred(s, a, o as never);
}

export const roomTale = (r: DenRoom): DenTale | undefined => (r.tale ? DEN_TALES[r.tale] : undefined);

/** Carry out what was chosen in a chamber with a tale of its own. Null if it is not open to them. */
export function answerRoom(s: GameState, l: Lair, i: number, option: number): RoomTold | null {
  const v = l.visit!, r = l.rooms![i], a = armyById(s, v.army)!, def = roomTale(r), o = def?.options[option];
  if (!def || !o || r.done || barredHere(s, a, o)) return null;
  const cost = o.cost ?? 0;
  s.players[v.owner].gold -= cost;
  let roll = rand(s) * o.outcomes.reduce((n, x) => n + (x.weight ?? 1), 0);
  const out = o.outcomes.find((x) => (roll -= x.weight ?? 1) < 0) ?? o.outcomes[o.outcomes.length - 1];
  const { noise = 0, bless, gold: whole = 0, ...f }: DenEffects = out.effects ?? {}, gold = Math.round((whole * FINDS) / 5) * 5;
  r.done = true;
  v.gold += gold;
  v.noise = Math.max(0, v.noise + noise);
  const changes = [...(cost ? [`−${cost} gold`] : []), ...(gold ? [`+${gold} gold`] : []), ...befall(s, a, f)];
  if (bless) { v.bless = bless; changes.push(bless === 'strong' ? 'Until they come out, every blow is harder (+1 melee)' : 'Until they come out, every warrior is tougher (+1 hp)'); }
  if (noise > 0 && l.kind === 'wyrm') changes.push('Something deeper in has heard it');
  return { title: def.title, text: out.text, changes: [...changes, ...gather(s, a, l, r)] };
}

/** A part of a tale was met down here (content/chains.ts). */
export function answerTale(s: GameState, l: Lair, i: number, option: number): RoomTold | null {
  const r = l.rooms![i], out = answerMeeting(s, l.visit!.army, r.tale!, option);
  if (!out) return null;
  r.done = true;
  return { title: CHAIN_STEPS[r.tale!].title, text: out.text, changes: [...out.changes, ...gather(s, armyById(s, l.visit!.army)!, l, r)] };
}

/** Is it this chieftain's own tale that waits here? To others the chamber is empty. */
export const taleHere = (s: GameState, l: Lair, r: DenRoom): boolean => !!r.tale && !!CHAIN_STEPS[r.tale] && s.players[l.visit!.owner].tale?.step === r.tale;

// ─── Send them in ──────────────────────────────────────────────────────────

export interface DenStory {
  steps: { title: string; text?: string; changes: string[] }[];
  end: 'cleared' | 'left' | 'dead';
  gold: number;
  relic?: boolean;
  tale?: string;
  lost: number;
}

/** What a careful captain thinks of a turn of events. */
const denWorth = (a: Army, e: DenEffects = {}) => worth(a, e as never) - (e.noise ?? 0) * 6 + (e.bless ? 45 : 0);

/** The band sees to the den by itself, the way a careful captain would: nothing is risked that cannot be won. */
export function sendIn(s: GameState, armyId: number, l: Lair): DenStory | null {
  if (!enterDen(s, armyId, l)) return null;
  const a = armyById(s, armyId)!, steps: DenStory['steps'] = [], size = a.units.length;
  const odds = (r: DenRoom) => might(s, a.units) / Math.max(1, might(s, foesIn(l, r)));
  for (let guard = 0; guard < 20; guard++) {
    const rooms = l.rooms!, open = openRooms(rooms), hurt = a.units.some((u) => u.wounds);
    const quiet = open.filter((i) => !rooms[i].foes && (rooms[i].k !== 'spring' || hurt));
    const fights = open.filter((i) => rooms[i].foes).sort((p, q) => Number(rooms[p].k === 'master') - Number(rooms[q].k === 'master') || odds(rooms[q]) - odds(rooms[p]));
    // Water is kept for when there is need of it.
    const i = quiet.sort((p, q) => Number(rooms[p].k === 'spring') - Number(rooms[q].k === 'spring'))[0] ?? fights.find((k) => rehearsed(s, l, rooms[k], a) >= 0.8) ?? open.find((k) => !rooms[k].foes);
    if (i === undefined) break;
    const r = rooms[i];
    if (!r.foes) {
      const told = enterQuiet(s, l, i, a);
      steps.push(told.title ? told : { title: signOf({ ...l, rooms: rooms.map((x) => ({ ...x, done: undefined })) } as Lair, i), changes: told.changes });
      continue;
    }
    const title = r.k === 'master' ? DEN_MASTERS[l.kind].name : signOf(l, i), lost = a.units.length;
    const b = prepareRoom(s, l, i, null);
    autoResolve(b, s);
    const out = finishRoom(s, l, i, battleResult(b)), gone = lost - a.units.length;
    steps.push({ title, changes: [...(gone > 0 ? [`Warriors lost: ${gone}`] : []), ...out.changes] });
    if (!out.alive) return { steps, end: 'dead', gold: 0, lost: size };
    if (out.cleared) return { steps, end: 'cleared', gold: out.cleared.gold, relic: out.cleared.relic, tale: out.cleared.tale, lost: Math.max(0, size - a.units.length) };
    if (!out.won) break;
  }
  return { steps, end: 'left', gold: leaveDen(s, l), lost: Math.max(0, size - a.units.length) };
}

function enterQuiet(s: GameState, l: Lair, i: number, a: Army): RoomTold {
  const r = l.rooms![i], best = <T>(list: T[], of: (x: T) => number) => list.reduce((m, x, k) => (of(x) > of(list[m]) ? k : m), 0);
  const mean = <E>(outs: { weight?: number; effects?: E }[], of: (e?: E) => number) => outs.reduce((n, x) => n + of(x.effects) * (x.weight ?? 1), 0) / outs.reduce((n, x) => n + (x.weight ?? 1), 0);
  if (r.k === 'hoard' || r.k === 'quest') return takeHoard(s, l, i, !sleeps(l));
  if (CHAIN_STEPS[r.tale!]) {
    if (!taleHere(s, l, r)) { r.done = true; return { title: '', text: '', changes: gather(s, a, l, r) }; }
    const o = CHAIN_STEPS[r.tale!].options;
    return answerTale(s, l, i, best(o, (x) => (barred(s, a, x) ? -Infinity : mean(x.outcomes, (e) => worth(a, e)))))!;
  }
  return answerRoom(s, l, i, best(roomTale(r)!.options, (x) => (barredHere(s, a, x) ? -Infinity : mean(x.outcomes, (e) => denWorth(a, e)) - (x.cost ?? 0))))!;
}

/** The den at this place, as a band of `player` would find it. */
export const denAt = (s: GameState, x: number, y: number): Lair | null => { const l = lairAt(s, x, y); return isDen(s, l) ? l : null; };
export const denKind = (l: Lair): string => LAIRS[l.kind].name;

// Roaming monsters (Extended): now and then a den empties, and those who lived in it go out into the world. A
// band that roams is a den that walks: it has the same warriors, hoard and name, can be attacked like one, and
// counts as one for a hunting quest. It makes for a settlement, plunders it, and carries the loot home.

import { report } from './news';
import { resolveBattle } from './combat';
import { changeGlory } from './glory';
import { idx, neighbors } from './grid';
import { dropItemsOfDead, unitStats } from './items';
import { directionFrom, lairName, unchart } from './lairs';
import { moddable } from './mods';
import { extendedRules } from './quests';
import { rand } from './rng';
import type { Difficulty, GameState, Lair, LairKind, Settlement, Unit } from './types';
import { armiesAt, castleAt, lairAt, newId, settlementAt, settlementById, woundedBy } from './world';
import { wallFactor } from './settlement';

export interface RoamDef {
  /** What the band is called on the map. */
  name: string;
  /** Told to those it threatens. {name} is the den, {place} where it is going. */
  omen: string;
  /** Tiles a month. */
  pace: number;
  /** The first month such a band may set out. */
  from: number;
  /** How far away a settlement tempts them. */
  reach: number;
  /** How many go out together; the rest stay and mind the hoard. */
  band: number;
}

export const ROAMING: Record<LairKind, RoamDef> = {
  wolves: { name: 'Wolves on the hunt', omen: 'Hunger has driven the wolves out of their den ({name}). Their tracks lead towards {place}.', pace: 3, from: 10, reach: 10, band: 5 },
  barrow: { name: 'The walking dead', omen: 'A grave stands open ({name}). The dead are walking towards {place}, and they do not rest at night.', pace: 2, from: 16, reach: 10, band: 4 },
  trollDen: { name: 'Trolls on the march', omen: 'Trolls have left their cave ({name}) with empty sacks. They are making for {place}.', pace: 2, from: 24, reach: 12, band: 3 },
  wyrm: { name: 'A wyrm abroad', omen: 'The wyrm has woken ({name}). Smoke drifts over the hills towards {place}.', pace: 3, from: 60, reach: 14, band: 1 },
  raiders: { name: 'Raiders from the sea', omen: 'Strange sails ({name}) have been seen near {place}.', pace: 2, from: Infinity, reach: 8, band: 12 },
};

const CHANCE: Record<Difficulty, number> = { easy: 0.05, normal: 0.1, hard: 0.15, mythic: 0.2 };
/** A band that has found nothing in this many months makes itself a new den where it stands. */
const PATIENCE = 14;

const far = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
const might = (s: GameState, units: Unit[]) => units.reduce((n, u) => { const st = unitStats(s, u); return n + (st.melee + st.missile) * u.hp; }, 0);
export const roamers = (s: GameState) => s.lairs.filter((l) => l.roams);

/** Steps over land from every tile to (x, y), as far as `reach`. */
function steps(s: GameState, x: number, y: number, reach: number): Map<number, number> {
  const d = new Map([[idx(s, x, y), 0]]), queue = [{ x, y }];
  for (let q = 0; q < queue.length; q++) {
    const here = d.get(idx(s, queue[q].x, queue[q].y))!;
    if (here >= reach) continue;
    for (const n of neighbors(s, queue[q].x, queue[q].y)) {
      const i = idx(s, n.x, n.y);
      if (d.has(i) || s.terrain[i] === 'ocean') continue;
      d.set(i, here + 1);
      queue.push({ x: n.x, y: n.y });
    }
  }
  return d;
}

/** Somebody’s tale goes on in this den (core/chains.ts): it stays where it is. */
const inTale = (s: GameState, l: Lair) => s.players.some((p) => p.tale?.den && p.tale.x === l.x && p.tale.y === l.y);

/** Once a month, after everyone has moved. */
export function monstersRoam(s: GameState): void {
  if (!extendedRules(s)) return;
  for (const l of roamers(s)) walk(s, l);
  const most = 1 + Math.floor(s.lairs.length / 12);
  if (s.turn < 10 || roamers(s).length >= most || rand(s) >= CHANCE[s.settings.difficulty ?? 'normal']) return;
  const ready = s.lairs.filter((l) => !l.roams && !inTale(s, l) && s.turn >= ROAMING[l.kind].from);
  if (ready.length) setOut(s, ready[Math.floor(rand(s) * ready.length)]);
}

/** The nearest den is woken by what has been done at `st`, and goes there. */
export function rouse(s: GameState, st: Settlement): void {
  const l = s.lairs.filter((o) => !o.roams && !inTale(s, o) && o.kind !== 'wyrm').sort((a, b) => far(a, st) - far(b, st)).find((o) => steps(s, st.x, st.y, 20).has(idx(s, o.x, o.y)));
  if (l) setOut(s, l, st);
}

function setOut(s: GameState, l: Lair, goal?: Settlement): void {
  const def = ROAMING[l.kind];
  const way = steps(s, l.x, l.y, def.reach);
  const goals = goal ? [goal] : s.settlements.filter((t) => t.pop > 0 && !t.monastery && way.has(idx(s, t.x, t.y)));
  if (!goals.length) return;
  const st = goals[Math.floor(rand(s) * goals.length)];
  unchart(l);
  const stay = l.units.slice(def.band);
  if (stay.length > 1) {
    // The den itself stays where it is, with the best of its hoard.
    const purse = Math.floor(l.gold / 3);
    s.lairs.push({ ...l, id: newId(s), units: stay, gold: l.gold - purse });
    l.units = l.units.slice(0, def.band);
    l.gold = purse;
    l.treasure = null;
    delete l.assault;
  }
  l.roams = { home: { x: l.x, y: l.y }, goal: st.id, since: s.turn };
  if (st.owner !== null) report(s, st.owner, def.omen.replace('{name}', lairName(l)).replace('{place}', st.name), l);
}

/** Back at home, or tired of the road. Raiders have no home here: they are gone, and so is what they took. */
function settle(s: GameState, l: Lair): void {
  if (l.kind === 'raiders') s.lairs = s.lairs.filter((o) => o !== l);
  else delete l.roams;
}

function walk(s: GameState, l: Lair): void {
  const r = l.roams!, st = r.goal === null ? undefined : settlementById(s, r.goal);
  // Raiders do not stay long.
  if (l.kind === 'raiders' && ((r.goal === null && far(l, r.home) <= 1) || s.turn - r.since > 7)) return settle(s, l);
  if (s.turn - r.since > PATIENCE || (r.goal !== null && !(st && st.pop > 0))) {
    if (r.goal === null || s.turn - r.since > PATIENCE) return settle(s, l);
    r.goal = null;
  }
  const to = r.goal === null ? r.home : st!;
  // Back among their own, with what they bring.
  const den = r.goal === null && far(l, r.home) <= 1 ? s.lairs.find((o) => o !== l && !o.roams && o.x === r.home.x && o.y === r.home.y) : undefined;
  if (den) {
    den.units.push(...l.units);
    den.gold += l.gold;
    s.lairs = s.lairs.filter((o) => o !== l);
    return;
  }
  const d = steps(s, to.x, to.y, 24);
  for (let k = 0; k < ROAMING[l.kind].pace; k++) {
    if (r.goal !== null && far(l, to) === 1) return plunder(s, l, st!);
    if (r.goal === null && l.x === r.home.x && l.y === r.home.y) return settle(s, l);
    // Whoever is in the way and looks weak is dinner.
    const prey = [...neighbors(s, l.x, l.y)].flatMap((n) => (settlementAt(s, n.x, n.y) || castleAt(s, n.x, n.y) || s.terrain[idx(s, n.x, n.y)] === 'ocean' ? [] : armiesAt(s, n.x, n.y)))
      .find((a) => !a.sky && a.units.length && might(s, l.units) > might(s, armiesAt(s, a.x, a.y).flatMap((o) => o.units)) * 1.3);
    if (prey) return fallUpon(s, l, prey.x, prey.y);
    const here = d.get(idx(s, l.x, l.y)) ?? Infinity;
    const next = [...neighbors(s, l.x, l.y)].filter((n) => (d.get(idx(s, n.x, n.y)) ?? Infinity) <= here
      && !settlementAt(s, n.x, n.y) && !castleAt(s, n.x, n.y) && !lairAt(s, n.x, n.y) && !armiesAt(s, n.x, n.y).length)
      .sort((a, b) => d.get(idx(s, a.x, a.y))! - d.get(idx(s, b.x, b.y))!)[0];
    if (!next || !isFinite(here)) return;
    l.x = next.x; l.y = next.y;
  }
  if (r.goal === null && l.x === r.home.x && l.y === r.home.y) settle(s, l);
}

const keep = (units: Unit[], b: ReturnType<typeof resolveBattle>) => units.filter((u) => b.survivors.has(u.id)).map((u) => woundedBy(u, b));

function fight(s: GameState, l: Lair, foes: Unit[], x: number, y: number, wall: number) {
  const b = resolveBattle(s, l.units, foes, wall, s.terrain[idx(s, x, y)], []);
  dropItemsOfDead(s, new Set(foes.map((u) => u.id).filter((id) => !b.survivors.has(id))), x, y);
  l.units = keep(l.units, b);
  for (const a of armiesAt(s, x, y)) a.units = keep(a.units, b);
  s.armies = s.armies.filter((a) => a.units.length > 0);
  const won = b.attackerWon && l.units.length > 0;
  if (!won && !l.units.length) s.lairs = s.lairs.filter((o) => o !== l);
  return { b, won };
}

/** The band is slain: what it had hoarded goes to whoever stood against it. */
function spoils(s: GameState, l: Lair, owner: number, at: { x: number; y: number }): number {
  s.players[owner].gold += l.gold;
  changeGlory(s, owner, 2);
  if (l.treasure) s.items.push({ ...l.treasure, id: newId(s), holder: null, x: at.x, y: at.y });
  return l.gold;
}

const who = (l: Lair) => (l.kind === 'raiders' ? 'Raiders from the sea' : `Monsters (${lairName(l)})`);
const foe = (l: Lair) => (l.kind === 'raiders' ? 'the raiders from the sea' : `the monsters (${lairName(l)})`);

function fallUpon(s: GameState, l: Lair, x: number, y: number): void {
  const owner = armiesAt(s, x, y)[0].owner;
  const { won } = fight(s, l, armiesAt(s, x, y).flatMap((a) => a.units), x, y, 0);
  if (won) report(s, owner, `${who(l)} fell upon your army in the open and destroyed it.`, { x, y });
  else if (!l.units.length) report(s, owner, `${who(l)} fell upon your army, and your warriors killed every one of them: +${spoils(s, l, owner, { x, y })} gold from their hoard.`, { x, y });
  else { report(s, owner, `${who(l)} fell upon your army and were driven off.`, { x, y }); l.roams!.goal = null; }
}

function plunder(s: GameState, l: Lair, st: Settlement): void {
  const owner = st.owner;
  const guests = armiesAt(s, st.x, st.y);
  const { b, won } = fight(s, l, [...st.militia, ...guests.flatMap((a) => a.units)], st.x, st.y, wallFactor(st));
  st.militia = keep(st.militia, b);
  if (won) {
    const loot = Math.floor(st.treasury * 0.5), dead = Math.max(1, Math.round(st.pop * 0.12));
    st.treasury -= loot;
    st.pop = Math.max(1, st.pop - dead);
    l.gold += loot;
    l.roams!.goal = null;
    if (owner !== null) report(s, owner, `${who(l)} broke into ${st.name}: ${dead} families are dead and ${loot} gold is gone. ${l.kind === 'raiders' ? 'They are on their way back to their ships with it.' : 'Whoever finds their den will find it there.'}`, st);
  } else if (!l.units.length) {
    if (owner !== null) report(s, owner, `${st.name} stood fast against ${foe(l)} and killed them all: +${spoils(s, l, owner, st)} gold from their hoard.`, st);
  } else {
    l.roams!.goal = null;
    if (owner !== null) report(s, owner, `${st.name} stood fast against ${foe(l)}, and they slunk away.`, st);
  }
}

/** Where a band stands, as told from the nearest of a chieftain's settlements. */
export function whereabouts(s: GameState, player: number, l: Lair): string | null {
  const st = s.settlements.filter((t) => t.owner === player).sort((a, b) => far(a, l) - far(b, l))[0];
  return st ? directionFrom(st, l) : null;
}

export const roamingTexts = (): string[] => Object.values(ROAMING).flatMap((r) => [r.name, r.omen]);

moddable('roaming', ROAMING);

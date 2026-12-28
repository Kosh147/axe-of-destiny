// Magic on the map: spells cast at a place next to the caster's group, as the manual has it. Each is
// bound in a charm that holds a few of them and crumbles after the last. The victims know who did it:
// to work magic on a chieftain's people counts as an attack on them.

import { report as tell } from './news';
import { CASTLE_LEVELS, castleName } from './building';
import { onAttack } from './diplomacy';
import { area } from './grid';
import { dropItemsOfDead, groupPower, unitStats } from './items';
import { rand } from './rng';
import { sizeOf, wallFactor } from './settlement';
import type { Army, GameState, Item, MapSpell, Unit } from './types';
import { armiesAt, armyById, castleAt, exhaust, isHostileSettlement, settlementAt } from './world';
import { isMapSpell, SPELLS } from '../data/spells';
import { UNITS, nameOf } from '../data/units';

/** Months that walls brought down by magic lie in ruins. */
export const BREACH_MONTHS = 2;

/** The charms for the map that this group carries. */
export const mapCharms = (s: GameState, a: Army): Item[] =>
  s.items.filter((it) => it.holder !== null && it.spell && isMapSpell(it.spell) && (it.charges ?? 0) > 0 && a.units.some((u) => u.id === it.holder));

export interface SpellTarget {
  x: number;
  y: number;
  /** What it would strike. */
  name: string;
  owner: number | null;
  /** For the consequences: magic against a town or a castle is war. */
  kind: 'settlement' | 'army';
}

const report = (s: GameState, player: number | null, msg: string, at?: { x: number; y: number }) => { if (player !== null) tell(s, player, msg, at); };
const foesAt = (s: GameState, me: number, x: number, y: number) => armiesAt(s, x, y).filter((a) => a.owner !== me);
const armyName = (s: GameState, a: Army) => `${s.players[a.owner].name}’s army`;

/** Every place next to the group where this spell would find something to work on. */
export function spellTargets(s: GameState, a: Army, spell: MapSpell): SpellTarget[] {
  const out: SpellTarget[] = [];
  for (const { x, y } of area(s, a.x, a.y, 1)) {
    const st = settlementAt(s, x, y), town = st && isHostileSettlement(st, a.owner) && st.pop > 0 ? st : undefined;
    const c = castleAt(s, x, y), castle = c && c.owner !== a.owner ? c : undefined;
    const armies = foesAt(s, a.owner, x, y);
    switch (spell) {
      case 'storm': {
        const ship = armies.find((o) => o.ship && !o.sky && s.terrain[y * s.width + x] === 'ocean');
        if (ship) out.push({ x, y, name: `${s.players[ship.owner].name}’s ship`, owner: ship.owner, kind: 'army' });
        break;
      }
      case 'slay':
        if (armies.length) out.push({ x, y, name: armyName(s, armies[0]), owner: armies[0].owner, kind: 'army' });
        else if (castle?.garrison.length) out.push({ x, y, name: castleName(s, castle), owner: castle.owner, kind: 'settlement' });
        else if (town?.militia.length) out.push({ x, y, name: town.name, owner: town.owner, kind: 'settlement' });
        break;
      case 'pilfer':
        if (town && town.treasury > 0) out.push({ x, y, name: town.name, owner: town.owner, kind: 'settlement' });
        break;
      case 'wither':
        if (town) out.push({ x, y, name: town.name, owner: town.owner, kind: 'settlement' });
        break;
      case 'tunnel':
        if (town && wallFactor(town) > 0) out.push({ x, y, name: town.name, owner: town.owner, kind: 'settlement' });
        else if (castle && !castle.breached) out.push({ x, y, name: castleName(s, castle), owner: castle.owner, kind: 'settlement' });
        break;
    }
  }
  return out;
}

/** The strongest of them; a treasure-bearer before his equal. */
const foremost = (s: GameState, units: Unit[]) => {
  const might = (u: Unit) => { const st = unitStats(s, u); return (st.melee + st.missile) * st.hp; };
  return [...units].sort((p, q) => might(q) - might(p))[0];
};

/** Cast it. Returns what happened, or null when it cannot be done. The words are for the caster's eyes. */
export function castOnMap(s: GameState, armyId: number, itemId: number, x: number, y: number): { ok: boolean; text: string } | null {
  const a = armyById(s, armyId);
  const it = a && mapCharms(s, a).find((i) => i.id === itemId);
  if (!a || !it) return null;
  const spell = it.spell as MapSpell;
  const t = spellTargets(s, a, spell).find((p) => p.x === x && p.y === y);
  if (!t) return null;
  const me = s.players[a.owner];
  it.charges!--;
  if (it.charges! <= 0) s.items = s.items.filter((i) => i !== it);
  onAttack(s, a.owner, t.owner, t.kind);
  if (rand(s) >= SPELLS[spell].chance) {
    report(s, t.owner, `${me.name} tried to work magic against ${t.name}, and failed.`, t);
    return { ok: false, text: 'The spell goes astray, and the charge is spent.' };
  }
  const st = settlementAt(s, x, y), c = castleAt(s, x, y), armies = foesAt(s, a.owner, x, y);
  switch (spell) {
    case 'storm': {
      const ship = armies.find((o) => o.ship && !o.sky)!;
      if (ship.magic === 'storm' || groupPower(s, ship.units, 'calm')) {
        report(s, t.owner, `${me.name} raised a storm against your ship, and it rode the waves unharmed.`, t);
        return { ok: false, text: 'The storm breaks over the ship, and it sails on: no wind can harm it.' };
      }
      const lost: Unit[] = [];
      for (let n = Math.max(1, Math.round(ship.units.length / 3)); n > 0 && ship.units.length; n--)
        lost.push(...ship.units.splice(Math.floor(rand(s) * ship.units.length), 1));
      dropItemsOfDead(s, new Set(lost.map((u) => u.id)), x, y);
      // The rest bail water for the rest of the month.
      exhaust(ship);
      if (!ship.units.length) s.armies = s.armies.filter((o) => o !== ship);
      report(s, t.owner, `${me.name} raised a storm against your ship: ${lost.length} of the crew drowned.`, t);
      return { ok: true, text: `The sea rises at your word: ${lost.length} of the crew drowned.` };
    }
    case 'slay': {
      const pool = armies[0]?.units ?? (c && c.owner !== a.owner && c.garrison.length ? c.garrison : st!.militia);
      const v = foremost(s, pool);
      pool.splice(pool.indexOf(v), 1);
      dropItemsOfDead(s, new Set([v.id]), x, y);
      s.armies = s.armies.filter((o) => o.units.length > 0);
      const who = nameOf(v.type, t.owner === null ? null : s.players[t.owner].path).toLowerCase();
      report(s, t.owner, `An unseen blade sent by ${me.name} struck in the night at ${t.name}. The dead: ${who}.`, t);
      return { ok: true, text: `In the morning they find one of their own dead: ${who}.` };
    }
    case 'pilfer': {
      const gold = st!.treasury;
      st!.treasury = 0;
      me.gold += gold;
      report(s, t.owner, `Small hands sent by ${me.name} emptied the storehouse of ${t.name} in the night.`, t);
      return { ok: true, text: `Small hands bring you everything from the storehouse of ${t.name}: +${gold} gold.` };
    }
    case 'wither': {
      const dead = Math.ceil(st!.pop / 2);
      st!.pop = Math.max(1, st!.pop - dead);
      st!.treasury = 0;
      report(s, t.owner, `A pestilence sent by ${me.name} has taken half the people of ${t.name}.`, t);
      return { ok: true, text: `A pestilence passes over ${t.name}: ${dead} families are gone, and the storehouse has rotted.` };
    }
    case 'tunnel':
      (st && isHostileSettlement(st, a.owner) ? st : c!).breached = BREACH_MONTHS;
      report(s, t.owner, `The earth moved at the word of ${me.name}, and the walls of ${t.name} came down.`, t);
      return { ok: true, text: `The earth moves, and the walls of ${t.name} come down.` };
  }
}

/** A computer chieftain uses what its band carries on whatever is near and at war with it, or ruled by nobody. */
export function castAsRival(s: GameState, a: Army, atWar: (o: number) => boolean): void {
  for (const it of mapCharms(s, a)) {
    const spell = it.spell as MapSpell;
    const best = spellTargets(s, a, spell).filter((t) => t.owner === null || atWar(t.owner)).map((t) => {
      const st = settlementAt(s, t.x, t.y), c = castleAt(s, t.x, t.y);
      const worth = spell === 'storm' ? armiesAt(s, t.x, t.y).reduce((n, o) => n + o.units.length, 0) - 2
        // Not wasted on farmers: a hero, or someone as strong.
        : spell === 'slay' ? armiesAt(s, t.x, t.y).some((o) => o.units.some((u) => UNITS[u.type].hero || UNITS[u.type].hp >= 6)) ? 5 : 0
        : spell === 'pilfer' ? (st?.treasury ?? 0) / 20 - 1.5
        // Only rivals are worth a plague: nobody spoils a town he might plunder.
        : spell === 'wither' ? (t.owner !== null ? sizeOf(st?.pop ?? 0) - 2 : 0)
        : a.units.length >= 5 ? (c && t.owner !== a.owner ? CASTLE_LEVELS[c.level].wall * 10 - 1 : (st ? wallFactor(st) * 10 - 1.6 : 0)) : 0;
      return { t, worth };
    }).filter((x) => x.worth > 0).sort((p, q) => q.worth - p.worth)[0];
    if (best) castOnMap(s, a.id, it.id, best.t.x, best.t.y);
  }
}

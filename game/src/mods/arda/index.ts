// The Tale of Arna: the Extended game told in a world of high fantasy, the Midrealm, late in the Long Age: a contest of four realms.
// quests.ts holds the quests, texts.ts the lore and jokes (with their Russian), map.ts the world, looks.ts the drawings.
//
// The Paths keep the ids they have in the rules: aesir (Men), vanir (Elves), jotnar (the Shadow), dvergar (Dwarves).

import { landTable } from '../lands';
import { ARDA_LANDS } from './lands';
import type { Mod } from '../../core/mods';
import { heroNamesOf, heroWomenOf } from '../heroNames';
import type { PathId, UnitType } from '../../core/types';
import { MOUNTAIN, TOWNS, WORLD } from './map';
import { ARDA_HOMES, ardaQuests } from './quests';
import * as texts from './texts';

const en = (xs: [string, string][]) => xs.map(([e]) => e);

export const ARDA_MOD: Mod = {
  id: 'arda',
  name: 'The Tale of Arna',
  blurb: 'A world of high fantasy as its long age draws to an end: Gandor and Rohar, the Elves, Mardur and the Dwarves contend for the Midrealm, each under the eyes of its own Vaelar, heroes or Dark Lords.',
  notice: 'The Tale of Arna is a free tale in the spirit of classic fantasy. It is not affiliated with any author, estate, publisher or film.',
  tables: {
    rules: { special: 'shadow' },
    heroNames: heroNamesOf('arda'),
    heroWomen: heroWomenOf('arda'),
    fireMountain: {
      on: true, name: 'Orodrun', at: MOUNTAIN,
      text: 'Men call it Mount Dread. It smokes over the plain of Gorvoroth, and nothing grows where its ash falls.',
    },
    worldMap: WORLD,
    europeTowns: () => TOWNS,
    paths: [
      { id: 'aesir', name: 'Erdain', title: 'Path of the White Tree', color: 0x4a7fd0 },
      { id: 'vanir', name: 'Eldrin', title: 'Path of the Stars', color: 0x3fae7a },
      { id: 'jotnar', name: 'Shadow', title: 'Path of the Eye', color: 0xb8402a },
      { id: 'dvergar', name: 'Kharzûd', title: 'Path of the Stone', color: 0xd09a3a },
    ],
    chieftains: ['Ecthalion', 'Celevorn', 'Khamûr', 'Dálin'],
    startYear: 2950,
    months: ['Narvilyë', 'Nélimë', 'Súrimë', 'Vírellë', 'Lórellë', 'Nárilë', 'Cervië', 'Urilë', 'Yovennië', 'Narvelië', 'Hírimë', 'Rindarë'],
    monthNotes: [
      'January, when the snow lies up to the sill', 'February, when lamps are hung out for travellers', 'March, when the ice goes out of the rivers', 'April, the month of the plough',
      'May, when the orchards stand white', 'June, when the sun hardly sets', 'July, when the hay is brought in', 'August, when the fields turn gold',
      'September, the month of full barns', 'October, when the leaves turn in the Golden Wood', 'November, when the first ice skins the ponds', 'December, the month of the longest night',
    ],
    lands: landTable(ARDA_LANDS),
    placeBeginnings: Object.keys(texts.PLACE_BEGINNINGS),
    placeEndings: Object.keys(texts.PLACE_ENDINGS),
    monasteries: Object.keys(texts.ABBEYS),
    terrain: { tundra: { name: 'Barrens' } },

    // Every warrior keeps the strength and the price of the one whose place he takes.
    units: {
      hero: { name: 'Captain', plural: 'Captains', short: 'Cpt' },
      elfLord: { name: 'Elven-lord', plural: 'Elven-lords', short: 'Elf' },
      jotun: { name: 'Black Númendorean', plural: 'Black Númendoreans', short: 'Num' },
      thane: { name: 'Dwarf Lord', plural: 'Dwarf Lords', short: 'Lrd' },
      healer: { name: 'Healer', plural: 'Healers', short: 'Hea' },
      berserker: { name: 'Ranger', plural: 'Rangers', short: 'Rgr' },
      elfArcher: { name: 'Galathrim Archer', plural: 'Galathrim Archers', short: 'Gal' },
      troll: { name: 'Cave-troll', plural: 'Cave-trolls' },
      drake: { name: 'Young Dragon', plural: 'Young Dragons', short: 'Drg' },
      skeleton: { name: 'Dead Man', plural: 'Dead Men' },
      ogre: { name: 'Grolg', plural: 'Grolgs', short: 'Grl' },
      fireGiant: { name: 'Varrog', plural: 'Varrogs', short: 'Vrg' },
      frostGiant: { name: 'Treant', plural: 'Treants', short: 'Treant', fastIn: ['forest'], kin: undefined },
      valkyrie: { name: 'Eagle-rider', plural: 'Eagle-riders', short: 'Egl' },
      boarRider: { name: 'Elk-rider', plural: 'Elk-riders', short: 'Elk' },
      stoneGuard: { name: 'Stone Watcher', plural: 'Stone Watchers', short: 'Stn' },
      housecarl: { name: 'Guard of the Citadel', plural: 'Guards of the Citadel', short: 'Twr' },
      monk: { name: 'Priest', plural: 'Priests', short: 'Prs' },
      knight: { name: 'Rider', plural: 'Riders', short: 'Rdr' },
      draugr: { name: 'Barrow-wight', plural: 'Barrow-wights', short: 'Wgt' },
      wyrm: { name: 'Dragon', plural: 'Dragons', short: 'Drg' },
      giant: { name: 'Stone-giant', plural: 'Stone-giants' },
    },
    /** Eagles, Treants, statues and Varrogs answer to whoever has earned them. */
    unitHome: (base: Partial<Record<UnitType, PathId>>) =>
      Object.fromEntries(Object.entries(base).filter(([u]) => !['valkyrie', 'frostGiant', 'stoneGuard', 'fireGiant'].includes(u))),
    buildings: { meadHall: { name: 'Feast-hall', text: 'A long table, a loud fire and somebody’s uncle singing: +3 militia.' } },
    spells: { summon: { name: 'Dragon-call', text: 'A young dragon comes down beside the caller and fights for you until the battle is over.' } },

    quests: ardaQuests,
    homes: ARDA_HOMES,
    people: {
      aesir: { kin: 'Erdain', plural: 'Men' }, vanir: { kin: 'Eldrin', plural: 'Elves' },
      jotnar: { kin: 'Shadow', plural: 'the Shadow' }, dvergar: { kin: 'Kharzûd', plural: 'Dwarves' },
    },
    pathLore: texts.LORE,
    lairs: { barrow: { name: 'Barrow', title: 'the wights of the barrow' }, wyrm: { name: 'Dragon’s lair', title: 'the dragon' } },
    denMasters: { barrow: { name: 'The king under the barrow' }, wyrm: { name: 'The old dragon' } },
    lairLore: texts.lairLore,
    hoard: (base: { name: string }[]) => base.map((it, i) => ({ ...it, name: texts.HOARD[i][0] })),
    wyrmHoard: (base: { name: string }[]) => base.map((it, i) => ({ ...it, name: texts.DRAGON_HOARD[i][0] })),
    encounters: texts.ENCOUNTERS,
    roaming: texts.ROAMING,

    sayings: en(texts.SAYINGS),
    advice: texts.advice,
    barks: texts.barks,
    barksByRace: texts.BARKS_BY_RACE,
    barksByType: texts.BARKS_BY_TYPE,
    epitaphs: en(texts.EPITAPHS),
    heroFates: Object.fromEntries(Object.entries(texts.HERO_FATES).map(([k, [e]]) => [k, e])),
    raidQuips: en(texts.RAID_QUIPS),
    burnQuips: en(texts.BURN_QUIPS),
    wording: texts.WORDING,
  },
};

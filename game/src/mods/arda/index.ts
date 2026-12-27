// The Tale of Arda: the Extended game told in Tolkien's Middle-earth, late in the Third Age. It borrows his peoples, lands
// and powers for a contest of four realms, and not the story of any of his books: there is no Ring to carry here.
// quests.ts holds the quests, texts.ts the lore and jokes (with their Russian), map.ts the world, looks.ts the drawings.
//
// An unofficial work of admirers. The Paths keep the ids they have in the rules: aesir (Men), vanir (Elves), jotnar (the Shadow), dvergar (Dwarves).

import type { Mod } from '../../core/mods';
import type { PathId, UnitType } from '../../core/types';
import { MOUNTAIN, TOWNS, WORLD } from './map';
import { ARDA_HOMES, ardaQuests } from './quests';
import * as texts from './texts';

const en = (xs: [string, string][]) => xs.map(([e]) => e);

export const ARDA_MOD: Mod = {
  id: 'arda',
  name: 'The Tale of Arda',
  blurb: 'Tolkien’s Middle-earth late in the Third Age: Gondor and Rohan, the Elves, Mordor and the Dwarves contend for it, each under the eyes of its own Valar, heroes or Dark Lords.',
  notice: 'The Tale of Arda is an unofficial, free work of admirers, set in the world of J.R.R. Tolkien. Not affiliated with the Tolkien Estate or Middle-earth Enterprises.',
  tables: {
    fireMountain: {
      on: true, name: 'Orodruin', at: MOUNTAIN,
      text: 'Men call it Mount Doom. It smokes over the plain of Gorgoroth, and nothing grows where its ash falls.',
    },
    worldMap: WORLD,
    europeTowns: () => TOWNS,
    paths: [
      { id: 'aesir', name: 'Edain', title: 'Path of the White Tree', color: 0x4a7fd0 },
      { id: 'vanir', name: 'Eldar', title: 'Path of the Stars', color: 0x3fae7a },
      { id: 'jotnar', name: 'Shadow', title: 'Path of the Eye', color: 0xb8402a },
      { id: 'dvergar', name: 'Khazâd', title: 'Path of the Stone', color: 0xd09a3a },
    ],
    chieftains: ['Ecthelion', 'Celeborn', 'Khamûl', 'Dáin'],
    startYear: 2950,
    months: ['Narvinyë', 'Nénimë', 'Súlimë', 'Víressë', 'Lótessë', 'Nárië', 'Cermië', 'Urimë', 'Yavannië', 'Narquelië', 'Hísimë', 'Ringarë'],
    monthNotes: [
      'January, when the snow lies up to the sill', 'February, when lamps are hung out for travellers', 'March, when the ice goes out of the rivers', 'April, the month of the plough',
      'May, when the orchards stand white', 'June, when the sun hardly sets', 'July, when the hay is brought in', 'August, when the fields turn gold',
      'September, the month of full barns', 'October, when the leaves turn in the Golden Wood', 'November, when the first ice skins the ponds', 'December, the month of the longest night',
    ],
    placeBeginnings: Object.keys(texts.PLACE_BEGINNINGS),
    placeEndings: Object.keys(texts.PLACE_ENDINGS),
    monasteries: Object.keys(texts.ABBEYS),
    terrain: { tundra: { name: 'Barrens' } },

    // Every warrior keeps the strength and the price of the one whose place he takes.
    units: {
      hero: { name: 'Captain', plural: 'Captains', short: 'Cpt' },
      elfLord: { name: 'Elven-lord', plural: 'Elven-lords', short: 'Elf' },
      jotun: { name: 'Black Númenórean', plural: 'Black Númenóreans', short: 'Num' },
      thane: { name: 'Dwarf Lord', plural: 'Dwarf Lords', short: 'Lrd' },
      berserker: { name: 'Ranger', plural: 'Rangers', short: 'Rgr' },
      elfArcher: { name: 'Galadhrim Archer', plural: 'Galadhrim Archers', short: 'Gal' },
      troll: { name: 'Cave-troll', plural: 'Cave-trolls' },
      drake: { name: 'Young Dragon', plural: 'Young Dragons', short: 'Drg' },
      skeleton: { name: 'Dead Man', plural: 'Dead Men' },
      ogre: { name: 'Olog', plural: 'Olog-hai', short: 'Olg' },
      fireGiant: { name: 'Balrog', plural: 'Balrogs', short: 'Blr' },
      frostGiant: { name: 'Ent', plural: 'Ents', short: 'Ent', fastIn: ['forest'], kin: undefined },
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
    /** Eagles, Ents, statues and Balrogs answer to whoever has earned them. */
    unitHome: (base: Partial<Record<UnitType, PathId>>) =>
      Object.fromEntries(Object.entries(base).filter(([u]) => !['valkyrie', 'frostGiant', 'stoneGuard', 'fireGiant'].includes(u))),
    buildings: { meadHall: { name: 'Feast-hall', text: 'A long table, a loud fire and somebody’s uncle singing: +3 militia.' } },
    spells: { summon: { name: 'Dragon-call', text: 'A young dragon comes down beside the caller and fights for you until the battle is over.' } },

    quests: ardaQuests,
    homes: ARDA_HOMES,
    people: {
      aesir: { kin: 'Edain', plural: 'Men' }, vanir: { kin: 'Eldar', plural: 'Elves' },
      jotnar: { kin: 'Shadow', plural: 'the Shadow' }, dvergar: { kin: 'Khazâd', plural: 'Dwarves' },
    },
    pathLore: texts.LORE,
    lairs: { barrow: { name: 'Barrow', title: 'the wights of the barrow' }, wyrm: { name: 'Dragon’s lair', title: 'the dragon' } },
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

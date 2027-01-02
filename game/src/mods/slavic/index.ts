// The Slavic tale: the Extended game told with the gods, spirits and heroes of the Slavs.
// The rules, the numbers and the shape of the quest trees are those of the Northern saga.
// quests.ts holds the quests, texts.ts the sayings and jokes, ru.ts the Russian, looks.ts the drawings.
//
// The four Paths keep the ids they have in the rules: aesir (men), vanir (the forest folk),
// jotnar (Nav, the dead) and dvergar (the Chud under the mountains).

import { landTable } from '../lands';
import { SLAVIC_LANDS } from './lands';
import type { EuropeTown } from '../../core/europe';
import type { Mod } from '../../core/mods';
import { heroNamesOf, heroWomenOf } from '../heroNames';
import { SLAVIC_HOMES, slavicQuests } from './quests';
import * as texts from './texts';

/** Towns of the Viking map by the names the Slavs gave them. */
const RENAMED: Record<string, string> = {
  'Aldeigjuborg': 'Ladoga', 'Holmgard': 'Novgorod', 'Kænugard': 'Kyiv', 'Miklagard': 'Tsargrad', 'Aachen': 'Kesargrad', 'Birka': 'Bjorko',
  'Nidavellir': 'Hafrsfjord', 'Hammaburg': 'Hamburg', 'Wolin': 'Vineta', 'Regensburg': 'Rezno', 'Dyrrachium': 'Drach', 'Vindobona': 'Vidobona',
  'Chersonesos': 'Korsun', 'Thessaloniki': 'Solun', 'Athens': 'Atina',
};
/** The seats of the four Paths: Kyiv on the Dnieper, the vily of Dalmatia, the shore of the Black Sea, and the land of the Chud. */
const SEATS: EuropeTown[] = [
  { name: 'Kyiv', lon: 30.52, lat: 50.45, size: 2, capital: 'aesir' },
  { name: 'Dubrovnik', lon: 18.1, lat: 42.65, size: 2, capital: 'vanir' },
  { name: 'Lukomorye', lon: 36.7, lat: 45.2, size: 2, capital: 'jotnar' },
  { name: 'Zavolochye', lon: 40.5, lat: 64.55, size: 2, capital: 'dvergar' },
];
const NEW_TOWNS: EuropeTown[] = [
  { name: 'Arkona', lon: 13.4, lat: 54.7, size: 2 }, { name: 'Izborsk', lon: 27.9, lat: 57.7, size: 1 }, { name: 'Lyubech', lon: 30.7, lat: 51.7, size: 1 },
  { name: 'Nitra', lon: 18.1, lat: 48.3, size: 1 },
];
const europeTowns = (base: EuropeTown[]): EuropeTown[] => {
  const mine = [...SEATS, ...NEW_TOWNS].map((t) => t.name);
  return [...SEATS, ...NEW_TOWNS, ...base.filter((t) => !['Útgard', 'Tmutarakan'].includes(t.name))
    .map((t) => ({ ...t, name: RENAMED[t.name] ?? t.name, capital: undefined })).filter((t) => !mine.includes(t.name))];
};

export const SLAVIC: Mod = {
  id: 'slavic',
  name: 'Slavic tale',
  blurb: 'Perun and Veles, Baba Yaga and Koschei: the gods, spirits and bogatyrs of the Slavs, with boats on the rivers and tribute gathered in the snow.',
  tables: {
    rules: { special: 'tribute' },
    heroNames: heroNamesOf('slavic'),
    heroWomen: heroWomenOf('slavic'),
    paths: [
      { id: 'aesir', name: 'Polyane', title: 'Path of Men', color: 0xc8382e },
      { id: 'vanir', name: 'Lesoviki', title: 'Path of the Forest', color: 0x2fa35c },
      { id: 'jotnar', name: 'Navi', title: 'Path of the Dead', color: 0x7a5cc8 },
      { id: 'dvergar', name: 'Chud', title: 'Path of the Mountain', color: 0x2c9aa0 },
    ],
    chieftains: ['Ratibor', 'Veleslava', 'Chernava', 'Stoyan'],
    startYear: 862,
    months: ['Prosinets', 'Sechen', 'Sukhiy', 'Berezozol', 'Traven', 'Izok', 'Cherven', 'Zarev', 'Ryuen', 'Listopad', 'Gruden', 'Studen'],
    monthNotes: [
      'January, when the sky grows light again after the dark', 'February, the month of felling trees',
      'March, the dry month, when the felled wood dries', 'April, when ash is burned from the birches',
      'May, the month of grass', 'June, the month of the grasshopper',
      'July, the red month, when the dye-worm is gathered', 'August, the month of the glow in the sky',
      'September, when the stags roar', 'October, the fall of the leaves',
      'November, when the mud freezes into clods', 'December, the month of cold',
    ],
    lands: landTable(SLAVIC_LANDS),
    placeBeginnings: Object.keys(texts.PLACE_BEGINNINGS),
    placeEndings: Object.keys(texts.PLACE_ENDINGS),
    monasteries: ['Ohrid', 'Preslav', 'Zobor', 'Nin', 'Sazava', 'Korsun', 'Athos', 'Rila', 'Mesembria', 'Patleina', 'Bachkovo', 'Studion'],
    europeTowns,

    // Every warrior keeps the strength and the price of the one whose place he takes.
    units: {
      hero: { name: 'Bogatyr', plural: 'Bogatyrs', short: 'Bog' },
      elfLord: { name: 'Leshy', plural: 'Leshies', short: 'Lsh' },
      jotun: { name: 'Deathless Knight', plural: 'Deathless Knights', short: 'Dth' },
      thane: { name: 'Chud Master', plural: 'Chud Masters', short: 'Mst' },
      wizard: { name: 'Volkhv', plural: 'Volkhvy', short: 'Vol' },
      maiden: { name: 'Polenitsa', plural: 'Polenitsy', short: 'Pol' },
      healer: { name: 'Herb-wife', plural: 'Herb-wives', short: 'Hea' },
      berserker: { name: 'Werewolf', plural: 'Werewolves', short: 'Wwf' },
      elfArcher: { name: 'Vila Archer', plural: 'Vila Archers', short: 'Vil' },
      troll: { name: 'Upyr', plural: 'Upyrs', short: 'Upr' },
      dwarf: { name: 'Chud Miner', plural: 'Chud Miners', short: 'Min' },
      drake: { name: 'Young Zmey', plural: 'Young Zmeys', short: 'Yzm' },
      skeleton: { name: 'Grave-walker', plural: 'Grave-walkers', short: 'Grv' },
      ogre: { name: 'Div', plural: 'Divs', short: 'Div' },
      fireGiant: { name: 'Fire Volot', plural: 'Fire Volots', short: 'Fvl' },
      frostGiant: { name: 'Frost Volot', plural: 'Frost Volots', short: 'Ivl' },
      valkyrie: { name: 'Bright Falcon', plural: 'Bright Falcons', short: 'Fal' },
      boarRider: { name: 'Bear-rider', plural: 'Bear-riders', short: 'Brd' },
      stoneGuard: { name: 'Stone Bogatyr', plural: 'Stone Bogatyrs', short: 'Stb' },
      seaWizard: { name: 'Water Volkhv', plural: 'Water Volkhvy', short: 'Wat' },
      windWizard: { name: 'Wind Volkhv', plural: 'Wind Volkhvy', short: 'Wnd' },
      fireWizard: { name: 'Fire Volkhv', plural: 'Fire Volkhvy', short: 'Fir' },
      necromancer: { name: 'Grave Volkhv', plural: 'Grave Volkhvy', short: 'Grv' },
      housecarl: { name: 'Druzhinnik', plural: 'Druzhinniki', short: 'Drz' },
      knight: { name: 'Vityaz', plural: 'Vityazi', short: 'Vit' },
      draugr: { name: 'Nav-walker', plural: 'Nav-walkers', short: 'Nav' },
      wyrm: { name: 'Zmey', plural: 'Zmeys', short: 'Zmy' },
      giant: { name: 'Volot', plural: 'Volots', short: 'Vlt' },
      kraken: { name: 'Great catfish', plural: 'Great catfishes', short: 'Cat' },
    },
    buildings: { meadHall: { name: 'Gridnitsa', text: 'A hall where the prince feasts his warriors: +3 militia.' } },
    spells: {
      fireball: { name: 'Thunder-arrow' },
      summon: { name: 'Zmey-call', text: 'A young zmey comes down beside the caller and fights for you until the battle is over.' },
    },

    quests: slavicQuests,
    homes: SLAVIC_HOMES,
    people: {
      aesir: { kin: 'Polyane', plural: 'Polyane' }, vanir: { kin: 'Lesoviki', plural: 'Forest Folk' },
      jotnar: { kin: 'Navi', plural: 'Navi' }, dvergar: { kin: 'Chud', plural: 'Chud' },
    },
    pathLore: texts.LORE,

    lairs: {
      barrow: { name: 'Kurgan', title: 'the dead of the kurgan' },
      trollDen: { name: 'Upyrs’ graveyard', title: 'the upyrs' },
      wyrm: { name: 'Zmey’s lair', title: 'the zmey' },
    },
    denMasters: {
      barrow: { name: 'The prince of the kurgan' },
      trollDen: { name: 'The eldest of the upyrs', trick: 'Near him, wounds close as fast as they are made.' },
      wyrm: { name: 'The old zmey' },
    },
    lairLore: texts.LAIRS,
    hoard: (base: { name: string }[]) => base.map((it, i) => ({ ...it, name: texts.HOARD[i] })),
    wyrmHoard: (base: { name: string }[]) => base.map((it, i) => ({ ...it, name: texts.ZMEY_HOARD[i] })),
    encounters: texts.ENCOUNTERS,
    roaming: texts.ROAMING,

    sayings: texts.SAYINGS,
    advice: texts.advice,
    barks: texts.barks,
    barksByRace: texts.BARKS_BY_RACE,
    barksByType: texts.BARKS_BY_TYPE,
    epitaphs: texts.EPITAPHS,
    heroFates: texts.HERO_FATES,
    raidQuips: texts.RAID_QUIPS,
    burnQuips: texts.BURN_QUIPS,
    wording: texts.WORDING,
  },
};

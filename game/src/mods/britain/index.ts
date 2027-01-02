// The Matter of Britain: the Extended game told in the British Isles about the year 600, when Britons, Gaels, Picts and
// Anglo-Saxons shared them. quests.ts holds the quests, texts.ts the lore and jokes (with their Russian), map.ts the
// islands, looks.ts the drawings.
//
// The Paths keep the ids they have in the rules: aesir (Britons), vanir (Gaels), jotnar (Picts), dvergar (Saxons).

import { landTable } from '../lands';
import { BRITAIN_LANDS } from './lands';
import type { Mod } from '../../core/mods';
import { heroNamesOf, heroWomenOf } from '../heroNames';
import type { PathId, UnitType } from '../../core/types';
import { SHEET, TOWNS, WORLD } from './map';
import { BRITAIN_HOMES, britainQuests } from './quests';
import * as texts from './texts';

const en = (xs: [string, string][]) => xs.map(([e]) => e);

export const BRITAIN: Mod = {
  id: 'britain',
  name: 'The Matter of Britain',
  blurb: 'The British Isles in the year 600: Britons, Gaels, Picts and Anglo-Saxons, with Arthur asleep under the hill, the Sídhe within it, and the Hag of Winter on top.',
  tables: {
    rules: { special: 'rome' },
    heroNames: heroNamesOf('britain'),
    heroWomen: heroWomenOf('britain'),
    worldSheet: SHEET,
    worldMap: WORLD,
    europeTowns: () => TOWNS,
    paths: [
      { id: 'aesir', name: 'Britons', title: 'Path of the Red Dragon', color: 0xc8402f },
      { id: 'vanir', name: 'Gaels', title: 'Path of the Harp', color: 0x3fa85a },
      { id: 'jotnar', name: 'Picts', title: 'Path of the Painted Stone', color: 0x4a86d0 },
      { id: 'dvergar', name: 'Saxons', title: 'Path of the White Horse', color: 0xe0b040 },
    ],
    chieftains: ['Owain', 'Colmán', 'Nechtan', 'Æthelberht'],
    startYear: 600,
    // As the English counted them, says Bede.
    months: ['Æfterra Geola', 'Solmonath', 'Hrethmonath', 'Eostremonath', 'Thrimilce', 'Ærra Litha', 'Æfterra Litha', 'Weodmonath', 'Haligmonath', 'Winterfylleth', 'Blotmonath', 'Ærra Geola'],
    monthNotes: [
      'January, after Yule', 'February, the month of cakes', 'March, named after the goddess Hretha', 'April, named after the goddess Eostre',
      'May, when the cows are milked three times a day', 'June, when the sea is gentle, before midsummer', 'July, when the sea is gentle, after midsummer', 'August, the month of weeds',
      'September, the holy month', 'October, when winter begins with the full moon', 'November, the month of blood, when the cattle are slaughtered', 'December, before Yule',
    ],
    lands: landTable(BRITAIN_LANDS),
    placeBeginnings: Object.keys(texts.PLACE_BEGINNINGS),
    placeEndings: Object.keys(texts.PLACE_ENDINGS),
    monasteries: Object.keys(texts.ABBEYS),
    terrain: { tundra: { name: 'Moor' } },

    // Every warrior keeps the strength and the price of the one whose place he takes.
    units: {
      hero: { name: 'Knight', plural: 'Knights', short: 'Kni' },
      elfLord: { name: 'Sídhe Lord', plural: 'Sídhe Lords', short: 'Lord' },
      jotun: { name: 'Mormaer', plural: 'Mormaers', short: 'Mor', kin: undefined },
      thane: { name: 'Thegn', plural: 'Thegns', short: 'Thg' },
      wizard: { name: 'Druid', plural: 'Druids', short: 'Dru' },
      maiden: { name: 'Spear-maiden', plural: 'Spear-maidens', short: 'Spm' },
      healer: { name: 'Herb-wife', plural: 'Herb-wives', short: 'Hea' },
      berserker: { name: 'Torc-bearer', plural: 'Torc-bearers', short: 'Trc' },
      elfArcher: { name: 'Sídhe Archer', plural: 'Sídhe Archers', short: 'Sdh' },
      troll: { name: 'Urisk', plural: 'Urisks', short: 'Uri' },
      dwarf: { name: 'Gesith', plural: 'Gesiths', short: 'Ges' },
      drake: { name: 'Young Dragon', plural: 'Young Dragons', short: 'Drg' },
      skeleton: { name: 'Bone Legionary', plural: 'Bone Legionaries', short: 'Leg' },
      ogre: { name: 'Fachan', plural: 'Fachans', short: 'Fch' },
      fireGiant: { name: 'Wicker Giant', plural: 'Wicker Giants', short: 'Wck' },
      frostGiant: { name: 'Giant of Albion', plural: 'Giants of Albion', short: 'Alb' },
      valkyrie: { name: 'Battle-raven', plural: 'Battle-ravens', short: 'Rav' },
      boarRider: { name: 'Stag-rider', plural: 'Stag-riders', short: 'Stg' },
      stoneGuard: { name: 'Standing Stone', plural: 'Standing Stones', short: 'Stn' },
      seaWizard: { name: 'Sea Druid', plural: 'Sea Druids' },
      windWizard: { name: 'Wind Druid', plural: 'Wind Druids' },
      fireWizard: { name: 'Fire Druid', plural: 'Fire Druids' },
      necromancer: { name: 'Grave Druid', plural: 'Grave Druids', short: 'Grv' },
      housecarl: { name: 'Hearth-warrior', plural: 'Hearth-warriors', short: 'Hrt' },
      knight: { name: 'Horseman', plural: 'Horsemen', short: 'Hrs' },
      draugr: { name: 'Barrow King', plural: 'Barrow Kings', short: 'Brw' },
      wyrm: { name: 'Worm', plural: 'Worms', short: 'Wrm' },
      serpent: { name: 'Sea-worm', plural: 'Sea-worms' },
      giant: { name: 'Hill Giant', plural: 'Hill Giants' },
      kraken: { name: 'Afanc', plural: 'Afancs', short: 'Afc' },
    },
    /** Ravens, stones and giants old and new answer to whoever has earned them. */
    unitHome: (base: Partial<Record<UnitType, PathId>>) =>
      Object.fromEntries(Object.entries(base).filter(([u]) => !['valkyrie', 'frostGiant', 'stoneGuard', 'fireGiant'].includes(u))),
    spells: { summon: { name: 'Dragon-call', text: 'A young dragon comes down beside the caller and fights for you until the battle is over.' } },

    quests: britainQuests,
    homes: BRITAIN_HOMES,
    people: {
      aesir: { kin: 'Britons', plural: 'Britons' }, vanir: { kin: 'Gaels', plural: 'Gaels' },
      jotnar: { kin: 'Picts', plural: 'Picts' }, dvergar: { kin: 'Saxons', plural: 'Saxons' },
    },
    pathLore: texts.LORE,
    lairs: { barrow: { title: 'the kings of the barrow' }, trollDen: { name: 'Urisk den', title: 'the urisks' }, wyrm: { name: 'Worm’s hill', title: 'the worm' } },
    denMasters: { barrow: { name: 'The king of the barrow' }, trollDen: { name: 'The grandmother of the urisks' }, wyrm: { name: 'The old worm' } },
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

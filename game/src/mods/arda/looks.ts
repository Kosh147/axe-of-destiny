// How the Tale of Arna looks and sounds: everything that the rules do not need.

import type { FILM } from '../../ui/opening';
import { FIGURES, HELMETS, lampship, LOOKS } from './figures';
import { ENDINGS, PASSING_SOUNDS, PASSINGS } from './passings';
import { BEASTS, EMBLEMS, GOD_EMBLEMS, HEADGEAR, PATH_REALMS, PORTRAITS, SIGNS, THEMES } from './portraits';

/** The opening film, told over paintings of mountains, storms and fire. */
const film: Partial<typeof FILM> = {
  shots: {
    aurora: { painting: 'sierra', from: [0.2, 0.8, 1.3], to: [0.6, 0.2, 1.06], weather: 'snow' },
    pyre: { painting: 'desolation', from: [0.1, 0.4, 1.3], to: [0.6, 0.45, 1.06], weather: 'embers' },
    storm: { painting: 'rockies', from: [0.4, 0.85, 1.35], to: [0.5, 0.35, 1.05], weather: 'rain' },
    thor: { painting: 'vesuvius', from: [0.5, 0.3, 1.0], to: [0.52, 0.3, 1.3], weather: 'embers' },
    hunt: { painting: 'pandemonium', from: [0.95, 0.6, 1.35], to: [0.35, 0.4, 1.08], weather: 'embers' },
    helm: { painting: 'departure', from: [0.12, 0.8, 1.3], to: [0.7, 0.3, 1.06], weather: 'embers' },
    valkyrie: { painting: 'bard', from: [0.5, 0.75, 1.12], to: [0.6, 0.12, 1.02], weather: 'rain' },
    cape: { painting: 'goblet', from: [0.5, 0.7, 1.15], to: [0.5, 0.2, 1.0], weather: 'embers' },
  },
  backdrop: 'vesuvius',
  backdropAt: '50% 35%',
  title: 'the tale begins',
  aria: 'The tale is told over old paintings of mountains, storms and fire',
  year: 'It is the year {year} of the Long Age of the Midrealm. The Elves are sailing, the kings are gone, and the Shadow is growing.',
  dream: 'Four rulers dream the same dream: an axe of fire over the Cloud Mountains, and all the lands of the Midrealm in the light of it.',
  thunder: 'Then Mount Dread wakes. In the West the Vaelar listen, and beyond the Door of Night something laughs.',
  oath: '{name} of the {people}, {path}, has laid a hand on cold iron and sworn. “{motto}”',
  quest: 'Raid, trade, build and bargain. Serve the powers of your people, one task at a time, until all of Arna knows your name.',
  voice: 'arda-',
};

export const ARDA_LOOKS: Record<string, unknown> = {
  figures: FIGURES,
  helmets: HELMETS,
  looks: LOOKS,
  townStyles: {
    man: { house: 'gable', tower: 'spire', wall: 0xf2efe6, roofs: [0x5f7488, 0x4a6a9a], hall: 0x5f7488, crown: 0x4a6a9a },
    elf: { house: 'tall', tower: 'slim', wall: 0xf8f6ee, roofs: [0x8fb8c8, 0x6fa88a], hall: 0x6fa88a, crown: 0x8fb8c8, trees: 0xd8b84a },
    giant: { house: 'rock', tower: 'horns', wall: 0x5f5856, roofs: [0x3a3030, 0x5a2f26], hall: 0x3a3030, crown: 0x2f2826 },
    dwarf: { house: 'block', tower: 'keep', wall: 0xaaa49c, roofs: [0x66707c, 0x8f5a36], hall: 0x66707c, crown: 0xe0b440 },
  },
  devices: { man: 'tower', elf: 'star', giant: 'flame', dwarf: 'hammer' },
  ship: { draw: lampship },
  passings: PASSINGS,
  passingSounds: PASSING_SOUNDS,
  endings: ENDINGS,
  portraits: PORTRAITS,
  headgearArt: HEADGEAR,
  beastArt: BEASTS,
  pathSigns: SIGNS,
  pathRealms: PATH_REALMS,
  portraitRaces: { jotnar: 'giant' },
  emblems: EMBLEMS,
  godEmblems: GOD_EMBLEMS,
  themes: THEMES,
  // Engraved from the same paintings (docs/scenes/engrave.py); the other events keep the saga's pictures.
  scenes: { victory: 'departure', defeat: 'abbey', slain: 'desolation', quest: 'bard', lair: 'pandemonium', triumph: 'vesuvius' },
  film,
  chart: {
    title: ['Arna', 'as far as anyone has walked'],
    warning: 'HERE BE DRAGONS',
    winds: ['Forven', 'Rómel', 'Hyarven', 'Númel'],
    quarters: ['f', 'r', 'h', 'n'],
    towns: ['Gondalin', 'Nargathrond', 'Menagroth', 'Angvand', 'Armenalos', 'Utumbo', 'Tirvion', 'Valdar', 'Alqualandë', 'Vinyador', 'Nogrud', 'Cuiviélen'],
    seas: ['BELAGAER', 'Sea of Helgar', 'Bay of Balor', 'Bay of Belvalas', 'Icebay of Forothel'],
    lands: ['MIDREALM', 'Belerand', 'Harrad', 'Rhûl', 'Forodweth'],
    remarks: ['Nobody came back', 'Good mushrooms', 'Mind the spiders', 'Trolls at tea', 'No lamp burns here', 'Turn round'],
    beasts: { serpent: 'Sea-worm', whale: 'Aspidochelone', kraken: 'The Watcher', maelstrom: 'Wrath of Orsë', mermaid: 'Uilen', giant: 'Stone-giant',
      dragon: 'Ankaragon', tree: 'Telverion', wolf: 'Carvaroth', troll: 'Cave-troll', ship: 'Vingelor' },
  },
};

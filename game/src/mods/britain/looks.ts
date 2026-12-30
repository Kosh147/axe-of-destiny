// How the Matter of Britain looks and sounds: everything that the rules do not need.

import type { FILM } from '../../ui/opening';
import { currach, FIGURES, HELMETS, HORSES, LOOKS } from './figures';
import { ENDINGS, PASSING_SOUNDS, PASSINGS } from './passings';
import { BEASTS, EMBLEMS, GOD_EMBLEMS, HEADGEAR, LETTERS, PATH_REALMS, PORTRAITS, SIGNS, THEMES } from './portraits';

/** The opening film, told over paintings of the islands and their legends. */
const film: Partial<typeof FILM> = {
  shots: {
    aurora: { painting: 'highlands', from: [0.2, 0.8, 1.3], to: [0.6, 0.2, 1.06], weather: 'rain' },
    pyre: { painting: 'avalon', from: [0.15, 0.5, 1.25], to: [0.5, 0.45, 1.05], weather: 'embers' },
    storm: { painting: 'tantallon', from: [0.5, 0.85, 1.35], to: [0.4, 0.3, 1.05], weather: 'rain' },
    thor: { painting: 'stonehenge', from: [0.5, 0.6, 1.0], to: [0.5, 0.55, 1.28], weather: 'rain' },
    hunt: { painting: 'riders', from: [0.95, 0.4, 1.3], to: [0.25, 0.35, 1.06], weather: 'embers' },
    helm: { painting: 'lastbard', from: [0.15, 0.3, 1.3], to: [0.75, 0.6, 1.08], weather: 'embers' },
    valkyrie: { painting: 'excalibur', from: [0.1, 0.5, 1.3], to: [0.6, 0.3, 1.04], weather: 'embers' },
    cape: { painting: 'monarch', from: [0.5, 0.35, 1.2], to: [0.5, 0.15, 1.0], weather: 'snow' },
  },
  backdrop: 'riders',
  backdropAt: '50% 30%',
  title: 'the tale begins',
  aria: 'The tale is told over old paintings of Britain and its legends',
  year: 'It is the year {year}. The legions have been gone for two hundred years, the roads are green with grass, and four peoples share the islands and no peace.',
  dream: 'Four rulers dream the same dream: a barge on dark water, three queens, and a sleeping king who opens one eye.',
  thunder: 'Then thunder breaks over the standing stones. The hollow hills open, and the old gods ride out to see who is worthy.',
  oath: '{name} of the {people}, {path}, has laid a hand on the standing stone and sworn. “{motto}”',
  quest: 'Raid, trade, build and bargain. Serve the gods of your people, one task at a time, until the whole island knows whose it is.',
  voice: 'britain-',
  letters: 'ᚁᚂᚃᚄᚅᚆᚇᚈᚉᚊᚋᚌᚍᚎᚏᚐᚑᚒᚓᚔᚕᚖᚗᚘ',
};

export const BRITAIN_LOOKS: Record<string, unknown> = {
  figures: FIGURES,
  helmets: HELMETS,
  looks: LOOKS,
  townStyles: {
    man: { house: 'gable', tower: 'spire', wall: 0xe8dcc6, roofs: [0xb8603a, 0xa84a34], hall: 0xa84a34, crown: 0xa84a34 },
    elf: { house: 'round', tower: 'slim', wall: 0xe6e0c8, roofs: [0xb89a4a, 0x8f9a4a], hall: 0x8f9a4a, crown: 0x6f8f4a, trees: 0x5f9a45 },
    giant: { house: 'round', tower: 'stone', wall: 0xa09c94, roofs: [0x7a6a50, 0x6a5a6a], hall: 0x7a6a50, crown: 0xb9b4a8 },
    dwarf: { house: 'log', tower: 'spire', wall: 0xb88a56, roofs: [0xc8a450, 0xa8843a], hall: 0xc8a450, crown: 0x8a5a2e },
  },
  devices: { man: 'cross', elf: 'harp', giant: 'moon', dwarf: 'chevron' },
  horses: HORSES,
  ship: { draw: currach },
  passings: PASSINGS,
  passingSounds: PASSING_SOUNDS,
  endings: ENDINGS,
  portraits: PORTRAITS,
  headgearArt: HEADGEAR,
  beastArt: BEASTS,
  letters: LETTERS,
  pathSigns: SIGNS,
  pathRealms: PATH_REALMS,
  portraitRaces: { aesir: 'man', vanir: 'man', jotnar: 'man', dvergar: 'man' },
  emblems: EMBLEMS,
  godEmblems: GOD_EMBLEMS,
  themes: THEMES,
  // Engraved from the same paintings (docs/scenes/engrave.py); the other events keep the saga's pictures.
  scenes: { victory: 'riders', defeat: 'lastbard', slain: 'avalon', quest: 'excalibur', serpent: 'tantallon', drowned: 'tantallon', triumph: 'stonehenge' },
  film,
  // Harp, whistle and pipes on the maps; the Picts keep their drums.
  music: {
    'map.aesir': ['errigal', 'angevin', 'skye-cuillin'],
    'map.vanir': ['folk-round', 'skye-cuillin', 'village-ambiance'],
    'map.dvergar': ['lord-of-the-land', 'old-road'],
    'battle.field': ['achaidh-cheide', 'celtic-impulse'],
    'battle.monster': ['old-road'],
    victory: ['errigal'],
    quest: ['angevin'],
    feast: ['village-consort'],
  },
  // Lettered as a monk in Iona would have done it, in the names of the islanders.
  chart: {
    runes: false,
    title: ['Prydein', 'and the isles about it'],
    warning: 'HERE BE DRAGONS',
    winds: ['Gogledd', 'Dwyrain', 'De', 'Gorllewin'],
    quarters: ['G', 'Dw', 'D', 'Go'],
    towns: ['Camelot', 'Avalon', 'Lyonesse', 'Cantre’r Gwaelod', 'Caer Sidi', 'Tír na nÓg', 'Mag Mell', 'Hy-Brasil', 'Broceliande', 'Finfolkaheem', 'Hildaland', 'Kêr-Is', 'Sarras', 'Corbenic'],
    seas: ['GARSECG', 'Sea of Manannán', 'Sea of the Orcs', 'Muir Meann', 'Sea of Mist'],
    lands: ['ALBION', 'Annwn', 'Elphame', 'Thule', 'Isles of the Blessed'],
    remarks: ['Nobody came back', 'It rains here', 'The road ends', 'Do not eat the apples', 'The seals talk', 'Ask the salmon'],
    beasts: { serpent: 'The Stoor Worm', whale: 'The Isle That Swims', kraken: 'The Afanc', maelstrom: 'Corryvreckan', mermaid: 'The Merrow', giant: 'Ysbaddaden',
      dragon: 'Y Ddraig Goch', tree: 'The Sacred Yew', wolf: 'The Cù Sìth', troll: 'The Fachan', ship: 'The Barge of the Queens' },
  },
};

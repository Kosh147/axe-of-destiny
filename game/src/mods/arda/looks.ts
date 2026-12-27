// How the Tale of Arda looks and sounds: everything that the rules do not need.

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
  year: 'It is the year {year} of the Third Age of Middle-earth. The Elves are sailing, the kings are gone, and the Shadow is growing.',
  dream: 'Four rulers dream the same dream: an axe of fire over the Misty Mountains, and all the lands of Middle-earth in the light of it.',
  thunder: 'Then Mount Doom wakes. In the West the Valar listen, and beyond the Door of Night something laughs.',
  oath: '{name} of the {people}, {path}, has laid a hand on cold iron and sworn. “{motto}”',
  quest: 'Raid, trade, build and bargain. Serve the powers of your people, one task at a time, until all of Arda knows your name.',
  voice: 'arda-',
};

export const ARDA_LOOKS: Record<string, unknown> = {
  figures: FIGURES,
  helmets: HELMETS,
  looks: LOOKS,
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
    title: ['Arda', 'as far as anyone has walked'],
    warning: 'HERE BE DRAGONS',
    winds: ['Formen', 'Rómen', 'Hyarmen', 'Númen'],
    quarters: ['f', 'r', 'h', 'n'],
    towns: ['Gondolin', 'Nargothrond', 'Menegroth', 'Angband', 'Armenelos', 'Utumno', 'Tirion', 'Valmar', 'Alqualondë', 'Vinyamar', 'Nogrod', 'Cuiviénen'],
    seas: ['BELEGAER', 'Sea of Helcar', 'Bay of Balar', 'Bay of Belfalas', 'Icebay of Forochel'],
    lands: ['MIDDLE-EARTH', 'Beleriand', 'Harad', 'Rhûn', 'Forodwaith'],
    remarks: ['Nobody came back', 'Good mushrooms', 'Mind the spiders', 'Trolls at tea', 'No lamp burns here', 'Turn round'],
    beasts: { serpent: 'Sea-worm', whale: 'Fastitocalon', kraken: 'The Watcher', maelstrom: 'Wrath of Ossë', mermaid: 'Uinen', giant: 'Stone-giant',
      dragon: 'Ancalagon', tree: 'Telperion', wolf: 'Carcharoth', troll: 'Cave-troll', ship: 'Vingilot' },
  },
};

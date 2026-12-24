// How the Slavic tale looks and sounds: everything that the rules do not need.

import type { FILM } from '../../ui/opening';
import { ENDINGS, PASSING_SOUNDS, PASSINGS } from './passings';
import { FIGURES, HELMETS, LOOKS, strug } from './figures';
import { BEASTS, EMBLEMS, GOD_EMBLEMS, HEADGEAR, LETTERS, PATH_REALMS, PORTRAITS, SIGNS, THEMES } from './portraits';

/** The opening film, told over Russian paintings of the tales and the steppe. */
const film: Partial<typeof FILM> = {
  shots: {
    aurora: { painting: 'gamayun', from: [0.5, 0.2, 1.0], to: [0.5, 0.16, 1.25], weather: 'embers' },
    pyre: { painting: 'igor', from: [0.05, 0.75, 1.3], to: [0.62, 0.35, 1.05], weather: 'snow' },
    storm: { painting: 'wave', from: [0.4, 0.85, 1.4], to: [0.55, 0.5, 1.05], weather: 'rain' },
    thor: { painting: 'zmey', from: [0.6, 0.18, 1.12], to: [0.55, 0.62, 1.0], weather: 'embers' },
    hunt: { painting: 'greywolf', from: [0.3, 0.72, 1.2], to: [0.5, 0.42, 1.0], weather: 'embers' },
    helm: { painting: 'bogatyrs', from: [0.15, 0, 1.3], to: [0.75, 0, 1.1], weather: 'snow' },
    valkyrie: { painting: 'sirin', from: [0.1, 0.3, 1.25], to: [0.9, 0.3, 1.1], weather: 'embers' },
    cape: { painting: 'carpet', from: [0.5, 0.05, 1.3], to: [0.5, 0.4, 1.02], weather: 'embers' },
  },
  backdrop: 'bogatyrs',
  backdropAt: '50% 0%',
  title: 'the tale begins',
  aria: 'The tale is told over paintings of old Russia',
  year: 'It is the year {year}. The strugs are tarred, the oars are new, and the gods are watching.',
  dream: 'Beyond thrice-nine lands four chieftains dream the same dream: that guslars will sing of them for as long as the rivers run.',
  thunder: 'Then thunder rolls over the steppe. Perun has raised his axe against the Serpent, and looks for someone to stand beside him.',
  oath: '{name} of the {people}, {path}, has taken a clod of earth in hand and sworn. “{motto}”',
  quest: 'Raid, trade, build and bargain. Earn the favour of the gods, one task at a time, and you may yet be named the Chosen of the Gods.',
  voice: 'slavic-',
  letters: 'ⰀⰁⰂⰃⰄⰅⰆⰈⰊⰋⰍⰎⰏⰐⰑⰒⰓⰔⰕⰖⰗⰘⰜⰝ',
};

export const SLAVIC_LOOKS: Record<string, unknown> = {
  figures: FIGURES,
  helmets: HELMETS,
  looks: LOOKS,
  ship: { draw: strug },
  passings: PASSINGS,
  passingSounds: PASSING_SOUNDS,
  endings: ENDINGS,
  portraits: PORTRAITS,
  headgearArt: HEADGEAR,
  beastArt: BEASTS,
  letters: LETTERS,
  pathSigns: SIGNS,
  pathRealms: PATH_REALMS,
  portraitRaces: { aesir: 'man', vanir: 'man', jotnar: 'man', dvergar: 'dwarf' },
  emblems: EMBLEMS,
  godEmblems: GOD_EMBLEMS,
  themes: THEMES,
  // Engraved from the same paintings (docs/scenes/engrave.py); the other events keep the saga's pictures.
  scenes: { victory: 'bogatyrs', defeat: 'field', slain: 'eagles', quest: 'gamayun', lair: 'zmey', serpent: 'wave', lament: 'princesses', triumph: 'carpet', peace: 'envoy' },
  film,
  chart: {
    towns: ['Belovodye', 'Kitezh', 'Oponskoye', 'Zmeyevo', 'Tridevyatoye', 'Tridesyatoye', 'Zlatogradye', 'Medny Grad', 'Yagishna', 'Podsolnechnoye', 'Mangazeya', 'Lebedyn', 'Kostyanoye', 'Volshebny Bor'],
    seas: ['Sea of Khvalyn', 'Sea of Buyan', 'Studyonoye More', 'Okiyan-more', 'Vodyanoy lives here', 'Sinye More'],
    lands: ['THRICE-NINE LANDS', 'Iriy', 'Isle of Buyan', 'Nobody came back', 'Land of the Dog-heads', 'Vyraj'],
  },
};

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
  townStyles: {
    man: { house: 'log', tower: 'onion', wall: 0xc79a62, roofs: [0x8a6a3a, 0xa8432c], hall: 0x7a5a34, crown: 0x3f7fb8 },
    elf: { house: 'log', tower: 'onion', wall: 0xa9b07a, roofs: [0x5f8a3f, 0x3f6f3a], hall: 0x5f8a3f, crown: 0x4f9a4a, trees: 0x4f8f3f },
    giant: { house: 'rock', tower: 'horns', wall: 0x8f8a98, roofs: [0x4f4660, 0x3f3a4a], hall: 0x4f4660, crown: 0xe6e2d6 },
    dwarf: { house: 'block', tower: 'keep', wall: 0xa8b0a8, roofs: [0x2f7f80, 0x7a5a3a], hall: 0x2f7f80, crown: 0xd98a3a },
  },
  devices: { man: 'sun', elf: 'leaf', giant: 'moon', dwarf: 'hammer' },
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
  // Lettered as an old Russian "drawing of lands" was, not in runes.
  chart: {
    runes: false,
    title: ['Drawing of the lands', 'beyond the seventh sea'],
    warning: 'HERE BE ZMEYS',
    // The winds as the northern seafarers called them.
    winds: ['Siverko', 'Vstok', 'Poludennik', 'Zapadnik'],
    quarters: ['С', 'В', 'П', 'З'],
    towns: ['Belovodye', 'Kitezh', 'Oponskoye', 'Zmeyevo', 'Tridevyatoye', 'Tridesyatoye', 'Zlatogradye', 'Medny Grad', 'Yagishna', 'Podsolnechnoye', 'Mangazeya', 'Lebedyn', 'Kostyanoye', 'Volshebny Bor'],
    seas: ['OKIYAN-MORE', 'Sea of Khvalyn', 'Sea of Buyan', 'Studyonoye More', 'Sinye More'],
    lands: ['THRICE-NINE LANDS', 'Iriy', 'Isle of Buyan', 'Land of the Dog-heads', 'Vyraj'],
    remarks: ['Nobody came back', 'Vodyanoy lives here', 'Here be tales', 'The sun does not come here', 'Do not drink the water'],
    beasts: { serpent: 'Chudo-Yudo', whale: 'The Whale-fish', kraken: 'The Sea Tsar', maelstrom: 'The Whirl', mermaid: 'Rusalka', giant: 'Svyatogor',
      dragon: 'Zmey Gorynych', tree: 'The Oak of Lukomorye', wolf: 'The Grey Wolf', troll: 'Likho One-Eye', ship: 'Sadko' },
    old: {
      'Belovodye': 'Бѣловодье', 'Kitezh': 'Китежъ', 'Oponskoye': 'Опоньское', 'Zmeyevo': 'Змѣево', 'Tridevyatoye': 'Тридевятое',
      'Tridesyatoye': 'Тридесятое', 'Zlatogradye': 'Златоградье', 'Medny Grad': 'Мѣдный Градъ', 'Yagishna': 'Ягишна',
      'Podsolnechnoye': 'Подсолнечное', 'Mangazeya': 'Мангазея', 'Lebedyn': 'Лебединъ', 'Kostyanoye': 'Костяное', 'Volshebny Bor': 'Волшебный Боръ',
      'Sea of Khvalyn': 'Хвалынское море', 'Sea of Buyan': 'Буянское море', 'Studyonoye More': 'Студеное море', 'OKIYAN-MORE': 'ОКІЯНЪ-МОРЕ',
      'Sinye More': 'Синее море', 'THRICE-NINE LANDS': 'ТРИДЕВЯТЬ ЗЕМЕЛЬ', 'Iriy': 'Ирій', 'Isle of Buyan': 'Островъ Буянъ',
      'Land of the Dog-heads': 'Земля псоглавцевъ', 'Vyraj': 'Вырай', 'Nobody came back': 'Никто не вернулся',
      'Vodyanoy lives here': 'Здѣсь живетъ Водяной', 'Here be tales': 'Здѣсь сказка сказывается',
      'The sun does not come here': 'Солнце сюда не ходитъ', 'Do not drink the water': 'Воды не пить', 'Drawing of the lands': 'Чертежъ земель',
      'beyond the seventh sea': 'за седьмымъ моремъ', 'HERE BE ZMEYS': 'ЗДѢСЬ ЗМѢИ', 'Siverko': 'Сиверко', 'Vstok': 'Встокъ',
      'Poludennik': 'Полуденникъ', 'Zapadnik': 'Западникъ', 'Chudo-Yudo': 'Чудо-юдо', 'The Whale-fish': 'Рыба-китъ', 'The Sea Tsar': 'Морской Царь',
      'The Whirl': 'Пучина', 'Rusalka': 'Русалка', 'Svyatogor': 'Святогоръ', 'Zmey Gorynych': 'Змѣй Горынычъ',
      'The Oak of Lukomorye': 'Дубъ у Лукоморья', 'The Grey Wolf': 'Сѣрый Волкъ', 'Likho One-Eye': 'Лихо Одноглазое', 'Sadko': 'Садко',
    },
  },
};

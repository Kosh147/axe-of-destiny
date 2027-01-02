import { describeObjective } from '../core/quests';
import { describe, expect, it } from 'vitest';
import { plural, setDictionary, t, translate } from './i18n';
import * as i18n from './i18n';
import { RU } from './ru/index';
import { BASE, useMod } from '../core/mods';
import '../mods/looks';
import { FILM } from '../ui/opening';
import { QUESTS } from '../content/quests';
import { SAYINGS } from '../content/sayings';
import { PATH_LORE } from '../content/lore';
import { allBarks, BEHEADED, BURN_QUIPS, DEFEAT_QUIPS, EPITAPHS, HERO_FATES, NO_MOVES, NO_ROUTE, RAID_QUIPS, SACK_QUIPS, SAYINGS as SKALD, SETTLE_QUIPS, VICTORY_QUIPS } from '../content/humor';
import { relicTexts } from '../content/relics';
import { denTexts } from '../content/dens';
import { lairTexts } from '../core/lairs';
import { encounterTexts } from '../core/encounters';
import { roamingTexts } from '../core/roaming';
import { eventTexts } from '../content/events';
import { CLASSIC_TALES, CLASSIC_TASKS } from '../content/classicQuests';
import { landTexts } from '../content/lands';
import { namedLands } from '../core/europe';
import { taskTexts } from '../content/tasks';
import { meetingTexts } from '../content/meetings';
import { chainTexts } from '../content/chains';
import { heroTexts } from '../content/heroes';
import { guideTexts } from '../content/guide';
import { IDLE_THREATS } from '../content/threats';
import { SPECIAL_ABOUT, SPECIAL_NEWS } from '../data/rules';
import { TUNABLE } from '../data/difficulty';
import { MAP_PARTS } from '../core/deals';
import { STANDS } from '../core/actions';
import { EUROPE_TOWNS } from '../core/europe';
import { MONTH_NOTES, MONTHS } from '../core/calendar';
import { TRAITS, UNITS } from '../data/units';
import { UNIT_ABOUT } from '../data/unitAbout';
import { TERRAIN } from '../data/terrain';
import { BUILDINGS } from '../core/building';
import { DEFAULT_NAMES, PATHS } from '../core/newGame';
import { DIFFICULTIES } from '../data/difficulty';
import { SPELLS } from '../data/spells';
import { POWERS } from '../data/powers';
import { SIZE_NAMES } from '../core/settlement';
import { VICTORY_INFO } from '../core/actions';
import { TITLES } from '../core/score';
import { RIVAL_WORDS, TEMPERS } from '../content/rivals';

async function russian() {
  await i18n.setLang('ru');
  setDictionary(RU);
}

/** Every text of the game being played that is not part of a screen. */
const allTexts = (): string[] => [
  ...QUESTS.flatMap((q) => [q.god, q.epithet, q.title, q.text, `${q.god} ${q.epithet}`]),
  ...QUESTS.flatMap((q) => q.rewards.flatMap((r) => (r.type === 'item' ? [r.item.name] : r.type === 'blessing' ? [r.blessing.name] : []))),
  ...SAYINGS, ...Object.values(PATH_LORE).flatMap((l) => [l.motto, l.lore, l.music]),
  ...allBarks(), ...EPITAPHS, ...Object.values(HERO_FATES), ...BEHEADED, ...VICTORY_QUIPS, ...DEFEAT_QUIPS, ...RAID_QUIPS, ...SACK_QUIPS, ...BURN_QUIPS,
  ...SETTLE_QUIPS, ...SKALD, ...NO_ROUTE, ...NO_MOVES, ...lairTexts(), ...denTexts(), ...relicTexts(), ...encounterTexts(), ...roamingTexts(), ...eventTexts(), ...meetingTexts(), ...chainTexts(), ...heroTexts(), ...guideTexts(), ...IDLE_THREATS, ...MAP_PARTS, ...Object.values(TUNABLE).map((x) => x.name), ...Object.values(SPECIAL_ABOUT).flatMap((x) => [x.name, x.text]), ...Object.values(SPECIAL_NEWS), ...landTexts(), ...namedLands(), ...taskTexts(), ...Object.values(STANDS).flatMap((x) => [x.taken, x.next]), ...MONTHS, ...MONTH_NOTES,
  ...Object.values(UNITS).flatMap((u) => [u.name, u.plural]), ...Object.values(UNIT_ABOUT), ...Object.values(TRAITS).flatMap((x) => [x.name, x.text]), ...Object.values(CLASSIC_TASKS).map(describeObjective),
  ...Object.values(TERRAIN).map((x) => x.name),
  ...Object.values(BUILDINGS).flatMap((b) => [b.name, b.text]),
  ...Object.values(DIFFICULTIES).flatMap((d) => [d.name, d.blurb]),
  ...Object.values(SPELLS).flatMap((x) => [x.name, x.text]), ...Object.values(POWERS).flatMap((x) => [x.brief, x.text]),
  ...Object.values(VICTORY_INFO).flatMap((v) => [v.label, v.text]),
  ...Object.values(TEMPERS).flatMap((x) => [x.name, x.blurb]), ...Object.values(RIVAL_WORDS).flatMap((x) => Object.values(x)),
  ...TITLES.map((x) => x.name),
  ...SIZE_NAMES, ...PATHS.flatMap((p) => [p.name, p.title, p.title.toLowerCase(), PATH_LORE[p.id].blurb]),
];

describe('Russian', () => {
  it('has every text of the saga', async () => {
    await russian();
    const texts = [...allTexts(), ...Object.values(CLASSIC_TALES).flatMap((x) => [x.title, x.text])];
    const missing = [...new Set(texts)].filter((x) => translate(x) === x);
    expect(missing).toEqual([]);
  });

  it('counts in Russian', async () => {
    await russian();
    expect(plural(1, ['день', 'дня', 'дней'])).toBe('день');
    expect(plural(3, ['день', 'дня', 'дней'])).toBe('дня');
    expect(plural(11, ['день', 'дня', 'дней'])).toBe('дней');
    expect(plural(22, ['день', 'дня', 'дней'])).toBe('дня');
    expect(translate('3 Swordsmen')).toBe('3 мечника');
    expect(translate('5 Archers')).toBe('5 лучников');
    expect(translate('1 Farmer')).toBe('1 крестьянин');
  });

  it('fills names into sentences and puts them in the right case', async () => {
    await russian();
    expect(translate('Your swordsman attacks their archer.')).toBe('Ваш мечник атакует их лучника.');
    expect(translate('Bjorn has declared war on you!')).toBe('Bjorn объявляет вам войну!');
    expect(translate('Taxes from your settlements: +42 gold.')).toBe('Подати с ваших поселений: +42 золота.');
    expect(translate('Völund the Smith is pleased: “A Bride for the Forge” is complete. Gifts: Smith-wrought Sword (+1 melee).'))
      .toBe('Задание «Невеста для кузни» выполнено. Вёлунд Кузнец принимает ваш подвиг. Дары: Кузнечный меч (+1 к ближнему бою).');
    expect(translate('A storm in the open sea washed swordsman and archer overboard. Keep close to the coast.'))
      .toBe('Буря в открытом море смыла за борт: мечник и лучник. Держитесь ближе к берегу.');
    expect(translate('(12, 7) Grassland · stream · Hrafnsey · move cost 3')).toBe('(12, 7) Луга · ручей · Hrafnsey · цена хода 3');
    expect(translate('Raid: 40 gold taken. 2 families killed.')).toBe('Набег: взято 40 золота. Убито семей: 2.');
    expect(t('Shoots up to {n} squares', { n: 4 })).toBe('Бьёт на 4 клетки');
  });

  it('leaves unknown text alone', async () => {
    await russian();
    expect(translate('Hrafnsey')).toBe('Hrafnsey');
    expect(translate('  Village  ')).toBe('  Деревня  ');
  });
});

describe('The Slavic tale', () => {
  const inTale = async (l: 'en' | 'ru', fn: () => void) => { await i18n.setLang(l); useMod('slavic'); try { fn(); } finally { useMod(BASE); await i18n.setLang('en'); } };
  const texts = () => [...new Set([...allTexts(), ...DEFAULT_NAMES, FILM.title, FILM.aria, FILM.year.replace('{year}', '862'), FILM.dream, FILM.thunder, FILM.quest])];

  it('has every text in Russian', () => inTale('ru', () => {
    expect(texts().filter((x) => /[A-Za-z]{2}/.test(translate(x).replace(/\{\w+\}/g, '')))).toEqual([]);
    expect(translate('Ratibor of the Polyane, path of men, has taken a clod of earth in hand and sworn. “The dead know no shame.”'))
      .toBe('Ратибор из рода полян, путь людей, берёт в руку ком земли и клянётся. «Мёртвые сраму не имут.»');
    expect(translate('5 Upyrs')).toBe('5 упырей');
    expect(translate('Your bogatyr attacks their upyr.')).toBe('Ваш богатырь атакует их упыря.');
    expect(translate('You need a longship to cross the sea.')).toBe('Чтобы пересечь море, нужен струг.');
  }));

  it('is told without the gods and words of the North', async () => {
    const north = /\b(Odin|Thor|Freya|Freyr|Loki|Hel|Asgard|Midgard|Valhalla|Valkyr\w*|Norns?|jarls?|skalds?|longships?|runes?|Vikings?|sagas?|elf|elves|jotuns?|J\u00f6tnar|\u00c6sir|Vanir|Dvergar|trolls?|draugr|berserkers?|Ragnar\u00f6k|Yggdrasil|dwar(f|ves))\b/i;
    await inTale('en', () => expect(texts().map((x) => translate(x)).filter((x) => north.test(x))).toEqual([]));
    const polnoch = /(?<!\p{L})(Один(а|у|ом)(?!\p{L})|Тор(?!\p{L})|Фрей|Локи|Асгард|Вальхалл|валькири|норн|ярл|скальд|драккар|рун(а|ы|ный)|викинг|саг(а|и|у)|альв|ётун|цверг|тролл|драуг(?!л)|берсерк)/iu;
    await inTale('ru', () => expect(texts().map((x) => translate(x)).filter((x) => polnoch.test(x))).toEqual([]));
  });

  it('leaves the saga its own words', async () => {
    await inTale('ru', () => {});
    await i18n.setLang('ru');
    expect(translate('You need a longship to cross the sea.')).toBe('Чтобы пересечь море, нужен драккар.');
    expect(translate('Slavic tale')).toBe('Славянская быль');
    await i18n.setLang('en');
    expect(translate('The skalds will sing of Bjorn.')).toBe('The skalds will sing of Bjorn.');
  });
});

describe('The Tale of Arna', () => {
  const inTale = async (l: 'en' | 'ru', fn: () => void) => { await i18n.setLang(l); useMod('arda'); try { fn(); } finally { useMod(BASE); await i18n.setLang('en'); } };
  const texts = () => [...new Set([...allTexts(), ...EUROPE_TOWNS.map((x) => x.name), ...DEFAULT_NAMES, FILM.title, FILM.aria, FILM.year.replace('{year}', '2950'), FILM.dream, FILM.thunder, FILM.quest])];

  it('has every text in Russian', () => inTale('ru', () => {
    expect(texts().filter((x) => /[A-Za-z]{2}/.test(translate(x).replace(/\{\w+\}/g, '')))).toEqual([]);
    expect(translate('Ecthalion of the Erdain, path of the white tree, has laid a hand on cold iron and sworn. “The beacons are lit; saddle the horses.”'))
      .toBe('Экталион из рода эрдайн, путь Белого Древа, кладёт руку на холодное железо и клянётся. «Маяки горят, седлайте коней.»');
    expect(translate('5 Eagle-riders')).toBe('5 орлиных всадников');
    expect(translate('Your captain attacks their cave-troll.')).toBe('Ваш полководец атакует их пещерного тролля.');
    expect(translate('You need a longship to cross the sea.')).toBe('Чтобы пересечь море, нужен корабль.');
    expect(translate('Plunder 3 different monasteries')).toBe('Разграбить 3 разных храма');
    expect(translate('The skalds say Dálin has won the favour of Auvë.')).toContain('Менестрели');
  }));
  it('is told without the gods and words of the North, and without the plot of the books', async () => {
    const north = /\b(Odin|Thor|Freya|Freyr|Loki|Hel|Asgard|Midgard|Valhalla|Valkyr\w*|Norns?|jarls?|skalds?|longships?|runes?|Vikings?|sagas?|jotuns?|J\u00f6tnar|\u00c6sir|Vanir|Dvergar|draugr|berserkers?)\b/i;
    const plot = /\b(Frodo|Bilbo|Aragorn|Strider|Legolas|Gimli|Gollum|the Ring|One Ring|Ring-bearer|Fellowship)\b/;
    await inTale('en', () => {
      const all = texts().map((x) => translate(x));
      expect(all.filter((x) => north.test(x))).toEqual([]);
      expect(all.filter((x) => plot.test(x))).toEqual([]);
    });
    const sever = /(?<!\p{L})(Один(а|у|ом)(?!\p{L})|Тор(?!\p{L})|Фрей|Локи|Асгард|Вальхалл|валькири|норн|ярл|скальд|драккар|рун(а|ы|ный)|викинг|саг(а|и|у)|альв|ётун|цверг|драуг(?!л)|берсерк)/iu;
    await inTale('ru', () => expect(texts().map((x) => translate(x)).filter((x) => sever.test(x))).toEqual([]));
  });
});

describe('The Matter of Britain', () => {
  const inTale = async (l: 'en' | 'ru', fn: () => void) => { await i18n.setLang(l); useMod('britain'); try { fn(); } finally { useMod(BASE); await i18n.setLang('en'); } };
  const texts = () => [...new Set([...allTexts(), ...EUROPE_TOWNS.map((x) => x.name), ...DEFAULT_NAMES, FILM.title, FILM.aria, FILM.year.replace('{year}', '600'), FILM.dream, FILM.thunder, FILM.quest])];

  it('has every text in Russian', () => inTale('ru', () => {
    expect(texts().filter((x) => /[A-Za-z]{2}/.test(translate(x).replace(/\{\w+\}/g, '')))).toEqual([]);
    expect(translate('Owain of the Britons, path of the red dragon, has laid a hand on the standing stone and sworn. “We are still here.”'))
      .toBe('Овайн из рода бриттов, путь Красного Дракона, кладёт руку на стоячий камень и клянётся. «Мы всё ещё здесь.»');
    expect(translate('5 Urisks')).toBe('5 урисков');
    expect(translate('Your knight attacks their fachan.')).toBe('Ваш рыцарь атакует их фахана.');
    expect(translate('You need a longship to cross the sea.')).toBe('Чтобы пересечь море, нужен корабль.');
  }));
  it('is told without the gods and words of the North', async () => {
    const north = /\b(Odin|Thor|Freya|Freyr|Loki|Hel|Asgard|Midgard|Valhalla|Valkyr\w*|Norns?|jarls?|skalds?|longships?|runes?|Vikings?|sagas?|jotuns?|J\u00f6tnar|\u00c6sir|Vanir|Dvergar|draugr|berserkers?|trolls?|dwar(f|ves)|elf|elves)\b/i;
    await inTale('en', () => expect(texts().map((x) => translate(x)).filter((x) => north.test(x))).toEqual([]));
    const sever = /(?<!\p{L})(Один(а|у|ом)(?!\p{L})|Тор(?!\p{L})|Фрей|Локи|Асгард|Вальхалл|валькири|норн|ярл|скальд|драккар|рун(а|ы|ный)|викинг|саг(а|и|у)|альв|ётун|цверг|тролл|драуг(?!л)|берсерк)/iu;
    await inTale('ru', () => expect(texts().map((x) => translate(x)).filter((x) => sever.test(x))).toEqual([]));
  });
});

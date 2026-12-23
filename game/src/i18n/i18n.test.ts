import { describe, expect, it } from 'vitest';
import { plural, setDictionary, t, translate } from './i18n';
import * as i18n from './i18n';
import { RU } from './ru/index';
import { QUESTS } from '../content/quests';
import { SAYINGS } from '../content/sayings';
import { PATH_LORE } from '../content/lore';
import { allBarks, BEHEADED, BURN_QUIPS, DEFEAT_QUIPS, EPITAPHS, HERO_FATES, NO_MOVES, NO_ROUTE, RAID_QUIPS, SACK_QUIPS, SAYINGS as SKALD, SETTLE_QUIPS, VICTORY_QUIPS } from '../content/humor';
import { lairTexts } from '../core/lairs';
import { encounterTexts } from '../core/encounters';
import { MONTH_NOTES, MONTHS } from '../core/calendar';
import { UNITS } from '../data/units';
import { TERRAIN } from '../data/terrain';
import { BUILDINGS } from '../core/building';
import { DIFFICULTIES } from '../data/difficulty';
import { SPELLS } from '../data/spells';
import { SIZE_NAMES } from '../core/settlement';
import { PATHS } from '../core/newGame';
import { VICTORY_INFO } from '../core/actions';

async function russian() {
  await i18n.setLang('ru');
  setDictionary(RU);
}

describe('Russian', () => {
  it('has every text of the saga', async () => {
    await russian();
    const texts = [
      ...QUESTS.flatMap((q) => [q.god, q.epithet, q.title, q.text, `${q.god} ${q.epithet}`]),
      ...QUESTS.flatMap((q) => q.rewards.flatMap((r) => (r.type === 'item' ? [r.item.name] : r.type === 'blessing' ? [r.blessing.name] : []))),
      ...SAYINGS, ...Object.values(PATH_LORE).flatMap((l) => [l.motto, l.lore, l.music]),
      ...allBarks(), ...EPITAPHS, ...Object.values(HERO_FATES), ...BEHEADED, ...VICTORY_QUIPS, ...DEFEAT_QUIPS, ...RAID_QUIPS, ...SACK_QUIPS, ...BURN_QUIPS,
      ...SETTLE_QUIPS, ...SKALD, ...NO_ROUTE, ...NO_MOVES, ...lairTexts(), ...encounterTexts(), ...MONTHS, ...MONTH_NOTES,
      ...Object.values(UNITS).flatMap((u) => [u.name, u.plural]),
      ...Object.values(TERRAIN).map((x) => x.name),
      ...Object.values(BUILDINGS).flatMap((b) => [b.name, b.text]),
      ...Object.values(DIFFICULTIES).flatMap((d) => [d.name, d.blurb]),
      ...Object.values(SPELLS).flatMap((x) => [x.name, x.text]),
      ...Object.values(VICTORY_INFO).flatMap((v) => [v.label, v.text]),
      ...SIZE_NAMES, ...PATHS.flatMap((p) => [p.name, p.title]),
    ];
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

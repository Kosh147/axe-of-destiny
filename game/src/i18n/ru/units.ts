// Warriors and monsters in Russian, with the forms the sentences need:
// [one, of one / two to four (genitive singular), five or more (genitive plural), many (nominative plural)].
// Every unit here but the women (HER) is a masculine living being, so its accusative is its genitive.

import '../../data/units';
import type { UnitDef } from '../../data/units';
import { UNIT_ABOUT } from '../../data/unitAbout';
import { tableOf } from '../../core/mods';
import type { UnitType } from '../../core/types';

/** One, two to four, five or more, many. */
export type Forms = [string, string, string, string];

const FORMS: Record<UnitType, Forms> = {
  hero: ['ярл', 'ярла', 'ярлов', 'ярлы'],
  elfLord: ['князь альвов', 'князя альвов', 'князей альвов', 'князья альвов'],
  jotun: ['ётун', 'ётуна', 'ётунов', 'ётуны'],
  thane: ['тан гномов', 'тана гномов', 'танов гномов', 'таны гномов'],
  swordsman: ['мечник', 'мечника', 'мечников', 'мечники'],
  archer: ['лучник', 'лучника', 'лучников', 'лучники'],
  maiden: ['дева щита', 'девы щита', 'дев щита', 'девы щита'],
  healer: ['ведунья', 'ведуньи', 'ведуний', 'ведуньи'],
  wizard: ['колдун', 'колдуна', 'колдунов', 'колдуны'],
  berserker: ['берсерк', 'берсерка', 'берсерков', 'берсерки'],
  elfArcher: ['альв-лучник', 'альва-лучника', 'альвов-лучников', 'альвы-лучники'],
  troll: ['тролль', 'тролля', 'троллей', 'тролли'],
  dwarf: ['гном-секирщик', 'гнома-секирщика', 'гномов-секирщиков', 'гномы-секирщики'],
  drake: ['дракончик', 'дракончика', 'дракончиков', 'дракончики'],
  skeleton: ['костяной воин', 'костяного воина', 'костяных воинов', 'костяные воины'],
  ogre: ['огр', 'огра', 'огров', 'огры'],
  fireGiant: ['огненный великан', 'огненного великана', 'огненных великанов', 'огненные великаны'],
  frostGiant: ['инеистый великан', 'инеистого великана', 'инеистых великанов', 'инеистые великаны'],
  valkyrie: ['валькирия', 'валькирии', 'валькирий', 'валькирии'],
  boarRider: ['наездник на вепре', 'наездника на вепре', 'наездников на вепрях', 'наездники на вепрях'],
  stoneGuard: ['каменный страж', 'каменного стража', 'каменных стражей', 'каменные стражи'],
  seaWizard: ['морской колдун', 'морского колдуна', 'морских колдунов', 'морские колдуны'],
  windWizard: ['колдун ветров', 'колдуна ветров', 'колдунов ветров', 'колдуны ветров'],
  fireWizard: ['колдун огня', 'колдуна огня', 'колдунов огня', 'колдуны огня'],
  necromancer: ['некромант', 'некроманта', 'некромантов', 'некроманты'],
  farmer: ['крестьянин', 'крестьянина', 'крестьян', 'крестьяне'],
  monk: ['монах', 'монаха', 'монахов', 'монахи'],
  slinger: ['пращник', 'пращника', 'пращников', 'пращники'],
  housecarl: ['хускарл', 'хускарла', 'хускарлов', 'хускарлы'],
  knight: ['рыцарь', 'рыцаря', 'рыцарей', 'рыцари'],
  wolf: ['волк', 'волка', 'волков', 'волки'],
  draugr: ['драугр', 'драугра', 'драугров', 'драугры'],
  wyrm: ['змей', 'змея', 'змеев', 'змеи'],
  serpent: ['морской змей', 'морского змея', 'морских змеев', 'морские змеи'],
  spider: ['гигантский паук', 'гигантского паука', 'гигантских пауков', 'гигантские пауки'],
  bear: ['пещерный медведь', 'пещерного медведя', 'пещерных медведей', 'пещерные медведи'],
  giant: ['горный великан', 'горного великана', 'горных великанов', 'горные великаны'],
  kraken: ['кракен', 'кракена', 'кракенов', 'кракены'],
};

const SHORT: Partial<Record<UnitType, string>> = {
  hero: 'Ярл', elfLord: 'Князь', jotun: 'Ётун', thane: 'Тан',
};

/** Names from KIN_NAMES (data/units.ts), with the forms of the Russian ones. */
const KIN = [['Axeman', 'Axemen', 'секирщик', 'секирщика', 'секирщиков', 'секирщики']];

/** Feminine names, and what they become as the object of a sentence. */
const HER: Record<string, string> = {
  'валькирия': 'валькирию', 'дева щита': 'деву щита', 'ведунья': 'ведунью', 'знахарка': 'знахарку', 'целительница': 'целительницу', 'поленица': 'поленицу', 'копейщица': 'копейщицу',
};

const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** The dictionary of a game's warriors: their Russian forms, and short names where they have one. */
export function unitEntries(mod?: string, own: Partial<Record<UnitType, Forms>> = FORMS, short = SHORT): Record<string, string> {
  const UNITS = tableOf<Record<UnitType, UnitDef>>('units', mod);
  const d: Record<string, string> = {};
  for (const [type, [one, few, many, pl]] of Object.entries(own) as [UnitType, Forms][]) {
    const u = UNITS[type];
    d[u.name] = cap(one);
    d[u.plural] = cap(pl);
    if (short[type]) d[u.short] = short[type]!;
    const count = `{n} {n|${one}|${few}|${many}}`;
    d[`{n} ${u.name}`] = count;
    d[`{n} ${u.plural}`] = count;
    // In battle: "your swordsman", "their archer", and the same as the object of a sentence.
    const low = u.name.toLowerCase();
    d[`your ${low}`] = `ваш ${one}`;
    d[`their ${low}`] = `их ${one}`;
    d[`acc:your ${low}`] = `вашего ${few}`;
    d[`acc:their ${low}`] = `их ${few}`;
    d[`acc:${low}`] = few;
    d[`gen:${u.plural}`] = many;
    d[`${u.plural} may be recruited`] = `Можно нанимать: ${pl}`;
    d[`${u.plural} will not serve you yet.`] = `${cap(pl)} пока не пойдут к вам на службу.`;
    d[`No ${u.name} volunteers are waiting.`] = `Нет добровольцев: ${pl}.`;
    d[`No ${low} volunteers are waiting.`] = `Нет добровольцев: ${pl}.`;
    d[`Give to the ${u.name}`] = `Отдать: ${one}`;
    d[`The ${u.name} takes it up`] = `Берёт: ${one}`;
  }
  // What a people calls a common warrior of its own.
  if (!mod || own.hero) for (const [name, plural, one, few, many, pl] of KIN) {
    const low = name.toLowerCase(), count = `{n} {n|${one}|${few}|${many}}`;
    Object.assign(d, {
      [name]: cap(one), [plural]: cap(pl), [`{n} ${name}`]: count, [`{n} ${plural}`]: count,
      [`your ${low}`]: `ваш ${one}`, [`their ${low}`]: `их ${one}`, [`acc:your ${low}`]: `вашего ${few}`, [`acc:their ${low}`]: `их ${few}`,
      [`acc:${low}`]: few, [`gen:${plural}`]: many, [`${plural} may be recruited`]: `Можно нанимать: ${pl}`,
      [`${plural} will not serve you yet.`]: `${cap(pl)} пока не пойдут к вам на службу.`, [`No ${low} volunteers are waiting.`]: `Нет добровольцев: ${pl}.`,
    });
  }
  // The women have forms of their own.
  for (const type of ['valkyrie', 'maiden', 'healer'] as const) {
    const one = own[type]?.[0], acc = one && HER[one], low = UNITS[type].name.toLowerCase();
    if (acc) Object.assign(d, { [`your ${low}`]: `ваша ${one}`, [`acc:your ${low}`]: `вашу ${acc}`, [`acc:their ${low}`]: `их ${acc}`, [`acc:${low}`]: acc });
  }
  return d;
}

const ABOUT_RU: Record<UnitType, string> = {
  hero: 'Герой: в крепкой броне, свалить его трудно, и он может носить сокровища богов.',
  elfLord: 'Герой, который одинаково хорош с луком и с клинком и быстр в лесу.',
  jotun: 'Самый сильный из героев и самый медленный.',
  thane: 'Герой, которому холмы и горы как дом, и мало какой удар его берёт.',
  swordsman: 'Опора любого отряда: недорог, стоек и хорошо прикрывает лучников.',
  archer: 'Стреляет из-за чужих спин. В свалку его лучше не пускать.',
  maiden: 'Легче на ногу, чем мечник, и лучше всего в чистом поле.',
  healer: 'Затягивает раны тем, кто бьётся рядом. Держите её у них за спиной.',
  wizard: 'Мечет колдовской огонь и через своих, и через стены, но падает от первого хорошего удара.',
  berserker: 'Бьёт очень сильно, а одет почти ни во что. Доведите его до врага побыстрее.',
  elfArcher: 'Лучший лук, какой можно купить за золото, и быстр в лесу.',
  troll: 'Силён и медлителен. После каждого раунда его раны немного затягиваются.',
  dwarf: 'Тяжёлая кольчуга и тяжёлая секира, а холмы и горы ему дом.',
  drake: 'Летает над землёй и морем, а кусает не слабее, чем бьёт герой.',
  skeleton: 'Корабль ему не нужен: он идёт по дну моря.',
  ogre: 'Бьёт, как падающее дерево. Больше рассказывать почти нечего.',
  fireGiant: 'Огромная сила и никакого страха ни перед огнём, ни перед колдовством.',
  frostGiant: 'Силён, как герой, и высок, как дом.',
  valkyrie: 'Летает над землёй и морем и первой оказывается в гуще битвы.',
  boarRider: 'Быстр, силён, и лес ему не помеха.',
  stoneGuard: 'Медлителен, и ранить его почти невозможно. Пусть стоит на пути у врага.',
  seaWizard: 'Мечет колдовской огонь и ходит по волнам без корабля.',
  windWizard: 'Мечет колдовской огонь и странствует быстрее любого всадника.',
  fireWizard: 'Мечет самый жаркий колдовской огонь.',
  necromancer: 'Мечет колдовской огонь и сам проходит по дну моря.',
  farmer: 'Защищает свой порог тем, что стояло за дверью.',
  monk: 'Драться не хотел бы, но видел, что бывает с монастырями.',
  slinger: 'Праща, мешок камней и хороший вид со стены.',
  housecarl: 'Отборный воин гарнизона, лучше всего на стене или в воротах.',
  knight: 'Лучшая броня в гарнизоне. Берегитесь его в чистом поле.',
  wolf: 'Быстр, голоден и никогда не ходит один.',
  draugr: 'Мёртв и недоволен, что разбудили.',
  wyrm: 'Чешуя, от которой отскакивают стрелы, и никакого страха перед колдовством.',
  serpent: 'Поднимается там, где кораблю не стоило плавать.',
  spider: 'Проворен и всегда ближе, чем кажется.',
  bear: 'Спал. Больше не спит.',
  giant: 'Долго сердится, ещё дольше останавливается.',
  kraken: 'Так велик, что моряки по ошибке высаживались на него.',
};
export const aboutEntries = (): Record<string, string> =>
  Object.fromEntries((Object.keys(UNIT_ABOUT) as UnitType[]).map((t) => [UNIT_ABOUT[t], ABOUT_RU[t]]));

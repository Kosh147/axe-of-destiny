// Warriors and monsters in Russian, with the forms the sentences need:
// [one, of one / two to four (genitive singular), five or more (genitive plural), many (nominative plural)].
// Every unit here but the valkyrie is a masculine living being, so its accusative is its genitive.

import '../../data/units';
import type { UnitDef } from '../../data/units';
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
  // The one woman among them has forms of her own.
  if (own.valkyrie?.[0] === 'валькирия') Object.assign(d, {
    'your valkyrie': 'ваша валькирия', 'acc:your valkyrie': 'вашу валькирию', 'acc:their valkyrie': 'их валькирию', 'acc:valkyrie': 'валькирию',
  });
  return d;
}

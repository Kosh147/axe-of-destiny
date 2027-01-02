// The Russian of the Tale of Arna: only what differs from the Northern saga (see slavic/ru.ts).

import { landRussian } from '../lands';
import { ARDA_LANDS, MIDREALM } from './lands';
import '../../content/quests';
import type { QuestDef } from '../../content/quests';
import { tableOf } from '../../core/mods';
import { unitEntries } from '../../i18n/ru/units';
import { TOWNS_RU } from './map';
import { EPITHETS, GIFTS, GODS, QUESTS_RU } from './ru.quests';
import { ABBEYS, ENCOUNTERS_RU, LORE, LORE_RU, PAIRS, PLACE_BEGINNINGS, PLACE_ENDINGS } from './texts';

const TALE: Record<string, string> = {
  // ─── The game and its peoples ───
  'The Tale of Arna': 'Быль об Арне', 'the Tale of Arna': 'Быль об Арне',
  'A world of high fantasy as its long age draws to an end: Gandor and Rohar, the Elves, Mardur and the Dwarves contend for the Midrealm, each under the eyes of its own Vaelar, heroes or Dark Lords.':
    'Мир высокого фэнтези на исходе Долгой эпохи: за Срединье спорят Гандор с Рохаром, эльфы, Мардур и гномы, и за каждым следят свои Ваэлар, герои или Тёмные Властелины.',
  'The Tale of Arna is a free tale in the spirit of classic fantasy. It is not affiliated with any author, estate, publisher or film.':
    '«Быль об Арне» — бесплатная игра в духе классического фэнтези. Она не связана ни с какими авторами, правообладателями, издательствами и фильмами.',
  'Orodrun': 'Ородрун', 'Men call it Mount Dread. It smokes over the plain of Gorvoroth, and nothing grows where its ash falls.':
    'Люди зовут его Грозной горой. Он дымит над равниной Горворот, и там, куда ложится его пепел, ничего не растёт.',
  'Erdain': 'Эрдайн', 'gen:Erdain': 'эрдайн', 'Eldrin': 'Эльдрин', 'gen:Eldrin': 'эльдрин', 'Shadow': 'Тень', 'gen:Shadow': 'Тени', 'Kharzûd': 'Кхарзуд', 'gen:Kharzûd': 'кхарзуд',
  'Men': 'Люди', 'gen:Men': 'людей', 'Elves': 'Эльфы', 'gen:Elves': 'эльфов', 'Dwarves': 'Гномы', 'gen:Dwarves': 'гномов', 'the Shadow': 'Тень', 'gen:the Shadow': 'Тени', 'The Shadow': 'Тень',
  'Path of the White Tree': 'Путь Белого Древа', 'Path of the Stars': 'Путь звёзд', 'Path of the Eye': 'Путь Ока', 'Path of the Stone': 'Путь камня',
  'path of the white tree': 'путь Белого Древа', 'path of the stars': 'путь звёзд', 'path of the eye': 'путь Ока', 'path of the stone': 'путь камня',
  'Ecthalion': 'Экталион', 'Celevorn': 'Келеворн', 'Khamûr': 'Кхамур', 'Dálin': 'Далин',
  'Feast-hall': 'Пиршественный зал', 'feast-hall': 'пиршественный зал', 'A long table, a loud fire and somebody’s uncle singing: +3 militia.': 'Длинный стол, жаркий огонь и чей-то поющий дядюшка: +3 ополченца.',
  'Dragon-call': 'Зов дракона', 'A young dragon comes down beside the caller and fights for you until the battle is over.': 'Рядом с призвавшим спускается молодой дракон и сражается за вас до конца битвы.',
  'Barrens': 'Пустошь', 'barrens': 'пустошь',
  // ─── Said in other words ───
  'None of your warriors survived. May the Valkyries find them.': 'Никто из ваших воинов не выжил. Пусть их найдут орлы.',
  'Europe in 793: the same map every game': 'Срединье на исходе Долгой эпохи: одна и та же карта',
  'The brothers are back at the gate.': 'Жрецы снова у ворот.',
  'Rune-stone site': 'Место стоячего камня',
  'A rune stone stands here, and nobody lives beside it. One swordsman or archer would put down his weapons and found a hamlet of 3 families.':
    'Здесь стоит камень старого королевства, а рядом никто не живёт. Один мечник или лучник сложит оружие и заложит хутор на 3 семьи.',
  'A house of monks: rich, and better guarded with every year of peace': 'Обитель жрецов: богата, и с каждым мирным годом её охраняют лучше',
  // ─── Months ───
  'Narvilyë': 'Нарвильэ', 'Nélimë': 'Нэлимэ', 'Súrimë': 'Суримэ', 'Vírellë': 'Вирэллэ', 'Lórellë': 'Лорэллэ', 'Nárilë': 'Нарилэ', 'Cervië': 'Кервиэ', 'Urilë': 'Урилэ',
  'Yovennië': 'Йовенниэ', 'Narvelië': 'Нарвелиэ', 'Hírimë': 'Хиримэ', 'Rindarë': 'Риндарэ',
  'January, when the snow lies up to the sill': 'Январь: снегу по самые окна', 'February, when lamps are hung out for travellers': 'Февраль: для путников вывешивают лампы',
  'March, when the ice goes out of the rivers': 'Март: по рекам идёт лёд', 'April, the month of the plough': 'Апрель: месяц плуга',
  'May, when the orchards stand white': 'Май: сады стоят белые', 'June, when the sun hardly sets': 'Июнь: солнце почти не заходит',
  'July, when the hay is brought in': 'Июль: свозят сено', 'August, when the fields turn gold': 'Август: поля золотятся', 'September, the month of full barns': 'Сентябрь: месяц полных амбаров',
  'October, when the leaves turn in the Golden Wood': 'Октябрь: в Золотом лесу желтеют листья', 'November, when the first ice skins the ponds': 'Ноябрь: первый ледок на прудах',
  'December, the month of the longest night': 'Декабрь: месяц самой долгой ночи',
  // ─── The film ───
  'the tale begins': 'начинается быль',
  'The tale is told over old paintings of mountains, storms and fire': 'Рассказ идёт поверх старых картин о горах, бурях и огне',
  'It is the year {n} of the Long Age of the Midrealm. The Elves are sailing, the kings are gone, and the Shadow is growing.': 'Идёт {n} год Долгой эпохи Срединья. Эльфы уплывают, королей больше нет, и Тень растёт.',
  'Four rulers dream the same dream: an axe of fire over the Cloud Mountains, and all the lands of the Midrealm in the light of it.':
    'Четырём правителям снится один сон: огненный топор над Облачными горами и все земли Срединья в его свете.',
  'Then Mount Dread wakes. In the West the Vaelar listen, and beyond the Door of Night something laughs.':
    'И просыпается Грозная гора. На Западе прислушиваются Ваэлар, а за Дверью Ночи кто-то смеётся.',
  '{name} of the {people}, {path}, has laid a hand on cold iron and sworn. “{motto}”': '{name} из рода {people:gen}, {path}, кладёт руку на холодное железо и клянётся. «{motto}»',
  'Raid, trade, build and bargain. Serve the powers of your people, one task at a time, until all of Arna knows your name.':
    'Ходите в набеги, торгуйте, стройте и договаривайтесь. Служите силам своего народа, дело за делом, пока ваше имя не узнает вся Арна.',
  // ─── The unexplored map ───
  'Arna': 'Арна', 'as far as anyone has walked': 'докуда кто дошёл', 'HERE BE DRAGONS': 'ЗДЕСЬ ДРАКОНЫ',
  'Forven': 'Форвен', 'Rómel': 'Ромел', 'Hyarven': 'Хьярвен', 'Númel': 'Нумел',
  'Gondalin': 'Гондалин', 'Nargathrond': 'Наргатронд', 'Menagroth': 'Менагрот', 'Angvand': 'Ангванд', 'Armenalos': 'Арменалос', 'Utumbo': 'Утумбо', 'Tirvion': 'Тирвион', 'Valdar': 'Валдар',
  'Alqualandë': 'Альквалэндэ', 'Vinyador': 'Виньядор', 'Nogrud': 'Ногруд', 'Cuiviélen': 'Куивиэлен',
  'BELAGAER': 'БЕЛАГАЭР', 'Sea of Helgar': 'Море Хелгар', 'Bay of Balor': 'Залив Балор', 'Bay of Belvalas': 'Залив Белвалас', 'Icebay of Forothel': 'Ледяной залив Форотел',
  'MIDREALM': 'СРЕДИНЬЕ', 'Belerand': 'Белеранд', 'Harrad': 'Харрад', 'Forodweth': 'Фородвет',
  'Nobody came back': 'Никто не вернулся', 'Good mushrooms': 'Хорошие грибы', 'Mind the spiders': 'Осторожно, пауки', 'Trolls at tea': 'Тролли пьют чай', 'No lamp burns here': 'Ни одной лампы', 'Turn round': 'Поверни назад',
  'Sea-worm': 'Морской червь', 'Aspidochelone': 'Аспидохелон', 'The Watcher': 'Страж', 'Wrath of Orsë': 'Гнев Орсэ', 'Uilen': 'Уилен', 'Telverion': 'Телверион', 'Vingelor': 'Вингелор',
  // ─── Lairs and roaming bands ───
  'The king under the barrow': 'Король под курганом', 'The old dragon': 'Старый дракон',
  'the wights of the barrow': 'умертвия кургана', 'Dragon’s lair': 'Логово дракона', 'dragon’s lair': 'логово дракона', 'the dragon': 'дракон',
  'Wights abroad': 'Умертвия на дорогах', 'Trolls on the march': 'Тролли в походе', 'A dragon abroad': 'Дракон на воле',
  'Hunger has driven the wolves out of their den ({name}). Their tracks lead towards {place}.': 'Голод выгнал волков из логова ({name}). Следы ведут к поселению {place}.',
  'The door in the hill stands open ({name}). Something cold is on the road to {place}.': 'Дверь в холме стоит открытой ({name}). Что-то холодное идёт по дороге к поселению {place}.',
  'Trolls have left their cave ({name}) with empty sacks. They are making for {place}.': 'Тролли вышли из пещеры ({name}) с пустыми мешками. Идут они к поселению {place}.',
  'The dragon has woken ({name}), and counted, and one coin is missing. Smoke drifts towards {place}.': 'Дракон проснулся ({name}), пересчитал, и одной монеты не хватает. Дым тянется к поселению {place}.',
};

export function ardaRussian(): Record<string, string> {
  const d: Record<string, string> = {
    ...landRussian(ARDA_LANDS), ...MIDREALM,
    ...Object.fromEntries(Object.entries(PLACE_BEGINNINGS).flatMap(([a, x]) => Object.entries(PLACE_ENDINGS).map(([b, y]) => [a + b, x + y]))),
    ...ABBEYS, ...TOWNS_RU, ...GODS, ...EPITHETS, ...GIFTS, ...Object.fromEntries(PAIRS), ...ENCOUNTERS_RU, ...TALE,
    ...unitEntries('arda', {
      hero: ['полководец', 'полководца', 'полководцев', 'полководцы'],
      elfLord: ['эльфийский владыка', 'эльфийского владыки', 'эльфийских владык', 'эльфийские владыки'],
      jotun: ['чёрный нумендорец', 'чёрного нумендорца', 'чёрных нумендорцев', 'чёрные нумендорцы'],
      thane: ['гномий владыка', 'гномьего владыки', 'гномьих владык', 'гномьи владыки'],
      maiden: ['дева щита', 'девы щита', 'дев щита', 'девы щита'],
      healer: ['целительница', 'целительницы', 'целительниц', 'целительницы'],
      berserker: ['следопыт', 'следопыта', 'следопытов', 'следопыты'],
      elfArcher: ['лучник галатрим', 'лучника галатрим', 'лучников галатрим', 'лучники галатрим'],
      troll: ['пещерный тролль', 'пещерного тролля', 'пещерных троллей', 'пещерные тролли'],
      drake: ['молодой дракон', 'молодого дракона', 'молодых драконов', 'молодые драконы'],
      skeleton: ['мертвец', 'мертвеца', 'мертвецов', 'мертвецы'],
      ogre: ['гролг', 'гролга', 'гролгов', 'гролги'],
      fireGiant: ['варрог', 'варрога', 'варрогов', 'варроги'],
      frostGiant: ['треант', 'треанта', 'треантов', 'треанты'],
      valkyrie: ['орлиный всадник', 'орлиного всадника', 'орлиных всадников', 'орлиные всадники'],
      boarRider: ['всадник на лосе', 'всадника на лосе', 'всадников на лосях', 'всадники на лосях'],
      stoneGuard: ['каменный страж', 'каменного стража', 'каменных стражей', 'каменные стражи'],
      housecarl: ['страж цитадели', 'стража цитадели', 'стражей цитадели', 'стражи цитадели'],
      monk: ['жрец', 'жреца', 'жрецов', 'жрецы'],
      knight: ['всадник', 'всадника', 'всадников', 'всадники'],
      draugr: ['могильный житель', 'могильного жителя', 'могильных жителей', 'могильные жители'],
      wyrm: ['дракон', 'дракона', 'драконов', 'драконы'],
      giant: ['каменный великан', 'каменного великана', 'каменных великанов', 'каменные великаны'],
    }, { hero: 'Плк.', elfLord: 'Элф.', jotun: 'Нум.', thane: 'Влад.' }),
  };
  for (const [path, ru] of Object.entries(LORE_RU) as [keyof typeof LORE, (typeof LORE_RU)['aesir']][])
    for (const k of ['blurb', 'motto', 'lore'] as const) d[LORE[path][k]] = ru[k];
  for (const q of tableOf<QuestDef[]>('quests', 'arda')) {
    const ru = QUESTS_RU[q.id];
    if (!ru) continue; // the tests tell
    [d[q.title], d[q.text]] = ru;
    d[`${q.god} ${q.epithet}`] = `${GODS[q.god]} ${EPITHETS[q.epithet]}`;
  }
  return d;
}

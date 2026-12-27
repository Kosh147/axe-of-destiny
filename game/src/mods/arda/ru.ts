// The Russian of the Tale of Arda: only what differs from the Northern saga (see slavic/ru.ts).

import '../../content/quests';
import type { QuestDef } from '../../content/quests';
import { tableOf } from '../../core/mods';
import { unitEntries } from '../../i18n/ru/units';
import { TOWNS_RU } from './map';
import { EPITHETS, GIFTS, GODS, QUESTS_RU } from './ru.quests';
import { ABBEYS, ENCOUNTERS_RU, LORE, LORE_RU, PAIRS, PLACE_BEGINNINGS, PLACE_ENDINGS } from './texts';

const TALE: Record<string, string> = {
  // ─── The game and its peoples ───
  'The Tale of Arda': 'Быль об Арде', 'the Tale of Arda': 'Быль об Арде',
  'Tolkien’s Middle-earth late in the Third Age: Gondor and Rohan, the Elves, Mordor and the Dwarves contend for it, each under the eyes of its own Valar, heroes or Dark Lords.':
    'Средиземье Толкина на исходе Третьей эпохи: за него спорят Гондор с Роханом, эльфы, Мордор и гномы, и за каждым следят свои Валар, герои или Тёмные Властелины.',
  'The Tale of Arda is an unofficial, free work of admirers, set in the world of J.R.R. Tolkien. Not affiliated with the Tolkien Estate or Middle-earth Enterprises.':
    '«Быль об Арде» — неофициальная бесплатная работа поклонников по миру Дж. Р. Р. Толкина. Не связана ни с Tolkien Estate, ни с Middle-earth Enterprises.',
  'Orodruin': 'Ородруин', 'Men call it Mount Doom. It smokes over the plain of Gorgoroth, and nothing grows where its ash falls.':
    'Люди зовут его Роковой горой. Он дымит над равниной Горгорот, и там, куда ложится его пепел, ничего не растёт.',
  'Edain': 'Эдайн', 'gen:Edain': 'эдайн', 'Eldar': 'Эльдар', 'gen:Eldar': 'эльдар', 'Shadow': 'Тень', 'gen:Shadow': 'Тени', 'Khazâd': 'Кхазад', 'gen:Khazâd': 'кхазад',
  'Men': 'Люди', 'gen:Men': 'людей', 'Elves': 'Эльфы', 'gen:Elves': 'эльфов', 'Dwarves': 'Гномы', 'gen:Dwarves': 'гномов', 'the Shadow': 'Тень', 'gen:the Shadow': 'Тени', 'The Shadow': 'Тень',
  'Path of the White Tree': 'Путь Белого Древа', 'Path of the Stars': 'Путь звёзд', 'Path of the Eye': 'Путь Ока', 'Path of the Stone': 'Путь камня',
  'path of the white tree': 'путь Белого Древа', 'path of the stars': 'путь звёзд', 'path of the eye': 'путь Ока', 'path of the stone': 'путь камня',
  'Ecthelion': 'Эктелион', 'Celeborn': 'Келеборн', 'Khamûl': 'Кхамул', 'Dáin': 'Даин',
  'Feast-hall': 'Пиршественный зал', 'feast-hall': 'пиршественный зал', 'A long table, a loud fire and somebody’s uncle singing: +3 militia.': 'Длинный стол, жаркий огонь и чей-то поющий дядюшка: +3 ополченца.',
  'Dragon-call': 'Зов дракона', 'A young dragon comes down beside the caller and fights for you until the battle is over.': 'Рядом с призвавшим спускается молодой дракон и сражается за вас до конца битвы.',
  'Barrens': 'Пустошь', 'barrens': 'пустошь',
  // ─── Said in other words ───
  'None of your warriors survived. May the Valkyries find them.': 'Никто из ваших воинов не выжил. Пусть их найдут орлы.',
  'Europe in 793: the same map every game': 'Средиземье на исходе Третьей эпохи: одна и та же карта',
  'The brothers are back at the gate.': 'Жрецы снова у ворот.',
  'Rune-stone site': 'Место стоячего камня',
  'A rune stone stands here, and nobody lives beside it. One swordsman or archer would put down his weapons and found a hamlet of 3 families.':
    'Здесь стоит камень старого королевства, а рядом никто не живёт. Один мечник или лучник сложит оружие и заложит хутор на 3 семьи.',
  'A house of monks: rich, and better guarded with every year of peace': 'Обитель жрецов: богата, и с каждым мирным годом её охраняют лучше',
  // ─── Months ───
  'Narvinyë': 'Нарвиньэ', 'Nénimë': 'Нэнимэ', 'Súlimë': 'Сулимэ', 'Víressë': 'Вирессэ', 'Lótessë': 'Лотэссэ', 'Nárië': 'Нариэ', 'Cermië': 'Кермиэ', 'Urimë': 'Уримэ',
  'Yavannië': 'Йаванниэ', 'Narquelië': 'Наркелиэ', 'Hísimë': 'Хисимэ', 'Ringarë': 'Рингарэ',
  'January, when the snow lies up to the sill': 'Январь: снегу по самые окна', 'February, when lamps are hung out for travellers': 'Февраль: для путников вывешивают лампы',
  'March, when the ice goes out of the rivers': 'Март: по рекам идёт лёд', 'April, the month of the plough': 'Апрель: месяц плуга',
  'May, when the orchards stand white': 'Май: сады стоят белые', 'June, when the sun hardly sets': 'Июнь: солнце почти не заходит',
  'July, when the hay is brought in': 'Июль: свозят сено', 'August, when the fields turn gold': 'Август: поля золотятся', 'September, the month of full barns': 'Сентябрь: месяц полных амбаров',
  'October, when the leaves turn in the Golden Wood': 'Октябрь: в Золотом лесу желтеют листья', 'November, when the first ice skins the ponds': 'Ноябрь: первый ледок на прудах',
  'December, the month of the longest night': 'Декабрь: месяц самой долгой ночи',
  // ─── The film ───
  'the tale begins': 'начинается быль',
  'The tale is told over old paintings of mountains, storms and fire': 'Рассказ идёт поверх старых картин о горах, бурях и огне',
  'It is the year {n} of the Third Age of Middle-earth. The Elves are sailing, the kings are gone, and the Shadow is growing.': 'Идёт {n} год Третьей эпохи Средиземья. Эльфы уплывают, королей больше нет, и Тень растёт.',
  'Four rulers dream the same dream: an axe of fire over the Misty Mountains, and all the lands of Middle-earth in the light of it.':
    'Четырём правителям снится один сон: огненный топор над Мглистыми горами и все земли Средиземья в его свете.',
  'Then Mount Doom wakes. In the West the Valar listen, and beyond the Door of Night something laughs.':
    'И просыпается Роковая гора. На Западе прислушиваются Валар, а за Дверью Ночи кто-то смеётся.',
  '{name} of the {people}, {path}, has laid a hand on cold iron and sworn. “{motto}”': '{name} из рода {people:gen}, {path}, кладёт руку на холодное железо и клянётся. «{motto}»',
  'Raid, trade, build and bargain. Serve the powers of your people, one task at a time, until all of Arda knows your name.':
    'Ходите в набеги, торгуйте, стройте и договаривайтесь. Служите силам своего народа, дело за делом, пока ваше имя не узнает вся Арда.',
  // ─── The unexplored map ───
  'Arda': 'Арда', 'as far as anyone has walked': 'докуда кто дошёл', 'HERE BE DRAGONS': 'ЗДЕСЬ ДРАКОНЫ',
  'Formen': 'Формен', 'Rómen': 'Ромен', 'Hyarmen': 'Хьярмен', 'Númen': 'Нумен',
  'Gondolin': 'Гондолин', 'Nargothrond': 'Нарготронд', 'Menegroth': 'Менегрот', 'Angband': 'Ангбанд', 'Armenelos': 'Арменелос', 'Utumno': 'Утумно', 'Tirion': 'Тирион', 'Valmar': 'Валмар',
  'Alqualondë': 'Альквалондэ', 'Vinyamar': 'Виньямар', 'Nogrod': 'Ногрод', 'Cuiviénen': 'Куивиэнен',
  'BELEGAER': 'БЕЛЕГАЭР', 'Sea of Helcar': 'Море Хелкар', 'Bay of Balar': 'Залив Балар', 'Bay of Belfalas': 'Залив Белфалас', 'Icebay of Forochel': 'Ледяной залив Форохел',
  'MIDDLE-EARTH': 'СРЕДИЗЕМЬЕ', 'Beleriand': 'Белерианд', 'Harad': 'Харад', 'Forodwaith': 'Фородвайт',
  'Nobody came back': 'Никто не вернулся', 'Good mushrooms': 'Хорошие грибы', 'Mind the spiders': 'Осторожно, пауки', 'Trolls at tea': 'Тролли пьют чай', 'No lamp burns here': 'Ни одной лампы', 'Turn round': 'Поверни назад',
  'Sea-worm': 'Морской червь', 'Fastitocalon': 'Фаститокалон', 'The Watcher': 'Страж', 'Wrath of Ossë': 'Гнев Оссэ', 'Uinen': 'Уинен', 'Telperion': 'Тельперион', 'Vingilot': 'Вингилот',
  // ─── Lairs and roaming bands ───
  'the wights of the barrow': 'умертвия кургана', 'Dragon’s lair': 'Логово дракона', 'dragon’s lair': 'логово дракона', 'the dragon': 'дракон',
  'Wights abroad': 'Умертвия на дорогах', 'Trolls on the march': 'Тролли в походе', 'A dragon abroad': 'Дракон на воле',
  'Hunger has driven the wolves out of their den ({name}). Their tracks lead towards {place}.': 'Голод выгнал волков из логова ({name}). Следы ведут к поселению {place}.',
  'The door in the hill stands open ({name}). Something cold is on the road to {place}.': 'Дверь в холме стоит открытой ({name}). Что-то холодное идёт по дороге к поселению {place}.',
  'Trolls have left their cave ({name}) with empty sacks. They are making for {place}.': 'Тролли вышли из пещеры ({name}) с пустыми мешками. Идут они к поселению {place}.',
  'The dragon has woken ({name}), and counted, and one coin is missing. Smoke drifts towards {place}.': 'Дракон проснулся ({name}), пересчитал, и одной монеты не хватает. Дым тянется к поселению {place}.',
};

export function ardaRussian(): Record<string, string> {
  const d: Record<string, string> = {
    ...Object.fromEntries(Object.entries(PLACE_BEGINNINGS).flatMap(([a, x]) => Object.entries(PLACE_ENDINGS).map(([b, y]) => [a + b, x + y]))),
    ...ABBEYS, ...TOWNS_RU, ...GODS, ...EPITHETS, ...GIFTS, ...Object.fromEntries(PAIRS), ...ENCOUNTERS_RU, ...TALE,
    ...unitEntries('arda', {
      hero: ['полководец', 'полководца', 'полководцев', 'полководцы'],
      elfLord: ['эльфийский владыка', 'эльфийского владыки', 'эльфийских владык', 'эльфийские владыки'],
      jotun: ['чёрный нуменорец', 'чёрного нуменорца', 'чёрных нуменорцев', 'чёрные нуменорцы'],
      thane: ['гномий владыка', 'гномьего владыки', 'гномьих владык', 'гномьи владыки'],
      berserker: ['следопыт', 'следопыта', 'следопытов', 'следопыты'],
      elfArcher: ['лучник галадрим', 'лучника галадрим', 'лучников галадрим', 'лучники галадрим'],
      troll: ['пещерный тролль', 'пещерного тролля', 'пещерных троллей', 'пещерные тролли'],
      drake: ['молодой дракон', 'молодого дракона', 'молодых драконов', 'молодые драконы'],
      skeleton: ['мертвец', 'мертвеца', 'мертвецов', 'мертвецы'],
      ogre: ['олог', 'олога', 'ологов', 'олог-хай'],
      fireGiant: ['балрог', 'балрога', 'балрогов', 'балроги'],
      frostGiant: ['энт', 'энта', 'энтов', 'энты'],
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

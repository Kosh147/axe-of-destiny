// The Russian of the Matter of Britain: only what differs from the Northern saga (see slavic/ru.ts).

import { landRussian } from '../lands';
import { BRITAIN_LANDS, ISLES } from './lands';
import '../../content/quests';
import type { QuestDef } from '../../content/quests';
import { tableOf } from '../../core/mods';
import { unitEntries } from '../../i18n/ru/units';
import { TOWNS_RU } from './map';
import { EPITHETS, GIFTS, GODS, QUESTS_RU } from './ru.quests';
import { ABBEYS, ENCOUNTERS_RU, LORE, LORE_RU, PAIRS, PLACE_BEGINNINGS, PLACE_ENDINGS } from './texts';

const TALE: Record<string, string> = {
  // ─── The game and its peoples ───
  'The Matter of Britain': 'Британские предания', 'the Matter of Britain': 'Британские предания',
  'The British Isles in the year 600: Britons, Gaels, Picts and Anglo-Saxons, with Arthur asleep under the hill, the Sídhe within it, and the Hag of Winter on top.':
    'Британские острова в 600 году: бритты, гэлы, пикты и англосаксы. Под холмом спит Артур, внутри живут сиды, а на вершине сидит Зимняя старуха.',
  'Britons': 'Бритты', 'gen:Britons': 'бриттов', 'Gaels': 'Гэлы', 'gen:Gaels': 'гэлов', 'Picts': 'Пикты', 'gen:Picts': 'пиктов', 'Saxons': 'Саксы', 'gen:Saxons': 'саксов',
  'Path of the Red Dragon': 'Путь Красного Дракона', 'Path of the Harp': 'Путь арфы', 'Path of the Painted Stone': 'Путь расписного камня', 'Path of the White Horse': 'Путь Белого Коня',
  'path of the red dragon': 'путь Красного Дракона', 'path of the harp': 'путь арфы', 'path of the painted stone': 'путь расписного камня', 'path of the white horse': 'путь Белого Коня',
  'Owain': 'Овайн', 'Colmán': 'Колман', 'Nechtan': 'Нехтан', 'Æthelberht': 'Этельберт',
  'Dragon-call': 'Зов дракона', 'A young dragon comes down beside the caller and fights for you until the battle is over.': 'Рядом с призвавшим спускается молодой дракон и сражается за вас до конца битвы.',
  'Moor': 'Вересковая пустошь', 'moor': 'вересковая пустошь',
  // ─── Said in other words ───
  'None of your warriors survived. May the Valkyries find them.': 'Никто из ваших воинов не выжил. Пусть их найдут вороны.',
  'Europe in 793: the same map every game': 'Британские острова в 600 году: одна и та же карта',
  'Rune-stone site': 'Место стоячего камня',
  'A rune stone stands here, and nobody lives beside it. One swordsman or archer would put down his weapons and found a hamlet of 3 families.':
    'Здесь стоит древний камень, а рядом никто не живёт. Один мечник или лучник сложит оружие и заложит хутор на 3 семьи.',
  // ─── Months ───
  'Æfterra Geola': 'Эфтерра Геола', 'Solmonath': 'Солмонат', 'Hrethmonath': 'Хредмонат', 'Eostremonath': 'Эостремонат', 'Thrimilce': 'Тримильче', 'Ærra Litha': 'Эрра Лита', 'Æfterra Litha': 'Эфтерра Лита',
  'Weodmonath': 'Веодмонат', 'Haligmonath': 'Халигмонат', 'Winterfylleth': 'Винтерфиллет', 'Blotmonath': 'Блотмонат', 'Ærra Geola': 'Эрра Геола',
  'January, after Yule': 'Январь: после Йоля', 'February, the month of cakes': 'Февраль: месяц лепёшек', 'March, named after the goddess Hretha': 'Март: назван в честь богини Хреды',
  'April, named after the goddess Eostre': 'Апрель: назван в честь богини Эостры', 'May, when the cows are milked three times a day': 'Май: коров доят трижды в день',
  'June, when the sea is gentle, before midsummer': 'Июнь: море тихое, солнцеворот впереди', 'July, when the sea is gentle, after midsummer': 'Июль: море тихое, солнцеворот позади',
  'August, the month of weeds': 'Август: месяц сорняков', 'September, the holy month': 'Сентябрь: священный месяц', 'October, when winter begins with the full moon': 'Октябрь: с полнолуния начинается зима',
  'November, the month of blood, when the cattle are slaughtered': 'Ноябрь: кровавый месяц, когда забивают скот', 'December, before Yule': 'Декабрь: перед Йолем',
  // ─── The film ───
  'the tale begins': 'начинается предание',
  'The tale is told over old paintings of Britain and its legends': 'Рассказ идёт поверх старых картин о Британии и её легендах',
  'It is the year {n}. The legions have been gone for two hundred years, the roads are green with grass, and four peoples share the islands and no peace.':
    'Идёт {n} год. Легионы ушли двести лет назад, дороги заросли травой, и четыре народа делят острова, но не мир.',
  'Four rulers dream the same dream: a barge on dark water, three queens, and a sleeping king who opens one eye.': 'Четырём правителям снится один сон: ладья на тёмной воде, три королевы и спящий король, который открывает один глаз.',
  'Then thunder breaks over the standing stones. The hollow hills open, and the old gods ride out to see who is worthy.': 'И над стоячими камнями гремит гром. Полые холмы открываются, и старые боги выезжают посмотреть, кто достоин.',
  '{name} of the {people}, {path}, has laid a hand on the standing stone and sworn. “{motto}”': '{name} из рода {people:gen}, {path}, кладёт руку на стоячий камень и клянётся. «{motto}»',
  'Raid, trade, build and bargain. Serve the gods of your people, one task at a time, until the whole island knows whose it is.':
    'Ходите в набеги, торгуйте, стройте и договаривайтесь. Служите богам своего народа, дело за делом, пока весь остров не узнает, чей он.',
  // ─── The unexplored map ───
  'Prydein': 'Придейн', 'and the isles about it': 'и острова вокруг', 'HERE BE DRAGONS': 'ЗДЕСЬ ДРАКОНЫ',
  'Gogledd': 'Гогледд', 'Dwyrain': 'Дуйрайн', 'De': 'Де', 'Gorllewin': 'Горлевин',
  'Camelot': 'Камелот', 'Avalon': 'Авалон', 'Lyonesse': 'Лионесс', 'Cantre’r Gwaelod': 'Кантрер-Гуаэлод', 'Caer Sidi': 'Каэр-Сиди', 'Tír na nÓg': 'Тир-на-Ног', 'Mag Mell': 'Маг-Мелл', 'Hy-Brasil': 'Хай-Бразил',
  'Broceliande': 'Броселианд', 'Finfolkaheem': 'Финфолкахим', 'Hildaland': 'Хильдаланд', 'Kêr-Is': 'Кер-Ис', 'Sarras': 'Саррас', 'Corbenic': 'Корбеник',
  'GARSECG': 'ГАРСЕГ', 'Sea of Manannán': 'Море Мананнана', 'Sea of the Orcs': 'Море Орков', 'Muir Meann': 'Муир-Мен', 'Sea of Mist': 'Море Тумана',
  'ALBION': 'АЛЬБИОН', 'Annwn': 'Аннун', 'Elphame': 'Эльфейм', 'Thule': 'Туле', 'Isles of the Blessed': 'Острова Блаженных',
  'Nobody came back': 'Никто не вернулся', 'It rains here': 'Здесь дождь', 'The road ends': 'Дорога кончается', 'Do not eat the apples': 'Яблок не есть', 'The seals talk': 'Тюлени говорят', 'Ask the salmon': 'Спроси лосося',
  'The Stoor Worm': 'Стурворм', 'The Isle That Swims': 'Плавучий остров', 'The Afanc': 'Аванк', 'Corryvreckan': 'Корриврекан', 'The Merrow': 'Мерроу', 'Ysbaddaden': 'Исбаддаден', 'Y Ddraig Goch': 'Красный Дракон', 'The Sacred Yew': 'Священный Тис',
  'The Cù Sìth': 'Ку Ши', 'The Fachan': 'Фахан', 'The Barge of the Queens': 'Ладья королев',
  // ─── Lairs and roaming bands ───
  'The king of the barrow': 'Король кургана', 'The grandmother of the urisks': 'Бабка урисков', 'The old worm': 'Старый змей',
  'the kings of the barrow': 'короли кургана', 'Urisk den': 'Логово урисков', 'urisk den': 'логово урисков', 'the urisks': 'уриски', 'Worm’s hill': 'Змеиный холм', 'worm’s hill': 'змеиный холм', 'the worm': 'змей',
  'The dead on the road': 'Мертвецы на дорогах', 'Urisks on the march': 'Уриски в походе', 'A worm abroad': 'Змей на воле',
  'Hunger has driven the wolves out of their den ({name}). Their tracks lead towards {place}.': 'Голод выгнал волков из логова ({name}). Следы ведут к поселению {place}.',
  'The door in the hill stands open ({name}). Something cold is on the road to {place}.': 'Дверь в холме стоит открытой ({name}). Что-то холодное идёт по дороге к поселению {place}.',
  'The urisks have left their cave ({name}) with empty sacks. They are making for {place}.': 'Уриски вышли из пещеры ({name}) с пустыми мешками. Идут они к поселению {place}.',
  'The worm has woken ({name}), and counted, and one cup is missing. Smoke drifts towards {place}.': 'Змей проснулся ({name}), пересчитал, и одного кубка не хватает. Дым тянется к поселению {place}.',
};

export function britainRussian(): Record<string, string> {
  const d: Record<string, string> = {
    ...landRussian(BRITAIN_LANDS), ...ISLES,
    ...Object.fromEntries(Object.entries(PLACE_BEGINNINGS).flatMap(([a, x]) => Object.entries(PLACE_ENDINGS).map(([b, y]) => [a + b, x + y]))),
    ...ABBEYS, ...TOWNS_RU, ...GODS, ...EPITHETS, ...GIFTS, ...Object.fromEntries(PAIRS), ...ENCOUNTERS_RU, ...TALE,
    ...unitEntries('britain', {
      hero: ['рыцарь', 'рыцаря', 'рыцарей', 'рыцари'],
      elfLord: ['владыка сидов', 'владыки сидов', 'владык сидов', 'владыки сидов'],
      jotun: ['мормэр', 'мормэра', 'мормэров', 'мормэры'],
      thane: ['тэн', 'тэна', 'тэнов', 'тэны'],
      wizard: ['друид', 'друида', 'друидов', 'друиды'],
      maiden: ['копейщица', 'копейщицы', 'копейщиц', 'копейщицы'],
      healer: ['знахарка', 'знахарки', 'знахарок', 'знахарки'],
      berserker: ['воин в гривне', 'воина в гривне', 'воинов в гривнах', 'воины в гривнах'],
      elfArcher: ['лучник сидов', 'лучника сидов', 'лучников сидов', 'лучники сидов'],
      troll: ['уриск', 'уриска', 'урисков', 'уриски'],
      dwarf: ['гезит', 'гезита', 'гезитов', 'гезиты'],
      drake: ['молодой дракон', 'молодого дракона', 'молодых драконов', 'молодые драконы'],
      skeleton: ['костяной легионер', 'костяного легионера', 'костяных легионеров', 'костяные легионеры'],
      ogre: ['фахан', 'фахана', 'фаханов', 'фаханы'],
      fireGiant: ['плетёный великан', 'плетёного великана', 'плетёных великанов', 'плетёные великаны'],
      frostGiant: ['великан Альбиона', 'великана Альбиона', 'великанов Альбиона', 'великаны Альбиона'],
      valkyrie: ['боевой ворон', 'боевого ворона', 'боевых воронов', 'боевые вороны'],
      boarRider: ['всадник на олене', 'всадника на олене', 'всадников на оленях', 'всадники на оленях'],
      stoneGuard: ['каменный истукан', 'каменного истукана', 'каменных истуканов', 'каменные истуканы'],
      seaWizard: ['морской друид', 'морского друида', 'морских друидов', 'морские друиды'],
      windWizard: ['друид ветров', 'друида ветров', 'друидов ветров', 'друиды ветров'],
      fireWizard: ['друид огня', 'друида огня', 'друидов огня', 'друиды огня'],
      necromancer: ['друид могил', 'друида могил', 'друидов могил', 'друиды могил'],
      housecarl: ['дружинник', 'дружинника', 'дружинников', 'дружинники'],
      knight: ['конник', 'конника', 'конников', 'конники'],
      draugr: ['король кургана', 'короля кургана', 'королей кургана', 'короли кургана'],
      wyrm: ['змей', 'змея', 'змеев', 'змеи'],
      serpent: ['морской змей', 'морского змея', 'морских змеев', 'морские змеи'],
      giant: ['великан с холма', 'великана с холма', 'великанов с холма', 'великаны с холма'],
      kraken: ['аванк', 'аванка', 'аванков', 'аванки'],
    }, { hero: 'Рцр.', elfLord: 'Сид', jotun: 'Мрм.', thane: 'Тэн' }),
  };
  for (const [path, ru] of Object.entries(LORE_RU) as [keyof typeof LORE, (typeof LORE_RU)['aesir']][])
    for (const k of ['blurb', 'motto', 'lore'] as const) d[LORE[path][k]] = ru[k];
  for (const q of tableOf<QuestDef[]>('quests', 'britain')) {
    const ru = QUESTS_RU[q.id];
    if (!ru) continue; // the tests tell
    [d[q.title], d[q.text]] = ru;
    d[`${q.god} ${q.epithet}`] = `${GODS[q.god]} ${EPITHETS[q.epithet]}`;
  }
  return d;
}

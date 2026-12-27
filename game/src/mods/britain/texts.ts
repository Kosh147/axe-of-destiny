// The Matter of Britain in words: lore, sayings, lairs and jokes. Written for this game.

/** Beginnings and endings of place names, in Latin letters and in Cyrillic. */
export const PLACE_BEGINNINGS: Record<string, string> = {
  Aber: 'Абер', Pen: 'Пен', Caer: 'Каэр', Dun: 'Дун', Kil: 'Кил', Inver: 'Инвер', Strath: 'Страт', Bal: 'Бал', Tre: 'Тре', Llan: 'Ллан', Glen: 'Глен', Ard: 'Ард',
  Pit: 'Пит', Rath: 'Рат', Clon: 'Клон', Thorn: 'Торн', Oxen: 'Оксен', Hart: 'Харт', Elm: 'Элм', Raven: 'Рейвен', Ash: 'Эш', Wal: 'Уол',
};
export const PLACE_ENDINGS: Record<string, string> = {
  mor: 'мор', wen: 'уэн', dour: 'дур', ford: 'форд', ton: 'тон', wick: 'вик', gar: 'гар', ness: 'несс', leigh: 'ли', combe: 'кум', lin: 'лин', more: 'мор', barrow: 'барроу', wold: 'уолд',
};
export const ABBEYS: Record<string, string> = {
  'Lismore Abbey': 'Аббатство Лисмор', 'Cell of the Three Bells': 'Келья Трёх Колоколов', 'Abbey of Llanilltud': 'Аббатство Лланиллтуд', 'Abbey of Moville': 'Аббатство Мовилл', 'Abbey of Birr': 'Аббатство Бирр',
  'Cell of the Salt Wind': 'Келья Солёного Ветра', 'Abbey of Durrow': 'Аббатство Дарроу', 'Abbey of the White Heron': 'Аббатство Белой Цапли', 'Abbey of Aghaboe': 'Аббатство Ахабо', 'Cell on the Skerry': 'Келья на шхере',
  'Abbey of Llandeilo': 'Аббатство Лландейло', 'Abbey of the Copyists': 'Аббатство Переписчиков',
};

export const LORE = {
  aesir: {
    blurb: 'Arthur, Merlin and the old gods of Wales and the North. Warriors, heroes and wonders',
    motto: 'We are still here.',
    lore: 'The Britons had the whole island once, and the Romans for guests, for four hundred years. Now the guests have gone, the roads are still good, and new people keep landing. From Caerleon to the Clyde the kings of the Britons fight the Saxons, the Picts and one another, and their bards put it all into verse. Arthur is asleep under a hill, and nobody agrees on which. Their gods reward courage, with knights, swords out of lakes and ravens for company.',
    music: 'Lyre and the horn of the hall, in the dorian mode, over a steady drum.',
  },
  vanir: {
    blurb: 'Lugh, the Dagda and the Sídhe of Ireland. Harvests, new lands and archers',
    motto: 'I am the wind on the sea.',
    lore: 'When the Gaels came to Ireland the gods had it already, and lost it to them, and moved in under the hills. They have got on as neighbours ever since, with milk left out on the doorstep on one side and good advice on the other. The Gaels count their wealth in cows, their neighbours in cousins, and have lately crossed the narrow sea to Dál Riata. The people of the Sídhe reward harvests, patience and new settlements, and shoot better than anyone alive.',
    music: 'Flutes and bells in the bright lydian mode, without drums.',
  },
  jotnar: {
    blurb: 'The painted people of the North, with the Hag of Winter behind them. Raiders who know every glen',
    motto: 'Nobody has asked what the stones say.',
    lore: 'The Romans came north, looked at the Picts, and built a wall, and then another. The painted people set up stones carved with fish, mirrors and a beast that has no name, and they have never told anyone what these mean. Behind them stand the mountains, and in the mountains the Cailleach, who made them, and in the lochs and the mist things that do not care to be looked at. They reward fire, plunder and nerve.',
    music: 'Low horns and throat-singing in the dark phrygian mode, to a great slow drum.',
  },
  dvergar: {
    blurb: 'Woden, Thunor and the smith Weland. Gold, craft and walls',
    motto: 'Wyrd goes as she must.',
    lore: 'The Angles, the Saxons and the Jutes came in three ships to help, and sent home for the rest. They have the same gods and nearly the same words, and quarrel mostly over whose grandfather landed first. They like timber halls, heavy soil, riddles, and gold with garnets in it, and they bury their kings in ships with all the washing-up. Their gods reward gold, patience and good work, and have given their names to the days of the week.',
    music: 'Deep voices humming in the aeolian mode, to the ring of hammer on anvil.',
  },
};
export const LORE_RU: Record<keyof typeof LORE, { blurb: string; motto: string; lore: string }> = {
  aesir: {
    blurb: 'Артур, Мерлин и старые боги Уэльса и Севера. Воины, герои и чудесные вещи',
    motto: 'Мы всё ещё здесь.',
    lore: 'Когда-то бриттам принадлежал весь остров, и четыреста лет у них гостили римляне. Гости ушли, дороги ещё хороши, а новые люди всё высаживаются. От Каэрлеона до Клайда короли бриттов бьются с саксами, с пиктами и друг с другом, а барды перекладывают это в стихи. Артур спит под холмом, только никто не согласен, под каким. Их боги награждают за храбрость: рыцарями, мечами из озёр и воронами для компании.',
  },
  vanir: {
    blurb: 'Луг, Дагда и сиды Ирландии. Урожаи, новые земли и лучники',
    motto: 'Я ветер на море.',
    lore: 'Когда гэлы приплыли в Ирландию, там уже жили боги. Боги проиграли им остров и переселились под холмы. С тех пор они ладят по-соседски: одни оставляют на пороге молоко, другие дают добрые советы. Богатство гэлы считают в коровах, соседей в двоюродных братьях, а недавно перебрались через узкое море в Дал Риаду. Сиды награждают за урожай, терпение и новые поселения, а стреляют лучше всех живых.',
  },
  jotnar: {
    blurb: 'Расписной народ Севера, а за ним Зимняя старуха. Налётчики, которым знакома каждая долина',
    motto: 'О чём говорят камни, никто не спросил.',
    lore: 'Римляне пришли на север, посмотрели на пиктов и построили стену, а потом ещё одну. Расписной народ ставит камни с рыбами, зеркалами и зверем, у которого нет имени, и ни разу никому не сказал, что это значит. За ними стоят горы, в горах Кайлех, которая эти горы сотворила, а в озёрах и тумане те, кто не любит, чтобы на них смотрели. Награждают они за огонь, добычу и крепкие нервы.',
  },
  dvergar: {
    blurb: 'Воден, Тунор и кузнец Веланд. Золото, ремесло и стены',
    motto: 'Судьба идёт, как должна.',
    lore: 'Англы, саксы и юты приплыли на трёх кораблях помочь и послали домой за остальными. Боги у них одни, слова почти одни, а спорят они больше о том, чей дед высадился первым. Любят они деревянные чертоги, тяжёлую землю, загадки и золото с гранатами, а королей хоронят в кораблях вместе со всей посудой. Их боги награждают за золото, терпение и добрую работу, и в их честь названы дни недели.',
  },
};

/** Proverbs, each with its Russian. */
export const SAYINGS: [string, string][] = [
  ['We are still here.', 'Мы всё ещё здесь.'],
  ['Wyrd goes as she must.', 'Судьба идёт, как должна.'],
  ['It is not raining; that is only the air.', 'Это не дождь, это просто такой воздух.'],
  ['Let him who would be a head be a bridge.', 'Кто хочет быть головой, пусть будет мостом.'],
  ['A guest who comes in three ships means to stay.', 'Гость на трёх кораблях приплыл надолго.'],
  ['Never sleep on a round hill.', 'Не спи на круглом холме.'],
  ['The Romans left the road, and took the inn.', 'Римляне оставили дорогу, а трактир забрали.'],
  ['Praise the ford when you have crossed it.', 'Хвали брод, когда перешёл.'],
  ['One cow of your own is worth nine of your neighbour’s, if he is awake.', 'Одна своя корова стоит девяти соседских, если сосед не спит.'],
  ['If the horse by the loch is dry on top and wet below, go on foot.', 'Если у озера стоит конь, сухой сверху и мокрый снизу, иди пешком.'],
  ['A short verse is remembered; a long one is paid for.', 'Короткий стих запомнят, за длинный заплатят.'],
  ['The boar was a king once. Bow, and then run.', 'Вепрь когда-то был королём. Поклонись, а потом беги.'],
  ['He who draws the sword from the stone must also sweep up.', 'Кто вытащил меч из камня, тот и подметает.'],
  ['Every king has a wall, and every wall has an end.', 'У каждого короля есть стена, а у каждой стены есть конец.'],
  ['What is written down is forgotten by both sides.', 'Записанное забывают обе стороны.'],
  ['Leave milk for the neighbours you cannot see.', 'Оставь молока соседям, которых не видно.'],
  ['The tide does not ask whose chair it is.', 'Прилив не спрашивает, чьё это кресло.'],
  ['A bad harper plays longest.', 'Плохой арфист играет дольше всех.'],
  ['Do not count the seals; one of them is counting you.', 'Не считай тюленей: один из них считает тебя.'],
  ['The stone has stood through worse kings.', 'Камень стоял и при худших королях.'],
];

const NORSE = /\b(Odin|Thor|Valhalla|Asgard|Norse\w*|jarl|Valkyr\w*|skald’s|Hel)\b/;
/** Lines for each moment, each with its Russian. */
type Lines = Record<string, [string, string][]>;
const COMMON: Lines = {
  start: [['For the island!', 'За остров!'], ['Which side is Britain on?', 'А Британия за кого?'], ['It will clear up by noon.', 'К полудню распогодится.']],
  kill: [['Sorry. After you.', 'Простите. После вас.'], ['One verse for you, friend.', 'Строфа тебе обеспечена, друг.']],
  hurt: [['Mustn’t grumble!', 'Грех жаловаться!'], ['That was my dry sock!', 'Это был мой сухой носок!']],
  flee: [['I hear my cow!', 'Я слышу свою корову!'], ['The bards need not mention this.', 'Бардам об этом знать не обязательно.']],
  win: [['Right. Who has the ale?', 'Так. У кого эль?']],
  dying: [['Put it… in the triads…', 'Внесите это… в триады…'], ['Mind… the cattle…', 'Присмотрите… за скотом…']],
};
export const barks = (base: Record<string, string[]>): Record<string, string[]> =>
  Object.fromEntries(Object.entries(base).map(([k, xs]) => [k, [...xs.filter((x) => !NORSE.test(x)), ...(COMMON[k] ?? []).map(([en]) => en)]]));

const RACES: Record<string, Lines> = {
  dwarf: {
    start: [['Shields up! We only came to help.', 'Щиты поднять! Мы приплыли помочь.'], ['What have I got in my hand? It is long and hurts.', 'Что у меня в руке? Длинное и больно бьёт.'], ['This is good soil.', 'Хорошая тут земля.']],
    kill: [['The answer was: an axe.', 'Ответ был: топор.'], ['That is the third day of the week for you.', 'Вот тебе и третий день недели.']],
    flee: [['Back to the ships! All three!', 'К кораблям! Ко всем трём!']],
  },
  elf: {
    start: [['Whose cows are those?', 'А чьи это коровы?'], ['I am a wave, a hawk and in a hurry.', 'Я волна, ястреб и спешу.'], ['My cousin is on your side. Mind him.', 'На вашей стороне мой двоюродный брат. Поосторожнее.']],
    kill: [['A fine lament he will have.', 'Хороший по нему будет плач.'], ['He was under a geis not to duck.', 'На нём был зарок не пригибаться.']],
    hurt: [['Not the harp hand!', 'Только не в руку для арфы!']],
    flee: [['We are only changing hills.', 'Мы просто меняем холм.']],
  },
  giant: {
    start: [['Cold? This is summer.', 'Холодно? Это лето.'], ['I painted myself for this.', 'Я ради этого раскрасился.'], ['Two walls you built, and here we are.', 'Две стены построили, а мы вот они.']],
    kill: [['That will go on a stone.', 'Это пойдёт на камень.'], ['With a fish and a comb.', 'С рыбой и гребнем.']],
    hurt: [['You have smudged the horse!', 'Ты мне коня размазал!'], ['That was new woad!', 'Это была свежая вайда!']],
    flee: [['Into the mist!', 'В туман!']],
  },
};
const TYPES: Record<string, Lines> = {
  berserker: { start: [['The gold stays on my neck.', 'Золото останется у меня на шее.'], ['Three hundred of us went. We were short of chairs.', 'Нас шло триста. Не хватало стульев.']], kill: [['Paid for the mead.', 'За мёд уплачено.']], hurt: [['Mind the torc!', 'Осторожно, гривна!']] },
  elfArcher: { start: [['Did you step into a ring of mushrooms?', 'Вы наступили в грибной круг?']], kill: [['A hundred years will pass for him like a day.', 'Сто лет пройдут для него как день.']], hurt: [['Is that iron? How rude.', 'Это железо? Как невежливо.']] },
  troll: { start: [['I was sitting by my waterfall.', 'Я сидел у своего водопада.'], ['Nobody ever sits with me.', 'Никто со мной никогда не сидит.']], kill: [['He did not want to talk either.', 'И этот не захотел поговорить.']], hurt: [['Now I am wet AND sad.', 'Теперь я мокрый и грустный.']] },
  drake: { start: [['*red or white, it has not decided*', '*красный или белый, ещё не решил*']], kill: [['*very proud of itself*', '*очень собой гордится*']], hurt: [['*indignant squeak*', '*возмущённый писк*']] },
  skeleton: { start: [['*rattle*', '*бряк*'], ['Is Rome still paying?', 'Рим ещё платит?']], kill: [['Two hundred and six.', 'Двести шесть.']], hurt: [['*clack*', '*клац*']] },
  ogre: { start: [['One leg, one arm, one eye, one idea.', 'Одна нога, одна рука, один глаз, одна мысль.'], ['Hop.', 'Прыг.']], kill: [['Thump.', 'Бум.']], hurt: [['I have only the one!', 'У меня она одна!']] },
  fireGiant: { start: [['*crackle*', '*треск*'], ['Is it harvest yet?', 'Уже жатва?']], kill: [['*sparks*', '*искры*']], hurt: [['*a willow rod snaps*', '*лопается прут*']] },
  frostGiant: { start: [['This island was mine. Move your sheep.', 'Этот остров был мой. Уберите овец.']], kill: [['Hm. Crunchy.', 'Хм. Хрустит.']], hurt: [['Was that a bee?', 'Это была пчела?']] },
  necromancer: { start: [['Up you get, friends.', 'Подъём, друзья.']], kill: [['You start on Monday.', 'Вы выходите в понедельник.']], hurt: [['I have died of worse.', 'Я умирал и от худшего.']] },
  wizard: { start: [['I had just found the mistletoe.', 'Я только нашёл омелу.']], kill: [['Twenty years of study, for this.', 'Двадцать лет учения ради этого.']], hurt: [['It is a clean robe!', 'Это чистое платье!']] },
  draugr: { start: [['Who took… the cup…', 'Кто взял… кубок…'], ['*something hums in the mound*', '*что-то напевает в кургане*']], kill: [['*cold laughter*', '*холодный смех*']], hurt: [['*the mist parts*', '*расходится туман*']] },
  wyrm: { start: [['*smoke curls*', '*вьётся дым*'], ['One cup is missing.', 'Не хватает одного кубка.']], kill: [['*burp*', '*отрыжка*']] },
  giant: { start: [['Fee. Fi. How does it go on?', 'Фи. Фай. Как там дальше?']], kill: [['An Englishman, by the taste.', 'На вкус англичанин.']], hurt: [['Who throws pebbles?', 'Кто кидается камешками?']] },
  valkyrie: { start: [['Kraa. We were at the last one too.', 'Кра. Мы были и на прошлой.'], ['Left eye first.', 'Сначала левый глаз.']], kill: [['Kraa!', 'Кра!']], hurt: [['Mind the feathers!', 'Осторожно, перья!']] },
  boarRider: { start: [['Mind the antlers.', 'Осторожно, рога.'], ['He was a prince. It is a long story.', 'Он был принцем. Долгая история.']], kill: [['He did say sorry.', 'Он извинился.']], hurt: [['Now he has stopped being a prince.', 'Всё, он больше не принц.']] },
  stoneGuard: { start: [['*moss falls*', '*сыплется мох*'], ['It is not midsummer. Who called?', 'Ещё не солнцеворот. Кто звал?']], kill: [['*thud*', '*стук*']], hurt: [['*chip*', '*скол*']] },
  knight: { start: [['The horse is from Rheged.', 'Конь из Регеда.'], ['Lances down!', 'Копья к бою!']], hurt: [['Not the horse!', 'Только не коня!']] },
};
const english = (m: Record<string, Lines>) => Object.fromEntries(Object.entries(m).map(([k, l]) => [k, Object.fromEntries(Object.entries(l).map(([t, xs]) => [t, xs.map(([en]) => en)]))]));
export const BARKS_BY_RACE = english(RACES);
export const BARKS_BY_TYPE = english(TYPES);

export const EPITAPHS: [string, string][] = [
  ['{who} falls.', '{who} падает.'],
  ['{who} falls. The bard looks for a rhyme.', '{who} падает. Бард ищет рифму.'],
  ['{who} has gone under the hill.', '{who} уходит под холм.'],
  ['{who} will not be needing that shield any more.', '{who} больше не нуждается в щите.'],
  ['{who} collapses with a look of mild surprise.', '{who} оседает с лёгким удивлением на лице.'],
  ['{who} is now a cautionary tale.', '{who} отныне служит предостережением.'],
  ['{who} dies as they lived: briefly.', '{who} умирает, как и жил: недолго.'],
  ['{who} becomes a place name.', '{who} становится названием местности.'],
  ['{who} is mourned by nine cousins and one cow.', 'По нему скорбят девять родичей и корова: {who} падает.'],
];
export const HERO_FATES: Record<string, [string, string]> = {
  hero: ['A black barge with three queens in it comes for {who}. In Avalon there are apples, and time to rest.', 'Чёрная ладья с тремя королевами приходит, и {who} уплывает. На Авалоне яблоки и можно отдохнуть.'],
  elfLord: ['The hill opens, and there is music in it. {who} goes in, and it is evening there for ever.', 'Холм открывается, а в нём музыка. {who} входит, и там всегда вечер.'],
  jotun: ['A stone rises where {who} fell, and carves itself: a crescent, a fish, a mirror.', 'Там, где пал воин, встаёт камень: {who} остаётся в нём полумесяцем, рыбой и зеркалом.'],
  thane: ['They lay {who} in a ship heaped with gold and give it to the sea. Nobody knows who receives that cargo.', 'Корабль, полный золота, отдают морю: {who} уходит в нём. Кто принимает этот груз, никто не знает.'],
};
export const RAID_QUIPS: [string, string][] = [
  ['You came for the gold and left with forty cows. The cows had their own opinion.', 'Вы пришли за золотом, а ушли с сорока коровами. У коров было своё мнение.'],
  ['The villagers hid their best goat. You found it anyway.', 'Жители спрятали лучшую козу. Вы её всё равно нашли.'],
  ['One of your men comes back wearing three hats.', 'Один из ваших людей вернулся в трёх шапках.'],
];
export const BURN_QUIPS: [string, string][] = [
  ['It rained, of course. It burned all the same.', 'Разумеется, шёл дождь. Всё равно сгорело.'],
  ['Nothing left but ash and a very confused cat.', 'Остались только пепел и очень озадаченный кот.'],
  ['One day somebody will dig here and find a red layer.', 'Однажды здесь копнут и найдут красный слой.'],
];
export const ADVICE: [string, string][] = [
  ['A bard says: "If a lady in a lake offers you a sword, ask when it is due back."', 'Бард говорит: «Если дама из озера предлагает меч, спросите, когда возвращать»'],
  ['A bard says: "Do not build on a hill until you have asked who is fighting under it."', 'Бард говорит: «Не стройтесь на холме, пока не узнаете, кто под ним дерётся»'],
  ['A bard says: "Never hire three ships of anybody."', 'Бард говорит: «Не нанимайте никого тремя кораблями сразу»'],
  ['A bard says: "A Pict without paint is a Pict you have not noticed yet."', 'Бард говорит: «Пикт без краски означает, что пикта вы ещё не заметили»'],
  ['A bard says: "If the abbot is smiling, his gold is already on the island."', 'Бард говорит: «Если аббат улыбается, золото уже на острове»'],
  ['A bard says: "Every hero has one weak spot, and has told his wife about it."', 'Бард говорит: «У каждого героя одно слабое место, и о нём знает жена»'],
];
export const advice = (base: string[]): string[] => [...base.filter((x) => !/\b(jarl|gods|longship|dwarf|Elves)\b/.test(x)), ...ADVICE.map(([en]) => en)];

export const LAIRS = {
  wolves: {
    names: ['the wolves of Caledon', 'the pack of the Black Mountains', 'the Grey Choir', 'the wolves of the Weald', 'the pack of Old Split-ear', 'the Winter Guests', 'the pack at the Broken Wall', 'the Long Shadows', 'Gwyn’s runaways', 'the wolves of Badenoch', 'the Moor-runners', 'the pack of Wolfhope'],
    names_ru: ['Волки Каледона', 'Стая Чёрных гор', 'Серый Хор', 'Волки Уилда', 'Стая Старого Рваного Уха', 'Зимние Гости', 'Стая у Сломанной стены', 'Длинные Тени', 'Беглецы Гвина', 'Волки Баденоха', 'Бегуны Пустоши', 'Стая Вулфхоупа'],
    woes: ['They sing in parts, and the dogs of the village have begun to join in.', 'One of them has red ears, and those who know the old tales will not go near it.', 'No herd is safe within a day’s walk of their den, and the shepherds no longer go out alone.', 'They have learned what a gate is.'],
    woes_ru: ['Они воют на голоса, и деревенские псы начали подпевать.', 'У одного из них красные уши, и кто знает старые сказки, к нему не подходит.', 'В дне пути от их логова ни одному стаду нет покоя, и пастухи больше не ходят поодиночке.', 'Они разобрались, что такое калитка.'],
  },
  barrow: {
    names: ['the Long Barrow of Wayland', 'the mound of the Last Legion', 'the Giant’s Grave', 'the Cold Chamber', 'the Barrow of the Shut Door', 'the Hill of the Drowned King', 'the Whispering Howe', 'the grave of the Ninth Queen', 'the Ship Mound', 'the Harpless Mound', 'the Cairn of the Grey Ram', 'the grave with no name'],
    names_ru: ['Длинный курган Вейланда', 'Холм Последнего легиона', 'Могила Великана', 'Холодная Палата', 'Курган Закрытой Двери', 'Холм Утонувшего Короля', 'Шепчущий Курган', 'Могила Девятой Королевы', 'Корабельный курган', 'Курган без Арфы', 'Керн Серого Барана', 'Могила без имени'],
    woes: ['A light goes up and down inside the hill at night, as if somebody were looking for the stairs.', 'They come out in the fog and ask travellers who is king now. No answer pleases them.', 'He was buried with his gold and will not let it go.', 'Someone in there still blows the horn for the change of guard.'],
    woes_ru: ['Ночью внутри холма ходит вверх-вниз огонёк, будто кто-то ищет лестницу.', 'В туман они выходят и спрашивают у путников, кто теперь король. Никакой ответ им не нравится.', 'Его похоронили с золотом, и отдавать он его не намерен.', 'Кто-то там до сих пор трубит смену караула.'],
  },
  trollDen: {
    names: ['the Hole Behind the Falls', 'the Corrie of the Urisks', 'the Cave of Two Doors', 'the Dripping Kitchen', 'the Snoring Hill', 'the Goblin’s Cave at Loch Katrine', 'the Cousins’ Cave', 'the Bone Porch', 'the Old Tin Mine', 'the Hairy Glen', 'the Cave of the Lost Shoe', 'the Larder under the Tor'],
    names_ru: ['Нора за водопадом', 'Котловина Урисков', 'Пещера о двух дверях', 'Капающая Кухня', 'Храпящий Холм', 'Пещера у Лох-Катрин', 'Пещера кузенов', 'Костяное Крыльцо', 'Старый Оловянный Рудник', 'Косматая Долина', 'Пещера Потерянного Башмака', 'Кладовая под Тором'],
    woes: ['They come down at dusk for company, and carry off sheep and shepherds alike.', 'They have started a toll on a road that was free, and take it in livestock.', 'They follow travellers at night and do not say anything, and that is the worst of it.', 'Somebody left them milk once. They have been back every night since.'],
    woes_ru: ['В сумерках они спускаются за компанией и уносят овец вместе с пастухами.', 'На бесплатной дороге они завели плату и берут скотом.', 'По ночам они идут за путниками и молчат, и это хуже всего.', 'Однажды кто-то оставил им молока. С тех пор они приходят каждую ночь.'],
  },
  wyrm: {
    names: ['the Lambton Worm', 'the Laidly Worm of Spindleston Heugh', 'the Worm of Linton', 'the Red Dragon’s aunt', 'the Knucker of the Pool', 'the Collector'],
    names_ru: ['Лэмбтонский Червь', 'Гадкий Червь из Спиндлстона', 'Червь из Линтона', 'Тётка Красного Дракона', 'Накер из омута', 'Собиратель'],
    woes: ['It wraps itself round the hill three times and asks for the milk of nine cows.', 'Its breath has blackened the high pastures for three winters.', 'It knows every coin by name, and counted them this morning.'],
    woes_ru: ['Он обвивается вокруг холма трижды и требует молока от девяти коров.', 'Третью зиму от его дыхания чернеют горные пастбища.', 'Каждую монету он знает по имени и как раз сегодня утром их пересчитал.'],
  },
};
export const lairLore = Object.fromEntries(Object.entries(LAIRS).map(([k, l]) => [k, { names: l.names, woes: l.woes }]));

/** In the order of the hoards of the Northern saga. */
export const HOARD: [string, string][] = [
  ['Sword of the Last Legion', 'Меч Последнего легиона'], ['Brooch of Tara', 'Брошь из Тары'], ['Cloak of Seven Colours', 'Плащ семи цветов'], ['Yew Bow of Gwent', 'Тисовый лук Гвента'],
  ['Helm with a Boar on It', 'Шлем с вепрем'], ['Knucklebone of a Druid', 'Костяшка друида'], ['Jar of Peat Embers', 'Горшок торфяных углей'], ['Mistletoe Cut with Gold', 'Омела, срезанная золотом'], ['Flint Knife of Avebury', 'Кремнёвый нож из Эйвбери'],
  ['Shell of Still Water', 'Ракушка тихой воды'], ['Frost in a Locket', 'Мороз в медальоне'], ['Three Knots of Wind', 'Три узла ветра'], ['Hand with a Candle', 'Рука со свечой'],
];
export const DRAGON_HOARD: [string, string][] = [['Mail of the Pendragon', 'Кольчуга Пендрагона'], ['Sword from the Worm’s Bed', 'Меч из-под змея'], ['Cup of Plenty', 'Кубок изобилия']];

export const ENCOUNTERS = {
  spiders: { name: 'Spiders of the Wild Wood', text: 'The trees are hung with grey webs, and somebody small and very polite is calling for help from inside one.' },
  giant: { name: 'Hill giant', text: 'What looked like a man cut in the chalk of the hillside sits up, and feels about for his club.' },
  bear: { text: 'A bear taller than two men blocks the path to its cave. Somebody once called a king after it, and it seems to know.' },
  dead: { name: 'The marching dead', text: 'You hear hobnailed boots in the fog. A whole cohort is coming down the old road, up to the knees in it, and the road was higher once.' },
  kraken: { name: 'The Afanc', text: 'The water goes smooth and dark, and then something with far too many arms comes up on both sides of the ship. There is nowhere to run!' },
};
export const ENCOUNTERS_RU: Record<string, string> = {
  [ENCOUNTERS.spiders.name]: 'Пауки Дикого леса', [ENCOUNTERS.giant.name]: 'Великан с холма', [ENCOUNTERS.dead.name]: 'Мёртвая когорта', [ENCOUNTERS.kraken.name]: 'Аванк',
  [ENCOUNTERS.spiders.text]: 'Деревья увешаны серой паутиной, и из одного кокона кто-то маленький очень вежливо зовёт на помощь.',
  [ENCOUNTERS.giant.text]: 'То, что казалось человеком, вырезанным в меловом склоне, садится и шарит рукой в поисках дубины.',
  [ENCOUNTERS.bear.text]: 'Медведь ростом с двоих загораживает тропу к своей пещере. В его честь когда-то назвали короля, и он, похоже, об этом знает.',
  [ENCOUNTERS.dead.text]: 'В тумане стучат подбитые гвоздями сапоги. По старой дороге идёт целая когорта, по колено в земле: раньше дорога была выше.',
  [ENCOUNTERS.kraken.text]: 'Вода делается гладкой и тёмной, а потом по обе стороны корабля поднимается что-то, у чего слишком много рук. Бежать некуда!',
};
export const ROAMING = {
  wolves: { omen: 'Hunger has driven the wolves out of their den ({name}). Their tracks lead towards {place}.' },
  barrow: { name: 'The dead on the road', omen: 'The door in the hill stands open ({name}). Something cold is on the road to {place}.' },
  trollDen: { name: 'Urisks on the march', omen: 'The urisks have left their cave ({name}) with empty sacks. They are making for {place}.' },
  wyrm: { name: 'A worm abroad', omen: 'The worm has woken ({name}), and counted, and one cup is missing. Smoke drifts towards {place}.' },
};

/** Texts of the screens and the rules, said in the words of the islands. The declension of корабль and повесть is not that of драккар and сага. */
export const WORDING = {
  phrases: {
    'None of your warriors survived. May the Valkyries find them.': 'None of your warriors survived. May the ravens find them.',
    'Europe in 793: the same map every game': 'The British Isles in 600: the same map every game',
    'Rune-stone site': 'Site of a standing stone',
    'A rune stone stands here, and nobody lives beside it. One swordsman or archer would put down his weapons and found a hamlet of 3 families.': 'An old standing stone is here, and nobody lives beside it. One swordsman or archer would put down his weapons and found a hamlet of 3 families.',
  },
  words: {
    en: [
      ['\\bskald', 'bard'], ['\\bSkald', 'Bard'], ['\\blongship', 'ship'], ['\\bLongship', 'Ship'], ['\\bsaga', 'tale'], ['\\bSaga', 'Tale'],
    ] as [string, string][],
    ru: [
      ['(?<!\\p{L})скальд', 'бард'], ['(?<!\\p{L})Скальд', 'Бард'], ['(?<!\\p{L})альв', 'сид'], ['(?<!\\p{L})Альв', 'Сид'],
      ...Object.entries({ '': 'ь', а: 'я', у: 'ю', ом: 'ём', е: 'е', ы: 'и', ов: 'ей', ам: 'ям', ах: 'ях', ами: 'ями' })
        .flatMap(([a, b]) => [[`(?<!\\p{L})драккар${a}(?!\\p{L})`, `корабл${b}`], [`(?<!\\p{L})Драккар${a}(?!\\p{L})`, `Корабл${b}`]]),
      ...Object.entries({ а: 'ь', и: 'и', у: 'ь', е: 'и', '': 'ей', ах: 'ях', ам: 'ям', ой: 'ью' })
        .flatMap(([a, b]) => [[`(?<!\\p{L})саг${a}(?!\\p{L})`, `повест${b}`], [`(?<!\\p{L})Саг${a}(?!\\p{L})`, `Повест${b}`]]),
    ] as [string, string][],
  },
};

/** Every pair of lines above, for the dictionary. */
export const PAIRS: [string, string][] = [
  ...SAYINGS, ...EPITAPHS, ...Object.values(HERO_FATES), ...RAID_QUIPS, ...BURN_QUIPS, ...ADVICE, ...HOARD, ...DRAGON_HOARD,
  ...Object.values(COMMON).flat(), ...[RACES, TYPES].flatMap((m) => Object.values(m).flatMap((l) => Object.values(l).flat())),
  ...Object.values(LAIRS).flatMap((l) => [...l.names.map((n, i): [string, string] => [n, l.names_ru[i]]), ...l.woes.map((n, i): [string, string] => [n, l.woes_ru[i]])]),
];

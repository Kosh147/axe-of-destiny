// The Tale of Arda in words: lore, sayings, lairs and jokes. The world is Tolkien's; the wording was written for this game
// and quotes none of his books.

/** Beginnings and endings of place names, in Latin letters and in Cyrillic. */
export const PLACE_BEGINNINGS: Record<string, string> = {
  Thorn: 'Торн', Amber: 'Эмбер', Silver: 'Сильвер', Grey: 'Грей', High: 'Хай', Elm: 'Элм', Raven: 'Рейвен', Stone: 'Стоун', Mist: 'Мист', Wolf: 'Вульф',
  Star: 'Стар', Oak: 'Оук', Black: 'Блэк', White: 'Уайт', Ember: 'Амбер', Frost: 'Фрост', Winter: 'Винтер', Eagle: 'Игл', Hart: 'Харт', Long: 'Лонг',
  Fair: 'Фэр', Iron: 'Айрон', Moon: 'Мун', Reed: 'Рид', Storm: 'Шторм', Lamp: 'Лэмп', Hollow: 'Холлоу', Summer: 'Саммер',
};
export const PLACE_ENDINGS: Record<string, string> = {
  mere: 'мир', ford: 'форд', hold: 'холд', watch: 'вотч', dale: 'дейл', wick: 'вик', haven: 'хейвен', bridge: 'бридж', gate: 'гейт', fell: 'фелл', moor: 'мур', well: 'велл', reach: 'рич',
};
/** Temples of the dark cult stand where the saga has its monasteries. */
export const ABBEYS: Record<string, string> = {
  'Temple of Umbar': 'Храм Умбара', 'Temple of Rhûn': 'Храм Рун', 'Temple of Angmar': 'Храм Ангмара', 'Temple of the Eclipse': 'Храм Затмения', 'Temple of Smoke': 'Храм Дыма', 'Temple of Far Harad': 'Храм Дальнего Харада',
  'Temple of the Silent Flame': 'Храм Безмолвного Пламени', 'Temple of Khand': 'Храм Кханда', 'Temple of the Sunken Star': 'Храм Канувшей Звезды', 'Temple of the Iron Crown': 'Храм Железной Короны',
  'Temple of the Long Night': 'Храм Долгой Ночи', 'Temple of the Ninth Door': 'Храм Девятой Двери',
};

export const LORE = {
  aesir: {
    blurb: 'Gondor, Rohan and the Rangers of the North. Warriors, heroes and wonders',
    motto: 'The beacons are lit; saddle the horses.',
    lore: 'The Edain were the first Men to come to the help of the Elves, and were given Númenor for it, and lost it to the sea. Their heirs hold the White City against the Shadow, ride the plains of Rohan, and walk the wild in hoods so that others may sleep. Manwë and his eagles watch over them, and with him the Valar who pitied Men, and the heroes of the three houses. They reward courage, with captains, old swords and riders of the eagles.',
    music: 'Lyre and the horn of the hall, in the dorian mode, over a steady drum.',
  },
  vanir: {
    blurb: 'The Elves of the Golden Wood, Mirkwood and Rivendell. Harvests, new lands and archers',
    motto: 'We woke before the sun.',
    lore: 'The Eldar woke under the stars, and Varda who made the stars is dearest to them of all the Valar. They have seen three ages, sung about most of it, and lost nearly everything they loved at least once. What is left they keep green: Lórien, Rivendell, the halls of the Woodland King. Their archers shoot from trees that are on their side. The powers who favour them reward patience, harvests and new settlements.',
    music: 'Flutes and bells in the bright lydian mode, without drums.',
  },
  jotnar: {
    blurb: 'Orcs, trolls and wraiths of Mordor. Raiders who burn what they cannot hold',
    motto: 'Nobody asked us either.',
    lore: 'Morgoth broke the first Orcs out of something better, and Sauron taught them to march in step. Behind the Ash Mountains the forges are burning again, and in the pits below there is quarrelling over supper. They serve the Dark Lords of three ages out of fear, and one another out of nothing at all. Balrogs, dragons, werewolves and the great spiders favour them, and reward fire, plunder and numbers.',
    music: 'Low horns and throat-singing in the dark phrygian mode, to a great slow drum.',
  },
  dvergar: {
    blurb: 'Durin’s folk and the smiths of the seven houses. Gold, craft and walls',
    motto: 'Measure the mountain, then argue with it.',
    lore: 'Aulë made the seven fathers of the dwarves in the dark, before their time, because he wanted somebody to teach. They have been stubborn ever since, as he meant them to be. They lost Khazad-dûm to the thing beneath it and Erebor to a dragon, and have a long list of who else owes them what. The Khazâd carve, count and remember. The powers who favour them reward gold, patience and good work.',
    music: 'Deep voices humming in the aeolian mode, to the ring of hammer on anvil.',
  },
};
export const LORE_RU: Record<keyof typeof LORE, { blurb: string; motto: string; lore: string }> = {
  aesir: {
    blurb: 'Гондор, Рохан и следопыты Севера. Воины, герои и чудесные вещи',
    motto: 'Маяки горят, седлайте коней.',
    lore: 'Эдайн первыми из людей пришли на помощь эльфам, получили за это Нуменор и потеряли его в море. Их наследники держат Белый город против Тени, скачут по равнинам Рохана и бродят в капюшонах по глуши, чтобы другие могли спать. За ними присматривают Манвэ и его орлы, а с ним те из Валар, кто жалел людей, и герои трёх домов. Награждают они за храбрость: полководцами, старыми мечами и всадниками на орлах.',
  },
  vanir: {
    blurb: 'Эльфы Золотого леса, Лихолесья и Ривенделла. Урожаи, новые земли и лучники',
    motto: 'Мы проснулись раньше солнца.',
    lore: 'Эльдар проснулись под звёздами, и Варда, создавшая звёзды, им дороже всех Валар. Они видели три эпохи, почти обо всём сложили песни и почти всё, что любили, хоть раз да теряли. То, что осталось, они хранят зелёным: Лориэн, Ривенделл, чертоги Лесного короля. Их лучники стреляют с деревьев, и деревья на их стороне. Силы, что к ним благосклонны, награждают за терпение, урожай и новые поселения.',
  },
  jotnar: {
    blurb: 'Орки, тролли и призраки Мордора. Жгут всё, чего не удержать',
    motto: 'Нас тоже никто не спрашивал.',
    lore: 'Первых орков Моргот выломал из чего-то лучшего, а Саурон научил ходить в ногу. За Пепельными горами снова горят кузницы, а в ямах под ними грызутся из-за ужина. Тёмным Властелинам трёх эпох они служат из страха, а друг другу вообще не служат. К ним благосклонны балроги, драконы, волколаки и великие пауки, и награждают они за огонь, добычу и число.',
  },
  dvergar: {
    blurb: 'Народ Дурина и кузнецы семи домов. Золото, ремесло и стены',
    motto: 'Измерь гору, потом спорь с ней.',
    lore: 'Ауле создал семерых праотцев гномов в темноте и раньше срока, потому что хотел кого-нибудь учить. С тех пор они упрямы, как он и задумал. Кхазад-Дум они потеряли из-за того, что жило под ним, Эребор из-за дракона, и у них есть длинный список, кто ещё сколько должен. Кхазад режут камень, считают и помнят. Силы, что к ним благосклонны, награждают за золото, терпение и добрую работу.',
  },
};

/** Proverbs, each with its Russian. */
export const SAYINGS: [string, string][] = [
  ['The beacons are lit; saddle the horses.', 'Маяки горят, седлайте коней.'],
  ['Measure the mountain, then argue with it.', 'Измерь гору, потом спорь с ней.'],
  ['The road is long, so eat first.', 'Дорога длинная, так что сперва поешь.'],
  ['Even Morgoth called for help once.', 'И Моргот однажды звал на помощь.'],
  ['A small hand can close a great door.', 'И малая рука закроет большую дверь.'],
  ['What the oak forgives, the axe forgets.', 'Что простил дуб, то забыл топор.'],
  ['He who counts the enemy twice sleeps badly once.', 'Кто дважды считает врагов, тот один раз плохо спит.'],
  ['No wizard is late; the soup is early.', 'Маг не опаздывает, это суп поспел рано.'],
  ['Every hill is a mountain to short legs.', 'Для коротких ног всякий холм гора.'],
  ['Gold shines, but it does not light the stairs.', 'Золото блестит, да лестницу не осветит.'],
  ['Trust the horse that is afraid of the bridge.', 'Верь коню, который боится моста.'],
  ['An orc in a hurry has seen something bigger.', 'Орк торопится, когда увидел кого побольше.'],
  ['The star you steer by has never heard of you.', 'Звезда, по которой правишь, о тебе не слыхала.'],
  ['Snow does not ask whose roof it is.', 'Снег не спрашивает, чья крыша.'],
  ['One good neighbour is worth a mile of wall.', 'Один добрый сосед стоит мили стены.'],
  ['The deeper the hall, the longer the echo.', 'Чем глубже чертог, тем дольше эхо.'],
  ['Do not whistle in a wood that whistles back.', 'Не свисти в лесу, который свистит в ответ.'],
  ['Never ask an Ent for a short answer.', 'Не просите у энта короткого ответа.'],
  ['Kings pass; the washing-up remains.', 'Короли проходят, а посуда остаётся.'],
  ['Dawn comes to those who keep the fire in.', 'Рассвет приходит к тем, кто сберёг огонь.'],
];

const NORSE = /\b(Odin|Thor|Valhalla|Asgard|Norse\w*|jarl|Valkyr\w*|skald’s|Hel)\b/;
/** Lines for each moment, each with its Russian. */
type Lines = Record<string, [string, string][]>;
const COMMON: Lines = {
  start: [['For the light in the West!', 'За свет на Западе!'], ['Has anyone seen the second breakfast wagon?', 'Кто-нибудь видел обоз с завтраком?'], ['Remember: the pointy end goes first.', 'Помните: острым концом вперёд.']],
  kill: [['Mind the step!', 'Осторожно, ступенька!'], ['One more for the tally.', 'Ещё один в счёт.']],
  hurt: [['Only a scratch. A long one.', 'Просто царапина. Длинная.'], ['That was my good cloak!', 'Это был мой хороший плащ!']],
  flee: [['I left the kettle on!', 'У меня чайник на огне!'], ['The songs need not mention this.', 'В песнях об этом можно не упоминать.']],
  win: [['Is there soup?', 'А суп есть?']],
  dying: [['Tell them… I was taller…', 'Скажите им… что я был выше…'], ['Water… my marrows…', 'Полейте… мои кабачки…']],
};
export const barks = (base: Record<string, string[]>): Record<string, string[]> =>
  Object.fromEntries(Object.entries(base).map(([k, xs]) => [k, [...xs.filter((x) => !NORSE.test(x)), ...(COMMON[k] ?? []).map(([en]) => en)]]));

const RACES: Record<string, Lines> = {
  dwarf: {
    start: [['Beards in, elbows out!', 'Бороды подобрать, локти наружу!'], ['I have a list, and you are on it.', 'У меня список, и вы в нём.'], ['Who are you calling a short column?', 'Кого это вы назвали короткой колонной?']],
    kill: [['Paid in full.', 'Уплачено сполна.'], ['Timber! No, wait, I am a miner.', 'Берегись, дерево! Нет, погоди, я же шахтёр.']],
    flee: [['Tactical digging!', 'Тактическое рытьё!']],
  },
  elf: {
    start: [['We have been standing here since Tuesday.', 'Мы стоим тут со вторника.'], ['You are treading on the anemones.', 'Вы топчете анемоны.'], ['I was old when your grandfather was a bad idea.', 'Я был стар, когда ваш дед был ещё дурной затеей.']],
    kill: [['How brief.', 'Как быстротечно.'], ['He would only have grown old.', 'Всё равно бы состарился.']],
    hurt: [['Six hundred years without a scar!', 'Шестьсот лет без единого шрама!']],
    flee: [['We are leaving. Gracefully.', 'Мы уходим. Изящно.']],
  },
  giant: {
    start: [['Is they food?', 'А они еда?'], ['Stop pushing at the back!', 'Эй, сзади, не напирать!'], ['Who said orcs? We is Uruks.', 'Кто сказал орки? Мы урук-хай.']],
    kill: [['Dibs on the boots!', 'Чур, сапоги мои!'], ['Mine! I saw him first!', 'Мой! Я первый увидел!']],
    hurt: [['Oi! That one is still in use!', 'Эй! Это мне ещё нужно!'], ['I needed that ear!', 'Это ухо мне было нужно!']],
    flee: [['Boss said nothing about THEM!', 'О НИХ старшой не говорил!']],
  },
};
const TYPES: Record<string, Lines> = {
  berserker: { start: [['You did not see us. Good.', 'Вы нас не видели. Хорошо.'], ['Three days on this trail.', 'Три дня по этому следу.']], kill: [['Tracks end here.', 'Здесь след кончается.']], hurt: [['I have slept on worse.', 'Я и спал на худшем.']] },
  elfArcher: { start: [['The left eye, I think.', 'Пожалуй, в левый глаз.']], kill: [['Slightly to the right. Shame.', 'Чуть правее. Досадно.']], hurt: [['How very close of you!', 'Подошли прямо вплотную!']] },
  troll: { start: [['Hrrrm. Little men.', 'Хррм. Человечки.'], ['Me carry two clubs. One is a snack.', 'Моя носить две дубины. Одна закуска.']], kill: [['Flat.', 'Плоский.']], hurt: [['Tickle.', 'Щекотно.']] },
  drake: { start: [['*practises roaring*', '*учится рычать*']], kill: [['*very proud of itself*', '*очень собой гордится*']], hurt: [['*indignant squeak*', '*возмущённый писк*']] },
  skeleton: { start: [['*rattle*', '*бряк*'], ['Who has my other foot?', 'У кого моя вторая ступня?']], kill: [['Two hundred and six.', 'Двести шесть.']], hurt: [['*clack*', '*клац*']] },
  ogre: { start: [['Olog likes the sun now. Olog likes nothing else.', 'Олог теперь любит солнце. Больше ничего олог не любит.']], kill: [['Thump.', 'Бум.']], hurt: [['Olog felt that. Later.', 'Олог это почувствовал. Потом.']] },
  fireGiant: { start: [['*the whip cracks*', '*щёлкает бич*'], ['*the air shimmers*', '*дрожит воздух*']], kill: [['*crackle*', '*треск*']], hurt: [['*sparks*', '*искры*']] },
  frostGiant: { start: [['*creeeak*', '*скрииип*'], ['Which of you had the axe?', 'У кого из вас был топор?']], kill: [['Leaf mould.', 'Перегной.']], hurt: [['My bark!', 'Моя кора!']] },
  necromancer: { start: [['Up you get, friends.', 'Подъём, друзья.']], kill: [['You start on Monday.', 'Вы выходите в понедельник.']], hurt: [['I have died of worse.', 'Я умирал и от худшего.']] },
  draugr: { start: [['Cold… so cold…', 'Холодно… как холодно…'], ['*something hums in the mound*', '*что-то напевает в кургане*']], kill: [['*cold laughter*', '*холодный смех*']], hurt: [['*the mist parts*', '*расходится туман*']] },
  wyrm: { start: [['*smoke curls*', '*вьётся дым*'], ['Which of you touched the third cup?', 'Кто из вас трогал третий кубок?']], kill: [['*burp*', '*отрыжка*']] },
  giant: { start: [['Who stepped on my hill?', 'Кто наступил на мой холм?']], kill: [['Hm. Crunchy.', 'Хм. Хрустит.']], hurt: [['Was that a bee?', 'Это была пчела?']] },
  valkyrie: { start: [['Do not look down.', 'Вниз не смотреть.'], ['He is not a big bird. He is a small army.', 'Это не большая птица. Это небольшое войско.']], kill: [['Dropped him.', 'Обронили.']], hurt: [['Not the wing!', 'Только не крыло!']] },
  boarRider: { start: [['He knows the way. I only sit here.', 'Он знает дорогу. Я просто сижу.'], ['Mind the antlers.', 'Осторожно, рога.']], kill: [['He did say sorry.', 'Он извинился.']], hurt: [['Now he has stopped smiling.', 'Всё, он больше не улыбается.']] },
  stoneGuard: { start: [['Who knocked?', 'Кто стучал?'], ['*grinding*', '*скрежет*']], kill: [['*thud*', '*стук*']], hurt: [['*chip*', '*скол*']] },
  knight: { start: [['Do you hear the ground?', 'Слышите землю?'], ['Lances down!', 'Копья к бою!']], hurt: [['Not the horse!', 'Только не коня!']] },
  spider: { start: [['*click click*', '*щёлк-щёлк*']], kill: [['*wraps it up for later*', '*заворачивает на потом*']] },
};
const english = (m: Record<string, Lines>) => Object.fromEntries(Object.entries(m).map(([k, l]) => [k, Object.fromEntries(Object.entries(l).map(([t, xs]) => [t, xs.map(([en]) => en)]))]));
export const BARKS_BY_RACE = english(RACES);
export const BARKS_BY_TYPE = english(TYPES);

export const EPITAPHS: [string, string][] = [
  ['{who} falls.', '{who} падает.'],
  ['{who} falls. The minstrels take notes.', '{who} падает. Менестрели записывают.'],
  ['{who} has gone beyond the last gate.', '{who} уходит за последнюю калитку.'],
  ['{who} will not be needing that shield any more.', '{who} больше не нуждается в щите.'],
  ['{who} collapses with a look of mild surprise.', '{who} оседает с лёгким удивлением на лице.'],
  ['{who} is now a cautionary tale.', '{who} отныне служит предостережением.'],
  ['{who} dies as they lived: briefly.', '{who} умирает, как и жил: недолго.'],
  ['{who} will be late for supper.', '{who} опоздает к ужину.'],
  ['{who} takes the short way home.', '{who} идёт домой короткой дорогой.'],
];
export const HERO_FATES: Record<string, [string, string]> = {
  hero: ['An eagle of Manwë comes down for {who}. It is a long flight, and the view is good.', 'За ним спускается орёл Манвэ: {who} улетает. Путь долгий, а вид хороший.'],
  elfLord: ['A white ship puts in for {who}, bound for the Uttermost West. It has never needed water.', 'Белый корабль причаливает, и {who} уплывает на Заокраинный Запад. Вода кораблю никогда не была нужна.'],
  jotun: ['{who} comes apart into ash. Somebody should shut the window.', '{who} рассыпается пеплом. Закройте кто-нибудь окно.'],
  thane: ['The stone opens for {who}, and closes. Knock twice on feast days.', 'Камень расступается, и {who} входит в него. По праздникам стучать дважды.'],
};
export const RAID_QUIPS: [string, string][] = [
  ['Somebody has made off with a pie still hot from the sill.', 'Кто-то утащил с подоконника ещё горячий пирог.'],
  ['The villagers hid their best goat. You found it anyway.', 'Жители спрятали лучшую козу. Вы её всё равно нашли.'],
  ['One of your men comes back wearing three hats.', 'Один из ваших людей вернулся в трёх шапках.'],
];
export const BURN_QUIPS: [string, string][] = [
  ['The smoke can be seen from the Tower of Ecthelion. Somebody closes the shutters.', 'Дым виден с башни Эктелиона. Там закрывают ставни.'],
  ['Nothing left but ash and a very confused cat.', 'Остались только пепел и очень озадаченный кот.'],
  ['Smaug would call it a fair beginning.', 'Смауг назвал бы это неплохим началом.'],
];
export const ADVICE: [string, string][] = [
  ['A minstrel says: "If a wizard asks you to hold something, ask what it is first."', 'Менестрель говорит: «Если маг просит что-то подержать, сперва спросите, что это»'],
  ['A minstrel says: "Orcs do not fear the dark. They fear the one who lit it."', 'Менестрель говорит: «Орки не боятся темноты. Они боятся того, кто её зажёг»'],
  ['A minstrel says: "Never race a dwarf downhill in a mine."', 'Менестрель говорит: «Не гоняйтесь с гномом в шахте, если дорога под гору»'],
  ['A minstrel says: "If the forest has moved since yesterday, apologise."', 'Менестрель говорит: «Если лес со вчерашнего дня передвинулся, извинитесь»'],
  ['A minstrel says: "A dragon knows every cup it owns. Take two; it will miss them just the same."', 'Менестрель говорит: «Дракон помнит каждый свой кубок. Берите два: хватится он всё равно»'],
  ['A minstrel says: "A hobbit with a frying pan is a militia."', 'Менестрель говорит: «Хоббит со сковородкой уже ополчение»'],
];
export const advice = (base: string[]): string[] => [...base.filter((x) => !/\b(jarl|gods|longship)\b/.test(x)), ...ADVICE.map(([en]) => en)];

export const LAIRS = {
  wolves: {
    names: ['the wolves of Angmar', 'the pack of Hollin', 'the Wargs of Gundabad', 'the Grey Choir', 'the pack of Old Split-ear', 'the Winter Guests', 'Carcharoth’s grandchildren', 'the pack at the Last Bridge', 'the Long Shadows', 'the Night Shepherds', 'the wolves of Weathertop', 'the Wild Wargs'],
    names_ru: ['Волки Ангмара', 'Стая Остролиста', 'Варги Гундабада', 'Серый Хор', 'Стая Старого Рваного Уха', 'Зимние Гости', 'Внуки Кархарота', 'Стая у Последнего моста', 'Длинные Тени', 'Ночные Пастухи', 'Волки Заверти', 'Дикие Варги'],
    woes: ['They sing in parts, and the dogs of the village have begun to join in.', 'Orcs ride the biggest of them, or did until last week.', 'No herd is safe within a day’s walk of their den, and the shepherds no longer go out alone.', 'They have learned what a gate is.'],
    woes_ru: ['Они воют на голоса, и деревенские псы начали подпевать.', 'На самых крупных ездят орки. То есть ездили до прошлой недели.', 'В дне пути от их логова ни одному стаду нет покоя, и пастухи больше не ходят поодиночке.', 'Они разобрались, что такое калитка.'],
  },
  barrow: {
    names: ['the Barrow of the Last Prince', 'the Cold Hall', 'the mound of the Nine Chairs', 'the Dead Men’s Dyke', 'the Mounds of Cardolan', 'the Whispering Howe', 'the tomb of the Easterling king', 'the Unlit Barrow', 'the grave of the Horse-lord’s foe', 'the Harpless Mound', 'the grave with no name', 'the Hill of the Shut Door'],
    names_ru: ['Курган Последнего Князя', 'Холодный Чертог', 'Холм Девяти Кресел', 'Ров Мертвецов', 'Курганы Кардолана', 'Шепчущий Курган', 'Гробница вастакского короля', 'Незажжённый Курган', 'Могила врага коневодов', 'Курган без Арфы', 'Могила без имени', 'Холм Закрытой Двери'],
    woes: ['A light goes up and down inside the hill at night, as if somebody were looking for the stairs.', 'They come out in the fog and ask travellers the year. No answer pleases them.', 'He was buried with his gold and will not let it go.', 'Someone in there is learning the harp.'],
    woes_ru: ['Ночью внутри холма ходит вверх-вниз огонёк, будто кто-то ищет лестницу.', 'В туман они выходят и спрашивают у путников, какой теперь год. Никакой ответ им не нравится.', 'Его похоронили с золотом, и отдавать он его не намерен.', 'Кто-то там внутри учится играть на арфе.'],
  },
  trollDen: {
    names: ['the Trollshaws', 'the Hole Behind the Falls', 'the Cave of Two Doors', 'the Ettendales', 'the Dripping Kitchen', 'the Old Mine of Moria', 'the Snoring Hill', 'the Cousins’ Cave', 'the Bone Porch', 'the Quarry of Teeth', 'the Cave at Hoarwell', 'the Hill-trolls’ Larder'],
    names_ru: ['Троллистый Лог', 'Нора за водопадом', 'Пещера о двух дверях', 'Эттендейл', 'Капающая Кухня', 'Старая шахта Мории', 'Храпящий Холм', 'Пещера кузенов', 'Костяное Крыльцо', 'Каменоломня Зубов', 'Пещера у Седонны', 'Кладовая горных троллей'],
    woes: ['Trolls come down at dusk and carry off sheep and shepherds alike.', 'They have started a toll on a road that was free, and take it in livestock.', 'They argue all night about how to cook people, and forget what time the sun comes up.', 'The dwarves sold them a door. The dwarves are not proud of it.'],
    woes_ru: ['В сумерках тролли спускаются и уносят овец вместе с пастухами.', 'На бесплатной дороге они завели плату и берут скотом.', 'Они всю ночь спорят, как лучше готовить людей, и забывают, когда встаёт солнце.', 'Гномы продали им дверь. Гномы этим не гордятся.'],
  },
  wyrm: {
    names: ['Scatha the Worm', 'the Cold-drake of the Grey Mountains', 'the Sleeper in the Withered Heath', 'Smaug’s aunt', 'the last child of Glaurung', 'the Collector'],
    names_ru: ['Ската Червь', 'Холодный дракон Серых гор', 'Спящий на Иссохшей Пустоши', 'Тётка Смауга', 'Последнее дитя Глаурунга', 'Собиратель'],
    woes: ['It has a hoard, a bad back and no visitors.', 'Its breath has blackened the high pastures for three winters.', 'It knows every coin by name, and counted them this morning.'],
    woes_ru: ['У него сокровища, больная спина и никаких гостей.', 'Третью зиму от его дыхания чернеют горные пастбища.', 'Каждую монету он знает по имени и как раз сегодня утром их пересчитал.'],
  },
};
export const lairLore = Object.fromEntries(Object.entries(LAIRS).map(([k, l]) => [k, { names: l.names, woes: l.woes }]));

/** In the order of the hoards of the Northern saga. */
export const HOARD: [string, string][] = [
  ['Blade of Westernesse', 'Клинок Заокраинного Запада'], ['Brooch of Arnor', 'Фибула Арнора'], ['Cloak of Grey Fur', 'Плащ серого меха'], ['Steel Bow of Númenor', 'Стальной лук Нуменора'],
  ['Crowned Helm', 'Венценосный шлем'], ['Knucklebone of Dread', 'Костяшка страха'], ['Jar of Live Coals', 'Горшок живых углей'], ['Leaves of Athelas', 'Листья ацеласа'], ['Knife from Gondolin', 'Нож из Гондолина'],
  ['Shell of Still Water', 'Ракушка тихой воды'], ['Frost in a Locket', 'Мороз в медальоне'], ['Storm-knot', 'Узел бури'], ['Burglar’s Candle', 'Свеча взломщика'],
];
export const DRAGON_HOARD: [string, string][] = [['Mithril Shirt', 'Мифриловая рубаха'], ['Sword from the Dragon’s Bed', 'Меч из драконьего ложа'], ['Cup That Fills with Coins', 'Чаша, что полнится монетами']];

export const ENCOUNTERS = {
  spiders: { name: 'The brood of Shelob', text: 'The trees are hung with grey webs, and somebody small and very polite is calling for help from inside one.' },
  giant: { name: 'Stone-giant', text: 'What looked like a boulder stands up, brushes off the sheep, and reaches for a pine tree.' },
  bear: { text: 'A bear taller than two men blocks the path to its cave. It looks at you as if it were a man, and had not decided.' },
  dead: { name: 'Wandering wights', text: 'The fog comes up cold, and there are riders in it, and the horses make no sound at all.' },
  kraken: { name: 'The Watcher in the Water', text: 'Somebody threw a pebble overboard. The sea goes smooth and dark, and then the arms come up on both sides of the ship. There is nowhere to run!' },
};
export const ENCOUNTERS_RU: Record<string, string> = {
  [ENCOUNTERS.spiders.name]: 'Выводок Шелоб', [ENCOUNTERS.giant.name]: 'Каменный великан', [ENCOUNTERS.dead.name]: 'Бродячие умертвия', [ENCOUNTERS.kraken.name]: 'Страж в воде',
  [ENCOUNTERS.spiders.text]: 'Деревья увешаны серой паутиной, и из одного кокона кто-то маленький очень вежливо зовёт на помощь.',
  [ENCOUNTERS.giant.text]: 'То, что казалось валуном, встаёт, отряхивает с себя овец и тянется за сосной.',
  [ENCOUNTERS.bear.text]: 'Медведь ростом с двоих загораживает тропу к своей пещере. Смотрит он по-человечески, как будто ещё не решил.',
  [ENCOUNTERS.dead.text]: 'Поднимается холодный туман, а в нём всадники, и кони их ступают совсем беззвучно.',
  [ENCOUNTERS.kraken.text]: 'Кто-то бросил за борт камешек. Море делается гладким и тёмным, а потом по обе стороны корабля поднимаются щупальца. Бежать некуда!',
};
export const ROAMING = {
  wolves: { omen: 'Hunger has driven the wolves out of their den ({name}). Their tracks lead towards {place}.' },
  barrow: { name: 'Wights abroad', omen: 'The door in the hill stands open ({name}). Something cold is on the road to {place}.' },
  trollDen: { name: 'Trolls on the march', omen: 'Trolls have left their cave ({name}) with empty sacks. They are making for {place}.' },
  wyrm: { name: 'A dragon abroad', omen: 'The dragon has woken ({name}), and counted, and one coin is missing. Smoke drifts towards {place}.' },
};

/** A word of the hard declension in place of which stands one of the soft: скальд, менестрель. */
const soft = (hard: string, stem: string): [string, string][] =>
  Object.entries({ '': 'ь', а: 'я', у: 'ю', ом: 'ем', е: 'е', ы: 'и', ов: 'ей', ам: 'ям', ах: 'ях', ами: 'ями' }).map(([a, b]) => [`(?<!\\p{L})${hard}${a}(?!\\p{L})`, stem + (stem.endsWith('корабл') && b === 'ем' ? 'ём' : b)]);

/** Texts of the screens and the rules, said in the words of this world. */
export const WORDING = {
  phrases: {
    'None of your warriors survived. May the Valkyries find them.': 'None of your warriors survived. May the eagles find them.',
    'Europe in 793: the same map every game': 'Middle-earth late in the Third Age: the same map every game',
    'The brothers are back at the gate.': 'The priests are back at the gate.',
    'Rune-stone site': 'Site of a standing stone',
    'A rune stone stands here, and nobody lives beside it. One swordsman or archer would put down his weapons and found a hamlet of 3 families.': 'A standing stone of the old kingdom stands here, and nobody lives beside it. One swordsman or archer would put down his weapons and found a hamlet of 3 families.',
  },
  words: {
    en: [
      ['\\bskald', 'minstrel'], ['\\bSkald', 'Minstrel'], ['\\blongship', 'ship'], ['\\bLongship', 'Ship'], ['\\bsaga', 'tale'], ['\\bSaga', 'Tale'], ['\\bmead-hall', 'feast-hall'], ['\\bMead-hall', 'Feast-hall'],
      ['\\bmonasteries\\b', 'temples'], ['\\bMonasteries\\b', 'Temples'], ['\\bmonastery\\b', 'temple'], ['\\bMonastery\\b', 'Temple'], ['\\bcloister\\b', 'inner court'], ['\\bmonks\\b', 'priests'], ['\\bMonks\\b', 'Priests'],
    ] as [string, string][],
    ru: [
      ['(?<!\\p{L})альв', 'эльф'], ['(?<!\\p{L})Альв', 'Эльф'],
      ...soft('скальд', 'менестрел'), ...soft('Скальд', 'Менестрел'),
      ...Object.entries({ ь: '', я: 'а', ю: 'у', ём: 'ом', ем: 'ом', е: 'е', и: 'ы', ей: 'ов', ям: 'ам', ях: 'ах', ями: 'ами' })
        .flatMap(([a, b]) => [[`(?<!\\p{L})монастыр${a}(?!\\p{L})`, `храм${b}`], [`(?<!\\p{L})Монастыр${a}(?!\\p{L})`, `Храм${b}`]]),
      ['(?<!\\p{L})монастырск', 'храмов'], ['(?<!\\p{L})Монастырский', 'Храмовый'],
      ['(?<!\\p{L})монах(?!\\p{L})', 'жрец'], ['(?<!\\p{L})монахи(?!\\p{L})', 'жрецы'], ['(?<!\\p{L})Монахи(?!\\p{L})', 'Жрецы'], ['(?<!\\p{L})монахов(?!\\p{L})', 'жрецов'], ['(?<!\\p{L})монахам(?!\\p{L})', 'жрецам'], ['(?<!\\p{L})монахами(?!\\p{L})', 'жрецами'],
      ...soft('драккар', 'корабл'), ...soft('Драккар', 'Корабл'),
      ['(?<!\\p{L})саги(?!\\p{L})', 'были'], ['(?<!\\p{L})Саги(?!\\p{L})', 'Были'], ['(?<!\\p{L})сага(?!\\p{L})', 'быль'], ['(?<!\\p{L})Сага(?!\\p{L})', 'Быль'], ['(?<!\\p{L})сагу(?!\\p{L})', 'быль'], ['(?<!\\p{L})Сагу(?!\\p{L})', 'Быль'],
      ['(?<!\\p{L})саге(?!\\p{L})', 'были'], ['(?<!\\p{L})саг(?!\\p{L})', 'былей'], ['(?<!\\p{L})сагах(?!\\p{L})', 'былях'], ['(?<!\\p{L})сагам(?!\\p{L})', 'былям'], ['(?<!\\p{L})сагой(?!\\p{L})', 'былью'],
    ] as [string, string][],
  },
};

/** Every pair of lines above, for the dictionary. */
export const PAIRS: [string, string][] = [
  ...SAYINGS, ...EPITAPHS, ...Object.values(HERO_FATES), ...RAID_QUIPS, ...BURN_QUIPS, ...ADVICE, ...HOARD, ...DRAGON_HOARD,
  ...Object.values(COMMON).flat(), ...[RACES, TYPES].flatMap((m) => Object.values(m).flatMap((l) => Object.values(l).flat())),
  ...Object.values(LAIRS).flatMap((l) => [...l.names.map((n, i): [string, string] => [n, l.names_ru[i]]), ...l.woes.map((n, i): [string, string] => [n, l.woes_ru[i]])]),
];

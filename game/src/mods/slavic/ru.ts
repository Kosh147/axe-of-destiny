// The Russian of the Slavic tale: only what differs from the Northern saga. Keys are the English texts, both
// the tale's own and those of the screens that it says in other words.

import { landRussian } from '../lands';
import { SLAVIC_LANDS } from './lands';
import '../../content/quests';
import type { QuestDef } from '../../content/quests';
import { tableOf } from '../../core/mods';
import { unitEntries } from '../../i18n/ru/units';
import { EPITHETS, GIFTS, GODS, QUESTS_RU } from './ru.quests';
import { ENCOUNTERS, HERO_FATES, LAIRS, LORE, PLACE_BEGINNINGS, PLACE_ENDINGS, SAYINGS } from './texts';

/** Two lists side by side. */
const pairs = (en: string[], ru: string[]): Record<string, string> => {
  if (en.length !== ru.length) throw new Error(`${en.length} texts and ${ru.length} translations, from “${en[0]}”`);
  return Object.fromEntries(en.map((k, i) => [k, ru[i]]));
};

const LORE_RU: Record<keyof typeof LORE, { blurb: string; motto: string; lore: string }> = {
  aesir: {
    blurb: 'Перун, Даждьбог и богатыри. Воины, герои и чудесные вещи',
    motto: 'Мёртвые сраму не имут.',
    lore: 'Поляне, люди полей, живут на холмах над Днепром. Первый город заложили Кий с братьями, а на холме стоят боги: Перун с серебряной головой, Даждьбог, Стрибог и Хорс. Князья их пируют с дружиной и ничего для неё не жалеют: с дружиной добудешь золото, а золотом дружины не добудешь. За отвагу боги награждают героями, волкодлаками и оружием из былин. «Не посрамим земли, но ляжем костьми, — сказал князь Святослав, — мёртвые сраму не имут».',
  },
  vanir: {
    blurb: 'Мокошь, Ярило и Царица вил. Земледельцы, охотники и лучники',
    motto: 'Как аукнется, так и откликнется.',
    lore: 'Где кончается пашня, начинаются лесовики: леший, что в лесу вровень с соснами, а в траве не выше травы; вилы, собирательницы облаков и стрелки горных лугов; русалки на берёзах и дедушка за каждой печью. А над всеми Мокошь, мать сыра земля. Просят они немногого: поздоровайся с лесом, входя, оставь первый колос и не свисти. Кто это помнит, живёт хорошо и множится.',
  },
  jotnar: {
    blurb: 'Кощей, Морана и Баба-яга. Мёртвые, что жгут всё, чего не удержать',
    motto: 'Все дороги кончаются у наших ворот.',
    lore: 'За огненной рекой Смородиной лежит Навь, край мёртвых. Границу стережёт Баба-яга в избушке на курьих ножках, Морана каждую зиму шлёт туда гостей, а Кощей Бессмертный чахнет там над златом. Был год, летописец его запомнил, когда навьи ночами скакали по улицам Полоцка, а днём видны были только следы копыт; и люди умирали от язв. Похоронили их без почёта, а то и вовсе не хоронили. Теперь они хотят своих домов.',
  },
  dvergar: {
    blurb: 'Сварог, Каменная девка и Великий Полоз. Золото, ремесло и стены',
    motto: 'Наши палаты старше ваших берёз.',
    lore: 'Жила когда-то в северных лесах чудь белоглазая. А как пришла белая берёза, а за ней чужие люди, ушла чудь под землю и унесла с собой медь, золото и колокола. Сварог бросил им с неба клещи, Каменная девка отворяет им рудные жилы, Великий Полоз тянет за собой золото, как плащ. Мастера их набирают силу не спеша: кладами, ремеслом и каменными стенами, а что выкопали, того не отдают.',
  },
};

const TALE: Record<string, string> = {
  // ─── The game and its peoples ───
  'Slavic tale': 'Славянская быль',
  'Perun and Veles, Baba Yaga and Koschei: the gods, spirits and bogatyrs of the Slavs, with boats on the rivers and tribute gathered in the snow.':
    'Перун и Велес, Баба-яга и Кощей: боги, духи и богатыри славян, ладьи на реках и дань по первому снегу.',
  'Polyane': 'Поляне', 'gen:Polyane': 'полян', 'Lesoviki': 'Лесовики', 'gen:Lesoviki': 'лесовиков', 'Forest Folk': 'Лесовики', 'gen:Forest Folk': 'лесовиков',
  'Navi': 'Навь', 'gen:Navi': 'Нави', 'Chud': 'Чудь', 'gen:Chud': 'чуди',
  'Path of Men': 'Путь людей', 'Path of the Forest': 'Путь леса', 'Path of the Dead': 'Путь мёртвых', 'Path of the Mountain': 'Путь горы',
  'path of men': 'путь людей', 'path of the forest': 'путь леса', 'path of the dead': 'путь мёртвых', 'path of the mountain': 'путь горы',
  'Ratibor': 'Ратибор', 'Veleslava': 'Велеслава', 'Chernava': 'Чернава', 'Stoyan': 'Стоян',
  'Gridnitsa': 'Гридница', 'gridnitsa': 'гридница', 'A hall where the prince feasts his warriors: +3 militia.': 'Палата, где князь пирует с дружиной: +3 ополченца.',
  'Thunder-arrow': 'Громовая стрела',
  // ─── Said in other words ───
  'None of your warriors survived. May the Valkyries find them.': 'Никто из ваших воинов не выжил. Пусть их найдут птицы Ирия.',
  'Europe in 793: the same map every game': 'Европа 862 года: одна и та же карта',
  'Rune-stone site': 'Место старого идола',
  'A rune stone stands here, and nobody lives beside it. One swordsman or archer would put down his weapons and found a hamlet of 3 families.': 'Здесь стоит старый идол, а рядом никто не живёт. Один ратник или лучник сложит оружие и заложит хутор на 3 семьи.',
  // ─── Months ───
  ...pairs(['Prosinets', 'Sechen', 'Sukhiy', 'Berezozol', 'Traven', 'Izok', 'Cherven', 'Zarev', 'Ryuen', 'Listopad', 'Gruden', 'Studen'],
    ['Просинец', 'Сечень', 'Сухий', 'Березозол', 'Травень', 'Изок', 'Червень', 'Зарев', 'Рюен', 'Листопад', 'Грудень', 'Студень']),
  'January, when the sky grows light again after the dark': 'Январь: небо после тьмы снова проясняется',
  'February, the month of felling trees': 'Февраль: месяц рубки леса',
  'March, the dry month, when the felled wood dries': 'Март: сухой месяц, срубленный лес сохнет',
  'April, when ash is burned from the birches': 'Апрель: берёзы жгут на золу',
  'May, the month of grass': 'Май: месяц трав',
  'June, the month of the grasshopper': 'Июнь: изок значит кузнечик',
  'July, the red month, when the dye-worm is gathered': 'Июль: красный месяц, собирают червеца для краски',
  'August, the month of the glow in the sky': 'Август: месяц зарева',
  'September, when the stags roar': 'Сентябрь: ревут олени',
  'October, the fall of the leaves': 'Октябрь: падают листья',
  'November, when the mud freezes into clods': 'Ноябрь: грязь смерзается грудами',
  'December, the month of cold': 'Декабрь: месяц стужи',
  // ─── The unexplored map ───
  ...pairs(['Belovodye', 'Kitezh', 'Oponskoye', 'Zmeyevo', 'Tridevyatoye', 'Tridesyatoye', 'Zlatogradye', 'Medny Grad', 'Yagishna', 'Podsolnechnoye', 'Mangazeya', 'Lebedyn', 'Kostyanoye', 'Volshebny Bor'],
    ['Беловодье', 'Китеж', 'Опоньское', 'Змеево', 'Тридевятое', 'Тридесятое', 'Златоградье', 'Медный Град', 'Ягишна', 'Подсолнечное', 'Мангазея', 'Лебедин', 'Костяное', 'Волшебный Бор']),
  ...pairs(['Sea of Khvalyn', 'Sea of Buyan', 'Studyonoye More', 'Okiyan-more', 'Vodyanoy lives here', 'Sinye More', 'THRICE-NINE LANDS', 'Iriy', 'Isle of Buyan', 'Nobody came back', 'Land of the Dog-heads', 'Vyraj'],
    ['Хвалынское море', 'Буянское море', 'Студёное море', 'Окиян-море', 'Здесь живёт Водяной', 'Синее море', 'ТРИДЕВЯТЬ ЗЕМЕЛЬ', 'Ирий', 'Остров Буян', 'Никто не вернулся', 'Земля псоглавцев', 'Вырай']),
  ...pairs(['OKIYAN-MORE', 'Here be tales', 'The sun does not come here', 'Do not drink the water', 'Drawing of the lands', 'beyond the seventh sea', 'HERE BE ZMEYS', 'Siverko', 'Vstok', 'Poludennik', 'Zapadnik', 'Chudo-Yudo', 'The Whale-fish', 'The Sea Tsar', 'The Whirl', 'Rusalka', 'Svyatogor', 'Zmey Gorynych', 'The Oak of Lukomorye', 'The Grey Wolf', 'Likho One-Eye', 'Sadko'],
    ['ОКИЯН-МОРЕ', 'Здесь сказка сказывается', 'Солнце сюда не ходит', 'Воды не пить', 'Чертёж земель', 'за седьмым морем', 'ЗДЕСЬ ЗМЕИ', 'Сиверко', 'Всток', 'Полуденник', 'Западник', 'Чудо-юдо', 'Рыба-кит', 'Морской Царь', 'Пучина', 'Русалка', 'Святогор', 'Змей Горыныч', 'Дуб у Лукоморья', 'Серый Волк', 'Лихо Одноглазое', 'Садко']),
  // ─── The film ───
  'the tale begins': 'начинается сказ',
  'The tale is told over paintings of old Russia': 'Сказ ведётся поверх картин о старой Руси',
  'It is the year {n}. The strugs are tarred, the oars are new, and the gods are watching.': 'Идёт {n} год. Струги просмолены, вёсла новы, и боги смотрят.',
  'Beyond thrice-nine lands four chieftains dream the same dream: that guslars will sing of them for as long as the rivers run.':
    'За тридевять земель четырём вождям снится один сон: что гусляры будут петь о них, покуда текут реки.',
  'Then thunder rolls over the steppe. Perun has raised his axe against the Serpent, and looks for someone to stand beside him.':
    'И грянул гром над степью. Перун поднял топор на Змея и смотрит, кто станет рядом.',
  '{name} of the {people}, {path}, has taken a clod of earth in hand and sworn. “{motto}”': '{name} из рода {people:gen}, {path}, берёт в руку ком земли и клянётся. «{motto}»',
  'Raid, trade, build and bargain. Earn the favour of the gods, one task at a time, and you may yet be named the Chosen of the Gods.':
    'Ходите в набеги, торгуйте, стройте и договаривайтесь. Заслужите милость богов, дело за делом, и, быть может, вас назовут Избранником Богов.',

  // ─── Lairs, finds and meetings ───
  'The prince of the kurgan': 'Князь кургана', 'The eldest of the upyrs': 'Старший из упырей', 'Near him, wounds close as fast as they are made.': 'Рядом с ним раны затягиваются так же быстро, как появляются.', 'The old zmey': 'Старый Змей',
  'Kurgan': 'Курган', 'kurgan': 'курган', 'the dead of the kurgan': 'мертвецы кургана',
  'Upyrs’ graveyard': 'Погост упырей', 'upyrs’ graveyard': 'погост упырей', 'the upyrs': 'упыри',
  'Zmey’s lair': 'Логово Змея', 'zmey’s lair': 'логово Змея', 'the zmey': 'змей',
  'Navi on the road': 'Навьи в пути', 'Upyrs on the prowl': 'Упыри на охоте', 'A zmey abroad': 'Змей на воле',
  'The kurgan stands open ({name}). The dead are riding towards {place}, and their horses leave no tracks.': 'Курган раскрыт ({name}). Мертвецы скачут к поселению {place}, и кони их не оставляют следов.',
  'The graveyard is empty ({name}). The upyrs are making for {place}, and they walk only by night.': 'Погост опустел ({name}). Упыри идут к поселению {place}, и идут только ночами.',
  'The zmey has woken ({name}). Smoke drifts over the steppe towards {place}.': 'Змей проснулся ({name}). Дым тянется над степью к поселению {place}.',
  'Volot': 'Волот', 'Wandering navi': 'Бродячие навьи', 'The Vodyanoy’s catfish': 'Сом водяного',
  ...pairs(['Kurgan Sword', 'Grave-gold Temple-ring', 'Wolfskin Coat', 'Bow of the Old Princes', 'Navi’s Helm', 'Dead Man’s Hand', 'Ember-stone', 'Tear-grass',
    'Volot-feller', 'Sadko’s Coin', 'Karachun’s Icicle', 'Wind in a Knot', 'Thief’s Candle', 'Koschei’s Gold Ring', 'Zmey-call',
    'A young zmey comes down beside the caller and fights for you until the battle is over.'],
    ['Курганный меч', 'Височное кольцо из могилы', 'Волчья шуба', 'Лук старых князей', 'Навий шлем', 'Рука мертвеца', 'Камень-уголёк', 'Плакун-трава',
    'Гроза волотов', 'Монета Садко', 'Сосулька Карачуна', 'Ветер в узелке', 'Воровская свеча', 'Золотой перстень Кощея', 'Зов змеёныша',
    'Рядом с призвавшим спускается змеёныш и сражается за вас до конца битвы.']),
  'Zmey-scale Mail': 'Доспех из змеевой чешуи', 'Zmey-tooth Sword': 'Меч из змеева зуба',
  ...pairs(Object.values(ENCOUNTERS).map((e) => e.text), [
    'То, что казалось курганом с сосной на макушке, садится и чешет сосну.',
    'Поперёк тропы стоит медведь ростом с двух человек. За ним пещера, а пещера полна костей.',
    'В тумане слышны кони, но видны одни всадники, и мертвы они уже давно.',
    'Вода становится гладкой и тёмной. И под кораблём раскрывается пасть шириной с ворота амбара, с усами как канаты. Бежать некуда!',
  ]),

  // ─── Jokes ───
  'One feather on the sill, and here I am.': 'Пёрышко на окошке, а вот и я.', 'Look up.': 'Голову подними.', 'He never saw me.': 'Он меня и не видел.', 'Back to the clouds.': 'Назад, к облакам.', 'My feathers!': 'Мои пёрышки!',
  'He only looks sleepy.': 'Это он с виду сонный.', 'Do not run. He likes it when they run.': 'Не бегите. Он любит, когда бегут.', 'Good bear!': 'Хороший мишка!', 'No honey for you.': 'Мёда тебе не будет.', 'Now he is awake.': 'Вот теперь он проснулся.',
  '*stone grinds on stone*': '*камень скрежещет о камень*', '*crunch*': '*хрусть*', '*a pebble falls*': '*падает камешек*',
  ...pairs([
    'Perun is watching. Look busy.', 'And I was only asked to hold the horse.', 'For the land and for the pies!', 'Greetings to Koschei!', 'Fly to Iriy, falcon!',
    'Oh, mother of earth!', 'That was my good shirt!', 'Iriy can wait.', 'Morning is wiser than evening!', 'Now to the bath-house!',
    'Give the horse… to my brother…', 'So that is where the road went…',
    'Come down to us. It is only one step.', 'We have buried better men. Under better hills.', 'Into the seam with him!', 'Check his pockets.', 'Down! Down! Everyone down!',
    'Who whistled in my forest?', 'You left the path. That was a mistake.', 'Mind the anthill.', 'Mushrooms will grow well here.', 'Now he is quiet.', 'The forest answers.',
    'My moss!', 'I have been bitten by better wolves!', 'I was never here.',
    'Cold hands, warm welcome.', 'You are expected.', 'It does not hurt. Not for long.', 'One more at the table.', 'Now you are ours.', 'Lie down. Get up.',
    'I have died of worse.', 'That arm was not mine anyway.', 'Cockcrow! Cockcrow!',
    'AWOOO!', 'Is it full moon yet?', 'Hold my shirt. I shall want it back.', 'Chewy.', 'GRRR! TICKLES!',
    'Good evening.', 'You will not mind if I bite?', 'Just a sip.', 'A little salt would not hurt.', 'Not the aspen!', 'One more under the mound…',
    '*three heads hiss*', 'I take the left one! No, I do!', '*burp* *burp* *burp*', 'Foo, foo! I smell living men!', 'Who has been ploughing on my back?', 'Was that a gnat?',
    '*a whiskered mouth opens*', '*the water boils*',
    '*three small heads squeak*', '*squabbles over it*', '*squeak!*', 'From the top of the tree I saw you!', 'Hoo!', 'Hrrr!',
    'Who let the fire go out? Not I.', 'Are you warm, my dear?',
  ], [
    'Перун смотрит. Делай вид, что занят.', 'А меня только коня подержать просили.', 'За землю и за пироги!', 'Кощею привет!', 'Лети в Ирий, сокол!',
    'Мать сыра земля!', 'Хорошая была рубаха!', 'Ирий подождёт.', 'Утро вечера мудренее!', 'А теперь в баню!',
    'Коня… отдайте брату…', 'Так вот куда вела дорога…',
    'Спускайтесь к нам. Тут всего одна ступенька.', 'Мы хоронили и получше. И под горами получше.', 'В забой его!', 'Проверь карманы.', 'Вниз! Вниз! Все вниз!',
    'Кто свистел в моём лесу?', 'Вы сошли с тропы. Это вы зря.', 'Осторожно, муравейник.', 'Хорошо тут грибы пойдут.', 'Вот и притих.', 'Как аукнулось.',
    'Мой мох!', 'Меня и не такие волки кусали!', 'Меня тут и не было.',
    'Руки холодные, приём тёплый.', 'Вас ждут.', 'Это не больно. Недолго.', 'Ещё один к столу.', 'Теперь ты наш.', 'Ложись. Вставай.',
    'Умирал я и похуже.', 'Рука всё равно была чужая.', 'Петух! Петух поёт!',
    'У-У-У!', 'Уже полнолуние?', 'Подержи рубаху. Я вернусь.', 'Жестковат.', 'ГР-Р! ЩЕКОТНО!',
    'Добрый вечер.', 'Вы не против, если я укушу?', 'Только глоточек.', 'Посолить бы.', 'Только не осина!', 'Ещё один под курган…',
    '*шипят три головы*', 'Левый мой! Нет, мой!', '*ик* *ик* *ик*', 'Фу-фу, живым духом пахнет!', 'Кто пахал у меня на спине?', 'Это комар был?',
    '*раскрывается усатая пасть*', '*вода кипит*',
    '*пищат три головки*', '*дерутся за кусок*', '*писк!*', 'С верху древа тебя видел!', 'У-ух!', 'Хр-р-р!',
    'Кто дал огню погаснуть? Не я.', 'Тепло ли тебе, девица?',
  ]),
  ...pairs([
    '{who} falls. Swan-geese take note.', '{who} has gone over the Kalinov Bridge. There is no toll in that direction.', '{who} goes to Iriy. The birds make room.',
    '{who} lies down on moist mother earth.', '{who} has made a guslar very happy.', ...Object.values(HERO_FATES),
    'The domovoi threw a boot after you, and hit.', 'The smoke can be seen from Buyan. Perun raises an eyebrow.', 'Your warriors bake turnips in the embers.',
  ], [
    'Падает {who}. Гуси-лебеди берут на заметку.', 'По Калинову мосту уходит {who}. В ту сторону пошлины не берут.', 'В Ирий уходит {who}. Птицы подвигаются.',
    'На мать сыру землю ложится {who}.', 'Гусляр очень рад: падает {who}.',
    'За героем прилетает Жар-птица: {who}. В Ирии всегда весна.', 'Пускает корни {who}. Лет через сто выйдет славный дуб.',
    'Навь забирает своё: {who}. Его давали только на время.', 'Гора отворяется и затворяется: {who}. Внизу звонят колокола.',
    'Домовой бросил вслед сапогом и попал.', 'Дым виден с Буяна. Перун поднял бровь.', 'Ваши воины пекут в углях репу.',
  ]),
  ...pairs([
    'A guslar says: "Never tell Baba Yaga that you are not hungry."', 'A guslar says: "If the hut turns its back to you, ask again, and more politely."',
    'A guslar says: "A leshy never gets lost. If you meet one, it is you who are lost."', 'A guslar says: "The straight road is shorter. That is why the robber sits there."',
    'A guslar says: "Count the heads of a zmey before the fight, and again after it."',
  ], [
    'Гусляр говорит: «Никогда не говори Бабе-яге, что ты не голоден».', 'Гусляр говорит: «Если избушка стоит к тебе задом, попроси ещё раз, да повежливее».',
    'Гусляр говорит: «Леший не теряется. Если ты его встретил, потерялся ты».', 'Гусляр говорит: «Прямоезжая дорога короче. Оттого разбойник там и сидит».',
    'Гусляр говорит: «Сосчитай головы змея до боя и ещё раз после».',
  ]),
  ...pairs(SAYINGS, [
    'Мёртвые сраму не имут.', 'Как аукнется, так и откликнется.', 'Семь раз отмерь, один раз отрежь.',
    'Не хвали дня до вечера, а медвежьей шкуры — пока медведь жив.', 'На Перуна надейся, а сам не плошай.', 'Волка ноги кормят.',
    'Капля мёда поймает больше, чем бочка дёгтя.', 'Тише едешь — дальше будешь.', 'Кто с мечом придёт, того меч и встретит.', 'Старый друг лучше новых двух.',
    'Один в поле не воин.', 'Для милого дружка семь вёрст не околица.', 'Гром не грянет — мужик не посмотрит вверх.', 'Готовь сани летом, а телегу зимой.',
    'Гость в доме — бог в доме. Дня три.', 'Конь о четырёх ногах, и тот спотыкается.', 'Шила в мешке не утаишь.', 'Волков бояться — в лес не ходить.',
    'Два медведя в одной берлоге не живут.', 'Утро вечера мудренее.', 'Слово не воробей: вылетит — не поймаешь.', 'Княжья милость — роса на траве.',
    'Под лежачий камень вода не течёт.', 'Скоро сказка сказывается, да не скоро дело делается.',
  ]),
  ...pairs(LAIRS.wolves.names, ['Стая Белого Волка', 'Смородинские волки', 'Волки Тёмного Бора', 'Лунные пожиратели', 'Стая Старого Хромца', 'Голодные Сорок', 'Красные языки', 'Выводок волкодлака', 'Волки Волчьего Яра', 'Серые гости', 'Псы Мораны', 'Зимние бегуны']),
  ...pairs(LAIRS.wolves.woes.filter((w) => w.includes('two legs')), ['Их вожак в полнолуние ходит на двух ногах, и кое-кто узнаёт походку.']),
  ...pairs(LAIRS.barrow.names, ['Курган князя Чёрного', 'Чёрная Могила', 'Курган Семи Братьев', 'Холм Утопшей Невесты', 'Игорева могила', 'Тихий Курган', 'Курган Безымянного Хана', 'Могила колдуна', 'Курган на распутье', 'Аскольдова могила', 'Курган Каменной Бабы', 'Могила без имени']),
  ...pairs(LAIRS.barrow.woes, [
    'Мёртвый князь выезжает по ночам, а утром на крышах находят следы копыт.', 'В середине зимы на кургане горят огни; кто пошёл посмотреть, того утром находят замёрзшим.',
    'Похоронили его с золотом и конём, и не отдаст он ни того, ни другого.', 'По мёртвым не справили тризны, и теперь они приходят справить её сами.',
  ]),
  ...pairs(LAIRS.trollDen.names, ['Погост в Глухой Лощине', 'Осиновый лес', 'Старая чумная яма', 'Пустырь Горшечника', 'Сожжённая деревня', 'Мельников погреб', 'Кривой овин', 'Могилы у болота', 'Роща Повешенного', 'Пустой хутор', 'Красный овраг', 'Дом вдовы Милы']),
  ...pairs(LAIRS.trollDen.woes, [
    'Кто-то стучит в ставни и зовёт людей по имени. Откликаться лучше на третий раз, не раньше.', 'Коровы доятся кровью, а деревенские парни стали очень бледны.',
    'Трижды могильщик забивал осиновый кол и трижды находил могилу раскрытой.', 'Упыри приходят на свадьбы. Тихо сидят на краю стола, и никто не знает, чьи это гости.',
  ]),
  ...pairs(LAIRS.wyrm.names, ['Двоюродный брат Горыныча', 'Змей Сорочинской горы', 'Гнездо Тугарина', 'Шестиглавый', 'Огненный Змей', 'Старый Змей с Валов']),
  ...pairs([LAIRS.wyrm.woes[0], LAIRS.wyrm.woes[2]], [
    'Он требует по девице в год и обижается, когда ему подсовывают замену.', 'По ночам он летает к вдовам огненным шаром и спускается в трубу в облике мужа.',
  ]),
};

/** Places in Cyrillic: a Russian map of the Slavs with Latin names would look strange. */
const PLACES: Record<string, string> = {
  ...Object.fromEntries(Object.entries(PLACE_BEGINNINGS).flatMap(([a, x]) => Object.entries(PLACE_ENDINGS).map(([b, y]) => [a + b, x + y]))),
  ...pairs(['Ohrid', 'Preslav', 'Zobor', 'Nin', 'Sazava', 'Korsun', 'Athos', 'Rila', 'Mesembria', 'Patleina', 'Bachkovo', 'Studion'],
    ['Охрид', 'Преслав', 'Зобор', 'Нин', 'Сазава', 'Корсунь', 'Афон', 'Рила', 'Месемврия', 'Патлейна', 'Бачково', 'Студион']),
  'Ladoga': 'Ладога', 'Dubrovnik': 'Дубровник', 'Lukomorye': 'Лукоморье', 'Zavolochye': 'Заволочье', 'Novgorod': 'Новгород', 'Kyiv': 'Киев', 'Tsargrad': 'Царьград',
  'Arkona': 'Аркона', 'Izborsk': 'Изборск', 'Lyubech': 'Любеч', 'Nitra': 'Нитра', 'Smolensk': 'Смоленск', 'Polotsk': 'Полоцк', 'Rostov': 'Ростов',
  'Chernigov': 'Чернигов', 'Murom': 'Муром', 'Pskov': 'Псков', 'Beloozero': 'Белоозеро', 'Praha': 'Прага', 'Kraków': 'Краков', 'Gniezno': 'Гнезно', 'Vineta': 'Винета',
  'Pliska': 'Плиска', 'Serdica': 'Сердика', 'Sirmium': 'Сирмий', 'Solun': 'Солунь', 'Sarkel': 'Саркел', 'Drach': 'Драч', 'Kola': 'Кола',
  'Lindisfarne': 'Линдисфарн', 'Iona': 'Айона', 'Jarrow': 'Джарроу', 'Clonmacnoise': 'Клонмакнойс', 'Skellig': 'Скеллиг', 'Mont-Saint-Michel': 'Мон-Сен-Мишель',
  'Noirmoutier': 'Нуармутье', 'Saint Gall': 'Санкт-Галлен', 'Monte Cassino': 'Монте-Кассино', 'Áth Cliath': 'Дублин', 'Bjorko': 'Бьёркё', 'Hafrsfjord': 'Хаврсфьорд',
  'Hedeby': 'Хедебю', 'Ribe': 'Рибе', 'Lejre': 'Лейре', 'Kaupang': 'Каупанг', 'Lade': 'Ладе', 'Avaldsnes': 'Авальдснес', 'Lund': 'Лунд', 'Visby': 'Висбю', 'Borg': 'Борг',
  'Truso': 'Трусо', 'Grobin': 'Гробиня', 'Åbo': 'Або', 'Kainuu': 'Кайнуу', 'Hålogaland': 'Халогаланд', 'Uppsala': 'Уппсала', 'Gautaland': 'Гауталанд', 'Hlaðir': 'Хладир',
  'Jorvik': 'Йорвик', 'Lundenwic': 'Лунденвик', 'Wintanceaster': 'Винчестер', 'Cantwaraburh': 'Кентербери', 'Tamworth': 'Тамворт', 'Dunadd': 'Дунадд', 'Alt Clut': 'Алклуд',
  'Chester': 'Честер', 'Exeter': 'Эксетер', 'Gipeswic': 'Ипсвич', 'Birsay': 'Бирсей', 'Scone': 'Скун', 'Armagh': 'Арма', 'Cashel': 'Кашел', 'Corcach': 'Корк', 'Luimneach': 'Лимерик',
  'Paris': 'Париж', 'Kesargrad': 'Кесарьград', 'Rouen': 'Руан', 'Quentovic': 'Квентовик', 'Dorestad': 'Дорестад', 'Cologne': 'Кёльн', 'Mainz': 'Майнц', 'Reims': 'Реймс',
  'Orléans': 'Орлеан', 'Tours': 'Тур', 'Nantes': 'Нант', 'Bordeaux': 'Бордо', 'Toulouse': 'Тулуза', 'Narbonne': 'Нарбонна', 'Arles': 'Арль', 'Marseille': 'Марсель', 'Lyon': 'Лион',
  'Strasbourg': 'Страсбург', 'Rezno': 'Резно', 'Salzburg': 'Зальцбург', 'Magdeburg': 'Магдебург', 'Hamburg': 'Гамбург', 'Bremen': 'Бремен', 'Paderborn': 'Падерборн',
  'Córdoba': 'Кордова', 'Toledo': 'Толедо', 'Ishbiliya': 'Севилья', 'Al-Ushbuna': 'Лиссабон', 'Saraqusta': 'Сарагоса', 'Valencia': 'Валенсия', 'Oviedo': 'Овьедо',
  'Barcelona': 'Барселона', 'Mérida': 'Мерида', 'Pamplona': 'Памплона', 'Santiago': 'Сантьяго', 'Mayurqa': 'Майорка', 'Rome': 'Рим', 'Pavia': 'Павия', 'Venice': 'Венеция',
  'Ravenna': 'Равенна', 'Naples': 'Неаполь', 'Spoleto': 'Сполето', 'Bari': 'Бари', 'Palermo': 'Палермо', 'Syracuse': 'Сиракузы', 'Cagliari': 'Кальяри', 'Genoa': 'Генуя',
  'Aléria': 'Алерия', 'Atina': 'Афины', 'Spalato': 'Сплит', 'Nicaea': 'Никея', 'Smyrna': 'Смирна', 'Ancyra': 'Анкира', 'Trebizond': 'Трапезунд', 'Sinope': 'Синоп',
  'Attaleia': 'Атталия', 'Iconium': 'Иконий', 'Caesarea': 'Кесария', 'Gortyn': 'Гортина', 'Constantia': 'Констанция', 'Vidobona': 'Видобона', 'The Avar Ring': 'Аварский хринг',
  'Kairouan': 'Кайруан', 'Sebta': 'Сеута', 'Tahert': 'Тахерт', 'Tunis': 'Тунис',
};

export function slavicRussian(): Record<string, string> {
  const d: Record<string, string> = {
    ...landRussian(SLAVIC_LANDS),
    ...PLACES, ...GODS, ...EPITHETS, ...GIFTS, ...TALE,
    ...unitEntries('slavic', {
      hero: ['богатырь', 'богатыря', 'богатырей', 'богатыри'],
      elfLord: ['леший', 'лешего', 'леших', 'лешие'],
      jotun: ['бессмертный витязь', 'бессмертного витязя', 'бессмертных витязей', 'бессмертные витязи'],
      thane: ['чудской мастер', 'чудского мастера', 'чудских мастеров', 'чудские мастера'],
      wizard: ['волхв', 'волхва', 'волхвов', 'волхвы'],
      maiden: ['поленица', 'поленицы', 'полениц', 'поленицы'],
      healer: ['знахарка', 'знахарки', 'знахарок', 'знахарки'],
      berserker: ['волкодлак', 'волкодлака', 'волкодлаков', 'волкодлаки'],
      elfArcher: ['лучник вил', 'лучника вил', 'лучников вил', 'лучники вил'],
      troll: ['упырь', 'упыря', 'упырей', 'упыри'],
      dwarf: ['чудской рудокоп', 'чудского рудокопа', 'чудских рудокопов', 'чудские рудокопы'],
      valkyrie: ['ясный сокол', 'ясного сокола', 'ясных соколов', 'ясные соколы'],
      boarRider: ['наездник на медведе', 'наездника на медведе', 'наездников на медведях', 'наездники на медведях'],
      stoneGuard: ['каменный богатырь', 'каменного богатыря', 'каменных богатырей', 'каменные богатыри'],
      drake: ['змеёныш', 'змеёныша', 'змеёнышей', 'змеёныши'],
      skeleton: ['мертвяк', 'мертвяка', 'мертвяков', 'мертвяки'],
      ogre: ['див', 'дива', 'дивов', 'дивы'],
      fireGiant: ['огненный волот', 'огненного волота', 'огненных волотов', 'огненные волоты'],
      frostGiant: ['морозный волот', 'морозного волота', 'морозных волотов', 'морозные волоты'],
      seaWizard: ['водный волхв', 'водного волхва', 'водных волхвов', 'водные волхвы'],
      windWizard: ['ветряной волхв', 'ветряного волхва', 'ветряных волхвов', 'ветряные волхвы'],
      fireWizard: ['огненный волхв', 'огненного волхва', 'огненных волхвов', 'огненные волхвы'],
      necromancer: ['могильный волхв', 'могильного волхва', 'могильных волхвов', 'могильные волхвы'],
      housecarl: ['дружинник', 'дружинника', 'дружинников', 'дружинники'],
      knight: ['витязь', 'витязя', 'витязей', 'витязи'],
      draugr: ['навий', 'навия', 'навиев', 'навии'],
      wyrm: ['змей', 'змея', 'змеев', 'змеи'],
      giant: ['волот', 'волота', 'волотов', 'волоты'],
      kraken: ['великий сом', 'великого сома', 'великих сомов', 'великие сомы'],
    }, { hero: 'Бог.', elfLord: 'Леш.', jotun: 'Бес.', thane: 'Маст.' }),
  };
  for (const [path, ru] of Object.entries(LORE_RU) as [keyof typeof LORE, (typeof LORE_RU)['aesir']][])
    for (const k of ['blurb', 'motto', 'lore'] as const) d[LORE[path][k]] = ru[k];
  for (const q of tableOf<QuestDef[]>('quests', 'slavic')) {
    const ru = QUESTS_RU[q.id];
    if (!ru) continue; // the tests tell
    [d[q.title], d[q.text]] = ru;
    d[`${q.god} ${q.epithet}`] = `${GODS[q.god]} ${EPITHETS[q.epithet]}`;
  }
  return d;
}

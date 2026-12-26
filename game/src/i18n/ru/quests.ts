// The gods and their quests in Russian.

import '../../content/quests';
import type { QuestDef } from '../../content/quests';
import { tableOf } from '../../core/mods';

export const GODS: Record<string, string> = {
  'Mímir': 'Мимир',
  'Odin': 'Один', 'Thor': 'Тор', 'Frigg': 'Фригг', 'Tyr': 'Тюр', 'Loki': 'Локи', 'Freyr': 'Фрейр', 'Freya': 'Фрейя',
  'Njörd': 'Ньёрд', 'Heimdall': 'Хеймдалль', 'Bragi': 'Браги', 'Forseti': 'Форсети', 'Hermod': 'Хермод', 'Idunn': 'Идунн',
  'Ullr': 'Улль', 'Vidar': 'Видар', 'Váli': 'Вали', 'Magni': 'Магни', 'Nanna': 'Нанна', 'Gróa': 'Гроа', 'Thjalfi': 'Тьяльви',
  'Ratatosk': 'Рататоск', 'Völund': 'Вёлунд', 'Gersemi': 'Герсеми', 'Fjölnir': 'Фьёльнир', 'Kvasir': 'Квасир',
  'Skírnir': 'Скирнир', 'Sjöfn': 'Сьёвн', 'Byggvir': 'Бюггвир', 'Heid': 'Хейд', 'Gullveig': 'Гулльвейг', 'Jörd': 'Йорд',
  'Ægir': 'Эгир', 'Skadi': 'Скади', 'Suttung': 'Суттунг', 'Hrungnir': 'Хрунгнир', 'Angrboda': 'Ангрбода', 'Thrym': 'Трюм',
  'Hyrrokkin': 'Хюрроккин', 'Skrýmir': 'Скрюмир', 'Thiazi': 'Тьяцци', 'Geirröd': 'Гейррёд', 'Hel': 'Хель', 'Fenrir': 'Фенрир',
  'Jörmungand': 'Ёрмунганд', 'Surt': 'Сурт', 'Gerd': 'Герд', 'Fjalar': 'Фьялар', 'Galar': 'Галар', 'Alvíss': 'Альвис',
  'Sindri': 'Синдри', 'Brokkr': 'Брокк', 'Nýi': 'Нюи', 'Dvalin': 'Двалин', 'Eitri': 'Эйтри', 'The Sons of Ivaldi': 'Сыновья Ивальди',
  'Durin': 'Дурин', 'Regin': 'Регин', 'Fáfnir': 'Фафнир', 'Andvari': 'Андвари', 'Mótsognir': 'Мотсогнир', 'Hreidmar': 'Хрейдмар',
  'Höd': 'Хёд', 'Gná': 'Гна', 'Gefjon': 'Гефьон', 'Hnoss': 'Хносс', 'Garm': 'Гарм', 'Útgarda-Loki': 'Утгарда-Локи', 'Gymir': 'Гюмир',
};

const EPITHETS: Record<string, string> = {
  'the Snow-shoe Huntress': 'Лыжница-охотница', 'Mistress of Seidr': 'Хозяйка сейда', 'Father of Gerd': 'Отец Герд',
  'Keeper of the Well': 'Хранитель источника', 'the Mead-thief': 'Похититель мёда', 'the Wanderer': 'Странник',
  'the Spear-bearer': 'Копьеносец', 'Lady of the Brisingamen': 'Владычица Брисингамена',
  'the Smith': 'Кузнец', 'the Gossip of the Tree': 'Сплетник Древа', 'the Swift Runner': 'Быстроногий', 'the Seeress': 'Провидица',
  'the Faithful': 'Верная', 'Son of Thor': 'Сын Тора', 'the Avenger': 'Мститель', 'the Silent': 'Молчаливый', 'the Bowman': 'Лучник',
  'the Watchman': 'Страж', 'the Skald': 'Скальд', 'the Lawgiver': 'Законник', 'Keeper of Apples': 'Хранительница яблок',
  'the Bold': 'Смелый', 'the Sea-brewer': 'Морской пивовар', 'the Sly One': 'Хитрец', 'the One-handed': 'Однорукий',
  'the Thunderer': 'Громовержец', 'Queen of Asgard': 'Царица Асгарда', 'the All-father': 'Всеотец', 'the Treasure': 'Сокровище',
  'Son of Freyr': 'Сын Фрейра', 'the Wise': 'Мудрый', 'Lady of the Vanir': 'Владычица ванов', 'the Huntress': 'Охотница',
  'the Bright': 'Светлый', 'Lord of Harvests': 'Владыка урожаев', 'the Kindly': 'Добрая', 'of the Barley': 'Ячменный',
  'the Völva': 'Вёльва', 'Gold-thirst': 'Жажда золота', 'the Radiant': 'Сияющая', 'Lord of Ships': 'Владыка кораблей',
  'Keeper of the Mead': 'Хранитель мёда', 'the Blind': 'Слепой', 'Stone-heart': 'Каменное сердце', 'Mother of Wolves': 'Мать волков',
  'Lord of Thursar': 'Владыка турсов', 'the Careful': 'Осторожный', 'Fire-wrinkled': 'Сморщенная огнём', 'the Vast': 'Громадный',
  'the Eagle': 'Орёл', 'the Grasping': 'Алчный', 'Half-dead': 'Полумёртвая', 'the Bound Wolf': 'Скованный волк',
  'the World Serpent': 'Мировой змей', 'the Black': 'Чёрный', 'the Deceiver': 'Обманщик', 'the Singer': 'Певец', 'All-wise': 'Всеведущий',
  'the Spark': 'Искра', 'the Bellows-man': 'Мехоносец', 'Lord of Elves': 'Владыка альвов', 'the Sleeper': 'Спящий',
  'Makers of Treasures': 'Творцы сокровищ', 'the Second': 'Второй', 'the Foster-father': 'Воспитатель', 'the Wyrm': 'Змей',
  'First of the Dwarves': 'Первый из гномов',
};

const TITLES: Record<string, string> = {
  'Weregild for Thiazi': 'Вира за Тьяцци', 'The Craft of Seidr': 'Искусство сейда', 'The Bride-price': 'Выкуп за невесту',
  'The Head in the Well': 'Голова в источнике', 'Weregild of Mead': 'Вира мёдом', 'The Wager of Wisdom': 'Спор о мудрости',
  'The Price of Gungnir': 'Цена Гунгнира', 'Four Nights for a Necklace': 'Четыре ночи за ожерелье',
  'A Bride for the Forge': 'Невеста для кузни',
  'Tales from the Branches': 'Вести с ветвей',
  'Fleet of Foot': 'Быстрые ноги',
  'Silver for the Spae-wife': 'Серебро для вещуньи',
  'Hearths to Guard': 'Очаги под защитой',
  'The Strength of Sons': 'Сила сыновей',
  'Born for Vengeance': 'Рождённый для мести',
  'The Silent Hall': 'Безмолвный чертог',
  'Fire on the Snow': 'Огонь на снегу',
  "Eyes Like the Watchman's": 'Глаза как у Стража',
  'A Host Worth Singing Of': 'Войско, достойное песни',
  'The Price of Peace': 'Цена мира',
  'Many Mouths to Feed': 'Много ртов',
  'The Road to Hel': 'Дорога к Хель',
  'A Feast for the Sea': 'Пир для моря',
  'Pull Down a Rival': 'Сбросить соперника',
  'Oath and Sacrifice': 'Клятва и жертва',
  'Thunder Over Midgard': 'Гром над Мидгардом',
  "The Queen's Foresight": 'Прозорливость царицы',
  'The Last Oath': 'Последняя клятва',
  'A Gift of Silver': 'Дар серебра',
  'New Fields': 'Новые поля',
  'Questions Without End': 'Вопросы без конца',
  'Fruitful Forests': 'Плодородные леса',
  'Tracks in the Snow': 'Следы на снегу',
  'The Hunt on Skis': 'Охота на лыжах',
  'The Wooing': 'Сватовство',
  'The Elf-home': 'Дом альвов',
  'A Full Storehouse': 'Полная кладовая',
  'Barley and Bread': 'Ячмень и хлеб',
  'Orchards Abroad': 'Сады на чужбине',
  'Seidr': 'Сейд',
  'Thrice Burned': 'Трижды сожжённая',
  "The Giant's Bride": 'Невеста великанов',
  'Treasures of Asgard': 'Сокровища Асгарда',
  'Noatun': 'Ноатун',
  'Fire and Ash': 'Огонь и пепел',
  'Blind Strength': 'Слепая сила',
  'A Heart of Stone': 'Каменное сердце',
  'A Brood of Monsters': 'Выводок чудовищ',
  'The Stolen Hammer': 'Украденный молот',
  'The Cursed Hoard': 'Проклятый клад',
  'Launching the Pyre': 'Спуск погребальной ладьи',
  'Troll-halls': 'Чертоги троллей',
  'Wings of Flame': 'Огненные крылья',
  'The Blood-price': 'Вира',
  'Shape-changer': 'Оборотень',
  'Guests for Eljudnir': 'Гости для Эльвиднира',
  'The Ride to Hel': 'Скачка к Хель',
  'The Fetter Breaks': 'Оковы рвутся',
  'The Coils Tighten': 'Кольца сжимаются',
  'Ragnarök': 'Рагнарёк',
  'Gold for the Deep': 'Золото для глубин',
  'Plunder for the Forge': 'Добыча для кузни',
  'Names of Things': 'Имена вещей',
  'Masterwork': 'Шедевр',
  'The Wager': 'Спор',
  'Deep Roots': 'Глубокие корни',
  'Halls under the Mountain': 'Чертоги под горой',
  'A Bow That Never Misses': 'Лук, что не знает промаха',
  'Apples of Youth': 'Яблоки молодости',
  'Golden Hair': 'Золотые волосы',
  'Shaping Men from Earth': 'Люди из земли',
  "The Dragon's Bane": 'Погибель дракона',
  'Gold Under Scales': 'Золото под чешуёй',
  'Gleipnir': 'Глейпнир',
  "The Hammer's Forging": 'Ковка молота',
  'The Hoard Beneath the World': 'Клад под миром',
};

const TEXTS: Record<string, string> = {
  'The giantess came down from the mountains in mail to avenge her father, and took a husband of the gods instead. She still loves the hunt more than the hall: clear two monster lairs, and two trolls of her hunt will run with your warriors.':
    'Великанша спустилась с гор в кольчуге, чтобы отомстить за отца, а взяла вместо этого мужа из богов. Охоту она по-прежнему любит больше чертога: очистите два логова чудовищ, и два тролля из её охоты побегут рядом с вашими воинами.',
  'It was Freya of the Vanir who first taught seidr to the Aesir, and Odin himself sat at her feet to learn it. She teaches only those whose halls are rich: hold 1,200 gold, and she will send you a wizard who walks on the waves, and teach others of your people.':
    'Это Фрейя из ванов первой научила асов сейду, и сам Один сидел у её ног, постигая его. Учит она лишь тех, чьи чертоги богаты: соберите 1200 золота, и она пришлёт вам колдуна, что ходит по волнам, и обучит других из вашего народа.',
  'Freyr gave away his own sword to win Gerd, daughter of the sea-giant Gymir, and the giant has respected the Vanir ever since. He respects strength above all: win six battles, and one of his frost-bearded kin will walk behind your banner, with a troll to carry his axe.':
    'Фрейр отдал собственный меч, чтобы добыть Герд, дочь морского великана Гюмира, и с тех пор великан уважает ванов. Превыше всего он чтит силу: выиграйте шесть битв, и один из его заиндевелых родичей пойдёт за вашим знаменем, а тролль понесёт его топор.',
  "The Vanir cut off Mímir's head when the hostage-peace soured, and Odin kept it alive with herbs and charms. From his well beneath the world-tree the head still whispers wisdom. Know half the world, and he will teach a wizard of your people.":
    'Ваны отрубили Мимиру голову, когда мир заложников расстроился, и Один сохранил её живой травами и заговорами. Из источника под Мировым древом голова всё ещё шепчет мудрость. Познайте полмира, и он обучит чародея вашего народа.',
  'The dwarves Fjalar and Galar drowned the giant Gilling and paid for it with the Mead of Poetry, which Suttung hid in his mountain. Fjalar has never forgiven the giants that bargain. Burn three settlements for him, and he will send you three axemen of his own kin, who can keep a secret.':
    'Гномы Фьялар и Галар утопили великана Гиллинга и заплатили за это мёдом поэзии, который Суттунг спрятал в своей горе. Фьялар так и не простил великанам этой сделки. Сожгите для него три поселения, и он пришлёт трёх секироносцев из своей родни, умеющих хранить тайны.',
  'The All-father of the Aesir comes among giants in a wide hat, calling himself Gagnrad, and stakes his head on riddles. Beat his riddles with deeds: sack five settlements, and he will leave one of his secrets behind with a wizard of your kin.':
    'Всеотец асов приходит к великанам в широкополой шляпе, называя себя Гагнрадом, и ставит голову на загадки. Ответьте на его загадки делами: разорите пять поселений, и он оставит одну из своих тайн чародею вашего рода.',
  "Odin's spear Gungnir came from the forge of the sons of Ivaldi, and his ring Draupnir from Brokkr's. The All-father pays for craft with glory: win six battles under his eye, and he will send three berserkers of his own, to guard the forge.":
    'Копьё Одина Гунгнир вышло из кузни сыновей Ивальди, а кольцо Драупнир из кузни Брокка. Всеотец платит за мастерство славой: выиграйте шесть битв у него на глазах, и он пришлёт трёх своих берсерков стеречь кузню.',
  'Four dwarf smiths forged the Brisingamen, and Freya of the Vanir paid their price to wear it. She has not forgotten the smoke of their forge. Hold four artefacts of dwarf-craft, and she will send a wizard who knows the fire-craft.':
    'Четыре гнома-кузнеца выковали Брисингамен, и Фрейя из ванов заплатила их цену, чтобы его носить. Дым их кузни она не забыла. Владейте четырьмя артефактами гномьей работы, и она пришлёт чародея, знающего искусство огня.',
  'Völund has hammered alone in his smoke-black forge since the swan-maiden flew from him. Send him a daughter of your house to keep his hearth, and he will send back a blade fit for a chieftain.':
    'Вёлунд стучит молотом один в своей закопчённой кузне с тех пор, как от него улетела дева-лебедь. Пошлите ему дочь вашего дома хранить его очаг, и он пришлёт клинок, достойный вождя.',
  'The squirrel who runs the length of Yggdrasil carries insults between eagle and serpent. He will trade you secrets of the world, if first you show him you know something of it yourself.':
    'Белка, что бегает по стволу Иггдрасиля, носит брань между орлом и змеем. Она поделится тайнами мира, если сперва вы покажете, что и сами кое-что о нём знаете.',
  'Thor’s servant outran thought itself in the hall of Utgard. He respects those who strike quickly and are gone before the alarm is raised. Raid twice, and his kin will run with you.':
    'Слуга Тора обогнал саму мысль в чертоге Утгарда. Он уважает тех, кто бьёт быстро и исчезает до того, как поднимут тревогу. Совершите два набега, и его родня побежит с вами.',
  'Gróa sang charms over Thor’s wounded head. Her songs are not free. Lay silver on her stone, and a champion who has heard her prophecy will seek your hall.':
    'Гроа пела заговоры над раненой головой Тора. Её песни не даются даром. Положите серебро на её камень, и герой, слышавший её пророчество, придёт в ваши палаты.',
  'Nanna followed Baldr onto the pyre rather than live without him. She loves those who keep faith with their people. Rule three settlements, and she will weave you mail.':
    'Нанна взошла за Бальдром на костёр, лишь бы не жить без него. Она любит тех, кто верен своему народу. Владейте тремя поселениями, и она сплетёт вам кольчугу.',
  'At three nights old Magni lifted the giant’s leg from his father’s throat. Show him your own strength: win four battles.':
    'Трёх ночей от роду Магни снял ногу великана с горла своего отца. Покажите ему свою силу: выиграйте четыре битвы.',
  'Váli was born to avenge Baldr and grew to manhood in a single day. The wild places hold monsters that have killed your people. Clear one lair.':
    'Вали родился, чтобы отомстить за Бальдра, и возмужал за один день. В диких местах живут чудовища, убивавшие ваших людей. Очистите одно логово.',
  'Vidar speaks to no one until the day he avenges his father. Found two new colonies on empty land, and the bear-shirted warriors who serve him in silence will answer your call.':
    'Видар ни с кем не говорит до дня, когда отомстит за отца. Основайте два новых поселения на пустой земле, и воины в медвежьих рубахах, молча служащие ему, откликнутся на ваш зов.',
  'Ullr hunts on bone skis and never misses. He asks for smoke on the horizon: burn two settlements to the ground.':
    'Улль охотится на костяных лыжах и никогда не промахивается. Он просит дыма на горизонте: сожгите дотла два поселения.',
  'Heimdall hears the grass grow and sees a hundred leagues by night. Let your ships see a quarter of the world, and he will gift you a blade from Bifröst’s gate.':
    'Хеймдалль слышит, как растёт трава, и видит ночью на сотню лиг. Пусть ваши корабли увидят четверть мира, и он подарит вам клинок от врат Биврёста.',
  'Bragi has runes carved on his tongue. No song is made of small bands. Gather sixteen warriors under your banner.':
    'У Браги на языке вырезаны руны. О малых отрядах песен не слагают. Соберите под своим знаменем шестнадцать воинов.',
  'In Glitnir’s silver hall Forseti settles every quarrel. Peace needs a full treasury: hold 600 gold at once.':
    'В серебряном чертоге Глитнир Форсети разрешает любой спор. Миру нужна полная казна: имейте сразу 600 золота.',
  'Idunn came to Asgard from the elves, and her apples keep the gods from growing old. She wants to see the young flourish in Midgard too: rule over 100 families.':
    'Идунн пришла в Асгард от альвов, и её яблоки не дают богам стареть. Она хочет, чтобы и в Мидгарде цвела молодость: правьте сотней семей.',
  'Hermod rode nine nights through darkness to bargain with Hel herself. He favours the bold who take what they want: sack three settlements.':
    'Хермод девять ночей скакал во тьме, чтобы торговаться с самой Хель. Он благоволит смелым, что берут своё: разорите три поселения.',
  'Ægir brews ale for the gods in a kettle a mile deep. His feasts are for great lords: rule seven settlements, and he will lend you a ship that rides the clouds.':
    'Эгир варит пиво для богов в котле глубиной в милю. Его пиры для великих владык: владейте семью поселениями, и он одолжит вам корабль, что ходит по облакам.',
  'Loki loves nothing like a great one brought low. Take, sack or burn the capital of a rival chieftain, or three of their lesser settlements.':
    'Локи ничто так не любит, как падение великих. Захватите, разорите или сожгите столицу вождя-соперника или три поселения поменьше.',
  'Tyr gave his hand to the wolf’s jaws to bind Fenrir. War is his worship: win ten battles in his name.':
    'Тюр отдал руку в волчью пасть, чтобы сковать Фенрира. Война — его молитва: выиграйте десять битв во имя его.',
  'Thor guards the world of men against the giants. Raise an army fit to stand beside him: twenty warriors.':
    'Тор охраняет мир людей от великанов. Соберите войско, достойное встать рядом с ним: двадцать воинов.',
  'Frigg knows every fate and speaks none of them. She watches over hearth and kin: rule 200 families.':
    'Фригг знает все судьбы и ни одной не открывает. Она бережёт очаг и род: правьте двумястами семьями.',
  'Odin gave an eye for wisdom and hung nine nights on the windswept tree. Now he seeks one mortal to stand for the gods at the world’s end. Hold five god-given artefacts at once, and be that one.':
    'Один отдал глаз за мудрость и девять ночей висел на продуваемом ветрами древе. Теперь он ищет смертного, что встанет за богов в конце мира. Владейте сразу пятью дарами богов и станьте им.',
  'Freya’s daughter is so lovely that men name their dearest things after her. Lay 80 gold in the grove as a gift.':
    'Дочь Фрейи так прекрасна, что люди называют её именем самые дорогие вещи. Положите в роще 80 золота в дар.',
  'Fjölnir was a king of good harvests. Found a colony on empty land.':
    'Фьёльнир был королём добрых урожаев. Основайте поселение на пустой земле.',
  'Kvasir was made from the spittle of two peoples at a peace-feast, and no question could stump him. Learn the shape of the world around you.':
    'Квасира сотворили из слюны двух народов на мирном пиру, и ни один вопрос не мог поставить его в тупик. Узнайте, каков мир вокруг вас.',
  'Freya rides a boar with golden bristles through the woods. Rule 50 families and she will bless your forests.':
    'Фрейя скачет по лесам на вепре с золотой щетиной. Правьте пятьюдесятью семьями, и она благословит ваши леса.',
  'Ullr hunts on skis and shoots further than any god, and the Vanir pray to him before a long winter. Hold three settlements to shelter his hunters.':
    'Улль охотится на лыжах и стреляет дальше всех богов, и ваны молятся ему перед долгой зимой. Владейте тремя поселениями, чтобы дать приют его охотникам.',
  'Skadi came down from the mountains to avenge her father and married the god of the sea, though she never loved the shore. Hunt down two monster lairs.':
    'Скади спустилась с гор отомстить за отца и вышла замуж за бога моря, хотя так и не полюбила берег. Выследите два логова чудовищ.',
  'Skírnir rode through the flickering fire to win a giant’s daughter for his lord. Send a daughter of your house to marry where it will make peace.':
    'Скирнир проскакал сквозь мерцающий огонь, чтобы добыть своему господину дочь великана. Отдайте дочь вашего дома замуж туда, где это принесёт мир.',
  'Freyr was given Alfheim, the home of the light elves, as a tooth-gift. Rule seven settlements, and the elves will march for you, and Skíðblaðnir, the ship that sails the sky, will carry your army.':
    'Фрейру подарили на первый зуб Альвхейм, дом светлых альвов. Владейте семью поселениями, и альвы пойдут за вас, а Скидбладнир, корабль, что плывёт по небу, понесёт ваше войско.',
  'Sjöfn turns hearts toward love and households toward plenty. Gather 800 gold, and she will see your people want for nothing.':
    'Сьёвн обращает сердца к любви, а дома к достатку. Соберите 800 золота, и она позаботится, чтобы ваш народ ни в чём не нуждался.',
  'Freyr’s little servant brews and bakes, and boasts of it loudly. Rule 160 families to eat his bread.':
    'Маленький слуга Фрейра варит пиво и печёт хлеб и громко этим хвастает. Правьте 160 семьями, чтобы было кому есть его хлеб.',
  'Without Idunn’s apples the gods grow grey and old. Plant five new colonies, and she will share her fruit with your champions.':
    'Без яблок Идунн боги седеют и старятся. Основайте пять новых поселений, и она поделится плодами с вашими героями.',
  'The wandering seeress sings spells over the high seat. She will teach your warriors her craft if they first prove they can win: ten battles.':
    'Странствующая провидица поёт заклинания над высоким престолом. Она научит ваших воинов своему искусству, если сперва они докажут, что умеют побеждать: десять битв.',
  'The Aesir burned Gullveig three times and three times she was reborn. It started the first war in the world. Offer her 1,000 gold.':
    'Асы трижды сжигали Гулльвейг, и трижды она возрождалась. С этого началась первая война в мире. Пожертвуйте ей 1000 золота.',
  'When Gerd raised her arms, light shone over sea and sky, and Freyr gave away his sword to win her from the giants. She asks what the elves would give for a lasting peace: rule 400 families who sleep without fear.':
    'Когда Герд поднимала руки, свет разливался над морем и небом, и Фрейр отдал свой меч, чтобы добыть её у великанов. Она спрашивает, что альвы отдали бы за прочный мир: правьте четырьмястами семьями, что спят без страха.',
  'Mjölnir, Sif’s golden hair, Freyr’s folding ship: the gods keep their treasures close. Show the Thunderer you can do the same. Keep three artefacts.':
    'Мьёльнир, золотые волосы Сив, складной корабль Фрейра: боги держат свои сокровища при себе. Покажите Громовержцу, что и вы так умеете. Храните три артефакта.',
  'In the Ship-yard, Njörd stills the sea and fills the nets. Rule thirty settlements along the shores of the world, and the Vanir will sing your saga forever.':
    'В Корабельном дворе Ньёрд усмиряет море и наполняет сети. Владейте тридцатью поселениями на берегах мира, и ваны будут вечно петь вашу сагу.',
  'The giant Suttung hid the mead of poetry inside a mountain. He hates the halls of men. Burn one to the ground.':
    'Великан Суттунг спрятал мёд поэзии в горе. Он ненавидит чертоги людей. Сожгите один дотла.',
  'Blind Höd threw the mistletoe dart without knowing whom it would kill. Win two battles.':
    'Слепой Хёд бросил стрелу из омелы, не зная, кого она убьёт. Выиграйте две битвы.',
  'Hrungnir’s heart and head were stone, and he raced Odin across the sky for a wager. Gather eight warriors under your banner.':
    'Сердце и голова Хрунгнира были каменными, и он на спор скакал наперегонки с Одином по небу. Соберите под знаменем восемь воинов.',
  'Angrboda bore the wolf, the serpent and the queen of the dead. She asks for a horde: twelve warriors.':
    'Ангрбода родила волка, змея и царицу мёртвых. Она просит орду: двенадцать воинов.',
  'Thrym once hid Thor’s hammer eight leagues under the earth and asked for a goddess as ransom. Sack two settlements and bring him their silver.':
    'Трюм однажды спрятал молот Тора на восемь лиг под землю и просил в выкуп богиню. Разорите два поселения и принесите ему их серебро.',
  'Loki robbed the dwarf Andvari of his gold and of the ring that curses every owner, and now beasts lie coiled on the scattered hoard. Drive them from two lairs, and Andvari will share the ring’s secret.':
    'Локи отнял у карлика Андвари золото и кольцо, что проклинает каждого владельца, и теперь на рассеянном кладе свернулись звери. Прогоните их из двух логов, и Андвари поделится тайной кольца.',
  'When the gods could not shift Baldr’s burning ship, the giantess rode in on a wolf bridled with vipers and pushed it out with one shove. Raid three settlements.':
    'Когда боги не смогли сдвинуть горящую ладью Бальдра, великанша прискакала на волке с уздой из гадюк и столкнула её одним толчком. Совершите набеги на три поселения.',
  'Thor once slept in Skrýmir’s glove, thinking it a hall. Sack three settlements, and the trolls of the fells will call you kin.':
    'Тор однажды заночевал в рукавице Скрюмира, приняв её за чертог. Разорите три поселения, и тролли с горных пустошей назовут вас родичем.',
  'Thiazi stole Idunn in the shape of an eagle and died with his feathers alight. Burn three settlements in his memory.':
    'Тьяцци в обличье орла похитил Идунн и погиб с горящими перьями. Сожгите три поселения в его память.',
  'When the gods killed his son Otr, the dwarf-king Hreidmar bound them until they paid an otter-skin filled with gold. He respects only those who take what they are owed: win five battles.':
    'Когда боги убили его сына Отра, король-карлик Хрейдмар держал их в путах, пока они не заплатили выдриной шкурой, полной золота. Он уважает лишь тех, кто берёт причитающееся: выиграйте пять битв.',
  'Loki was born of giants and never forgot it. He walks every road in a hundred shapes. Follow him: explore a third of the world, and he will give you Naglfar, the ship of the dead, which sails the wind.':
    'Локи рождён от великанов и никогда этого не забывал. Он ходит всеми дорогами в сотне обличий. Следуйте за ним: исследуйте треть мира, и он отдаст вам Нагльфар, корабль мертвецов, что плывёт по ветру.',
  'Hel’s hall is set with Hunger for a plate and Famine for a knife. She is always ready for more guests. Burn four settlements.':
    'В чертоге Хель вместо блюда Голод, а вместо ножа Нужда. Она всегда рада новым гостям. Сожгите четыре поселения.',
  'Hermod rode nine nights down to Hel’s gate to beg for Baldr’s life, and Hel named her price. The Jotnar respect a hard bargain: rule 100 families.':
    'Хермод девять ночей скакал вниз к вратам Хель, чтобы вымолить жизнь Бальдра, и Хель назвала свою цену. Ётуны уважают жёсткий торг: правьте сотней семей.',
  'The wolf bit off Tyr’s hand when he realized the ribbon would hold. Gather twenty-eight warriors, a pack worthy of him.':
    'Волк откусил руку Тюра, когда понял, что лента его удержит. Соберите двадцать восемь воинов, стаю, достойную его.',
  'The serpent rings the world and bites its own tail. Tighten the ring about your rivals: take, sack or burn the capital of one of them, or three of their lesser settlements.':
    'Змей опоясывает мир и кусает собственный хвост. Сожмите кольцо вокруг соперников: захватите, разорите или сожгите столицу одного из них или три поселения поменьше.',
  'At the end of days Surt will ride out of Muspelheim with a sword brighter than the sun and set the world alight. Burn six settlements, and the giants will call your age the end of the gods.':
    'В конце дней Сурт выедет из Муспельхейма с мечом ярче солнца и подожжёт мир. Сожгите шесть поселений, и великаны назовут ваш век концом богов.',
  'The dwarf Fjalar brewed poet’s mead from a wise man’s blood. Everything he does is for gold: hold 300.':
    'Карлик Фьялар сварил мёд поэзии из крови мудреца. Всё, что он делает, он делает ради золота: имейте 300.',
  'Galar, brother of Fjalar, wants raw silver for his forges. Raid two settlements.':
    'Галару, брату Фьялара, нужно сырое серебро для кузниц. Совершите набеги на два поселения.',
  'Alvíss knew the name of every thing in every world, and talked until the sun rose and turned him to stone. Learn the lie of the land.':
    'Альвис знал имя каждой вещи в каждом мире и говорил, пока не взошло солнце и не обратило его в камень. Разведайте местность.',
  'Sindri forged the hammer Mjölnir and the boar Gullinbursti. Pay him 200 gold for the bellows.':
    'Синдри выковал молот Мьёльнир и вепря Гуллинбусти. Заплатите ему 200 золота за мехи.',
  'Brokkr bet his head against Loki’s and kept working the bellows though a fly stung his eyelid. Sack two settlements to fill his crucible.':
    'Брокк поставил свою голову против головы Локи и не бросал мехов, хотя муха жалила ему веко. Разорите два поселения, чтобы наполнить его тигель.',
  'Völund, lord of the elves, was the only smith whose work the dwarves ever envied. He forged in exile, far from home. Before he shares his secrets he wants to see you rooted in the land: hold three settlements.':
    'Вёлунд, владыка альвов, был единственным кузнецом, чьей работе завидовали гномы. Он ковал в изгнании, вдали от дома. Прежде чем открыть свои тайны, он хочет видеть, что вы пустили корни: владейте тремя поселениями.',
  'Dvalin taught the dwarves to carve runes. Rule five settlements, and his people will leave their halls to serve you.':
    'Двалин научил гномов резать руны. Владейте пятью поселениями, и его народ покинет свои чертоги, чтобы служить вам.',
  'Eitri laid the pigskin in the forge and pulled out a boar with golden bristles. Hold 700 gold and he will string you a bow.':
    'Эйтри положил в горн свиную шкуру и вынул вепря с золотой щетиной. Имейте 700 золота, и он натянет вам лук.',
  'When the giant Thiazi stole Idunn and her apples, the gods grew grey and old until she was won back. Win five battles, and the dwarves who carved her casket will call her safe.':
    'Когда великан Тьяцци похитил Идунн и её яблоки, боги седели и старились, пока её не вернули. Выиграйте пять битв, и гномы, вырезавшие её ларец, скажут, что она в безопасности.',
  'Ivaldi’s sons made Sif’s golden hair, the ship Skidbladnir and Odin’s spear. Keep three artefacts to show them you value fine work, and a ship of their making will fly for you.':
    'Сыновья Ивальди сделали золотые волосы Сив, корабль Скидбладнир и копьё Одина. Храните три артефакта, чтобы показать, что цените тонкую работу, и корабль их работы полетит для вас.',
  'Durin shaped the dwarves out of earth, as Mótsognir told him. Rule 130 families.':
    'Дурин вылепил гномов из земли, как велел ему Мотсогнир. Правьте ста тридцатью семьями.',
  'Regin forged the sword that slew his own brother, the dragon. Sack four settlements to feed his greed.':
    'Регин выковал меч, что сразил его собственного брата, дракона. Разорите четыре поселения, чтобы накормить его алчность.',
  'Fáfnir killed his own father for the otter-gold and became a dragon to lie on it. Clear three lairs, and learn where such hoards are hidden.':
    'Фафнир убил родного отца ради выдрина золота и стал драконом, чтобы на нём лежать. Очистите три логова и узнайте, где прячут такие клады.',
  'The fetter that bound Fenrir was made by dwarves from the roots of a mountain and the breath of a fish, and Tyr paid for it with his hand. Offer 700 gold to the forge that made it.':
    'Путы, сковавшие Фенрира, гномы сделали из корней горы и дыхания рыбы, а Тюр заплатил за них рукой. Пожертвуйте 700 золота кузне, что их сделала.',
  'Brokkr and Eitri forged Mjölnir while a fly stung them, and its handle came out short. Thor never complained. Gather twenty-four warriors to guard the forge.':
    'Брокк и Эйтри ковали Мьёльнир, пока их жалила муха, и рукоять вышла короткой. Тор ни разу не жаловался. Соберите двадцать четыре воина, чтобы охранять кузню.',
  'Mótsognir was the first and mightiest of the dwarves, woken from the blood and bones of the giant. Gather a hoard of 3,500 gold, and every forge under the mountains will ring your name.':
    'Мотсогнир был первым и сильнейшим из гномов, пробуждённым из крови и костей великана. Соберите клад в 3500 золота, и каждая кузня под горами будет звенеть вашим именем.',
};

const ITEMS: Record<string, string> = {
  'Smith-wrought Sword': 'Кузнечный меч',
  'Nanna’s Mail': 'Кольчуга Нанны',
  'Avenger’s Spear': 'Копьё мстителя',
  'Yew Bow of Ullr': 'Тисовый лук Улля',
  'Rainbow-gate Sword': 'Меч Радужных врат',
  'Herdsman’s Blessing': 'Благословение пастуха',
  'Woodcutter’s Blessing': 'Благословение лесоруба',
  'Spear of the Hel-ride': 'Копьё скачки к Хель',
  'Trickster’s Knife': 'Нож обманщика',
  'Tyr’s Oathblade': 'Клинок клятвы Тюра',
  'Girdle of Might': 'Пояс силы',
  'Thunder-stone': 'Громовой камень',
  'Shepherd’s Blessing': 'Благословение овчара',
  'Hunter’s Blessing': 'Благословение охотника',
  'Skadi’s Hunting Bow': 'Охотничий лук Скади',
  'Skírnir’s Sword': 'Меч Скирнира',
  'Sjöfn’s Plenty': 'Изобилие Сьёвн',
  'Barley Blessing': 'Ячменное благословение',
  'Staff of the Völva': 'Посох вёльвы',
  'Seidr-song of Dread': 'Песнь сейда об ужасе',
  'Gullveig’s Spear': 'Копьё Гулльвейг',
  'Gefjon’s Furrow': 'Борозда Гефьон', 'Gymir’s Upland Acres': 'Нагорные пашни Гюмира',
  'Brisingamen': 'Брисингамен', 'Belt of Strength': 'Пояс силы',
  'Whetstone Shield': 'Щит-точило',
  'Iron-wood Club': 'Дубина из Железного леса',
  'Witch-bone of Dread': 'Ведьмина кость ужаса',
  'Iron Gauntlet': 'Железная рукавица',
  'Hel’s Shroud': 'Саван Хель',
  'Corpse-gate': 'Врата мертвецов',
  'Frost-giant’s Bounty': 'Щедрость инеистого великана', 'Bread of Asgard': 'Хлеб Асгарда',
  'Fang of Fenrir': 'Клык Фенрира',
  'Serpent-scale Mail': 'Кольчуга из змеиной чешуи',
  'Rune-etched Axe': 'Секира с рунами',
  'Sindri’s Hauberk': 'Кольчуга Синдри',
  'Forge-spark': 'Искра горна',
  'Miner’s Blessing': 'Благословение рудокопа',
  'Bellows-iron Helm': 'Шлем из мехового железа',
  'Moon-miner’s Blessing': 'Благословение лунного рудокопа', 'Elf-smith’s Blessing': 'Благословение альва-кузнеца',
  'Eitri’s Bow': 'Лук Эйтри',
  'Charcoal Blessing': 'Благословение углежога',
  'Gram': 'Грам',
  'Helm of Terror': 'Шлем ужаса',
  'Andvaranaut': 'Андваранаут', 'Tyr’s Oath-ring': 'Кольцо клятвы Тюра',
  'Ring-gold': 'Кольцевое золото', 'Peace of the Thing': 'Мир тинга',
  'Apple of Idunn': 'Яблоко Идунн',
  'Basket of Golden Apples': 'Корзина золотых яблок',
  'Eagle-feather Torch': 'Факел из орлиных перьев',
  'Gróa’s Healing Charm': 'Целебный заговор Гроа',
  'Horn of Dread': 'Рог ужаса',
  'Skidbladnir’s Lantern': 'Фонарь Скидбладнира',
  'Wyrm-bane Spear': 'Копьё змееборца',
  'Falcon-feather Whistle': 'Свисток из соколиного пера',
  'Breath of Winter': 'Дыхание зимы',
  'Wind-knots': 'Узлы ветров',
  'Bridle of the Flame-leaper': 'Узда скачущего сквозь пламя',
  'Mistletoe Dart': 'Дротик из омелы',
  'Hel’s Cauldron': 'Котёл Хель',
  'Sleipnir’s Horseshoe': 'Подкова Слейпнира',
  'Shred of Gleipnir': 'Обрывок Глейпнира',
  'Drop of Serpent’s Venom': 'Капля змеиного яда',
  'Sack of Small Hands': 'Мешок маленьких рук',
  'The Auger Rati': 'Бурав Рати',
  'Honest Scales': 'Честные весы',
};

export function questEntries(): Record<string, string> {
  const d: Record<string, string> = { ...GODS, ...EPITHETS, ...TITLES, ...TEXTS, ...ITEMS };
  // "Völund the Smith": a god with an epithet, as the reports and tips write them.
  for (const q of tableOf<QuestDef[]>('quests')) {
    const god = GODS[q.god] ?? q.god, ep = EPITHETS[q.epithet] ?? q.epithet;
    d[`${q.god} ${q.epithet}`] = `${god} ${ep}`;
  }
  return d;
}

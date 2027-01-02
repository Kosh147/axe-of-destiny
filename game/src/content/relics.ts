// Relics (Extended, 0.49): real things from a museum, drawn for the game (docs/relics/README.md). What is done with
// them is in core/relics.ts. A chieftain who keeps all four of a set has something from it.

export type RelicSet = 'arms' | 'gold' | 'holy' | 'feast' | 'beasts' | 'road';

export interface RelicDef {
  set: RelicSet;
  name: string;
  text: string;
  /** What it is in our world, and its number in the Cleveland Museum of Art. */
  note: string;
  no: string;
}

export const RELIC_SETS: Record<RelicSet, { name: string; gives: string }> = {
  arms: { name: 'Arms of the old kings', gives: 'Warriors cost a tenth less.' },
  gold: { name: 'Gold of the wanderers', gives: 'Your settlements bring a tenth more.' },
  holy: { name: 'Silver of the holy houses', gives: 'Every third month brings 2 glory.' },
  feast: { name: 'The great table', gives: 'Now and then one more warrior comes to your hall.' },
  beasts: { name: 'Signs against beasts', gives: 'You carry half as much again out of monster dens.' },
  road: { name: 'Gifts of the long road', gives: 'Every month the other chieftains think a little better of you.' },
};

export const RELICS: Record<string, RelicDef> = {
  axe: {
    set: 'arms', no: '1916.1601', name: 'Axe with a Nicked Edge',
    text: 'The nick is from a helmet. The helmet was not found, and neither was its owner.',
    note: 'Battle axe, perhaps Scandinavia, 15th century',
  },
  seax: {
    set: 'arms', no: '1926.429', name: 'Long Knife of a Free Man',
    text: 'Only the free might carry one. It has carved enemies, bread and, once, the name of a girl into a door.',
    note: 'Single-edged knife (scramasax), Merovingian, about 500–700',
  },
  helm: {
    set: 'arms', no: '2024.63', name: 'Green Helm from the South',
    text: 'It was ancient when your grandfather’s grandfather was born. Whoever puts it on begins to speak in verse, or at least more slowly.',
    note: 'Corinthian helmet, Greece, about 625–550 BC',
  },
  mail: {
    set: 'arms', no: '1916.1543', name: 'Shirt of Ten Thousand Rings',
    text: 'Somebody counted them. He had been snowed in all winter and is rather proud of it.',
    note: 'Hauberk of mail, Europe, 15th century',
  },
  eagle: {
    set: 'gold', no: '1918.928', name: 'Eagle with a Red Eye',
    text: 'It fastened the cloak of a chieftain’s wife. The eye follows you about the room, and people sit up straighter for it.',
    note: 'Eagle-shaped brooch, Frankish, 6th century',
  },
  disc: {
    set: 'gold', no: '2007.163', name: 'Brooch of the Blue Lake',
    text: 'Gold wire as thin as a hair, and in the middle a stone as blue as a lake in June. No smith living can say how it was done, though several have offered to take it apart.',
    note: 'Filigree disk brooch, Frankish, late 7th century',
  },
  bow: {
    set: 'gold', no: '2007.221.2', name: 'Brooch of Five Fingers',
    text: 'Brooches like this were worn in pairs, one on each shoulder. Somewhere there is another one, and somebody who is still looking for it.',
    note: 'Bow brooch, Alemannic, about 500–550',
  },
  buckle: {
    set: 'gold', no: '2001.119', name: 'Buckle of a Great Belt',
    text: 'It is as wide as a hand, and the belt must have gone round somebody of consequence, more than once.',
    note: 'Belt buckle with garnets, Visigothic Spain, about 525–560',
  },
  cup: {
    set: 'holy', no: '1950.378', name: 'Cup with Four Faces',
    text: 'Four silver faces look out from its sides. Whoever drinks from it drinks carefully.',
    note: 'Silver chalice from the Beth Misona Treasure, Byzantium, about 500–700',
  },
  hand: {
    set: 'holy', no: '1930.739', name: 'Golden Hand',
    text: 'It is raised to bless, or perhaps to ask for silence. It works for both.',
    note: 'Arm reliquary of the Apostles, Hildesheim, about 1190',
  },
  purse: {
    set: 'holy', no: '1932.422', name: 'House on Four Legs',
    text: 'A little house of gold, and nobody may open it. The children are certain that somebody very small lives there.',
    note: 'Reliquary in the form of a purse, Upper Rhine, about 1320',
  },
  book: {
    set: 'holy', no: '1930.741', name: 'Book That Does Not Open',
    text: 'Gold, ivory and forty stones, and not one page inside. The best-read man in your hall says it is his favourite.',
    note: 'Book-shaped reliquary, Germany, about 1000',
  },
  horn: {
    set: 'feast', no: '1988.67.3', name: 'Horn with a Golden Vine',
    text: 'It came by camel, by boat and by a bet. It cannot be put down until it is empty, and that is what it is for.',
    note: 'Rhyton, Central Asia or Tibet, 7th–8th century',
  },
  ram: {
    set: 'feast', no: '1963.479', name: 'Ram That Drinks with You',
    text: 'You drink from his neck, and he looks at your neighbour. Good friends have been made this way, and two enemies.',
    note: 'Ram-head drinking vessel, Iran, about 600 BC',
  },
  lion: {
    set: 'feast', no: '1972.167', name: 'Lion for Washing Hands',
    text: 'Water goes in at the top of his head and comes out of his mouth. Guests wash before the meat now, and some of them come back to do it again.',
    note: 'Lion aquamanile, Hildesheim, about 1200–1250',
  },
  bowl: {
    set: 'feast', no: '2013.49', name: 'Cup of Red Stone',
    text: 'Cut from one stone, and as thin as a shell. It is passed from hand to hand, and nobody breathes until it is back.',
    note: 'Calyx (chalice), Byzantium, 10th–11th century',
  },
  dragon: {
    set: 'beasts', no: '1975.258', name: 'Dragon That Bites Itself',
    text: 'The head of somebody’s staff, and somebody’s bad dream. Dogs will not stay in the room with it.',
    note: 'Dragon’s head of ivory, perhaps Anglo-Norman, 1100–1150',
  },
  master: {
    set: 'beasts', no: '1961.33', name: 'He Who Holds the Beasts',
    text: 'A horned man with a monster in each hand. He does not look worried. It is the monsters who look worried.',
    note: 'Cheekpiece of a bridle, Luristan, about 700 BC',
  },
  face: {
    set: 'beasts', no: '1955.555', name: 'Stone Face from the Spring',
    text: 'It lay face up under the water and watched the sky. Nobody could say who it was, so they left milk for it to be on the safe side.',
    note: 'Celtic head, northern England, about 100–300',
  },
  horse: {
    set: 'beasts', no: '1969.26', name: 'Bronze Horse, Saddled',
    text: 'He stands ready, and has for a very long time. Your riders nod to him on the way out.',
    note: 'Aquamanile in the form of a saddled horse, northern Germany, about 1250–1300',
  },
  ringmoney: {
    set: 'road', no: '1969.142', name: 'Ring Money',
    text: 'Somebody wore his wealth in his hair, and paid for his supper by shaking his head.',
    note: 'Ring money, Britain, about 100–50 BC',
  },
  coin: {
    set: 'road', no: '1969.150', name: 'Gold Piece with a Horse',
    text: 'The horse is running so hard that it has come apart a little. Every merchant on the coast knows it and will take it.',
    note: 'Gold stater of Tasciovanus, Britain, about 20 BC – AD 10',
  },
  armring: {
    set: 'road', no: '1930.700', name: 'Ring for an Oath',
    text: 'Oaths were sworn with a hand upon it. It is worn thin on one side, so somebody meant a great deal of them.',
    note: 'Arm ring, La Tène culture, Central Europe, about 230–110 BC',
  },
  casket: {
    set: 'road', no: '1999.211', name: 'Box of Love Letters',
    text: 'There is not a letter left in it, but everybody who lifts the lid blushes, and nobody will say why.',
    note: 'Leather casket with scenes of courtly love, France, about 1350–1400',
  },
};

/** Everything here that is read, for checking translations. */
export const relicTexts = (): string[] => [
  ...Object.values(RELIC_SETS).flatMap((x) => [x.name, x.gives]), ...Object.values(RELICS).flatMap((r) => [r.name, r.text, r.note]),
];

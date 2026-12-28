import { moddable } from '../core/mods';
import type { UnitType } from '../core/types';

/** What each kind of warrior is good for, in a line. It speaks of the part they play and not of who they are, so that it
 * holds in every world; a modification may still say otherwise. */
export const UNIT_ABOUT: Record<UnitType, string> = {
  hero: 'A hero: well armoured, hard to bring down, and able to bear the treasures of the gods.',
  elfLord: 'A hero as good with the bow as with the blade, and quick in the forest.',
  jotun: 'The strongest of the heroes, and the slowest.',
  thane: 'A hero at home in hills and mountains, whom few blows can hurt.',
  swordsman: 'The backbone of any group: cheap, steady, and good cover for the bowmen behind.',
  archer: 'Shoots from behind the others. Keep him out of the scuffle.',
  wizard: 'Throws witch-fire over friends and walls alike, but falls to the first good blow.',
  berserker: 'Strikes very hard and wears next to nothing. Get him to the foe quickly.',
  elfArcher: 'The best bow that gold can hire, and quick in the forest.',
  troll: 'Strong and slow. His wounds close a little after every round.',
  dwarf: 'Heavy mail and a heavy axe, at home in hills and mountains.',
  drake: 'Flies over land and sea, and bites as hard as a hero strikes.',
  skeleton: 'Needs no ship: he walks along the bottom of the sea.',
  ogre: 'Hits like a falling tree. There is little more to tell.',
  fireGiant: 'Enormous strength, and no fear of fire or witchcraft.',
  frostGiant: 'As strong as a hero and as tall as a house.',
  valkyrie: 'Flies over land and sea, and is first in the thick of battle.',
  boarRider: 'Fast, strong, and never slowed by the forest.',
  stoneGuard: 'Slow, and almost impossible to hurt. Let him stand in the way of others.',
  seaWizard: 'Throws witch-fire, and walks upon the waves without a ship.',
  windWizard: 'Throws witch-fire, and travels faster than any rider.',
  fireWizard: 'Throws the fiercest witch-fire of all.',
  necromancer: 'Throws witch-fire, and leads his own way along the bottom of the sea.',
  farmer: 'Defends his own doorstep with whatever stood behind the door.',
  monk: 'Would rather not fight, but has seen what happens to monasteries.',
  slinger: 'A sling, a bag of stones and a good view from the wall.',
  housecarl: 'A picked man of the garrison, at his best on a wall or in a gateway.',
  knight: 'The best armour in the garrison. Beware of him in the open.',
  wolf: 'Fast, hungry and never alone.',
  draugr: 'Dead, and not pleased to be woken.',
  wyrm: 'Scales that turn arrows, and no fear of witchcraft.',
  serpent: 'Rises where no ship should have sailed.',
  spider: 'Quick, and always closer than you thought.',
  bear: 'Was asleep. Is not any more.',
  giant: 'Slow to anger, slower to stop.',
  kraken: 'So large that crews have landed on it by mistake.',
};
moddable('unitAbout', UNIT_ABOUT);

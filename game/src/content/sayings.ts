// Sayings in the manner of the old Norse wisdom poems. Written for this game.

import { moddable } from '../core/mods';
export const SAYINGS: string[] = [
  'Cattle die, kinsmen die, and you will die too; only the name you win does not die.',
  'Look well at every doorway before you walk in: you never know where a foe sits on the bench.',
  'The hall is warm to the guest who keeps his tongue; the loud man is soon shown the door.',
  'Better a small hut of your own than a feast at another man’s table.',
  'A coward hopes to live forever if he keeps away from spears.',
  'No better load can a man carry on the road than good sense.',
  'Fire is best among men, and the sight of the sun.',
  'Praise the day at evening, the sword when it is tested, the ice when it is crossed.',
  'A friend’s house is near, even if it lies far off.',
  'Gifts given make friends; the stingy man fears every gift.',
  'Ale is less good than they say; the more a man drinks, the less he knows.',
  'Do not leave your weapons a step behind you in the field.',
  'The wise guest comes with ears open and leaves with a closed mouth.',
  'The lame can ride a horse, the handless herd cattle, the deaf fight well. Only the dead are of no use.',
  'A son is better, though born late, when the father is gone.',
  'Wealth is a fickle friend; it goes from one man to the next.',
  'Rise early if you would take another’s land or life.',
  'Trust not the ice of one night, nor the sea in a calm.',
  'The cow is not yet in the byre that grazes on the far meadow.',
  'Many a man is mild at home who is wolf on the whale-road.',
  'The norns weave as they will; the brave man still takes up his oar.',
  'Even the ash Yggdrasil is gnawed at the root; nothing stands forever.',
  'Ask what is needful and answer what is asked; a wise head says no more.',
  'Hard is the bench of the man with no kin.',
];

export function sayingFor(n: number): string {
  return SAYINGS[((n % SAYINGS.length) + SAYINGS.length) % SAYINGS.length];
}

// What a modification may change (see core/mods.ts).
moddable('sayings', SAYINGS);

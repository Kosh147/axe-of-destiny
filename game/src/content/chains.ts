// Tales in several parts (Extended, for people only). Each step is a meeting (content/meetings.ts) that waits for one
// chieftain at a place marked on the map; what is chosen there decides where the tale goes on, and how it ends. The texts
// name nobody's gods, so that they fit every game. core/chains.ts reads this.

import { moddable } from '../core/mods';
import { MEETINGS, type MeetingDef } from './meetings';

export interface ChainStep extends MeetingDef {
  /** How far away the next place is. */
  far: 'near' | 'far';
  /** It is not on the way, but in one of the chambers of a den (core/dens.ts). */
  den?: true;
}
/** The tales, by the step each begins with, and what is heard of it at home. */
export const CHAINS: Record<string, { first: string; heard: string }> = moddable('chains', {
  chest: { first: 'chest.net', heard: 'An old fisherman has pulled something out of his nets, and wants to be rid of it.' },
  stranger: { first: 'lost.road', heard: 'A man is walking in circles out there, and nobody knows whose he is.' },
  deer: { first: 'deer.wood', heard: 'Hunters have seen a white deer that leaves no tracks.' },
  bell: { first: 'bell.tower', heard: 'In a village nearby the bell has fallen silent, and nobody there wants to say why.' },
});

const LAND = ['grass', 'forest', 'hills', 'tundra', 'mountains'] as const;
const step = (d: Omit<ChainStep, 'terrain'>): ChainStep => ({ ...d, terrain: [...LAND] });

export const CHAIN_STEPS: Record<string, ChainStep> = moddable('chainSteps', {
  // ── The chest without a lock ──
  'chest.net': step({
    title: 'The chest without a lock', sign: 'An old man sits beside a small iron chest', scene: 'quest', far: 'near',
    text: 'The old man has thrown it back three times, he says, and three times it was in his net again. It has no lock and no lid. Something in it moves when it is shaken, but only if one asks politely.',
    options: [
      { label: 'Buy it from him', cost: 40, hint: 'the tale goes on', outcomes: [{ text: '“Take it to the smith who lives alone,” he says, and counts the silver twice. “He made it. He will not be pleased.”', next: 'chest.smith' }] },
      { label: 'Take it away from him', hint: 'the tale goes on, at the price of glory', outcomes: [{ text: 'He lets go of it at once, and that should have made you think. “It is yours, then,” he says, very cheerfully.', effects: { glory: -3 }, next: 'chest.owner' }] },
      { label: 'Throw it back for him, as far as you can', hint: 'the end of the tale', outcomes: [{ text: 'It goes in with a great splash. The old man thanks you with his supper. In the evening, far out, something is knocking.', effects: { glory: 2, heal: true } }] },
    ],
  }),
  'chest.smith': step({
    title: 'The smith who lives alone', sign: 'Smoke rises from a lonely forge', scene: 'settle', far: 'far',
    text: 'The smith looks at the chest for a long time. “I made it so that it could not be opened,” he says. “For good money, too. In it is half of what a king had. The other half is what the king’s people said about it.”',
    options: [
      { label: 'Have it opened', cost: 80, hint: 'the tale goes on', outcomes: [{ text: 'One blow, and it opens like a flower. In it lies a map, and on the map somebody has drawn a cross and the words “Not here”.', next: 'chest.cross' }] },
      { label: 'Ask whose it is', hint: 'the tale goes on', outcomes: [{ text: '“A lady’s,” says the smith. “She was young then. She sits by the window and does not ask about it, and that is how I know that she would like to have it back.”', next: 'chest.lady' }] },
      { label: 'Sell it to him', hint: 'gold, and the end of the tale', outcomes: [{ text: 'He pays more than you would have dared to ask, and puts it on the highest shelf, behind eleven others.', effects: { gold: 120 } }] },
    ],
  }),
  'chest.owner': step({
    title: 'Someone wants it back', sign: 'Riders are waiting, and they are waiting for you', scene: 'raid', far: 'near',
    text: 'They have been following you for a while. “You carry something that is ours,” says their leader. “We gave it to an old man to look after. He was to give it only to somebody who paid.”',
    options: [
      { label: 'Refuse', hint: 'a fight, and what is in the chest', outcomes: [{ text: 'The chest opens by itself when the first sword is drawn. It seems to have waited for this.', effects: { treasure: true, fight: 'robbers' } }] },
      { label: 'Give it back', hint: 'the end of the tale', outcomes: [{ text: 'They are so surprised that they thank you. One of them goes on looking back at you until the road bends, and in the evening he rides after you and stays.', effects: { glory: 3, join: ['swordsman', 1] } }] },
    ],
  }),
  'chest.cross': step({
    title: 'Not here', sign: 'A cross has been scratched into a stone', scene: 'lair', far: 'near',
    text: 'It is indeed not here. But the ground is, and somebody has dug it over again and again for a hundred years, everywhere except under the stone with the cross.',
    options: [
      { label: 'Dig under the stone', hint: 'a treasure, or worse', outcomes: [
        { weight: 3, text: 'Under the stone lies half of what a king had. It is quite enough.', effects: { treasure: true, gold: 220, slow: 'half' } },
        { weight: 2, text: 'Under the stone lies half of what a king had, and round it his guard. They get up.', effects: { gold: 220, fight: 'dead' } }] },
      { label: 'Let the hero sit by the stone for a night', hero: true, hint: 'glory and knowledge', outcomes: [{ text: 'In the morning your hero tells what the king’s people said. It takes until noon. Nobody interrupts, and after that nobody wants to dig.', effects: { glory: 12, land: 9 } }] },
    ],
  }),
  'chest.lady': step({
    title: 'The lady by the window', sign: 'A light burns in one window', scene: 'peace', far: 'near',
    text: 'She is very old. She takes the chest in her lap, and it opens for her. In it are a wooden horse, a milk tooth and a ring. “Half of what a king had,” she says. “He was six at the time.”',
    options: [
      { label: 'Ask for nothing', hint: 'glory, and somebody’s service', outcomes: [{ text: '“Then I shall have to think of something,” she says, and calls her grandson. He is a head taller than you, and has been waiting for years for somebody to take him along.', effects: { glory: 8, join: ['hero', 1] } }] },
      { label: 'Remind her of your costs', hint: 'gold', outcomes: [{ text: 'She pays to the last coin and has it written down. You will hear of that piece of writing again.', effects: { gold: 260, glory: -2 } }] },
    ],
  }),

  // ── The man with no name ──
  'lost.road': step({
    title: 'The man with no name', sign: 'Somebody is walking in a circle', scene: 'lament', far: 'near',
    text: 'He has walked so long that there is a path. He does not know who he is, he says, or where from, but he has the feeling that somebody is waiting with supper. His cloak was a good one once.',
    options: [
      { label: 'Take him along and ask from house to house', hint: 'the tale goes on, and a slower march', outcomes: [{ text: 'At the ninth house a dog goes mad with joy. The people there know the dog, but not the man. The dog used to belong to somebody farther on.', effects: { slow: 'half' }, next: 'lost.house' }] },
      { label: 'Look into the lining of his cloak', hint: 'the tale goes on', outcomes: [{ text: 'There is a purse in it, and in the purse a bill for a great many swords, “to be paid when it is done”. He looks at it with polite interest.', effects: { gold: 40 }, next: 'lost.camp' }] },
      { label: 'Give him a name and a spear', hint: 'a warrior, and the end of the tale', outcomes: [{ text: 'He tries the name on like a pair of boots. It fits. In the evening he is telling the others what his childhood was probably like.', effects: { join: ['swordsman', 1] } }] },
    ],
  }),
  'lost.house': step({
    title: 'Supper is on the table', sign: 'A house with every candle lit', scene: 'peace', far: 'far',
    text: 'The table has been laid for a year. “That is my husband,” says one woman. “That is my husband,” says another. They have clearly said this to each other before. The man looks from one to the other, and it is seen that he would like to be walking in circles again.',
    options: [
      { label: 'Let the dog decide', hint: 'glory', outcomes: [{ text: 'The dog sits down by the cook. There is a silence. Then all three women begin to laugh, and the man, after a while, sits down by the cook as well.', effects: { glory: 7, gold: 60 } }] },
      { label: 'Ask what each of them would pay', hint: 'gold, at the price of glory', outcomes: [{ text: 'It turns out that each would pay more for the other to have him. You leave with both sums, and the dog comes with you for a mile to say what it thinks.', effects: { gold: 240, glory: -4 } }] },
      { label: 'Help him out through the kitchen', hint: 'somebody’s service', outcomes: [{ text: '“I have remembered it all,” he says at the edge of the wood, “and I was a rather good captain.” He does not look round once.', effects: { join: ['hero', 1], glory: -1 } }] },
    ],
  }),
  'lost.camp': step({
    title: 'To be paid when it is done', sign: 'A camp, and nobody has put out the fire', scene: 'raid', far: 'near',
    text: 'Men with new swords sit about and are bored. When they see the man with no name they jump up. “Captain! We thought you had run off with the pay.” He whispers to you that he had thought so too, just now.',
    options: [
      { label: 'Pay them in his place', cost: 140, hint: 'warriors', outcomes: [{ text: '“And whom do we fight?” they ask. You explain that this can be found out along the way. They have worked for worse people.', effects: { join: ['swordsman', 3] } }] },
      { label: 'Tell them it is done', hint: 'a treasure, or a fight', outcomes: [
        { weight: 3, text: 'They believe it, because it means that they can go home. They leave you what they had been keeping for their unknown employer.', effects: { treasure: true } },
        { weight: 2, text: '“Then where is his head?” asks one of them. You see too late that they are all looking at yours.', effects: { fight: 'robbers' } }] },
    ],
  }),

  // ── The white deer ──
  'deer.wood': step({
    title: 'The white deer', sign: 'Something white stands among the trees', scene: 'quest', far: 'near',
    text: 'It stands and looks at you as if you were late. When you take a step, it takes one too. The hunters say that it has led three of them home and one of them nowhere.',
    options: [
      { label: 'Go after it', hint: 'the tale goes on, and a slower march', outcomes: [{ text: 'It never runs, and you never come nearer. When it gets dark it is still there, like a lamp that somebody is carrying.', effects: { slow: 'half' }, next: 'deer.spring' }] },
      { label: 'Shoot', hint: 'the tale goes on', outcomes: [{ text: 'The arrow goes through it and sticks in a tree. Tied round the arrow, when you pull it out, is a strip of parchment: “Now you will have to explain yourself.” There is a drawing of the way.', effects: { glory: -2 }, next: 'deer.court' }] },
      { label: 'Bow to it and go your way', hint: 'the end of the tale', outcomes: [{ text: 'It bows as well, and better. From here on the road is dry, and all the gates are open.', effects: { glory: 2, land: 6 } }] },
    ],
  }),
  'deer.spring': step({
    title: 'The spring', sign: 'A white glow over a spring', scene: 'peace', far: 'near',
    text: 'The deer lies beside the spring and sleeps. On its neck there is a thin silver collar, worn through almost to nothing. One could break it with two fingers.',
    options: [
      { label: 'Break the collar', hint: 'one of yours will change', outcomes: [{ text: 'The deer stands up as a girl in a white cloak. She looks along your ranks, stops in front of somebody who has never stood out in any way, and says: “You came all this way, and you were not even curious. You just thought that I might be cold.” Since then the others have been asking him what to do.', effects: { rise: true, glory: 4 } }] },
      { label: 'Drink', hint: 'rest for the wounded, and silver', outcomes: [{ text: 'The water tastes of snow and iron. All pain goes away. When you look up, the deer has gone, and the collar lies in the grass.', effects: { heal: true, gold: 110 } }] },
    ],
  }),
  'deer.court': step({
    title: 'You will have to explain yourself', sign: 'A table stands in the clearing, and someone behind it', scene: 'envoy', far: 'near',
    text: 'Behind the table sit an owl, a badger and a very old woman. “The shot at the deer,” says the woman, and leafs through her papers. “How do you plead?” The badger yawns.',
    options: [
      { label: 'Let the hero speak', hero: true, hint: 'glory, or silver to pay', outcomes: [
        { weight: 3, text: 'It is the best speech your hero has ever made. The owl asks for it to be repeated. You are let off with a warning, and with a present for the road.', effects: { treasure: true, glory: 3 } },
        { weight: 1, text: '“That was very nice,” says the woman. “It makes a hundred in silver.” The badger holds out a paw.', effects: { gold: -100 } }] },
      { label: 'Plead guilty', hint: 'a debt to work off', outcomes: [{ text: 'You are sentenced to mend the fence round the wood. It is a long fence. At the end of it the old woman gives you supper, and one of her nephews.', effects: { slow: 'all', join: ['archer', 2] } }] },
      { label: 'Ask by what right they judge', hint: 'a fight', outcomes: [{ text: '“By this one,” says the badger, who is not a badger any more.', effects: { fight: 'bear', glory: 2 } }] },
    ],
  }),

  // ── The bell with no tongue ──
  'bell.tower': step({
    title: 'The bell with no tongue', sign: 'A bell hangs still, though the wind blows', scene: 'settle', far: 'near',
    text: 'Something came up out of the ground at night and took the clapper out of the bell. Only the clapper. “It left a note,” says the elder. “It says that some of us have to get up early.”',
    options: [
      { label: 'Promise to fetch it back', hint: 'the tale goes on, in a den', outcomes: [{ text: 'They show you the tracks. They lead to a hole that everybody knows about and that nobody had wanted to mention.', effects: { glory: 1 }, next: 'bell.tongue' }] },
      { label: 'Buy the bell for its bronze', hint: 'gold, at the price of glory', outcomes: [{ text: 'They sell it gladly, and you sell it on for more. Since then the village gets up late, and is rather happier.', effects: { gold: 90, glory: -2 } }] },
      { label: 'Recommend a wooden spoon', hint: 'the end of the tale', outcomes: [{ text: 'It makes a sound like a cow falling downstairs. But everybody gets up, and that is what matters.', effects: { glory: 2 } }] },
    ],
  }),
  'bell.tongue': step({
    title: 'The clapper', sign: 'Something is knocking, slowly and evenly', scene: 'lair', far: 'near', den: true,
    text: 'It hangs from a strap, and somebody has been cracking nuts with it. When you take it in your hand it hums. From very far away, and from under the earth, something hums back.',
    options: [
      { label: 'Carry it home', hint: 'the tale goes on', outcomes: [{ text: 'You wrap it in a cloak, so that it keeps its opinions to itself.', next: 'bell.home' }] },
      { label: 'Find out what is answering', hint: 'the tale goes on, in another den', outcomes: [{ text: 'You strike it once against the rock and listen. There is a second bell, and it is not hanging in any tower.', next: 'bell.sister' }] },
    ],
  }),
  'bell.sister': step({
    title: 'The second bell', sign: 'A deep hum comes out of the rock', scene: 'quest', far: 'far', den: true,
    text: 'There it lies, full of old straw: somebody has been sleeping in it. It was cast on the same day as the first and stolen a hundred years ago, and all that time it has known exactly what hour it was.',
    options: [
      { label: 'Roll it out and take it along', hint: 'the tale goes on', outcomes: [{ text: 'It rings at every stone. So much for going out quietly, but then nothing dares to come near a thing that is so sure of itself.', effects: { glory: 3 }, next: 'bell.two' }] },
      { label: 'Break it up and sell the bronze', hint: 'gold, at the price of glory', outcomes: [{ text: 'At the last blow it says one clear word. Nobody wants to be the first to say what it was.', effects: { gold: 230, glory: -5 } }] },
    ],
  }),
  'bell.home': step({
    title: 'It speaks again', sign: 'People stand in a tower and wait', scene: 'peace', far: 'near',
    text: 'They hang up the clapper and ring. Every dog in the valley gives its views. The elder weeps, and the baker, who now has to get up at four again, weeps too.',
    options: [
      { label: 'Accept what they have collected', hint: 'gold, and glory', outcomes: [{ text: 'It is a good sum for a small place. At the bottom of the bag lies a handful of cracked nuts.', effects: { gold: 110, glory: 4 } }] },
      { label: 'Ask for somebody who likes early mornings', hint: 'warriors', outcomes: [{ text: 'Two step forward. They have been awake for hours, they say, and it has always been the others who were late.', effects: { join: ['archer', 2], glory: 2 } }] },
    ],
  }),
  'bell.two': step({
    title: 'Two bells', sign: 'A second rope hangs in the tower', scene: 'peace', far: 'near',
    text: 'When the two ring together for the first time in a hundred years, the whole valley comes out of its doors. Nobody is angry about the hour. An old woman says that now she remembers how the song went.',
    options: [
      { label: 'Ring it yourself', hint: 'great glory', outcomes: [{ text: 'You are lifted off the ground at the third pull, in front of everybody. They will tell of it, and they will tell it kindly.', effects: { glory: 14, heal: true } }] },
      { label: 'Ask who kept the tower all these years', hint: 'somebody’s service', outcomes: [{ text: 'She has hands like an oak and has guarded an empty rope since she was nine. “Now it is not empty,” she says, “and I can go and see where the sound gets to.”', effects: { join: ['hero', 1], glory: 5 } }] },
    ],
  }),
});

/** A meeting of the road, or a step of a tale. */
export const tellingOf = (id: string): MeetingDef | undefined => MEETINGS[id] ?? CHAIN_STEPS[id];

export const chainTexts = (): string[] => [...Object.values(CHAINS).map((c) => c.heard),
  ...Object.values(CHAIN_STEPS).flatMap((e) => [e.title, e.sign, e.text, ...e.options.flatMap((o) => [o.label, o.hint, ...o.outcomes.map((r) => r.text)])])];

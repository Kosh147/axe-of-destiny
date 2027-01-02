// What a band finds inside a den (Extended): its chambers, what is met in them, and the masters who sleep at the
// bottom. Plain data; core/dens.ts reads it. The texts name nobody's gods and no one people's monsters, so that
// they fit every game; the masters' names are changed by the modifications.

import { moddable } from '../core/mods';
import type { LairKind } from '../core/types';
import type { MeetingEffects, MeetingOption, MeetingOutcome } from './meetings';

export interface DenEffects extends Omit<MeetingEffects, 'slow' | 'land' | 'den' | 'fight'> {
  /** Something deeper in has heard it. It matters to a master who sleeps. */
  noise?: number;
  /** Until they come out again: every blow a little harder, or every warrior a little tougher. */
  bless?: 'strong' | 'tough';
}
export interface DenOption extends Omit<MeetingOption, 'outcomes'> {
  /** Only if there is someone in the band who heals, or works magic. */
  who?: 'healer' | 'wizard';
  outcomes: (Omit<MeetingOutcome, 'effects' | 'next'> & { effects?: DenEffects })[];
}
export interface DenTale {
  title: string;
  /** What is seen or heard of it from the chamber before. */
  sign: string;
  text: string;
  k: 'tale' | 'captive' | 'spring';
  /** In which dens; none named: in all. */
  dens?: LairKind[];
  /** Rarer or more frequent than the others. */
  weight?: number;
  options: DenOption[];
}

export const DEN_TALES: Record<string, DenTale> = moddable('denTales', {
  // ── Doors, traps and odd things ──
  face: {
    title: 'The face above the door', sign: 'Somebody is muttering behind a door', k: 'tale', dens: ['barrow', 'trollDen', 'wyrm'],
    text: 'A stone face is set above the door, and it has clearly been waiting for an audience. “What grows larger, the more one takes away from it?”',
    options: [
      { label: '“A hole.”', hint: 'an answer', outcomes: [{ text: '“Correct,” says the face, disappointed. “Everybody knows that one.” The door opens, and behind it lies what the others, who did not know it, had with them.', effects: { gold: 60, glory: 2 } }] },
      { label: '“A debt.”', hint: 'an answer', outcomes: [
        { weight: 1, text: 'The face thinks it over for a long time. Then it laughs so hard that a piece of its nose falls off. “I shall use that one,” it says, and opens.', effects: { gold: 60, glory: 4, noise: 1 } },
        { weight: 1, text: '“Cheap,” says the face, and drops a stone. It is good at dropping stones.', effects: { hurt: 2, noise: 1 } }] },
      { label: 'Break the door in', hint: 'noise, and perhaps a bruise', outcomes: [{ text: 'The door gives way at the fourth blow. “You might simply have asked,” says the face to your backs.', effects: { hurt: 1, gold: 30, noise: 2 } }] },
    ],
  },
  table: {
    title: 'The table is laid', sign: 'It smells of roast meat', k: 'tale', dens: ['barrow', 'trollDen'],
    text: 'Twelve sit at table, and have sat there for a very long time: one can see through most of them. Before the thirteenth chair stands a full plate, and it is steaming.',
    options: [
      { label: 'Sit down and eat', hint: 'strength, or a bad stomach', outcomes: [
        { weight: 3, text: 'It is the best roast of your life. The twelve look on approvingly, as far as they can. When you get up, nobody feels his wounds.', effects: { heal: true } },
        { weight: 2, text: 'It is excellent, until one thinks about it. One of you thinks about it.', effects: { hurt: 2 } }] },
      { label: 'Drink to them, and eat nothing', hint: 'glory', outcomes: [{ text: 'You drink to each of the twelve. At the last one a skull nods. Perhaps it was only loose.', effects: { glory: 3 } }] },
      { label: 'Take the silver off the table', hint: 'gold, at the price of glory', outcomes: [{ text: 'Nobody prevents you. But all twelve heads are turned towards you now, and nobody saw them turn.', effects: { gold: 90, glory: -3, noise: 1 } }] },
    ],
  },
  floor: {
    title: 'A floor that is not there', sign: 'A cold draught comes from below', k: 'tale',
    text: 'The stone that was thrown ahead has not been heard to land. A ledge runs along the wall, as wide as a hand, and on the other side stands a chest that somebody had to leave behind in a hurry.',
    options: [
      { label: 'Send the lightest across on a rope', hint: 'gold, or a fall', outcomes: [
        { weight: 3, text: 'He goes across like a cat and comes back like a cat with a chest.', effects: { gold: 80 } },
        { weight: 1, text: 'The rope holds. The ledge does not.', effects: { hurt: 2, noise: 1 } }] },
      { label: 'Let the wizard see to it', who: 'wizard', hint: 'a treasure', outcomes: [{ text: 'The chest comes over by itself, a little unwillingly. At the bottom, under the shirts, lies something that was worth the hurry.', effects: { treasure: true } }] },
      { label: 'Leave the chest where it is', hint: 'nothing', outcomes: [{ text: 'You go on. Much later, and very far down, something can be heard to land.' }] },
    ],
  },
  sleeper: {
    title: 'The one who should be keeping watch', sign: 'Somebody is snoring', k: 'tale', dens: ['trollDen', 'wolves', 'wyrm'],
    text: 'It sits against the wall with its mouth open, and it is as big as a hay cart. Under its elbow is a sack. At every breath the sack clinks.',
    options: [
      { label: 'Draw out the sack between two breaths', hint: 'gold, or wounds', outcomes: [
        { weight: 3, text: 'It smacks its lips, turns on its other side and hugs a stone. It looks happier with the stone.', effects: { gold: 90 } },
        { weight: 2, text: 'The sack is out. So is your sleeve, and the hand in it closes. You get away, but not in one piece.', effects: { gold: 90, hurt: 3, noise: 1 } }] },
      { label: 'Tie its bootlaces together', hint: 'glory', outcomes: [{ text: 'This has no use whatever. But it will be told in every hall from here to the sea.', effects: { glory: 4 } }] },
      { label: 'Go past on tiptoe', hint: 'nothing', outcomes: [{ text: 'The last of you sneezes, but not until you are round the corner.' }] },
    ],
  },
  shield: {
    title: 'The bright shield', sign: 'A light moves when you move', k: 'tale', dens: ['barrow', 'wyrm'],
    text: 'A shield hangs on the wall, polished like a mirror, with not a speck of dust on it. All of you can be seen in it, a little older. One of you cannot be seen.',
    options: [
      { label: 'Ask that one to step forward', hint: 'a promise, or a fright', outcomes: [
        { weight: 2, text: 'In the shield there is only darkness where he stands, but in the darkness there is a sword. He goes on, and for the rest of the way nothing touches him, nor those beside him.', effects: { bless: 'tough' } },
        { weight: 1, text: 'He looks for a long time. Then he hits the shield with his fist. It was a very hard shield.', effects: { hurt: 1, noise: 2 } }] },
      { label: 'Take it off the wall', hint: 'a treasure, and noise', outcomes: [{ text: 'It comes off with a sound like a great bell. Behind it is a hole in the wall, and in the hole what it was meant to guard. The shield itself is grey and blind now, and good for nothing.', effects: { treasure: true, noise: 2 } }] },
      { label: 'Turn it to the wall', hint: 'a little glory', outcomes: [{ text: 'There are things one need not know. In the dark somebody says thank you.', effects: { glory: 2 } }] },
    ],
  },
  before: {
    title: 'Those who came before you', sign: 'A light that somebody has left burning', k: 'tale',
    text: 'There were five of them, and they got as far as this. They sit in a circle with their packs beside them. On the wall somebody has scratched: “Not left. We went left.”',
    options: [
      { label: 'Bury them as well as you can', hint: 'glory', outcomes: [{ text: 'It is hard ground, and it takes what strength you can spare. When it is done the lamp goes out by itself, as if it had only waited for that.', effects: { glory: 5 } }] },
      { label: 'Go through their packs', hint: 'gold', outcomes: [{ text: 'Silver, bread like stone, a letter that begins with “If all goes well”. You take the silver, and after some thought the letter too.', effects: { gold: 80, glory: -1 } }] },
      { label: 'Go right', hint: 'nothing, or something', outcomes: [
        { weight: 1, text: 'To the right there is a niche, and in it lies what they had been looking for. It was four steps away from them.', effects: { treasure: true } },
        { weight: 2, text: 'To the right there is a wall. Somebody has scratched into it: “Not right either.”' }] },
    ],
  },
  heap: {
    title: 'A heap that is too neat', sign: 'Something glitters, and nobody is there', k: 'tale', dens: ['barrow', 'trollDen', 'wyrm'],
    text: 'Silver lies in the middle of the floor, piled up as if for a picture. There is no dust on it. There are also no footprints round it, and the ceiling above it is rather lower than elsewhere.',
    options: [
      { label: 'Poke it with a long spear', hint: 'gold, and noise', outcomes: [{ text: 'The ceiling comes down with a crash that can be felt in the teeth. After that it is only a matter of digging.', effects: { gold: 90, noise: 2 } }] },
      { label: 'Be very quick', hint: 'gold, or wounds', outcomes: [
        { weight: 1, text: 'You were very quick.', effects: { gold: 130 } },
        { weight: 1, text: 'You were quick. The ceiling was quicker.', effects: { gold: 60, hurt: 3, noise: 2 } }] },
      { label: 'Let it lie', hint: 'nothing', outcomes: [{ text: 'You go round it, close to the wall. Behind you something sighs, and a few more coins drop onto the heap, to encourage the next ones.' }] },
    ],
  },
  echo: {
    title: 'An early echo', sign: 'Your own voices, from ahead', k: 'tale', dens: ['barrow', 'trollDen', 'wolves'],
    text: '“What is that?” asks somebody up ahead, in your voice. “What is that?” you ask. In this chamber the echo comes first.',
    options: [
      { label: 'Listen to what you will say next', hint: 'luck', outcomes: [
        { weight: 2, text: '“Watch out, on the left!” it calls. You watch out, on the left. There was something there, and now there is no longer.', effects: { bless: 'strong' } },
        { weight: 1, text: '“Ow,” it says.', effects: { hurt: 2 } }] },
      { label: 'Say nothing at all', hint: 'a little glory', outcomes: [{ text: 'You cross in silence. Ahead of you somebody crosses in silence too. At the far side he bows to you.', effects: { glory: 3 } }] },
    ],
  },
  cup: {
    title: 'A cup on a stone', sign: 'A single drop falls, and then another', k: 'tale', dens: ['barrow', 'wyrm'],
    text: 'One drop an hour falls from the ceiling into the cup, and it is full to the brim. Nobody has drunk from it, or else nobody who did was able to tell of it.',
    options: [
      { label: 'Let the hero drink', hero: true, hint: 'strength, or wounds', outcomes: [
        { weight: 3, text: 'It is cold and tastes of iron and thunder. Your hero breathes out, and the torches burn higher.', effects: { bless: 'strong' } },
        { weight: 1, text: 'Your hero says that it is quite all right, and sits down for a moment, and does not look at all well.', effects: { hurt: 2 } }] },
      { label: 'Ask the one who knows herbs', who: 'healer', hint: 'rest for the wounded, and strength', outcomes: [{ text: 'She smells at it, throws something green in and hands it round. “A sip each,” she says. “He who takes two will see his grandmother.”', effects: { heal: true, bless: 'tough' } }] },
      { label: 'Pour it out and take the cup', hint: 'gold', outcomes: [{ text: 'Where the water runs the stone goes soft. But the cup is good silver.', effects: { gold: 70, glory: -1 } }] },
    ],
  },
  cubs: {
    title: 'The young ones', sign: 'Something whimpers', k: 'tale', dens: ['wolves', 'wolves', 'trollDen'],
    text: 'Four small ones lie in a hollow, and not one of them has its eyes open yet. They have smelt you, and crawl towards you, because nobody has told them yet who you are.',
    options: [
      { label: 'Cover them up again', hint: 'glory', outcomes: [{ text: 'You lay a cloak over them. From the dark, two lights watch you do it, and then they go out, and nobody follows you.', effects: { glory: 4 } }] },
      { label: 'Take one along', hint: 'a companion, and noise', outcomes: [{ text: 'It bites the biggest of you in the thumb and falls asleep in his hood. From now on it is not clear who belongs to whom, but both of them fight like three.', effects: { bless: 'strong', noise: 1 } }] },
      { label: 'Sell them at the next market', hint: 'gold, at the price of glory', outcomes: [{ text: 'They bring a good price. The one who carried them does not want his share.', effects: { gold: 80, glory: -4, noise: 1 } }] },
    ],
  },
  breath: {
    title: 'A warm wind', sign: 'A warm wind comes, and goes, and comes', k: 'tale', dens: ['wyrm', 'wyrm'],
    text: 'It blows out of the depths, and after a while it blows in again. The walls are hot to the touch. It takes some time until the first of you says what all of you are thinking.',
    options: [
      { label: 'Walk only when it breathes in', hint: 'nothing will have heard you', outcomes: [{ text: 'It is the slowest march of your life. But nothing down there changes its rhythm.', effects: { noise: -3 } }] },
      { label: 'Use the draught to dry your clothes', hint: 'rest for the wounded', outcomes: [{ text: 'One need not be afraid and wet. You sit for an hour by the largest stove in the world.', effects: { heal: true } }] },
      { label: 'Run', hint: 'a little gold, and noise', outcomes: [{ text: 'You run, and the floor, as it turns out, is strewn with coins. They ring at every step, and you pick up what you can.', effects: { gold: 70, noise: 2 } }] },
    ],
  },
  wrapped: {
    title: 'Something is wrapped up here', sign: 'Grey threads hang from the ceiling', k: 'tale', dens: ['trollDen', 'wolves', 'wyrm'],
    text: 'It hangs from the ceiling in grey threads, as long as a man, and turns slowly. Now and then it twitches.',
    options: [
      { label: 'Cut it open', hint: 'a warrior, or a bite', outcomes: [
        { weight: 3, text: 'A warrior falls out, head first, and goes on with the sentence that had been interrupted. It was a curse, and a good one.', effects: { join: ['swordsman', 1] } },
        { weight: 1, text: 'What falls out has too many legs, and was still resting.', effects: { hurt: 2, noise: 1 } }] },
      { label: 'Knock on it first', hint: 'a warrior, and a slower way', outcomes: [
        { weight: 2, text: '“Occupied,” it says in a muffled voice. And then: “No, wait! Help!”', effects: { join: ['swordsman', 1], noise: 1 } },
        { weight: 1, text: 'Nothing answers, and it does so very deliberately. You go on.' }] },
      { label: 'Burn the threads', hint: 'noise, and whatever falls down', outcomes: [{ text: 'They go up like straw. Coins and buckles rain down, from all those who were here before.', effects: { gold: 70, noise: 2, glory: -1 } }] },
    ],
  },
  ledger: {
    title: 'Somebody has been keeping accounts', sign: 'A pen scratches', k: 'tale', dens: ['wyrm', 'barrow'],
    text: 'A small grey man sits at a desk and writes. “One cup, silver, dented,” he says without looking up. “Are you here to bring something, or to take something away? It is not the same form.”',
    options: [
      { label: '“To take something away.”', hint: 'gold', outcomes: [{ text: 'He sighs, enters it, and counts it out for you. “Sign here,” he says. “He will want to see it.” It is not clear whom he means.', effects: { gold: 110, noise: 1 } }] },
      { label: '“To check the books.”', hint: 'a treasure, or noise', outcomes: [
        { weight: 1, text: 'He turns white, and then whiter. From a drawer he takes a thing that he had entered as lost, and presses it into your hand. “That can surely be settled between ourselves.”', effects: { treasure: true } },
        { weight: 1, text: '“At last,” he says, and brings out nine hundred years of them. You slip away at the third volume. He calls after you, loudly.', effects: { noise: 2, glory: 1 } }] },
      { label: 'Ask whether he would like to go home', hint: 'glory', outcomes: [{ text: 'He puts down the pen. Nobody had ever asked him that. He goes up the way you came and leaves the lamp burning for you.', effects: { glory: 5, noise: -1 } }] },
    ],
  },

  // ── Those who wait to be found ──
  cage: {
    title: 'The one in the cage', sign: 'Somebody is singing, badly', k: 'captive',
    text: 'The cage is made of good strong beams, and the man in it has carved half of them into spoons. “I am for the feast,” he says. “They wanted me fatter. I have been giving my dinner to the rats.”',
    options: [
      { label: 'Let him out', hint: 'a warrior', outcomes: [{ text: 'He takes the largest of his spoons, weighs it in his hand, and then a sword instead.', effects: { join: ['swordsman', 1], glory: 1 } }] },
      { label: 'Ask the way first', hint: 'a warrior, and a quiet way', outcomes: [{ text: '“Left, left, and then do not breathe,” he says. He goes in front.', effects: { join: ['swordsman', 1], noise: -2 } }] },
    ],
  },
  two: {
    title: 'Two of five', sign: 'Somebody is counting aloud', k: 'captive', dens: ['trollDen', 'barrow', 'wyrm'],
    text: 'Two warriors have barricaded themselves in a corner behind their shields, and that, they say, was nine days ago. They have been taking turns to be brave.',
    options: [
      { label: 'Take them along', hint: 'warriors', outcomes: [{ text: '“Whose turn is it now?” asks one. “Theirs,” says the other, and looks at you, and for the first time in nine days they both put down their shields.', effects: { join: ['swordsman', 2] } }] },
      { label: 'Share what you have, and ask about the others', hint: 'a warrior, and glory', outcomes: [{ text: 'They tell you three names. One of them goes home, to tell them there. The other stays, for the same reason.', effects: { join: ['swordsman', 1], glory: 5 } }] },
    ],
  },
  kettle: {
    title: 'The cook', sign: 'A kettle is bubbling', k: 'captive', dens: ['trollDen', 'wolves'],
    text: 'An old woman stands at a kettle and stirs. They caught her in spring and found out that she can cook. “They have not had a stomach ache since,” she says grimly. “I know how to do something about that.”',
    options: [
      { label: 'Ask her to come along', hint: 'somebody who heals', outcomes: [{ text: 'She throws a bundle of something into the kettle, puts the lid on and ties her kerchief. “In a quarter of an hour,” she says, “they will have other worries.”', effects: { join: ['healer', 1] } }] },
      { label: 'Ask for a bowl', hint: 'rest for the wounded', outcomes: [{ text: 'It closes wounds and opens the eyes. She goes home alone, she says: nobody has ever dared to speak to her on the road.', effects: { heal: true, glory: 2 } }] },
    ],
  },
  ledge: {
    title: 'The one on the ledge', sign: 'An arrow is lying on the ground. Another lies beside it', k: 'captive',
    text: 'A bowman sits high up on a ledge with the last arrow on the string. Below him lies what it was that he used the others on. “Are you real?” he calls down. “The last ones were not.”',
    options: [
      { label: 'Tell him a bad joke', hint: 'a bowman', outcomes: [{ text: 'There is a long silence. “They would have told a better one,” he says, and climbs down.', effects: { join: ['archer', 1] } }] },
      { label: 'Throw him up a full quiver', hint: 'a bowman, and a little glory', outcomes: [{ text: 'He catches it with one hand. Then he comes down, and two of those that you had taken for stones get up and run away.', effects: { join: ['archer', 1], glory: 2, noise: 1 } }] },
    ],
  },
  chained: {
    title: 'The one in chains', sign: 'A chain rattles, and it sounds impatient', k: 'captive', weight: 0.35,
    text: 'There are more chains here than would be needed for an ox. Whoever is in them looks up, and it is suddenly clear why. “You took your time,” says a voice that is used to command.',
    options: [
      { label: 'Strike off the chains', hint: 'somebody’s service, and noise', outcomes: [{ text: 'At the last blow they all fall at once. “Somebody here has my sword,” says the hero, and goes on ahead to ask for it.', effects: { join: ['hero', 1], noise: 2 } }] },
      { label: 'Ask what it is worth', hint: 'gold, at the price of glory', outcomes: [{ text: 'A ring, a belt buckle, and a look that you will remember for some time. Then the hero goes past you and up into the light, without a word.', effects: { gold: 160, glory: -5 } }] },
    ],
  },
  guide: {
    title: 'The one who knows the way', sign: 'Somebody small is standing in the dark', k: 'captive', dens: ['barrow', 'wolves', 'wyrm'],
    text: 'A girl with a lamp stands at the fork as if she had been told to wait for you. Her brother went in here, she says, and he was not as sensible as she is.',
    options: [
      { label: 'Find him with her', hint: 'a warrior', outcomes: [{ text: 'He is stuck in a hole, up to the ribs, and has been too proud to shout. When he has been pulled out he is two heads taller than she is, and does what she tells him.', effects: { join: ['swordsman', 1], noise: -1 } }] },
      { label: 'Let her lamp go in front', hint: 'luck', outcomes: [{ text: 'She knows every stone. Before the last corner she gives you the lamp and turns back: her brother has just come home by himself, she says, she can hear it. You hear nothing.', effects: { bless: 'tough', noise: -1 } }] },
    ],
  },

  // ── Water, warmth and old altars ──
  spring: {
    title: 'Water in the dark', sign: 'Water is running', k: 'spring', weight: 2,
    text: 'A spring comes out of the rock, clear and very cold. Nothing that lives here goes near it. That speaks for the water.',
    options: [
      { label: 'Wash the wounds', hint: 'rest for the wounded', outcomes: [{ text: 'It stings, and then it does not hurt any more. That is more than can be said for most things down here.', effects: { heal: true } }] },
      { label: 'Fill the skins and go on', hint: 'a little gold', outcomes: [{ text: 'At the bottom of the basin lie coins: people have made wishes here. You leave the largest one where it is, for politeness’ sake.', effects: { gold: 40 } }] },
    ],
  },
  altar: {
    title: 'A forgotten altar', sign: 'Somebody has lit candles', k: 'spring', dens: ['barrow', 'trollDen', 'wyrm'],
    text: 'Nobody remembers any more to whom it belonged. But somebody remembers that it is there: the candles are fresh.',
    options: [
      { label: 'Ask for strength', cost: 30, hint: 'harder blows until you come out', outcomes: [{ text: 'The silver is gone from the stone before anyone has looked away. In your hands the swords feel like twigs.', effects: { bless: 'strong' } }] },
      { label: 'Ask for protection', cost: 30, hint: 'tougher warriors until you come out', outcomes: [{ text: 'For a moment it smells of spring and of home. Then it is dark again, but it is a different darkness: it stands on your side.', effects: { bless: 'tough' } }] },
      { label: 'Light one more candle', hint: 'glory', outcomes: [{ text: 'You ask for nothing. That seems not to have happened here for a long time.', effects: { glory: 4 } }] },
    ],
  },
  stones: {
    title: 'Warm stones', sign: 'It grows warmer', k: 'spring', dens: ['trollDen', 'wolves', 'wyrm'],
    text: 'A dry chamber, with straw, and stones that somebody has warmed. Those who sleep here have only just gone out. One could lie down for an hour. One would have to be very tired, or very brave.',
    options: [
      { label: 'Sleep for an hour', hint: 'rest for the wounded', outcomes: [
        { weight: 3, text: 'You sleep like the stones. When you leave, one of you makes the bed.', effects: { heal: true } },
        { weight: 1, text: 'You are woken by somebody who asks, quite reasonably, who has been sleeping in his bed. The conversation is short.', effects: { heal: true, hurt: 2, noise: 1 } }] },
      { label: 'Look under the straw', hint: 'gold', outcomes: [{ text: 'What everybody keeps under the straw: silver, and half a cheese.', effects: { gold: 60 } }] },
    ],
  },
  moss: {
    title: 'The moss that shines', sign: 'A green light, very faint', k: 'spring', dens: ['barrow', 'wolves', 'trollDen'],
    text: 'The walls are covered with moss, and the moss gives light, and where it has been touched it goes dark, as if it were ticklish.',
    options: [
      { label: 'Let the healer gather it', who: 'healer', hint: 'rest for the wounded, and tougher warriors', outcomes: [{ text: 'She takes only a little from each place and talks to it the whole time. Laid on a wound it hums. Nobody is allowed to laugh.', effects: { heal: true, bless: 'tough' } }] },
      { label: 'Lay it on the wounds', hint: 'rest for the wounded', outcomes: [
        { weight: 3, text: 'It works. Some of you will glow in the dark for a few days, and will hear about it for much longer.', effects: { heal: true } },
        { weight: 1, text: 'There are two kinds of moss. This was the other one.', effects: { hurt: 1 } }] },
    ],
  },
});

/** A hoard in a wyrm's halls is a question of how much one dares to take. Elsewhere one simply takes it. */
export const WYRM_GOLD = {
  title: 'Gold to the knees', text: 'It lies here as leaves lie in autumn. At every step it slides and rings a little, and each time the warm wind stops for a moment.',
  all: { label: 'Take all of it', hint: 'gold, and noise', text: 'You fill helmets, hoods and boots. It can be heard far down.' },
  some: { label: 'Take a handful each', hint: 'half the gold, in silence', text: 'It is the hardest thing you have done today. Nothing stirs.' },
};

/** Who sleeps at the bottom: a name, what is noticed of it beforehand, and what it can do. */
export interface DenMaster { name: string; sign: string; trick: string }
export const DEN_MASTERS: Record<LairKind, DenMaster> = moddable('denMasters', {
  wolves: { name: 'The leader of the pack', sign: 'Two lights, and they do not blink', trick: 'It howls, and others come.' },
  barrow: { name: 'The lord of the mound', sign: 'Somebody is sitting on a high seat', trick: 'Once he calls back one of his fallen.' },
  trollDen: { name: 'The troll mother', sign: 'The ground trembles at every step', trick: 'Near her, wounds close as fast as they are made.' },
  wyrm: { name: 'The old wyrm', sign: 'Gold as far as the light reaches, and it breathes', trick: 'It sleeps, as long as nothing has woken it.' },
  raiders: { name: 'Their leader', sign: 'Somebody gives an order', trick: 'They do not stay long.' },
});

/** What is noticed of the other chambers. */
export const DEN_SIGNS = {
  few: ['Something is breathing in the dark', 'Bones crack between teeth', 'Eyes shine, and go out'],
  many: ['Steps, and many of them', 'A whole crowd is squabbling in there'],
  hoard: ['Something glitters', 'Chests stand along the wall'],
  quest: ['A light that comes from no lamp'],
  done: 'Nothing stirs here any more',
};

export const denTexts = (): string[] => [
  ...Object.values(DEN_TALES).flatMap((e) => [e.title, e.sign, e.text, ...e.options.flatMap((o) => [o.label, o.hint, ...o.outcomes.map((r) => r.text)])]),
  WYRM_GOLD.title, WYRM_GOLD.text, ...[WYRM_GOLD.all, WYRM_GOLD.some].flatMap((o) => [o.label, o.hint, o.text]),
  ...Object.values(DEN_MASTERS).flatMap((m) => [m.name, m.sign, m.trick]),
  ...DEN_SIGNS.few, ...DEN_SIGNS.many, ...DEN_SIGNS.hoard, ...DEN_SIGNS.quest, DEN_SIGNS.done,
];

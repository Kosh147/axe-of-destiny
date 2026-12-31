// What a band may meet on its travels (Extended). Each meeting stands on the map before anyone comes near, and can
// be walked round. Plain data, like content/events.ts; core/encounters.ts reads it. The texts name nobody's gods, so
// that they fit every game.

import type { EncounterKind } from '../core/encounters';
import { moddable } from '../core/mods';
import type { TerrainId, UnitType } from '../core/types';
import type { EventDef } from './events';
import { LADY_MEETINGS } from './ladies';

export interface MeetingEffects {
  gold?: number;
  glory?: number;
  /** Someone falls in with the band; with no room there, they wait in the hall. 'hero' is the hero of one's own people. */
  join?: [UnitType, number];
  treasure?: true;
  /** All wounds close. */
  heal?: true;
  /** The hero, or whoever leads, is hurt: so many hit points, never the last one. */
  hurt?: number;
  /** Half of the month's march is spent, or all of it. */
  slow?: 'half' | 'all';
  /** The country for so many tiles around is told of. */
  land?: number;
  /** The way to the nearest den nobody has found is told. */
  den?: true;
  /** One of the common warriors becomes a hero (core/heroes.ts). */
  rise?: true;
  /** It comes to blows. */
  fight?: EncounterKind;
}
export interface MeetingOutcome { weight?: number; text: string; effects?: MeetingEffects; /** The part of a tale that follows (content/chains.ts). */ next?: string }
export interface MeetingOption {
  label: string;
  hint: string;
  cost?: number;
  /** Only a band led by a hero can do it. */
  hero?: true;
  outcomes: MeetingOutcome[];
}
export interface MeetingDef {
  title: string;
  /** What is seen from afar. */
  sign: string;
  text: string;
  scene: EventDef['scene'];
  terrain: TerrainId[];
  options: MeetingOption[];
}

export const MEETINGS: Record<string, MeetingDef> = moddable('meetings', {
  stranger: {
    title: 'A stranger by the fire', sign: 'Someone sits by a fire, alone', scene: 'quest', terrain: ['grass', 'forest', 'hills', 'tundra', 'mountains'],
    text: 'An old man in a wide hat sits by a very small fire. He does not look up. “I ask one riddle,” he says, “and I ask it once.”',
    options: [
      { label: 'Let the hero answer', hero: true, hint: 'glory and knowledge, or a long night', outcomes: [
        { weight: 3, text: 'Your hero thinks until the fire is almost out, and then says it. The old man laughs, and draws in the ashes all the country around.', effects: { glory: 4, land: 7 } },
        { weight: 2, text: 'It was not that. The old man explains it, at length, and by the time he has finished it is morning.', effects: { slow: 'all' } }] },
      { label: 'Share your supper', hint: 'rest for the wounded', outcomes: [{ text: 'He eats for three. In the morning he is gone, and nobody’s wounds hurt any more.', effects: { heal: true, slow: 'half' } }] },
      { label: 'Wish him a good evening', hint: 'nothing', outcomes: [{ text: '“It was,” he says.' }] },
    ],
  },
  leftBehind: {
    title: 'Left behind', sign: 'Someone is lying by the path', scene: 'lament', terrain: ['grass', 'forest', 'hills', 'tundra'],
    text: 'A warrior lies under a tree with an arrow in the leg. The tracks of the others go on without him.',
    options: [
      { label: 'Carry him along', hint: 'a warrior, and a slower march', outcomes: [{ text: 'He curses at every stone on the road. By evening he is walking, and still cursing, and one of yours.', effects: { join: ['swordsman', 1], slow: 'half', glory: 1 } }] },
      { label: 'Leave him bread and water', hint: 'a little glory', outcomes: [{ text: 'He thanks you. He knows how far it is to anywhere.', effects: { glory: 1 } }] },
      { label: 'Take his silver', hint: 'gold, at the price of glory', outcomes: [{ text: 'He says nothing, but he looks at each of your faces for a while, as if to learn them.', effects: { gold: 60, glory: -5 } }] },
    ],
  },
  wagon: {
    title: 'A wagon in the mud', sign: 'A wagon stands across the way', scene: 'settle', terrain: ['grass', 'forest', 'hills'],
    text: 'A merchant’s wagon has sunk to its axles. Its master has stopped swearing, and begun to pray, and is not good at it.',
    options: [
      { label: 'Put your shoulders to it', hint: 'gold, and a slower march', outcomes: [{ text: 'It comes out with a sound like a giant’s kiss. He pays without being asked, which is how one knows he is frightened of you.', effects: { gold: 70, glory: 1, slow: 'half' } }] },
      { label: 'Ask what he is selling', cost: 110, hint: 'a treasure', outcomes: [{ text: '“For people in a hurry I have a special price,” he says. It is indeed special. So is the thing.', effects: { treasure: true } }] },
      { label: 'Help yourselves', hint: 'gold, at the price of glory', outcomes: [
        { weight: 3, text: 'He watches you unload. “At least it is lighter now,” he says.', effects: { gold: 130, glory: -7 } },
        { weight: 1, text: 'He whistles. His guards were not praying: they were lying in the ditch.', effects: { glory: -4, fight: 'robbers' } }] },
    ],
  },
  toll: {
    title: 'A rope across the way', sign: 'Armed men wait by the path', scene: 'raid', terrain: ['forest', 'hills', 'mountains', 'grass'],
    text: 'A rope has been tied across the path, and behind it stand people with axes. Whoever uses this road, they say, helps to keep it in repair.',
    options: [
      { label: 'Cut the rope', hint: 'a fight', outcomes: [{ text: 'So the rope will need repair as well.', effects: { fight: 'robbers' } }] },
      { label: 'Pay', cost: 60, hint: 'a free road', outcomes: [{ text: 'They lift the rope very politely, and wish you a safe journey. From them it means something.' }] },
      { label: 'Let the hero speak to them', hero: true, hint: 'warriors, or a fight', outcomes: [
        { weight: 3, text: '“How much do you earn here?” asks your hero. They look at each other. Two of them are already untying the rope.', effects: { join: ['swordsman', 2], glory: 2 } },
        { weight: 2, text: 'Your hero speaks well, but one of them had a brother in some town that you will remember.', effects: { fight: 'robbers' } }] },
    ],
  },
  openGrave: {
    title: 'An open grave', sign: 'The earth has been turned over here', scene: 'lair', terrain: ['tundra', 'hills', 'grass'],
    text: 'The mound has been opened, and from the inside. Something still glimmers down there, a little deeper than an arm can reach.',
    options: [
      { label: 'Climb down', hint: 'a treasure, or worse', outcomes: [
        { weight: 3, text: 'Whoever lived here has moved out in a hurry and forgotten the best of it.', effects: { treasure: true } },
        { weight: 3, text: 'You are not the first to climb down. You are the first whom they heard coming.', effects: { fight: 'dead' } }] },
      { label: 'Close it again', hint: 'glory, and a slower march', outcomes: [{ text: 'You fill it in and set the stone upright. At night the wind says something that sounds like thanks.', effects: { glory: 4, slow: 'half' } }] },
      { label: 'Go on, quickly', hint: 'nothing', outcomes: [{ text: 'Nobody looks back, and everybody mentions afterwards that they did not.' }] },
    ],
  },
  child: {
    title: 'A child on the path', sign: 'A small figure stands on the path', scene: 'envoy', terrain: ['forest', 'grass', 'hills'],
    text: 'A little girl stands in the middle of the path, barefoot and perfectly calm. She says that she knows the way home, and that it is you who are lost.',
    options: [
      { label: 'Take her home', hint: 'glory, and a slower march', outcomes: [
        { weight: 2, text: 'It is a long way and she talks through all of it. Her mother counts her fingers, and then yours, and bakes for everybody.', effects: { glory: 4, slow: 'half', heal: true } },
        { weight: 1, text: 'She leads you to a hollow oak, says “here”, and steps inside. There is nobody in it, but it is not empty.', effects: { treasure: true, slow: 'half' } }] },
      { label: 'Ask her the way', hint: 'knowledge', outcomes: [{ text: 'She tells you, with all the bends, and she is right about every one of them.', effects: { land: 6 } }] },
      { label: 'Walk round her', hint: 'who knows', outcomes: [{ weight: 2, text: 'She waves until you are out of sight.' }, { weight: 1, text: 'In the evening you come round a bend, and there she stands, barefoot and perfectly calm.', effects: { slow: 'all' } }] },
    ],
  },
  coldFarm: {
    title: 'A farm without smoke', sign: 'A farm, and no smoke over it', scene: 'burn', terrain: ['grass', 'forest', 'hills', 'tundra'],
    text: 'The door stands open, the porridge on the table is cold, and there is not a footprint in the yard. The dog has been tied up. The rope is there.',
    options: [
      { label: 'Search the house', hint: 'gold, or worse', outcomes: [
        { weight: 3, text: 'Under the hearthstone lies what they had saved. Nobody will come back for it.', effects: { gold: 90 } },
        { weight: 3, text: 'Everyone has looked in the cellar when somebody at last looks up at the rafters.', effects: { fight: 'spiders' } },
        { weight: 1, text: 'In the oven sits a boy with a kitchen knife. He will not say what he saw, but he will not stay here either.', effects: { join: ['swordsman', 1], glory: 1 } }] },
      { label: 'Sleep in the byre', hint: 'rest for the wounded', outcomes: [{ text: 'It is dry, and there is hay. In the night something walks round the wall three times, and goes away.', effects: { heal: true, slow: 'half' } }] },
      { label: 'Shut the door and go', hint: 'nothing', outcomes: [{ text: 'Somebody says that the porridge was still steaming. Nobody wants to have heard it.' }] },
    ],
  },
  spring: {
    title: 'A warm spring', sign: 'Steam rises between the stones', scene: 'peace', terrain: ['mountains', 'hills', 'tundra'],
    text: 'Steam rises among the rocks. The water is warm and clear as glass, and at the bottom lie coins of kings of whom nobody has heard.',
    options: [
      { label: 'Bathe', hint: 'rest for the wounded', outcomes: [{ text: 'Old wounds close, and old quarrels too. It takes until evening to get everybody out.', effects: { heal: true, slow: 'half' } }] },
      { label: 'Throw some silver into the lake', cost: 30, hint: 'luck', outcomes: [
        { weight: 2, text: 'The ripples run outwards, and then, slowly, back again.', effects: { glory: 3, heal: true } },
        { weight: 1, text: 'Something in the water considers it, and pushes something else up onto the stones.', effects: { treasure: true } }] },
      { label: 'Gather the coins', hint: 'gold, at the price of glory', outcomes: [{ weight: 2, text: 'By the time the last one is out, the water has gone cold.', effects: { gold: 110, glory: -5 } }, { weight: 1, text: 'The spring is somebody’s bath. He is as tall as a pine, and he has only a towel on.', effects: { fight: 'giant' } }] },
    ],
  },
  champion: {
    title: 'A champion at the crossing', sign: 'A warrior stands in the way, sword on shoulder', scene: 'raid', terrain: ['grass', 'hills', 'mountains', 'tundra', 'forest'],
    text: 'One warrior in good mail bars the way, and is eating an apple. “I fight the best of each band that passes,” he says. “So far it has been a dull summer.”',
    options: [
      { label: 'Let the hero fight him', hero: true, hint: 'great glory, or wounds', outcomes: [
        { weight: 3, text: 'It lasts until noon. Then he lowers his sword, bows, and gives your hero the other half of the apple.', effects: { glory: 7, hurt: 1 } },
        { weight: 1, text: 'It lasts until dark, and neither can win. “Then I have been standing in the wrong place,” he says, and picks up his bundle.', effects: { glory: 5, hurt: 2, join: ['hero', 1] } },
        { weight: 2, text: 'It does not last long. He helps your hero up, and is kind about it, which is the worst of all.', effects: { glory: -1, hurt: 3 } }] },
      { label: 'All at once, then', hint: 'gold, at the price of glory', outcomes: [{ text: 'He has time to say what he thinks of it. It is a good suit of mail, though.', effects: { gold: 90, glory: -9 } }] },
      { label: 'Find another crossing', hint: 'a slower march', outcomes: [{ text: 'You can hear him sigh, and bite into the apple.', effects: { slow: 'half' } }] },
    ],
  },
  cloudWoman: {
    title: 'She counts the clouds', sign: 'A woman sits on a rock, looking up', scene: 'envoy', terrain: ['hills', 'mountains', 'tundra', 'grass'],
    text: 'An old woman sits on a rock and counts the clouds aloud. She has seen everything that they have passed over, and will tell of it, for a fee.',
    options: [
      { label: 'Ask about the land', cost: 40, hint: 'knowledge of the country around', outcomes: [{ text: 'She describes it hill by hill, and is only wrong about one of the bridges.', effects: { land: 10 } }] },
      { label: 'Ask about monsters', cost: 25, hint: 'the way to a den', outcomes: [{ text: '“That one,” she says, and points at nothing. “With the bones outside.” She turns out to be right.', effects: { den: true } }] },
      { label: 'Count with her', hint: 'who knows', outcomes: [{ weight: 2, text: 'It is a very peaceful evening.', effects: { heal: true, slow: 'half' } }, { weight: 1, text: '“You have missed one,” she says, and gives you something for trying.', effects: { treasure: true, slow: 'half' } }] },
    ],
  },
  stag: {
    title: 'A white stag', sign: 'Something white moves among the trees', scene: 'quest', terrain: ['forest'],
    text: 'A stag stands between the trees, white from hoof to antler. He looks at you, takes a few steps, and waits.',
    options: [
      { label: 'Follow him', hint: 'who knows', outcomes: [
        { weight: 2, text: 'He leads you all day by paths that are on no map, and at dusk he is gone. Now they are on yours.', effects: { land: 8, slow: 'half' } },
        { weight: 1, text: 'He stops in a clearing and strikes the moss with his hoof. There is iron under it, and it has not rusted.', effects: { treasure: true, slow: 'half' } },
        { weight: 1, text: 'He walks into a cave. What walks out of it is not a stag.', effects: { fight: 'bear' } }] },
      { label: 'String a bow', hint: 'gold, at the price of glory', outcomes: [{ weight: 2, text: 'The skin will fetch a good price. In the evening nobody is hungry.', effects: { gold: 100, glory: -5 } }, { weight: 1, text: 'The arrow comes back.', effects: { hurt: 2 } }] },
      { label: 'Bow to him', hint: 'a little glory', outcomes: [{ text: 'He bows too. Nobody will believe you.', effects: { glory: 2 } }] },
    ],
  },
  trap: {
    title: 'A beast in a pit', sign: 'Something growls under the ground', scene: 'lair', terrain: ['forest', 'mountains', 'hills', 'tundra'],
    text: 'Somebody has dug a pit and forgotten it. In it sits a bear, who has not forgotten anything.',
    options: [
      { label: 'Let the hero help it out', hero: true, hint: 'glory, or wounds', outcomes: [
        { weight: 3, text: 'Your hero lowers a tree trunk and steps back. The bear climbs out, breathes in your hero’s face, and leaves.', effects: { glory: 5 } },
        { weight: 2, text: 'The bear climbs out. It has been thinking all this time about whom to begin with.', effects: { glory: 2, fight: 'bear' } }] },
      { label: 'Shoot it from above', hint: 'gold', outcomes: [{ text: 'It is not much of a hunt, but the skin does not say so.', effects: { gold: 50 } }] },
      { label: 'Leave it a ham', hint: 'nothing', outcomes: [{ text: 'It eats, looking at you all the while. You have the feeling that this was not the end of it.' }] },
    ],
  },
  // ─── Out of the fairy tales ───
  door: {
    title: 'A door in the rock', sign: 'There is a door in the bare rock', scene: 'lair', terrain: ['mountains', 'hills'],
    text: 'A door stands in the bare rock, with a knocker in the shape of a nose. “Do not pull it,” says the nose. “People always pull it.”',
    options: [
      { label: 'Ask politely to be let in', hint: 'a treasure, or nothing', outcomes: [
        { weight: 2, text: '“Well,” says the nose, “that is new.” The door opens just far enough for a hand, and something is put into it.', effects: { treasure: true } },
        { weight: 3, text: '“Thank you for asking,” says the nose. “No.”' }] },
      { label: 'Pull the nose', hint: 'gold, or wounds', outcomes: [{ text: 'It sneezes gold, for quite some time.', effects: { gold: 110 } }, { text: 'It bites.', effects: { hurt: 3 } }] },
      { label: 'Wipe your boots and go on', hint: 'a little glory', outcomes: [{ text: '“Somebody brought you up properly,” says the door behind you.', effects: { glory: 1 } }] },
    ],
  },
  fox: {
    title: 'A fox with advice', sign: 'A fox sits on a stump, as if by appointment', scene: 'envoy', terrain: ['forest', 'hills', 'tundra'],
    text: '“I sell advice,” says the fox, “three pieces for one cheese, or for silver. The first is free: never pay a fox in advance.”',
    options: [
      { label: 'Pay for the other two', cost: 40, hint: 'the way to a den, or a lesson', outcomes: [
        { weight: 3, text: '“Second: there is a den, and here is the way to it. Third: do not tell them who sent you.”', effects: { den: true } },
        { weight: 1, text: '“Second,” calls the fox, already a good way off, “see the first.”' }] },
      { label: 'Send the hero after the fox', hero: true, hint: 'a treasure, or a long night', outcomes: [
        { weight: 2, text: 'The chase goes nine times round the wood. In the end the fox drops what it was carrying, out of respect.', effects: { treasure: true, slow: 'all' } },
        { weight: 2, text: 'Nine times round the wood, and then the tracks lead up a tree and stop there.', effects: { slow: 'all' } }] },
      { label: 'Say that you have no cheese', hint: 'nothing', outcomes: [{ text: '“They all say that,” says the fox, and makes a note of it.' }] },
    ],
  },
  spinners: {
    title: 'Three at one wheel', sign: 'A spinning wheel hums among the stones', scene: 'quest', terrain: ['mountains', 'hills', 'tundra', 'forest'],
    text: 'Three old women sit at one spinning wheel. One has a broad foot, one a broad thumb and one a broad lip. It is not wool that they are spinning.',
    options: [
      { label: 'Ask to see your own thread', hint: 'glory, or a fright', outcomes: [
        { weight: 2, text: 'It is longer than you had feared, and there is a knot in it. “That is today,” they say.', effects: { glory: 4 } },
        { weight: 1, text: '“This one?” asks the third, and for a moment she has the scissors in her hand. For the rest of the day everybody walks very carefully.', effects: { slow: 'half' } }] },
      { label: 'Let the hero hold the yarn', hero: true, hint: 'rest for the wounded', outcomes: [{ text: 'By evening your hero’s arms are asleep, and every wound in the band has been sewn up so neatly that the warriors show them round.', effects: { heal: true, slow: 'half', glory: 1 } }] },
      { label: 'Pay for a better thread', cost: 60, hint: 'glory', outcomes: [{ text: 'They bite the silver, and tie something into your thread. You will hear what it was when it is sung about.', effects: { glory: 5 } }] },
    ],
  },
  giantChild: {
    title: 'A child as tall as a pine', sign: 'Something very large is crying', scene: 'lament', terrain: ['mountains', 'tundra', 'hills'],
    text: 'A giant’s child sits in the valley and cries, and the brook is rising. It has lost its doll. The doll, as far as can be made out, was a bear.',
    options: [
      { label: 'Help to look for it', hint: 'gold, and the rest of the march', outcomes: [{ text: 'The doll is found in a cave, and is not pleased about it. The child claps its hands, which brings down a small avalanche, and empties its pockets for you.', effects: { gold: 120, glory: 2, slow: 'all' } }] },
      { label: 'Make a doll out of a helmet', hint: 'a little glory', outcomes: [{ text: 'The helmet is called Buttercup now, and has been given a bed of moss.', effects: { glory: 3 } }] },
      { label: 'Tiptoe away', hint: 'nothing, or a fight', outcomes: [
        { weight: 3, text: 'The crying stops behind you, and you stop too. Then it begins again, and you go on.' },
        { weight: 1, text: '“And what have you done to my little one?” asks the mountain behind you.', effects: { fight: 'giant' } }] },
    ],
  },
  bell: {
    title: 'The bell under the water', sign: 'A bell is ringing, and there is no tower', scene: 'peace', terrain: ['hills', 'forest', 'tundra', 'mountains'],
    text: 'At the bottom of the lake lies a village, roofs and all, and its bell rings for supper. Somebody down there is waving to you.',
    options: [
      { label: 'Send the hero down to supper', hero: true, hint: 'a treasure, or a long night', outcomes: [
        { weight: 3, text: 'The soup was cold, says your hero, and the people were charming. They would not let a guest go home with empty hands.', effects: { treasure: true, slow: 'half' } },
        { weight: 2, text: 'Your hero was gone for as long as it takes to eat a bowl of soup. Up here it was the rest of the month.', effects: { glory: 2, slow: 'all' } }] },
      { label: 'Wave back', hint: 'a little glory', outcomes: [{ text: 'The whole village comes out to wave. For a moment you have the feeling that it is you who are under water.', effects: { glory: 2 } }] },
      { label: 'Throw some silver into the lake', cost: 30, hint: 'a warrior', outcomes: [{ text: 'A wet young man climbs out, salutes, and says that he has been sent up with the change.', effects: { join: ['swordsman', 1] } }] },
    ],
  },
  boots: {
    title: 'Boots in a hurry', sign: 'A pair of boots stands on the path', scene: 'settle', terrain: ['forest', 'hills', 'tundra', 'mountains'],
    text: 'A pair of boots stands on the path, toes to the north, and taps. There is nobody in them.',
    options: [
      { label: 'Let somebody try them on', hint: 'knowledge, or a slower march', outcomes: [
        { weight: 3, text: 'He is back before the others have finished laughing. He has seen seven leagues of country, and lost his hat in it.', effects: { land: 9 } },
        { weight: 1, text: 'They set off north with him, and it takes until evening to catch up.', effects: { slow: 'half' } }] },
      { label: 'Sell them to the first merchant', hint: 'gold', outcomes: [{ text: 'He pays at once, and puts them on. You can hear him asking them to stop for quite a long time.', effects: { gold: 80 } }] },
      { label: 'Turn them to the south', hint: 'nothing', outcomes: [{ text: 'They think about it. Then they stroll off to the south, like somebody who has all the time in the world.' }] },
    ],
  },
  ford: {
    title: 'The champion at the ford', sign: 'One man stands in the middle of the way', scene: 'raid', terrain: ['forest', 'hills', 'tundra', 'mountains'],
    text: 'He has beaten nineteen heroes, he says, and heroes bore him by now. He will fight only somebody nobody has ever heard of. He yawns, and leans on an axe as tall as himself.',
    options: [
      { label: 'Send the best of your common warriors', hint: 'somebody may rise, or be hurt', outcomes: [
        { weight: 3, text: 'It is over so quickly that he asks for it to be shown to him again. Then he hands over his axe and his place in the songs, and walks home, whistling. The others make room at the fire for the one who won.', effects: { rise: true } },
        { weight: 2, text: 'Your warrior lands in the water, back first, nineteen times. “Not bad,” says the champion, and holds out a hand. “Come again when you have practised.”', effects: { hurt: 1, glory: 1, slow: 'half' } }] },
      { label: 'Send the hero, whatever he says', hero: true, hint: 'glory, and wounds', outcomes: [{ text: '“Twenty,” sighs the champion, and is mistaken.', effects: { glory: 5, hurt: 2 } }] },
      { label: 'Wade across farther down', hint: 'a slower march', outcomes: [{ text: 'He watches you with his boots dry. “Many do that,” he calls.', effects: { slow: 'half' } }] },
    ],
  },
  // Not on the map: it follows a fight in the wild, now and then (core/heroes.ts).
  stoodOut: {
    title: 'Somebody stood out', sign: 'The others are talking about one of your warriors', scene: 'quest', terrain: [],
    text: 'When the line broke, one of the common warriors stepped into the gap and stayed there, and the others came back to him one after another. Nobody had given an order. Now they sit round the fire and are careful not to look at him.',
    options: [
      { label: 'Let him lead', hint: 'a warrior becomes a hero', outcomes: [{ text: 'He says that there must be some mistake. Then he gets up and sees to the watch, and there is no mistake.', effects: { rise: true } }] },
      { label: 'Give him silver and a seat by the fire', cost: 30, hint: 'glory', outcomes: [{ text: 'He is glad that it has ended like this. He buys a cow with it, and calls it after you.', effects: { glory: 4 } }] },
    ],
  },
  ...LADY_MEETINGS,
});

/** Every text of the meetings, for checking translations. */
export const meetingTexts = (): string[] => Object.values(MEETINGS).flatMap((e) => [e.title, e.sign, e.text, ...e.options.flatMap((o) => [o.label, o.hint, ...o.outcomes.map((r) => r.text)])]);

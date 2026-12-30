// The names of the wild lands, and what is told about them. A random world takes its names from LANDS; a world out
// of the atlas has names of its own (core/europe.ts), and any of the LAND_TALES. Plain data; core/regions.ts reads it.

import { moddable } from '../core/mods';

export type LandKind = 'mountains' | 'forest' | 'hills' | 'moor';

/** Name, and the tale that goes with it. */
export const LANDS: Record<LandKind, [string, string][]> = moddable('lands', {
  mountains: [
    ['The Giants’ Teeth', 'A giant once bit into the world here, to find out whether it was cheese. He left his teeth in it, and has been in a bad temper ever since.'],
    ['The Grey Widows', 'Nine peaks in white veils look out for nine husbands who went to sea. On still nights they can be heard agreeing that it is all the fault of the weather.'],
    ['The Wolf’s Jaw', 'When the sun goes down between the two highest peaks, the valley people count their children. So far the number has always been right.'],
    ['Heaven’s Doorstep', 'A shepherd climbed up here to complain to the gods in person. He came down very quiet, with a new pair of boots.'],
    ['The Sleeping Kings', 'Seven kings lay down here until they should be needed. Now and then one turns over, and the maps have to be drawn again.'],
    ['The Anvil', 'Something is being forged under these mountains. Nobody has ordered it, and nobody dares to ask when it will be ready.'],
    ['The Wind’s Cradle', 'Every wind is born here, and goes out into the world to learn a trade. The north wind comes home for the winter.'],
    ['The Stone Fleet', 'These were ships once, and in a great hurry. The sea went away in the night, and the crews have still not agreed on whose watch it was.'],
    ['The Ravens’ Table', 'Two ravens hold court here and know everything. They tell it to anyone who asks, but they tell it both at once.'],
    ['The Crooked Crown', 'The mountain king lent his crown to a troll for one evening. This is where the troll sat down on it.'],
  ],
  forest: [
    ['The Whispering Wood', 'The trees here repeat what they have heard. Lovers go round it, and so do thieves; tax collectors walk straight through, very slowly.'],
    ['The Old Mother', 'It is said that all the forests of the world were planted from her cones. She expects to be visited, and she notices who has not wiped their feet.'],
    ['The Lantern Wood', 'Small lights walk between the trunks after dark. Follow them and you will find a treasure, or a bog. The bog is nearer.'],
    ['Nobody’s Forest', 'Three kings fought over it for thirty years. In the end the forest was asked, and it said no.'],
    ['The Green Hall', 'Oaks hold up the roof, moss lies on the floor, and there is always one place laid at the table. It is better not to sit there.'],
    ['The Bears’ Parliament', 'Once a year the bears meet here to settle what is to be done about people. So far they have always fallen asleep before the vote.'],
    ['The Wood of Lost Axes', 'A woodcutter dropped his axe here and was offered a golden one. Since then a great many axes have been dropped, and none of them given back.'],
    ['The Hundred Paths', 'There are a hundred ways into this wood and one way out. The one way out moves about.'],
    ['The Sleepers’ Wood', 'Whoever lies down under these birches dreams of the place where they were happiest. Some travellers have been here for quite a while.'],
    ['The Black Needle', 'So thick that snow has never touched the ground here. Under the branches it is still the autumn of some other year.'],
    ['The Fox’s Larder', 'The fox who lives here owes something to everyone in three valleys, and has explained to each of them why it is not the right moment.'],
    ['The Singing Pines', 'They know one song, and it has a great many verses. The last person to hear the end of it went in as a boy.'],
  ],
  hills: [
    ['The Barrow Downs of the Old Folk', 'Every hill has a door, and behind every door somebody is still at dinner. Knocking is thought to be bad manners.'],
    ['The Troll’s Washing', 'A troll wife spread her blankets out to dry, and the sun came up. The folds can still be seen, and so, in a certain light, can she.'],
    ['The Shepherd’s Knees', 'Old Hill sat down to rest and told his sheep to wait. The grass has grown over his knees, and the sheep are still waiting.'],
    ['The Three Brothers', 'Three brothers divided their father’s land, and each took the hill the other two wanted. They have not spoken since, being hills.'],
    ['The Humming Hills', 'Put an ear to the ground and you will hear humming. The wise say it is water, and the wiser say nothing and move their beds.'],
    ['The Cloud Pastures', 'Clouds come down here to graze when nobody is looking. In spring the grass is found cropped short, and quite wet.'],
    ['The Hills of the Lost Bet', 'Two giants wagered on who could throw farther. The hills are the throws. What the stake was may be guessed from the hole in the middle.'],
    ['The Butter Hills', 'The cows of the hidden folk graze here, and leave no tracks. A churn left out at midnight is full by morning, or gone.'],
  ],
  moor: [
    ['The White Silence', 'Words freeze here as they leave the mouth. In spring they thaw, and the whole plain talks at once about last winter’s soup.'],
    ['The Bone Meadow', 'Something large came here to die, and took its time about it. Children of the reindeer people slide down its ribs.'],
    ['The Field of Seven Moons', 'On the longest night seven moons rise over this moor. Six of them are looking for something they have dropped.'],
    ['The Cold Hearth', 'This was the kitchen of the first giants. The fire has been out since before there were people, and the cook has not forgiven it.'],
    ['The Edge of the Quilt', 'Whoever made the world pulled a blanket over it, and it was too short. This is the part that sticks out.'],
    ['The Sleepless Moor', 'In summer the sun does not set here, and nobody can sleep. By midsummer even the stones have begun to argue.'],
  ],
});

/** Tales for lands that got their names elsewhere: they must fit any of their kind. */
export const LAND_TALES: Record<LandKind, string[]> = moddable('landTales', {
  mountains: [
    'No two maps agree on how many peaks there are, because no two people have come back from counting them.',
    'The people of the valleys say good morning to the mountains. Once, long ago, somebody forgot, and they still speak of the winter that came after.',
    'There is a pass, and there is an old woman who knows where it is. She gives directions gladly. She has never given the same ones twice.',
    'In clear weather one can see from the top as far as the place one started from, and that is usually when people sit down and cry.',
  ],
  forest: [
    'The first trees here were already old when somebody thought of the word for tree. They are polite to visitors, but they do not remember names.',
    'Grandmothers begin their stories with this wood, and they always stop just where the path does.',
    'A squirrel can go from one end to the other without touching the ground. It takes nine days, and it is said that one of them wrote a poem about it.',
    'There is a clearing in the middle where it is always the same afternoon. Those who have found it are reluctant to say more.',
  ],
  hills: [
    'From far off they look like sleepers under one blanket. From close by they look the same, and that is why the sheep walk so carefully.',
    'Somebody built rings of stones on the tops and did not say what for. Every village has an answer, and is ashamed of the answer of the next one.',
    'The road goes round them, though it would be shorter to go across. Ask the road.',
    'Every hill has been fought over at least twice, mostly by the same two families.',
  ],
  moor: [
    'It is so flat here that one can watch a guest arrive for three days, and have time to think of a reason not to be at home.',
    'The wind has been looking for a tree here for a thousand years.',
    'There are footprints in the frost each morning, coming from the north. There are never any going back.',
    'Nobody has ever got lost here, because there is nothing to be lost from.',
  ],
});

/** How the page begins, whatever the land is called. */
export const LAND_OPENINGS: Record<LandKind, string[]> = moddable('landOpenings', {
  mountains: ['The path went up, and then forgot that it had been a path.', 'First the birds fell silent, then the wind did, and then the mountains stood there as if they had been waiting.', 'They had looked like clouds for three days. On the fourth day they had shadows.'],
  forest: ['The trees closed behind the last warrior like a door that somebody has been told not to slam.', 'It grew dark at noon, and it smelled of mushrooms and of very old secrets.', 'At the edge of the wood hung a horseshoe. A little farther on hung the horse’s opinion of the place, in the form of its tracks going home.'],
  hills: ['The land began to rise and fall, slowly, like something asleep.', 'Beyond the last fence there was a hill, and beyond the hill another, and not one of them had been asked.', 'The smoke of the last village went out of sight, and the larks went on as if nothing had happened.'],
  moor: ['After the last bush there was nothing, and after that there was a great deal more of it.', 'The horizon took a step back, and then another, to have a better look at the newcomers.', 'The frost wrote something on the shields overnight. Nobody could read it, and nobody liked the handwriting.'],
});

/** What the page ends with when someone is said to be there. */
export const LAND_RUMOURS = moddable('landRumours', [
  'A shepherd without sheep points with his staff: something waits farther in.',
  'There is smoke ahead, a single thread of it, where no house should be.',
  'The scouts come back and will only say that you had better see for yourselves.',
  'Somebody has marked the stones with chalk. The marks all point the same way.',
]);
/** And when nobody is. */
export const LAND_QUIET = moddable('landQuiet', [
  'Nothing stirs. It is the kind of quiet that is listening.',
  'For tonight there is a fire, and bread, and nobody to be afraid of.',
  'One of the warriors carves his name into the first good surface, and spells it wrong.',
]);

export type WaterKind = 'river' | 'bay' | 'strait' | 'lake';
/** Rivers, bays, straits and lakes of a random world. The names suit every game. */
export const WATERS: Record<WaterKind, string[]> = moddable('waters', {
  river: ['The Silverthread', 'The Old Wanderer', 'The Grumbler', 'The Ferryman’s River', 'The Milkmaid', 'The Nine Bends', 'The Late Riser', 'The Winding Sister', 'The Mill-turner', 'The Bride’s Ribbon', 'The Cold Mother', 'The Otter Stream', 'The Talker', 'The Salmon Road', 'The Lost Shoe', 'The Honeywater'],
  bay: ['The Bay of Broken Oars', 'Herring Bay', 'The Drowned Bell Bay', 'The Giant’s Bowl', 'The Bay of Good Mornings', 'Seal Bay', 'The Widow’s Harbour', 'The Bay of Lost Anchors', 'Amber Bay', 'The Quiet Water', 'The Bay of Tall Tales', 'Whalebone Bay', 'The Moon’s Mirror', 'The Net-mender’s Bay'],
  strait: ['The Needle’s Eye', 'The Narrow Greeting', 'The Hurry', 'The Whale’s Throat', 'The Keyhole', 'The Shouting Sound', 'The Sound of Two Winds', 'The Cat’s Leap'],
  lake: ['The Mermaid’s Cup', 'Lake Nobody', 'The Sleeping Eye', 'The Sky’s Puddle', 'The Pike’s Kingdom', 'The Bottomless'],
});

/** Every text here, for checking translations. */
export const landTexts = (): string[] => [
  ...Object.values(LANDS).flat(2), ...Object.values(LAND_TALES).flat(), ...Object.values(LAND_OPENINGS).flat(), ...LAND_RUMOURS, ...LAND_QUIET, ...Object.values(WATERS).flat()];

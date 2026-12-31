// Things that happen in a chieftain's lands and ask for a decision (Extended). Everything about them is here as
// plain data, so that a modification can change it; core/events.ts reads it. The texts name nobody's gods, so
// that they fit every game. `{place}` is the settlement it happens in and `{rival}` another chieftain.

import { moddable } from '../core/mods';
import type { UnitType } from '../core/types';
import { LADY_EVENTS, type LadyScene } from './ladies';

export interface Effects {
  /** Gold won, before it is scaled to the size of the realm. What an option costs is `cost`. */
  gold?: number;
  glory?: number;
  /** Share of the people of the place who come (or, below 0, are lost). */
  pop?: number;
  /** Share of its storehouse lost. */
  store?: number;
  /** Volunteers for the hall. 'hero' is the hero of the chieftain's own people. */
  join?: [UnitType, number];
  treasure?: true;
  /** How the other chieftain's feelings change. */
  goodwill?: number;
  /** The other chieftain's lands are told of. */
  land?: true;
  daughter?: -1;
  /** A den of monsters near by begins to roam. */
  wakes?: true;
  /** Gold that comes back later, perhaps. */
  venture?: { gold: number; months: number; chance: number };
}
export interface Outcome { weight?: number; text: string; effects?: Effects }
export interface Option { label: string; hint: string; cost?: number; outcomes: Outcome[] }
export interface EventDef {
  title: string;
  text: string;
  scene: 'raid' | 'burn' | 'settle' | 'lair' | 'drowned' | 'envoy' | 'peace' | 'lament' | 'quest' | LadyScene;
  needs?: { coast?: true; rival?: true; daughter?: true; den?: true; pop?: number };
  options: Option[];
}

export const EVENTS: Record<string, EventDef> = moddable('events', {
  hunger: {
    title: 'A thin harvest', scene: 'lament',
    text: 'Rain has spoiled the grain around {place}. The old people there say they are not hungry, and give their bread to the children.',
    options: [
      { label: 'Send grain', cost: 50, hint: 'glory', outcomes: [{ text: 'The carts reach {place} before the snow. Nobody there will forget who sent them.', effects: { glory: 3 } }] },
      { label: 'They must manage', hint: 'some will leave', outcomes: [{ text: 'Carts roll away from {place}, and some of the houses stay dark.', effects: { pop: -0.12 } }] },
    ],
  },
  wreck: {
    title: 'A wreck on the shore', scene: 'drowned', needs: { coast: true },
    text: 'A strange ship has broken on the rocks near {place}. There are men in the surf, and there is good cloth in the hold.',
    options: [
      { label: 'Save the men', hint: 'glory, and perhaps a warrior', outcomes: [{ weight: 2, text: 'They are pulled out half dead. One of them has nowhere else to go, and stays.', effects: { glory: 2, join: ['swordsman', 1] } }, { weight: 1, text: 'They are pulled out half dead, and go home to tell of it.', effects: { glory: 3 } }] },
      { label: 'Save the cloth', hint: 'gold, at the price of glory', outcomes: [{ text: 'The cloth is dry by evening. Nobody speaks of the men.', effects: { gold: 70, glory: -4 } }] },
    ],
  },
  brothers: {
    title: 'Two brothers, one farm', scene: 'peace',
    text: 'Two brothers of {place} both claim their father’s farm. They have stopped speaking, and begun to sharpen things.',
    options: [
      { label: 'Divide it, and pay for the fence', cost: 20, hint: 'glory', outcomes: [{ text: 'Each is sure that the other got the better half. That is how one knows a fair judgement.', effects: { glory: 2 } }] },
      { label: 'Let silver decide', hint: 'gold, at the price of glory', outcomes: [{ text: 'The richer brother was in the right, as it turned out.', effects: { gold: 40, glory: -3 } }] },
      { label: 'Let them fight for it', hint: 'who knows', outcomes: [{ text: 'They fight until noon, then laugh, and come to your hall together to look for a better quarrel.', effects: { join: ['swordsman', 2] } }, { text: 'One of them wins the farm. He sells it before winter and goes away.', effects: { glory: -1, pop: -0.04 } }] },
    ],
  },
  smith: {
    title: 'A smith on the road', scene: 'quest',
    text: 'A wandering smith knocks at the gate of {place}. What he carries in his sack hums when a storm is near. He names a price, and does not name it twice.',
    options: [
      { label: 'Pay him', cost: 120, hint: 'a treasure', outcomes: [{ text: 'He counts the silver, nods, and is gone by morning. The thing in the hall still hums.', effects: { treasure: true } }] },
      { label: 'Send him on', hint: 'nothing', outcomes: [{ text: 'He shrugs. Somebody down the road will have the silver, and the luck.' }] },
    ],
  },
  sickness: {
    title: 'The coughing sickness', scene: 'lament',
    text: 'It began with a pedlar. Now every second house in {place} has someone lying by the fire.',
    options: [
      { label: 'Send those who can heal', cost: 60, hint: 'most will live', outcomes: [{ weight: 3, text: 'They sleep in the byres and boil herbs day and night. The sickness passes.', effects: { glory: 1 } }, { weight: 1, text: 'They do what they can, but the winter does the rest.', effects: { pop: -0.06 } }] },
      { label: 'Shut the gates', hint: 'some will die', outcomes: [{ text: 'Nobody goes in and nobody comes out. When the gates are opened again, there is digging to do.', effects: { pop: -0.1 } }] },
      { label: 'It will pass', hint: 'who knows', outcomes: [{ weight: 2, text: 'It passes, and takes a hard toll on its way.', effects: { pop: -0.2 } }, { weight: 1, text: 'And so it does.' }] },
    ],
  },
  singer: {
    title: 'A singer at the door', scene: 'envoy', needs: { rival: true },
    text: 'A singer with a cracked voice and a long memory asks for a place at your table. Last winter it was {rival} who fed him.',
    options: [
      { label: 'Give him the good seat', cost: 40, hint: 'glory', outcomes: [{ text: 'By spring they sing of you in places you have never seen.', effects: { glory: 4 } }] },
      { label: 'Ask for songs about {rival}', cost: 20, hint: 'laughter, and an offended neighbour', outcomes: [{ text: 'The one about the bath-house is repeated everywhere, and reaches {rival} within the week.', effects: { glory: 1, goodwill: -15, join: ['swordsman', 1] } }] },
      { label: 'There is no room', hint: 'he will tell of it', outcomes: [{ text: 'He makes a song of that too. It is short and it is catchy.', effects: { glory: -2 } }] },
    ],
  },
  masterless: {
    title: 'Men without a master', scene: 'raid',
    text: 'A dozen warriors whose lord is dead have made camp outside {place}. They are polite, so far.',
    options: [
      { label: 'Hire them', cost: 70, hint: 'warriors', outcomes: [{ text: 'They wash, and turn out to be quite presentable.', effects: { join: ['swordsman', 3] } }] },
      { label: 'Give them land', hint: 'more people', outcomes: [{ text: 'By summer they quarrel about hens like everyone else.', effects: { pop: 0.1 } }] },
      { label: 'Drive them off', hint: 'who knows', outcomes: [{ text: 'They go, looking back over their shoulders.', effects: { glory: 1 } }, { text: 'They go by night, by way of the storehouse.', effects: { store: 0.6 } }] },
    ],
  },
  mound: {
    title: 'Lights on the old mound', scene: 'lair', needs: { den: true },
    text: 'Three nights running, a blue light has burned on the grave-mound beyond {place}. The young men have already found their spades.',
    options: [
      { label: 'Dig', hint: 'a treasure, or worse', outcomes: [{ weight: 4, text: 'Under a stone lies something that was made to be used, not buried.', effects: { treasure: true } }, { weight: 3, text: 'There is silver, and a skull that seems to be smiling.', effects: { gold: 90 } }, { weight: 4, text: 'There is nothing in the mound. That night, something in the wild wakes and comes to see who was digging.', effects: { wakes: true } }] },
      { label: 'Let the dead lie', hint: 'glory', outcomes: [{ text: 'The light burns one more night, and goes out.', effects: { glory: 1 } }] },
    ],
  },
  merchant: {
    title: 'A merchant with a plan', scene: 'settle', needs: { coast: true },
    text: 'A merchant in {place} knows where amber is cheap and where it is dear. All he lacks is a ship, a crew and your silver.',
    options: [
      { label: 'Give him the silver', cost: 100, hint: 'he may be back in half a year with twice as much', outcomes: [{ text: 'He sails with the morning tide, waving. He waves a little too long.', effects: { venture: { gold: 210, months: 6, chance: 0.75 } } }] },
      { label: 'Wish him luck', hint: 'nothing', outcomes: [{ text: 'He says that luck was the one thing he had already.' }] },
    ],
  },
  plenty: {
    title: 'A year of plenty', scene: 'peace',
    text: 'The barns of {place} are so full that the doors no longer shut. Everyone has an idea of what to do about it.',
    options: [
      { label: 'Hold a feast', hint: 'glory and a volunteer', outcomes: [{ text: 'It lasts nine days. On the tenth, people start asking whose idea it was, and thank you.', effects: { glory: 3, join: ['archer', 1] } }] },
      { label: 'Sell the grain', hint: 'gold', outcomes: [{ text: 'The buyers grumble at the price, and pay it.', effects: { gold: 80 } }] },
      { label: 'Call in new families', hint: 'more people', outcomes: [{ text: 'They come with goats, grandmothers and great hopes.', effects: { pop: 0.12 } }] },
    ],
  },
  runaway: {
    title: 'Someone at the back door', scene: 'envoy', needs: { rival: true },
    text: 'A man has run from the hall of {rival}, and begs for shelter in {place}. His back shows why he ran.',
    options: [
      { label: 'Take him in', hint: 'glory, and an angry neighbour', outcomes: [{ text: 'He sleeps for two days. Then he asks what needs mending.', effects: { glory: 3, goodwill: -15 } }] },
      { label: 'Send him back', hint: 'a grateful neighbour, at the price of glory', outcomes: [{ text: '{rival} sends thanks. Your own people say nothing, and say it loudly.', effects: { glory: -3, goodwill: 15 } }] },
      { label: 'Ask what he knows, and let him go', hint: 'what lies around the hall of {rival}', outcomes: [{ text: 'He draws it all in the ashes with a stick: the hall, the roads, the dogs.', effects: { land: true, goodwill: -5 } }] },
    ],
  },
  fire: {
    title: 'Fire in the night', scene: 'burn',
    text: 'A candle, a cat and a dry summer: a third of {place} is ash by morning.',
    options: [
      { label: 'Help them build', cost: 70, hint: 'nobody leaves', outcomes: [{ text: 'The new roofs are better than the old ones. The cat has been forgiven.', effects: { glory: 1 } }] },
      { label: 'Leave them to it', hint: 'some will leave', outcomes: [{ text: 'Some build again. Others look at the ashes, and then at the road.', effects: { pop: -0.15 } }] },
    ],
  },
  stranger: {
    title: 'A stranger with a scarred hand', scene: 'quest',
    text: 'A stranger in a good cloak has beaten everyone in {place} at wrestling, one after another, and is now bored.',
    options: [
      { label: 'Offer a place worthy of a hero', cost: 100, hint: 'a hero may join', outcomes: [{ weight: 3, text: 'The stranger looks at the hall, at you, and at the beer, and unpacks.', effects: { join: ['hero', 1] } }, { weight: 1, text: 'The stranger drinks to your health for three days and is gone, and so is the silver.' }] },
      { label: 'Wrestle', hint: 'glory, one way or the other', outcomes: [{ text: 'You win. Perhaps you were allowed to; nobody dares to ask.', effects: { glory: 3 } }, { text: 'You land in the pigsty. The whole of {place} was watching.', effects: { glory: -2 } }] },
    ],
  },
  herds: {
    title: 'Something takes the sheep', scene: 'lair',
    text: 'Every morning {place} counts its sheep, and every morning there are fewer. The shepherds no longer go out alone, or at all.',
    options: [
      { label: 'Send hunters', cost: 30, hint: 'pelts, with luck', outcomes: [{ weight: 3, text: 'They come back with more pelts than they can carry.', effects: { gold: 80 } }, { weight: 1, text: 'They come back with one pelt, and two men fewer.', effects: { pop: -0.04 } }] },
      { label: 'Keep the sheep indoors', hint: 'a hungry spring', outcomes: [{ text: 'The sheep are safe, and thin. So are the people.', effects: { pop: -0.06 } }] },
    ],
  },
  suitor: {
    title: 'A suitor', scene: 'peace', needs: { rival: true, daughter: true },
    text: 'A cousin of {rival} has come with gifts, a clean shirt and a question about your daughter. She has seen him, and has not said no.',
    options: [
      { label: 'Give them your blessing', hint: 'goodwill and glory', outcomes: [{ text: 'She sails with him, and gives the orders before they are out of the harbour.', effects: { daughter: -1, goodwill: 30, glory: 2, gold: 60 } }] },
      { label: 'She is too young', hint: 'a small offence', outcomes: [{ text: 'He goes home with his gifts. The shirt is no longer clean.', effects: { goodwill: -5 } }] },
    ],
  },
  spy: {
    title: 'A man who counts gates', scene: 'envoy', needs: { rival: true },
    text: 'The watch of {place} has caught a pedlar with no wares and a drawing of your walls. He admits that {rival} paid him for it.',
    options: [
      { label: 'Ask {rival} for a ransom', hint: 'gold', outcomes: [{ text: 'The silver comes quickly, with a letter that explains nothing.', effects: { gold: 70, goodwill: -5 } }] },
      { label: 'Send him home with a gift', hint: 'goodwill', outcomes: [{ text: '{rival} is so ashamed that a real messenger comes to apologise.', effects: { goodwill: 15, glory: 1 } }] },
      { label: 'Make him talk', hint: 'what lies around the hall of {rival}', outcomes: [{ text: 'He draws another set of walls, and this time they are not yours.', effects: { land: true, goodwill: -10 } }] },
    ],
  },
  cheese: {
    title: "The runaway cheese", scene: 'settle',
    text: "The great cheese of {place}, two years in the making, has rolled off its cart and is on its way downhill. It is passing houses.",
    options: [
      { label: "Send the warriors after it", cost: 20, hint: "honour of a kind", outcomes: [{ weight: 2, text: "They catch it at the river. Songs are made, all of them short.", effects: { glory: 3 } }, { weight: 1, text: "It wins. Three warriors limp home and will not speak of it.", effects: { glory: -1 } }] },
      { label: "Let it go: it has earned it", hint: "who knows", outcomes: [{ weight: 1, text: "It stops at the door of a poor widow, who asks no questions.", effects: { glory: 1, pop: 0.04 } }, { weight: 1, text: "It goes through the door of a merchant. He wants to be paid for the door.", effects: { gold: -20 } }] },
    ],
  },
  statue: {
    title: "A statue of you", scene: 'quest',
    text: "{place} has put up a statue of you. The nose was done by a beginner, and children are already hanging buckets on it.",
    options: [
      { label: "Praise it loudly", hint: "the people will love you", outcomes: [{ weight: 1, text: "They are so pleased that they start on a second one, with your horse. It has your nose.", effects: { glory: 3 } }] },
      { label: "Pay for a new nose", cost: 40, hint: "it can only get better", outcomes: [{ weight: 2, text: "The new nose is noble, straight and much admired. People ask who it is.", effects: { glory: 4 } }, { weight: 1, text: "The new nose is larger.", effects: { glory: 1 } }] },
    ],
  },
  ghost: {
    title: "The ghost in the mead cellar", scene: 'lair',
    text: "Something moans in the cellar of {place} every night, and every morning a barrel is empty. The cellarman says that it is a ghost, and has to sit down.",
    options: [
      { label: "Lay the ghost", cost: 20, hint: "a clear head", outcomes: [{ weight: 1, text: "The ghost is found under a table, and it is the cellarman. He is made to drink water in public.", effects: { glory: 2, gold: 50 } }] },
      { label: "Sit up with it all night", hint: "who knows", outcomes: [{ weight: 1, text: "It is a real ghost, and good company. It tells you where it hid its silver.", effects: { gold: 90 } }, { weight: 1, text: "You wake at noon, alone, singing. The whole of {place} knows the song now.", effects: { glory: -2 } }] },
    ],
  },
  duel: {
    title: "An insult from abroad", scene: 'envoy', needs: { rival: true },
    text: "{rival} has told a full hall that your beard, or the place where it should be, reminds them of a wet hen. A messenger has come a long way to {place} to repeat it word for word.",
    options: [
      { label: "Send back something worse", hint: "laughter, and an offended neighbour", outcomes: [{ weight: 1, text: "Your answer has four verses and a chorus. Fishermen are singing it on both shores.", effects: { glory: 4, goodwill: -10 } }] },
      { label: "Send back a hen", cost: 10, hint: "goodwill", outcomes: [{ weight: 3, text: "The hen arrives dry, combed and with a ribbon. {rival} laughs until the benches shake, and keeps it.", effects: { goodwill: 20 } }, { weight: 1, text: "The hen arrives. It is not understood.", effects: { goodwill: -3 } }] },
    ],
  },
  ...LADY_EVENTS,
});

/** Every text of the events, for checking translations. */
export const eventTexts = (): string[] => Object.values(EVENTS).flatMap((e) => [e.title, e.text, ...e.options.flatMap((o) => [o.label, o.hint, ...o.outcomes.map((r) => r.text)])]);

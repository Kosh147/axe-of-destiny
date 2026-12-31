// Events and meetings about women (Extended, 0.48). Written like the others, in events.ts and meetings.ts, which take them in.

import type { EventDef } from './events';
import type { MeetingDef } from './meetings';

/** Pictures of their own (docs/scenes/README.md). */
export type LadyScene = 'accolade' | 'standard' | 'godspeed' | 'shadow' | 'maying' | 'crystal' | 'harper' | 'loom' | 'boat' | 'snowmaid' | 'pool' | 'swan';

export const LADY_EVENTS: Record<string, EventDef> = {
  banner: {
    title: 'A banner for the wall', scene: 'standard',
    text: 'Three winters long the lady of {place} has sat on the wall and sewn a banner. It is finished now, and it is magnificent, and the beast on it has your eyebrows.',
    options: [
      { label: 'Carry it before your warriors', hint: 'glory', outcomes: [{ text: 'She ties the last knot herself. Your warriors walk straighter behind it, and nobody mentions the eyebrows.', effects: { glory: 4 } }] },
      { label: 'Ask what she would like in return', cost: 40, hint: 'warriors', outcomes: [{ text: 'A sword, she says. It turns out that her two sisters would like one as well.', effects: { join: ['maiden', 2], glory: 1 } }] },
    ],
  },
  gatekeeper: {
    title: 'She held the gate', scene: 'accolade',
    text: 'Robbers came to {place} while the men were at the fair. The miller’s daughter shut the gate, stood on a barrel and held it until evening. Now she stands before you, and would rather be at the gate.',
    options: [
      { label: 'Make her a warrior', hint: 'a shieldmaiden, and glory', outcomes: [{ text: 'You lay the sword on her shoulder. She asks whether she may keep it, and she may.', effects: { join: ['maiden', 1], glory: 3 } }] },
      { label: 'Give her a dowry', cost: 60, hint: 'the place will flourish', outcomes: [{ text: 'Suitors come from three valleys. She has them hold the gate, one after another, and marries the one who asks for a barrel.', effects: { pop: 0.12, glory: 2 } }] },
      { label: 'Praise her, and ask about the mill', hint: 'who knows', outcomes: [{ text: 'She answers politely. The mill is well. The people of {place} look at their shoes.', effects: { glory: -1 } }] },
    ],
  },
  ribbon: {
    title: 'A ribbon for the road', scene: 'godspeed',
    text: 'On the steps of {place} a lady ties her ribbon round the arm of a young warrior who is to march in the morning. He has forgotten how to march. The others are waiting, and so are you.',
    options: [
      { label: 'Give him one more day', hint: 'glory', outcomes: [{ text: 'He comes back at dawn, on time, with the ribbon and a cheese. He will be the bravest of them all, or else he will have to explain himself at home.', effects: { glory: 3 } }] },
      { label: 'Let her come along', hint: 'a healer', outcomes: [{ text: 'She has set bones and drawn arrows since she was twelve. On the second day it is he who carries her bag.', effects: { join: ['healer', 1] } }] },
      { label: 'Ribbons for everyone', cost: 30, hint: 'goodwill at home', outcomes: [{ text: 'By noon there is not a yard of ribbon left in {place}, and four weddings are planned for the autumn.', effects: { glory: 2, pop: 0.06 } }] },
    ],
  },
  harper: {
    title: 'The end of the song', scene: 'harper', needs: { daughter: true, rival: true },
    text: 'The harper has been teaching your daughter a song for a month. It has four verses. Today somebody listened at the door, and there was no music at all.',
    options: [
      { label: 'Let them marry', hint: 'glory, and people for {place}', outcomes: [{ text: 'They settle in {place}, where nobody has slept before midnight since, and nobody minds.', effects: { daughter: -1, glory: 5, pop: 0.1 } }] },
      { label: 'Send the harper to {rival}', hint: 'goodwill, and a long silence', outcomes: [{ text: '{rival} is delighted with the harper. Your daughter does not speak to you until the first snow, and then only about the harper.', effects: { goodwill: 12 } }] },
      { label: 'Ask to hear the fifth verse', cost: 20, hint: 'laughter', outcomes: [{ text: 'He makes it up on the spot, crimson to the ears. It is the best of the five, and it is about you.', effects: { glory: 3 } }] },
    ],
  },
  loom: {
    title: 'She weaves what she sees', scene: 'loom', needs: { rival: true },
    text: 'In a tower at {place} lives a weaver who never looks out of the window, only into a mirror, and weaves whatever passes there. Lately it has been the hall of {rival}.',
    options: [
      { label: 'Look at the cloth', hint: 'what lies around the hall of {rival}', outcomes: [{ text: 'Every path is there, and every gate, and in one corner {rival}, asleep, with an open mouth.', effects: { land: true } }] },
      { label: 'Buy the cloth', cost: 70, hint: 'treasure', outcomes: [{ text: 'She rolls it up without a word. Something heavy has been woven into the hem.', effects: { treasure: true } }] },
      { label: 'Persuade her to look out of the window', hint: 'who knows', outcomes: [
        { weight: 2, text: 'Nothing terrible happens. She says that the colours are quite different, and takes a holiday.', effects: { glory: 3 } },
        { weight: 1, text: 'The mirror cracks from side to side. She sends you the bill.', effects: { gold: -40 } }] },
    ],
  },
  seeress: {
    title: 'The lady with the glass', scene: 'crystal',
    text: 'A lady in red has taken the best room in {place}, and looks into a ball of glass there. She sees everything, she says. She has not seen the bill yet.',
    options: [
      { label: 'Ask about gold', cost: 30, hint: 'gold, perhaps', outcomes: [
        { weight: 2, text: '“Under the third step,” she says. It is there, and so is somebody’s cat.', effects: { gold: 90 } },
        { weight: 1, text: '“You will pay thirty for a glass of water,” she says, and hands you the water.' }] },
      { label: 'Ask her to serve you', hint: 'a healer', outcomes: [{ text: '“I know,” she says. Her things are already packed. It turns out that the glass is for show, and that she is a very good doctor.', effects: { join: ['healer', 1] } }] },
      { label: 'Ask her to pay for the room', hint: 'honour of a kind', outcomes: [{ text: 'She did not see that coming. The innkeeper has your name carved over the door.', effects: { glory: 1 } }] },
    ],
  },
  mayqueen: {
    title: 'The queen of the May', scene: 'maying',
    text: 'The young people of {place} have chosen a queen of the May. She rides in on a white horse under a cloud of blossom, and by old custom her word is law until sunset.',
    options: [
      { label: 'Kneel like everyone else', hint: 'the people will love you', outcomes: [{ text: 'She thinks for a while and commands you to dance. You dance. People come from far away to live in a place like this.', effects: { pop: 0.1, glory: 2 } }] },
      { label: 'Pay for the feast', cost: 50, hint: 'much glory', outcomes: [{ text: 'They dance until the horse sits down. The song about it has your name in every verse, usually where a rhyme was wanted.', effects: { glory: 6 } }] },
      { label: 'Tax the blossom', hint: 'gold, at the price of glory', outcomes: [{ text: 'Until sunset her word is law, so you wait. After sunset you are the only one still in the meadow.', effects: { gold: 60, glory: -4 } }] },
    ],
  },
  parting: {
    title: 'She drew his shadow', scene: 'shadow', needs: { rival: true },
    text: 'A warrior of {rival} has come to {place} under a flag of peace and will not go home. A lady here has drawn round his shadow on the wall, and now, he says, he cannot leave without it.',
    options: [
      { label: 'Let him stay', hint: 'a warrior, and an offended neighbour', outcomes: [{ text: 'He stands beside his shadow every evening, and she beside him. {rival} wants to know who will pay for the horse.', effects: { join: ['swordsman', 1], goodwill: -6 } }] },
      { label: 'Let her go with him', hint: 'goodwill', outcomes: [{ text: 'They ride away on one horse. {rival} gives the wedding, and drinks to you twice.', effects: { goodwill: 20 } }] },
      { label: 'Send him the piece of wall', cost: 25, hint: 'laughter', outcomes: [{ text: 'It takes eleven men and an ox. It is the most talked-about wall in the world, and she has gone with it.', effects: { goodwill: 8, glory: 3 } }] },
    ],
  },
};

export const LADY_MEETINGS: Record<string, MeetingDef> = {
  boat: {
    title: 'A boat without oars', sign: 'A boat drifts among the reeds, and somebody is singing', scene: 'boat', terrain: ['grass', 'forest'],
    text: 'A lady in white sits in a painted boat, with a carpet under her and three candles in the bow. There are no oars. She is going wherever the river goes, she says, for she has never been anywhere at all.',
    options: [
      { label: 'Walk along the bank with her', hint: 'news of the country, and a slower march', outcomes: [{ text: 'She asks the name of every bird and every village, and you find that you know more than you thought. In the evening she waves until the bend hides her.', effects: { land: 8, slow: 'half', glory: 2 } }] },
      { label: 'Give her an oar and some bread', cost: 15, hint: 'glory, and perhaps more', outcomes: [
        { weight: 2, text: 'She gives you one of the candles for it. It does not burn down.', effects: { treasure: true } },
        { weight: 1, text: 'She rows in a circle, delighted. You can hear her laughing for a mile.', effects: { glory: 3 } }] },
      { label: 'Blow a kiss and march on', hint: 'nothing', outcomes: [{ text: 'Half of the band has blown one already.' }] },
    ],
  },
  swanMaid: {
    title: 'The swan looks back', sign: 'A swan larger than swans are', scene: 'swan', terrain: ['grass', 'tundra'],
    text: 'The swan comes ashore, shakes itself and is a young woman with a crown of pearls and wings she has not quite put away. A kite has been after her since morning. It is circling still.',
    options: [
      { label: 'Shoot at the kite', hint: 'treasure, or wounds', outcomes: [
        { weight: 3, text: 'It falls into the reeds, and somebody there swears like a sorcerer. She takes a pearl from her crown. “It is only the one,” she says. “I have a sister.”', effects: { treasure: true } },
        { weight: 1, text: 'The kite is quicker than it looked. It leaves with a hat and some hair, but it leaves.', effects: { hurt: 2, glory: 3 } }] },
      { label: 'Give her your cloak to hide under', hint: 'all wounds close', outcomes: [{ text: 'The kite goes home. She hands the cloak back, warm, and whoever wears it that night wakes without a scratch, and so do all the others.', effects: { heal: true } }] },
      { label: 'Look politely the other way', hint: 'nothing', outcomes: [{ text: 'When you look again, there is only a swan, and it seems to be laughing.' }] },
    ],
  },
  snowMaid: {
    title: 'A girl in the snow', sign: 'Somebody is walking there, and leaves no footprints', scene: 'snowmaid', terrain: ['tundra', 'mountains'],
    text: 'She wears a white coat stitched with frost, and holds out her hands to every flake. She has never seen a fire, she says, and her grandfather will not let her near one. Might she look at yours, from a distance?',
    options: [
      { label: 'Make a small fire, a long way off', hint: 'all wounds close, and a slower march', outcomes: [{ text: 'She watches it all evening from behind a fir tree. When she has gone, the wounds of your people are cold, and then they are not there.', effects: { heal: true, slow: 'half' } }] },
      { label: 'Tell her about summer', hint: 'the way ahead', outcomes: [{ text: 'She listens to the end, and one drop runs down her sleeve. Then she shows you which passes are open, and which only look it.', effects: { land: 10, den: true } }] },
      { label: 'Wrap up and hurry on', hint: 'nothing', outcomes: [{ text: 'She waves. It is much colder on that side of the hill.' }] },
    ],
  },
  poolside: {
    title: 'She sits by the pool', sign: 'Somebody sits on a stone by the water', scene: 'pool', terrain: ['forest'],
    text: 'Her brother drank from a hoofprint, she says, although she told him not to, and now he is a small goat. The goat looks at you. It does have a brother’s face.',
    options: [
      { label: 'Look for the witch', hint: 'a fight', outcomes: [{ text: 'The witch is not at home. What guards her house is.', effects: { fight: 'spiders' } }] },
      { label: 'Pay for a counter-spell in the next village', cost: 40, hint: 'a warrior', outcomes: [{ text: 'It works, but for the beard. His sister picks up a spear and says that somebody had better keep an eye on the pair of you.', effects: { join: ['maiden', 1], glory: 2 } }] },
      { label: 'Advise her not to let go of him', hint: 'glory', outcomes: [{ text: 'She dries her eyes and ties her belt round his neck. You leave them your lunch. The goat eats the wrapping first.', effects: { glory: 2 } }] },
    ],
  },
  blossom: {
    title: 'Somebody rides by', sign: 'The trees are in flower there, and nowhere else', scene: 'maying', terrain: ['forest', 'grass', 'hills'],
    text: 'She rides past on a white horse, and the branches bend down and burst into flower behind her. Nobody says who she is. The oldest among you takes his hat off, and he has never done that for you.',
    options: [
      { label: 'Kneel until she has passed', hint: 'all wounds close, and glory', outcomes: [{ text: 'She does not stop, but she smiles. The aches of the whole journey are gone, and there are petals in every helmet.', effects: { heal: true, glory: 3 } }] },
      { label: 'Ask for a gift', hero: true, hint: 'treasure, or wounded pride', outcomes: [
        { weight: 2, text: '“At last somebody asks,” she says, and takes a thing from her saddlebag that no saddlebag could hold.', effects: { treasure: true } },
        { weight: 1, text: 'She gives your hero an apple, as one does to a child, and it is a very good apple.', effects: { glory: -1, heal: true } }] },
      { label: 'Follow the flowers', hint: 'the country ahead, and a slower march', outcomes: [{ text: 'They lead you over three hills and end at a spring. From there you can see further than you ought to.', effects: { land: 12, slow: 'half' } }] },
    ],
  },
  bridge: {
    title: 'The lady of the bridge', sign: 'Somebody in mail is sitting on the bridge, reading', scene: 'shadow', terrain: ['grass', 'hills', 'forest'],
    text: 'She has sworn to follow only somebody who can beat her with the sword, and has been waiting here for seven years. She is on her fourth book. She marks the page and gets up.',
    options: [
      { label: 'Let your hero try', hero: true, hint: 'a shieldmaiden, or wounds', outcomes: [
        { weight: 3, text: 'It takes an hour, and both of them enjoy it. “At last,” she says, and fetches her bag. It is mostly books.', effects: { join: ['maiden', 1], glory: 3 } },
        { weight: 2, text: 'She helps your hero out of the river. “Nearly,” she says kindly, and finds her page.', effects: { hurt: 2, slow: 'half' } }] },
      { label: 'Ask what she is reading', hint: 'who knows', outcomes: [
        { weight: 1, text: 'Nobody has asked in seven years. By the last chapter she has decided that an oath can also be read in another way.', effects: { join: ['maiden', 1], slow: 'all' } },
        { weight: 1, text: 'She reads you the best part. It is about a fool who tried to cross a bridge. You wade.', effects: { slow: 'half', glory: 1 } }] },
      { label: 'Wade across, farther down', hint: 'a slower march', outcomes: [{ text: 'She does not look up. She turns the page rather loudly.', effects: { slow: 'half' } }] },
    ],
  },
  // Not on the map: it is `stoodOut` (meetings.ts) for a woman.
  stoodOutHer: {
    title: 'Somebody stood out', sign: 'The others are talking about one of your warriors', scene: 'accolade', terrain: [],
    text: 'When the line broke, she stepped into the gap and stayed there, and the others came back to her one after another. Nobody had given an order. Now they sit round the fire, and somebody has left the best place empty.',
    options: [
      { label: 'Let her lead', hint: 'a warrior becomes a hero', outcomes: [{ text: 'She kneels because one does, and gets up as somebody whom the others follow. The first thing she does is to have the pots washed.', effects: { rise: true } }] },
      { label: 'Give her silver and the best place by the fire', cost: 30, hint: 'glory', outcomes: [{ text: 'She shares the silver out, and the place as well. There is a great deal of singing.', effects: { glory: 4 } }] },
    ],
  },
};

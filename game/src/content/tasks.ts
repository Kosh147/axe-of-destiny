// The words of the odder quests (core/tasks.ts), and small talk: riddles, errands, the impatience of the gods and gossip
// from the villages. They name nobody's gods, so that they fit every game. `{place}` is a settlement, `{god}` a god.

import { moddable } from '../core/mods';

/** The first answer is the right one; the game puts them in another order. */
export interface Riddle { text: string; answers: string[] }
export const RIDDLES: Riddle[] = moddable('riddles', [
  { text: "I have a bed but never sleep, and a mouth but never eat.", answers: ["A river", "My brother-in-law", "A very sick king"] },
  { text: "The more you take from me, the bigger I grow.", answers: ["A hole", "A tax", "A cook’s appetite"] },
  { text: "I go round the whole house at night and leave no track. In the morning I am gone.", answers: ["The dark", "The cat", "The last of the cheese"] },
  { text: "Everyone has one, and other people use it more than you do.", answers: ["Your name", "Your axe", "Your good boat"] },
  { text: "I have teeth, and I never bite.", answers: ["A comb", "Grandfather", "A polite wolf"] },
  { text: "I am light as a feather, and the strongest warrior cannot hold me for long.", answers: ["Breath", "A grudge", "His beer"] },
  { text: "When I am young I am tall; when I am old I am short.", answers: ["A candle", "A hill in the rain", "A saga told by a busy man"] },
  { text: "I am always coming, and I never arrive.", answers: ["Tomorrow", "The man who owes you money", "Reinforcements"] },
  { text: "What goes up and down the hill all day, and never moves?", answers: ["The path", "A lazy shepherd", "The price of turnips"] },
  { text: "I follow you all day in the sun, and leave you as soon as it gets dark.", answers: ["Your shadow", "A fair-weather friend", "A goat with plans"] },
  { text: "Break me and I am better. Leave me whole and I am useless.", answers: ["An egg", "A promise", "The enemy’s gate"] },
  { text: "I have no legs and I run. I have no voice and I roar.", answers: ["The wind", "The cook, on fire", "A very small giant"] },
  { text: "What gets wetter the more it dries?", answers: ["A towel", "A sailor", "A long story"] },
  { text: "The one who makes it does not want it, the one who buys it does not use it, and the one who uses it does not know.", answers: ["A coffin", "A poem about taxes", "My aunt’s soup"] },
  { text: "I speak every language, and I was never taught one.", answers: ["An echo", "The skald, he says", "A drunk man"] },
  { text: "Poor men have it, rich men need it, and if you eat it you die.", answers: ["Nothing", "Pride", "The cook’s surprise pie"] },
]);

/** What is told of an errand done. */
export const ERRAND_NEWS: string[] = moddable('errandNews', [
  "The message is shouted over the fence of {place}. The answer was one word, and we will not repeat it.",
  "Your messenger reaches {place} and has forgotten the message. He makes up a better one.",
  "All of {place} came out to hear the word of the god. They had hoped for a juggler.",
  "The message is delivered at {place}. The dog there has taken the messenger’s left boot as a receipt.",
  "At {place} they listened politely, and asked whether you also sell pots.",
  "The word is given at {place}. An old woman corrected the grammar.",
]);

/** What a god says who has waited for the better part of a year. */
export const NAGS: string[] = moddable('nags', [
  "{god} asks, quite calmly, whether the quest has been forgotten.",
  "{god} has told the other gods that you will be done any day now. They have begun to smile.",
  "A raven brings a note from {god}. It says only: “Well?”",
  "{god} sends a dream in which you are late for something. You wake up, and you are.",
  "{god} is not angry. {god} is only disappointed.",
  "{god} has started to tap on the table. Down here it sounds like thunder.",
]);

/** Heard on the road, now and then, under the news of the month. */
export const GOSSIP: string[] = moddable('gossip', [
  "A goat has been elected to the council of {place}. It is said to listen better than the last man.",
  "Two men in {place} fought a duel over a pig. The pig won.",
  "The smith of {place} has invented a helmet for hens. The hens are against it.",
  "Somebody in {place} has built a boat in his cellar. It is a fine boat. It is a small door.",
  "A skald has been asked to leave {place}. He is on verse 212, and will go when it is finished.",
  "A prophet in {place} foretold the end of the world for last Tuesday. He is now foretelling rain.",
  "In {place} they held a contest for the longest beard. It was won by Gudrun.",
  "The watchman of {place} raised the alarm three times last night. It was the moon.",
  "The people of {place} have named a bog after you. They say it is an honour.",
  "A giant was seen near {place}. It has complained about the noise.",
  "The best archer of {place} has shot the weathercock, for the third time. He says it started it.",
  "In {place} a man has been married to the wrong sister for a year. All three are happy, and nobody will tell him.",
  "A cook in {place} has made a stew that nobody can finish. Two men are using it to mend a boat.",
  "The elders of {place} have met to decide when to meet.",
  "A warrior from {place} has come home from the wars after nine years. His wife asked whether he had brought the milk.",
  "Somebody has stolen the big stone of {place}. It weighs as much as six oxen, so the search is for a man with a bad back.",
  "The ferryman of {place} has raised his fare. The river is ankle-deep, and he is losing customers.",
  "In {place} they tried a horse for treason. It said nothing, and that was held against it.",
  "A child in {place} asked why chieftains fight. The meeting went on until dawn.",
  "The people of {place} pray for a wise and gentle ruler. No offence is meant.",
]);

/** Every text of this file, for checking translations. */
export const taskTexts = (): string[] => [...RIDDLES.flatMap((r) => [r.text, ...r.answers]), ...ERRAND_NEWS, ...NAGS, ...GOSSIP];

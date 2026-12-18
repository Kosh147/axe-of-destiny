// The Russian dictionary, loaded only when Russian is chosen.

import { FLAVOUR } from './flavour';
import { questEntries } from './quests';
import { RULES } from './rules';
import { UI } from './ui';
import { unitEntries } from './units';

export const RU: Record<string, string> = { ...FLAVOUR, ...questEntries(), ...unitEntries(), ...RULES, ...UI };

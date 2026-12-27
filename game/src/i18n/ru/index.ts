// The Russian dictionary, loaded only when Russian is chosen.

import { RU_EVENTS } from './events';
import { FLAVOUR } from './flavour';
import { questEntries } from './quests';
import { RULES } from './rules';
import { UI } from './ui';
import { unitEntries } from './units';
import '../../mods';
import { ardaRussian } from '../../mods/arda/ru';
import { slavicRussian } from '../../mods/slavic/ru';

export const RU: Record<string, string> = { ...RU_EVENTS, ...FLAVOUR, ...questEntries(), ...unitEntries(), ...RULES, ...UI };

/** What each modification says otherwise. */
export const MOD_RU: Record<string, Record<string, string>> = { slavic: slavicRussian(), arda: ardaRussian() };

// The Russian dictionary, loaded only when Russian is chosen.

import { RU_TASKS } from './tasks';
import { RU_EVENTS } from './events';
import { RU_WORLD } from './world';
import { RU_LADIES } from './ladies';
import { RU_RELICS } from './relics';
import { RU_DENS } from './dens';
import { RU_MEETINGS } from './meetings';
import { landEntries } from './lands';
import { FLAVOUR } from './flavour';
import { questEntries } from './quests';
import { RULES } from './rules';
import { UI } from './ui';
import { aboutEntries, unitEntries } from './units';
import '../../mods';
import { ardaRussian } from '../../mods/arda/ru';
import { britainRussian } from '../../mods/britain/ru';
import { slavicRussian } from '../../mods/slavic/ru';

export const RU: Record<string, string> = { ...RU_WORLD, ...RU_LADIES, ...RU_RELICS, ...RU_EVENTS, ...RU_TASKS, ...RU_MEETINGS, ...RU_DENS, ...landEntries(), ...FLAVOUR, ...questEntries(), ...unitEntries(), ...aboutEntries(), ...RULES, ...UI };

/** What each modification says otherwise. */
export const MOD_RU: Record<string, Record<string, string>> = { slavic: slavicRussian(), arda: ardaRussian(), britain: britainRussian() };

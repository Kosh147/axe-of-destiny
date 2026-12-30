// The modifications the game knows: their rules and texts. Drawings are added in looks.ts, for the
// page only, so that the rules stay free of it.

import { addMod } from '../core/mods';
import { ARDA_MOD } from './arda';
import { BRITAIN } from './britain';
import { CLASSIC } from './classic';
import { SLAVIC } from './slavic';

addMod(CLASSIC);
addMod(SLAVIC);
addMod(ARDA_MOD);
addMod(BRITAIN);

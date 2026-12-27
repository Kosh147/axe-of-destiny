// The drawings, sounds and films of the modifications, for the page. Their rules are in index.ts.

import './index';
import { addMod } from '../core/mods';
import { ARDA_LOOKS } from './arda/looks';
import { BRITAIN_LOOKS } from './britain/looks';
import { SLAVIC_LOOKS } from './slavic/looks';

addMod({ id: 'slavic', tables: SLAVIC_LOOKS });
addMod({ id: 'arda', tables: ARDA_LOOKS });
addMod({ id: 'britain', tables: BRITAIN_LOOKS });

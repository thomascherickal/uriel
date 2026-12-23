import type { RolePresetTemplate } from '../../types';
import { buildRole } from '../build';
import { CREATORS_1 } from './creators1';
import { CREATORS_2 } from './creators2';
import { CREATORS_3 } from './creators3';
import { CREATORS_4 } from './creators4';
import { CREATORS_5 } from './creators5';
import { CREATORS_6 } from './creators6';
import { CREATORS_7 } from './creators7';

export const CREATORS_PRESETS: RolePresetTemplate[] = [...CREATORS_1, ...CREATORS_2, ...CREATORS_3, ...CREATORS_4, ...CREATORS_5, ...CREATORS_6, ...CREATORS_7].map((s) => buildRole('Creators & Media', s));

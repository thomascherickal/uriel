import type { RolePresetTemplate } from '../../types';
import { buildRole } from '../build';
import { SPORTS_1 } from './sports1';
import { SPORTS_2 } from './sports2';
import { SPORTS_3 } from './sports3';
import { SPORTS_4 } from './sports4';
import { SPORTS_5 } from './sports5';
import { SPORTS_6 } from './sports6';
import { SPORTS_7 } from './sports7';

export const SPORTS_PRESETS: RolePresetTemplate[] = [...SPORTS_1, ...SPORTS_2, ...SPORTS_3, ...SPORTS_4, ...SPORTS_5, ...SPORTS_6, ...SPORTS_7].map((s) => buildRole('Sports & Performance', s));

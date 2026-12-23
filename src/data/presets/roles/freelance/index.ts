import type { RolePresetTemplate } from '../../types';
import { buildRole } from '../build';
import { FREELANCE_1 } from './freelance1';
import { FREELANCE_2 } from './freelance2';
import { FREELANCE_3 } from './freelance3';
import { FREELANCE_4 } from './freelance4';
import { FREELANCE_5 } from './freelance5';
import { FREELANCE_6 } from './freelance6';
import { FREELANCE_7 } from './freelance7';
import { FREELANCE_8 } from './freelance8';
import { FREELANCE_9 } from './freelance9';
import { FREELANCE_10 } from './freelance10';

export const FREELANCE_PRESETS: RolePresetTemplate[] = [
  ...FREELANCE_1, ...FREELANCE_2, ...FREELANCE_3, ...FREELANCE_4, ...FREELANCE_5,
  ...FREELANCE_6, ...FREELANCE_7, ...FREELANCE_8, ...FREELANCE_9, ...FREELANCE_10,
].map((s) => buildRole('Freelance', s));

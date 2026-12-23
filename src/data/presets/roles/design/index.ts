import type { RolePresetTemplate } from '../../types';
import { buildRole } from '../build';
import { DESIGN_1 } from './design1';
import { DESIGN_2 } from './design2';
import { DESIGN_3 } from './design3';
import { DESIGN_4 } from './design4';
import { DESIGN_5 } from './design5';
import { DESIGN_6 } from './design6';
import { DESIGN_7 } from './design7';
import { DESIGN_8 } from './design8';
import { DESIGN_9 } from './design9';
import { DESIGN_10 } from './design10';

export const DESIGN_PRESETS: RolePresetTemplate[] = [
  ...DESIGN_1, ...DESIGN_2, ...DESIGN_3, ...DESIGN_4, ...DESIGN_5,
  ...DESIGN_6, ...DESIGN_7, ...DESIGN_8, ...DESIGN_9, ...DESIGN_10,
].map((s) => buildRole('Design & Visual Arts', s));

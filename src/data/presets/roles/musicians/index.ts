import type { RolePresetTemplate } from '../../types';
import { buildRole } from '../build';
import { MUSICIANS_1 } from './musicians1';
import { MUSICIANS_2 } from './musicians2';
import { MUSICIANS_3 } from './musicians3';
import { MUSICIANS_4 } from './musicians4';
import { MUSICIANS_5 } from './musicians5';
import { MUSICIANS_6 } from './musicians6';
import { MUSICIANS_7 } from './musicians7';

export const MUSICIANS_PRESETS: RolePresetTemplate[] = [
  ...MUSICIANS_1, ...MUSICIANS_2, ...MUSICIANS_3, ...MUSICIANS_4, ...MUSICIANS_5, ...MUSICIANS_6, ...MUSICIANS_7,
].map((s) => buildRole('Musicians', s));

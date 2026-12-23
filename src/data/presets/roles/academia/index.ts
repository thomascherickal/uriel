import type { RolePresetTemplate } from '../../types';
import { buildRole } from '../build';
import { ACADEMIA_1 } from './academia1';
import { ACADEMIA_2 } from './academia2';
import { ACADEMIA_3 } from './academia3';
import { ACADEMIA_4 } from './academia4';
import { ACADEMIA_5 } from './academia5';
import { ACADEMIA_6 } from './academia6';
import { ACADEMIA_7 } from './academia7';

export const ACADEMIA_PRESETS: RolePresetTemplate[] = [
  ...ACADEMIA_1, ...ACADEMIA_2, ...ACADEMIA_3, ...ACADEMIA_4, ...ACADEMIA_5, ...ACADEMIA_6, ...ACADEMIA_7,
].map((s) => buildRole('Academia & Students', s));

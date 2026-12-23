import type { RolePresetTemplate } from '../../types';
import { buildRole } from '../build';
import { ENGINEERING_1 } from './engineering1';
import { ENGINEERING_2 } from './engineering2';
import { ENGINEERING_3 } from './engineering3';
import { ENGINEERING_4 } from './engineering4';
import { ENGINEERING_5 } from './engineering5';
import { ENGINEERING_6 } from './engineering6';
import { ENGINEERING_7 } from './engineering7';

export const ENGINEERING_PRESETS: RolePresetTemplate[] = [
  ...ENGINEERING_1, ...ENGINEERING_2, ...ENGINEERING_3, ...ENGINEERING_4, ...ENGINEERING_5, ...ENGINEERING_6, ...ENGINEERING_7,
].map((s) => buildRole('Engineering & Security', s));

import type { RolePresetTemplate } from '../../types';
import { buildRole } from '../build';
import { CONSULTANT_1 } from './consultant1';
import { CONSULTANT_2 } from './consultant2';
import { CONSULTANT_3 } from './consultant3';
import { CONSULTANT_4 } from './consultant4';
import { CONSULTANT_5 } from './consultant5';
import { CONSULTANT_6 } from './consultant6';
import { CONSULTANT_7 } from './consultant7';

export const CONSULTANT_PRESETS: RolePresetTemplate[] = [
  ...CONSULTANT_1, ...CONSULTANT_2, ...CONSULTANT_3, ...CONSULTANT_4, ...CONSULTANT_5, ...CONSULTANT_6, ...CONSULTANT_7,
].map((s) => buildRole('Consultant', s));

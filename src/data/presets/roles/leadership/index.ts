import type { RolePresetTemplate } from '../../types';
import { buildRole } from '../build';
import { LEADERSHIP_1 } from './leadership1';
import { LEADERSHIP_2 } from './leadership2';
import { LEADERSHIP_3 } from './leadership3';
import { LEADERSHIP_4 } from './leadership4';
import { LEADERSHIP_5 } from './leadership5';
import { LEADERSHIP_6 } from './leadership6';
import { LEADERSHIP_7 } from './leadership7';

export const LEADERSHIP_PRESETS: RolePresetTemplate[] = [
  ...LEADERSHIP_1, ...LEADERSHIP_2, ...LEADERSHIP_3, ...LEADERSHIP_4, ...LEADERSHIP_5, ...LEADERSHIP_6, ...LEADERSHIP_7,
].map((s) => buildRole('Leadership & People', s));

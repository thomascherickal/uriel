import type { RolePresetTemplate } from '../types';
import { ACADEMIA_PRESETS } from './academia';
import { CONSULTANT_PRESETS } from './consultant';
import { CREATORS_PRESETS } from './creators';
import { DESIGN_PRESETS } from './design';
import { ENGINEERING_PRESETS } from './engineering';
import { FREELANCE_PRESETS } from './freelance';
import { LEADERSHIP_PRESETS } from './leadership';
import { MUSICIANS_PRESETS } from './musicians';
import { PRODUCT_PRESETS } from './product';
import { SPORTS_PRESETS } from './sports';

/** The 200 role presets: 10 categories with 20 roles each. */
export const ALL_ROLE_PRESETS: RolePresetTemplate[] = [
  ...CREATORS_PRESETS, ...ENGINEERING_PRESETS, ...LEADERSHIP_PRESETS, ...CONSULTANT_PRESETS, ...FREELANCE_PRESETS,
  ...ACADEMIA_PRESETS, ...MUSICIANS_PRESETS, ...DESIGN_PRESETS, ...PRODUCT_PRESETS, ...SPORTS_PRESETS,
];

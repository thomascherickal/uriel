import type { RolePresetTemplate } from '../types';
import { CAT_CREATORS_PRESETS } from './catCreators';
import { CAT_ENGINEERING_PRESETS } from './catEngineering';
import { CAT_LEADERSHIP_PRESETS } from './catLeadership';
import { CAT_CONSULTING_PRESETS } from './catConsulting';
import { CAT_ACADEMIA_PRESETS } from './catAcademia';
import { CAT_GENERAL_PRESETS } from './catGeneral';
import { CAT_HEALTHCARE_PRESETS } from './catHealthcare';
import { CAT_FINANCE_PRESETS } from './catFinance';
import { CAT_MUSICIANS_PRESETS } from './catMusicians';
import { CAT_OPERATIONS_PRESETS } from './catOperations';

export const ALL_100_ROLE_PRESETS: RolePresetTemplate[] = [
  ...CAT_CREATORS_PRESETS,
  ...CAT_ENGINEERING_PRESETS,
  ...CAT_LEADERSHIP_PRESETS,
  ...CAT_CONSULTING_PRESETS,
  ...CAT_ACADEMIA_PRESETS,
  ...CAT_GENERAL_PRESETS,
  ...CAT_HEALTHCARE_PRESETS,
  ...CAT_FINANCE_PRESETS,
  ...CAT_MUSICIANS_PRESETS,
  ...CAT_OPERATIONS_PRESETS,
];

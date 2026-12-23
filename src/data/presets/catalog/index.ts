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
import { CAT_SALES_PRESETS } from './catSales';
import { CAT_MARKETING_PRESETS } from './catMarketing';
import { CAT_DESIGN_PRESETS } from './catDesign';
import { CAT_PRODUCT_PRESETS } from './catProduct';
import { CAT_SCIENCE_PRESETS } from './catScience';
import { CAT_EDUCATION_PRESETS } from './catEducation';
import { CAT_SPORTS_PRESETS } from './catSports';
import { CAT_TRADES_PRESETS } from './catTrades';
import { CAT_LOGISTICS_PRESETS } from './catLogistics';
import { CAT_HOSPITALITY_PRESETS } from './catHospitality';
import { CAT_LEGAL_PRESETS } from './catLegal';
import { CAT_FREELANCE_PRESETS } from './catFreelance';
import { CAT_CONSULTANT_PRESETS } from './catConsultant';
import { CAT_NONPROFIT_PRESETS } from './catNonprofit';
import { CAT_PEOPLE_OPS_PRESETS } from './catPeopleOps';
import { MORE_ROLE_PRESETS } from './more';

export const ALL_ROLE_PRESETS: RolePresetTemplate[] = [
  ...CAT_CREATORS_PRESETS, ...CAT_ENGINEERING_PRESETS, ...CAT_LEADERSHIP_PRESETS,
  ...CAT_CONSULTING_PRESETS, ...CAT_ACADEMIA_PRESETS, ...CAT_GENERAL_PRESETS,
  ...CAT_HEALTHCARE_PRESETS, ...CAT_FINANCE_PRESETS, ...CAT_MUSICIANS_PRESETS,
  ...CAT_OPERATIONS_PRESETS, ...CAT_SALES_PRESETS, ...CAT_MARKETING_PRESETS,
  ...CAT_DESIGN_PRESETS, ...CAT_PRODUCT_PRESETS, ...CAT_SCIENCE_PRESETS,
  ...CAT_EDUCATION_PRESETS, ...CAT_SPORTS_PRESETS, ...CAT_TRADES_PRESETS,
  ...CAT_LOGISTICS_PRESETS, ...CAT_HOSPITALITY_PRESETS, ...CAT_LEGAL_PRESETS,
  ...CAT_FREELANCE_PRESETS, ...CAT_CONSULTANT_PRESETS, ...CAT_NONPROFIT_PRESETS,
  ...CAT_PEOPLE_OPS_PRESETS, ...MORE_ROLE_PRESETS,
];

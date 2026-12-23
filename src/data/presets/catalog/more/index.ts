import type { RolePresetTemplate } from '../../types';
import { MORE_ACADEMIA_PRESETS } from './moreAcademia';
import { MORE_CONSULTANT_PRESETS } from './moreConsultant';
import { MORE_CONSULTING_PRESETS } from './moreConsulting';
import { MORE_CREATORS_PRESETS } from './moreCreators';
import { MORE_DESIGN_PRESETS } from './moreDesign';
import { MORE_EDUCATION_PRESETS } from './moreEducation';
import { MORE_ENGINEERING_PRESETS } from './moreEngineering';
import { MORE_FINANCE_PRESETS } from './moreFinance';
import { MORE_FREELANCE_PRESETS } from './moreFreelance';
import { MORE_GENERAL_PRESETS } from './moreGeneral';
import { MORE_HEALTHCARE_PRESETS } from './moreHealthcare';
import { MORE_HOSPITALITY_PRESETS } from './moreHospitality';
import { MORE_LEADERSHIP_PRESETS } from './moreLeadership';
import { MORE_LEGAL_PRESETS } from './moreLegal';
import { MORE_LOGISTICS_PRESETS } from './moreLogistics';
import { MORE_MARKETING_PRESETS } from './moreMarketing';
import { MORE_MUSICIANS_PRESETS } from './moreMusicians';
import { MORE_NONPROFIT_PRESETS } from './moreNonprofit';
import { MORE_OPERATIONS_PRESETS } from './moreOperations';
import { MORE_PEOPLE_OPS_PRESETS } from './morePeopleOps';
import { MORE_PRODUCT_PRESETS } from './moreProduct';
import { MORE_SALES_PRESETS } from './moreSales';
import { MORE_SCIENCE_PRESETS } from './moreScience';
import { MORE_SPORTS_PRESETS } from './moreSports';
import { MORE_TRADES_PRESETS } from './moreTrades';

/** Two extra roles in every category, so each category offers twelve. */
export const MORE_ROLE_PRESETS: RolePresetTemplate[] = [
  ...MORE_ACADEMIA_PRESETS,
  ...MORE_CONSULTANT_PRESETS,
  ...MORE_CONSULTING_PRESETS,
  ...MORE_CREATORS_PRESETS,
  ...MORE_DESIGN_PRESETS,
  ...MORE_EDUCATION_PRESETS,
  ...MORE_ENGINEERING_PRESETS,
  ...MORE_FINANCE_PRESETS,
  ...MORE_FREELANCE_PRESETS,
  ...MORE_GENERAL_PRESETS,
  ...MORE_HEALTHCARE_PRESETS,
  ...MORE_HOSPITALITY_PRESETS,
  ...MORE_LEADERSHIP_PRESETS,
  ...MORE_LEGAL_PRESETS,
  ...MORE_LOGISTICS_PRESETS,
  ...MORE_MARKETING_PRESETS,
  ...MORE_MUSICIANS_PRESETS,
  ...MORE_NONPROFIT_PRESETS,
  ...MORE_OPERATIONS_PRESETS,
  ...MORE_PEOPLE_OPS_PRESETS,
  ...MORE_PRODUCT_PRESETS,
  ...MORE_SALES_PRESETS,
  ...MORE_SCIENCE_PRESETS,
  ...MORE_SPORTS_PRESETS,
  ...MORE_TRADES_PRESETS,
];

import type { RolePresetTemplate } from '../../types';
import { buildRole } from '../build';
import { PRODUCT_1 } from './product1';
import { PRODUCT_2 } from './product2';
import { PRODUCT_3 } from './product3';
import { PRODUCT_4 } from './product4';
import { PRODUCT_5 } from './product5';
import { PRODUCT_6 } from './product6';
import { PRODUCT_7 } from './product7';
import { PRODUCT_8 } from './product8';
import { PRODUCT_9 } from './product9';
import { PRODUCT_10 } from './product10';

export const PRODUCT_PRESETS: RolePresetTemplate[] = [
  ...PRODUCT_1, ...PRODUCT_2, ...PRODUCT_3, ...PRODUCT_4, ...PRODUCT_5,
  ...PRODUCT_6, ...PRODUCT_7, ...PRODUCT_8, ...PRODUCT_9, ...PRODUCT_10,
].map((s) => buildRole('Product & Project Mgmt', s));

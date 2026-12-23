import { buildRolePreset, type RoleSeed } from '../blueprint';

const SEEDS: RoleSeed[] = [
  { id: 'hotel-general-manager', label: 'Hotel General Manager', roleTitle: 'Boutique Hotel General Manager',
    tagline: 'Guest experience, staffing rosters, and revenue reviews',
    mission: 'Run a welcoming property with strong reviews, steady staffing, and healthy revenue.',
    anchor: ['Peak Season Readiness', 'career', 'Finalize staffing rosters', 'Review pricing and packages', 'Run service training'],
    quotas: [['Guest Reviews Answered', 10, 'reviews'], ['Team Huddles', 5, 'huddles']],
    habits: [['Property Walk-through', 'mind', 30, 'mins'], ['Revenue Review', 'craft', 30, 'mins']],
    persona: 'conductor', theme: 'light', work: ['08:30', '17:30', '10:00', '16:00', '22:30', '06:30'],
    ai: ['claude', 'chatgpt'], mcp: ['Business & Ops', 'Communication'],
  },
  { id: 'pastry-chef', label: 'Pastry Chef', roleTitle: 'Pastry Chef & Product Developer',
    tagline: 'Recipe testing, production plans, and seasonal menus',
    mission: 'Develop reliable seasonal pastries and keep production calm and consistent.',
    anchor: ['Seasonal Menu Launch', 'creative', 'Test and refine recipes', 'Cost every item', 'Launch tasting'],
    quotas: [['Recipes Tested', 4, 'recipes'], ['Production Plans Set', 5, 'plans']],
    habits: [['Recipe Development', 'craft', 90, 'mins'], ['Kitchen Reset', 'mind', 15, 'mins']],
    persona: 'strategist', theme: 'light', work: ['08:30', '17:30', '10:00', '16:00', '22:30', '06:30'],
    ai: ['gemini', 'claude'], mcp: ['Workspace & Docs', 'Design & Media'],
  },
];

export const MORE_HOSPITALITY_PRESETS = SEEDS.map((s) => buildRolePreset('Hospitality, Culinary & Travel', s));

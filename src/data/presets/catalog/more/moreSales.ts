import { buildRolePreset, type RoleSeed } from '../blueprint';

const SEEDS: RoleSeed[] = [
  { id: 'inside-sales-rep', label: 'Inside Sales Rep', roleTitle: 'Inside Sales Representative',
    tagline: 'Calls, demos, and pipeline hygiene',
    mission: 'Keep a healthy pipeline with daily calls, useful demos, and honest follow-ups.',
    anchor: ['Quarterly Quota Attainment', 'career', 'Hit activity targets', 'Run qualified demos', 'Close pipeline deals'],
    quotas: [['Calls Made', 50, 'calls'], ['Demos Held', 5, 'demos']],
    habits: [['Prospecting Block', 'comms', 60, 'mins'], ['CRM Cleanup', 'craft', 20, 'mins']],
    persona: 'commander', theme: 'dark', work: ['08:30', '17:30', '10:00', '16:00', '22:30', '06:30'],
    ai: ['claude', 'chatgpt'], mcp: ['Communication', 'Business & Ops'],
  },
  { id: 'field-sales-manager', label: 'Field Sales Manager', roleTitle: 'Regional Sales Manager',
    tagline: 'Territory plans, team coaching, and forecast calls',
    mission: 'Hit the regional plan with clear territory plans, coaching, and a trusted forecast.',
    anchor: ['Regional Plan Delivery', 'career', 'Finalize territory plans', 'Coach every rep', 'Submit accurate forecast'],
    quotas: [['Rep Coaching Sessions', 5, 'sessions'], ['Customer Visits', 4, 'visits']],
    habits: [['Pipeline Review', 'craft', 45, 'mins'], ['Team Check-in', 'comms', 20, 'mins']],
    persona: 'commander', theme: 'light', work: ['08:30', '17:30', '10:00', '16:00', '22:30', '06:30'],
    ai: ['claude', 'gemini'], mcp: ['Business & Ops', 'Communication'],
  },
];

export const MORE_SALES_PRESETS = SEEDS.map((s) => buildRolePreset('Sales & Revenue', s));

import { buildRolePreset, type RoleSeed } from '../blueprint';

const SEEDS: RoleSeed[] = [
  { id: 'welder-fabricator', label: 'Welder & Fabricator', roleTitle: 'Certified Welder & Fabricator',
    tagline: 'Job quotes, weld inspections, and tool upkeep',
    mission: 'Deliver sound welds on schedule and keep quotes and safety checks organised.',
    anchor: ['Fabrication Job Pipeline', 'career', 'Quote open jobs', 'Complete weld inspections', 'Deliver finished work'],
    quotas: [['Jobs Delivered', 3, 'jobs'], ['Quotes Sent', 4, 'quotes']],
    habits: [['Shop Prep', 'craft', 30, 'mins'], ['Tool & Safety Check', 'custom', 20, 'mins']],
    persona: 'commander', theme: 'light', work: ['08:30', '17:30', '10:00', '16:00', '22:30', '06:30'],
    ai: ['claude', 'gemini'], mcp: ['Business & Ops', 'Workspace & Docs'],
  },
  { id: 'roofing-contractor', label: 'Roofing Contractor', roleTitle: 'Roofing Contractor',
    tagline: 'Site visits, estimates, and crew scheduling',
    mission: 'Win and finish roofing jobs with accurate estimates and reliable crew schedules.',
    anchor: ['Roofing Season Schedule', 'career', 'Complete site estimates', 'Schedule crews', 'Finish and inspect jobs'],
    quotas: [['Estimates Sent', 5, 'estimates'], ['Jobs Completed', 3, 'jobs']],
    habits: [['Crew Planning', 'craft', 30, 'mins'], ['Customer Follow-ups', 'comms', 25, 'mins']],
    persona: 'commander', theme: 'light', work: ['08:30', '17:30', '10:00', '16:00', '22:30', '06:30'],
    ai: ['claude', 'chatgpt'], mcp: ['Business & Ops', 'Communication'],
  },
];

export const MORE_TRADES_PRESETS = SEEDS.map((s) => buildRolePreset('Trades & Field Craft', s));

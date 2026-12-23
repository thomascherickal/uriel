import { buildRolePreset, type RoleSeed } from '../blueprint';

const SEEDS: RoleSeed[] = [
  { id: 'air-traffic-planner', label: 'Flight Operations Planner', roleTitle: 'Flight Operations Planner',
    tagline: 'Crew rosters, routes, and weather-aware schedules',
    mission: 'Plan safe, on-time operations with rosters and contingency plans ready early.',
    anchor: ['Seasonal Schedule Build', 'career', 'Build crew rosters', 'Review route and weather risks', 'Publish final schedule'],
    quotas: [['Rosters Published', 3, 'rosters'], ['Contingency Plans Reviewed', 2, 'plans']],
    habits: [['Schedule Review', 'craft', 45, 'mins'], ['Crew Briefing Prep', 'comms', 20, 'mins']],
    persona: 'commander', theme: 'dark', work: ['08:30', '17:30', '10:00', '16:00', '22:30', '06:30'],
    ai: ['claude', 'gemini'], mcp: ['Business & Ops', 'Data & Cloud'],
  },
  { id: 'last-mile-dispatcher', label: 'Last-Mile Dispatch Lead', roleTitle: 'Last-Mile Delivery Dispatch Lead',
    tagline: 'Routes, driver support, and on-time delivery metrics',
    mission: 'Raise on-time delivery by tuning routes and supporting drivers daily.',
    anchor: ['On-time Delivery Improvement', 'career', 'Review failed delivery causes', 'Tune route zones', 'Roll out driver feedback loop'],
    quotas: [['Route Reviews', 5, 'reviews'], ['Driver 1:1s', 5, 'chats']],
    habits: [['Morning Route Check', 'craft', 30, 'mins'], ['Metrics Review', 'mind', 20, 'mins']],
    persona: 'commander', theme: 'light', work: ['08:30', '17:30', '10:00', '16:00', '22:30', '06:30'],
    ai: ['gemini', 'claude'], mcp: ['Business & Ops', 'Data & Cloud'],
  },
];

export const MORE_LOGISTICS_PRESETS = SEEDS.map((s) => buildRolePreset('Aviation, Marine & Logistics', s));

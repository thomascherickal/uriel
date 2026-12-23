import { buildRolePreset, type RoleSeed } from '../blueprint';

const SEEDS: RoleSeed[] = [
  { id: 'chief-strategy-officer', label: 'Chief Strategy Officer', roleTitle: 'Chief Strategy Officer',
    tagline: 'Strategic bets, board narratives, and portfolio reviews',
    mission: 'Keep leadership focused on a few strategic bets and review them on a steady rhythm.',
    anchor: ['Annual Strategy Cycle', 'career', 'Refresh strategic bets', 'Align leadership team', 'Present to board'],
    quotas: [['Strategy Reviews', 2, 'reviews'], ['Board Notes Drafted', 2, 'notes']],
    habits: [['Deep Thinking Block', 'mind', 60, 'mins'], ['Leadership Check-in', 'comms', 30, 'mins']],
    persona: 'strategist', theme: 'dark', work: ['08:30', '17:30', '10:00', '16:00', '22:30', '06:30'],
    ai: ['claude', 'chatgpt'], mcp: ['Business & Ops', 'Workspace & Docs'],
  },
  { id: 'startup-founder-ceo', label: 'Startup Founder', roleTitle: 'Founder & CEO',
    tagline: 'Customer calls, hiring, and runway-conscious priorities',
    mission: 'Find product-market fit with weekly customer learning and calm, focused execution.',
    anchor: ['Product-Market Fit Push', 'career', 'Run 20 customer interviews', 'Ship top requested feature', 'Hit revenue milestone'],
    quotas: [['Customer Calls', 5, 'calls'], ['Experiments Run', 3, 'experiments']],
    habits: [['Founder Focus Block', 'craft', 90, 'mins'], ['Investor & Team Updates', 'comms', 25, 'mins']],
    persona: 'commander', theme: 'dark', work: ['08:30', '17:30', '10:00', '16:00', '22:30', '06:30'],
    ai: ['claude', 'grok'], mcp: ['Business & Ops', 'Communication'],
  },
];

export const MORE_LEADERSHIP_PRESETS = SEEDS.map((s) => buildRolePreset('C-Suite & Leadership', s));

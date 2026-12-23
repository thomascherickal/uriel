import { buildRolePreset, type RoleSeed } from '../blueprint';

const SEEDS: RoleSeed[] = [
  { id: 'financial-planner', label: 'Financial Planner', roleTitle: 'Fee-only Financial Planner',
    tagline: 'Client plans, portfolio reviews, and tax-aware advice',
    mission: 'Guide households to clear plans and calm decisions through market ups and downs.',
    anchor: ['Annual Client Review Cycle', 'career', 'Prepare client review packs', 'Hold review meetings', 'Update financial plans'],
    quotas: [['Client Reviews Held', 5, 'reviews'], ['Plans Updated', 3, 'plans']],
    habits: [['Market & Policy Reading', 'mind', 30, 'mins'], ['Client Follow-ups', 'comms', 25, 'mins']],
    persona: 'calm-coach', theme: 'light', work: ['08:30', '17:30', '10:00', '16:00', '22:30', '06:30'],
    ai: ['claude', 'perplexity'], mcp: ['Business & Ops', 'Workspace & Docs'],
  },
  { id: 'startup-cfo', label: 'Startup CFO', roleTitle: 'Startup Finance Lead',
    tagline: 'Cash runway, budgets, and investor reporting',
    mission: 'Keep the company financially healthy with clear runway, budgets, and monthly updates.',
    anchor: ['Fundraise-ready Financials', 'career', 'Close the monthly books', 'Update runway model', 'Send investor update'],
    quotas: [['Reports Delivered', 4, 'reports'], ['Variance Reviews', 2, 'reviews']],
    habits: [['Cash Review', 'mind', 20, 'mins'], ['Modeling Block', 'craft', 75, 'mins']],
    persona: 'strategist', theme: 'dark', work: ['08:30', '17:30', '10:00', '16:00', '22:30', '06:30'],
    ai: ['claude', 'chatgpt'], mcp: ['Business & Ops', 'Data & Cloud'],
  },
];

export const MORE_FINANCE_PRESETS = SEEDS.map((s) => buildRolePreset('Finance & Investing', s));

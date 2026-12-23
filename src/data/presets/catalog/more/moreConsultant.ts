import { buildRolePreset, type RoleSeed } from '../blueprint';

const SEEDS: RoleSeed[] = [
  { id: 'strategy-consultant', label: 'Strategy Consultant', roleTitle: 'Independent Strategy Advisor',
    tagline: 'Market scans, board memos, and decision frameworks',
    mission: 'Give leaders clear options and recommendations backed by evidence and a simple plan.',
    anchor: ['Strategy Engagement Delivery', 'career', 'Complete market and competitor scan', 'Draft options memo', 'Present recommendation'],
    quotas: [['Client Workshops', 2, 'sessions'], ['Insight Memos Sent', 3, 'memos']],
    habits: [['Research Block', 'craft', 75, 'mins'], ['Client Follow-ups', 'comms', 30, 'mins']],
    persona: 'strategist', theme: 'dark', work: ['08:30', '17:30', '10:00', '16:00', '22:30', '06:30'],
    ai: ['claude', 'chatgpt'], mcp: ['Workspace & Docs', 'Business & Ops'],
  },
  { id: 'data-analytics-consultant', label: 'Data Analytics Consultant', roleTitle: 'Analytics & BI Consultant',
    tagline: 'Dashboards, metric definitions, and stakeholder readouts',
    mission: 'Turn messy data into trusted dashboards that people actually use for decisions.',
    anchor: ['Analytics Rollout', 'engineering', 'Define core metrics', 'Build and validate dashboards', 'Train the client team'],
    quotas: [['Dashboards Shipped', 2, 'dashboards'], ['Data Quality Fixes', 5, 'fixes']],
    habits: [['Modeling Block', 'craft', 90, 'mins'], ['Stakeholder Check-in', 'comms', 25, 'mins']],
    persona: 'conductor', theme: 'light', work: ['08:30', '17:30', '10:00', '16:00', '22:30', '06:30'],
    ai: ['claude', 'gemini'], mcp: ['Data & Cloud', 'Workspace & Docs'],
  },
];

export const MORE_CONSULTANT_PRESETS = SEEDS.map((s) => buildRolePreset('Consultant', s));

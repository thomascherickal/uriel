import { buildRolePreset, type RoleSeed } from '../blueprint';

const SEEDS: RoleSeed[] = [
  { id: 'fundraising-manager', label: 'Fundraising Manager', roleTitle: 'Individual Giving Manager',
    tagline: 'Donor outreach, appeals, and stewardship plans',
    mission: 'Build lasting donor relationships with thoughtful thanks and well-timed appeals.',
    anchor: ['Annual Giving Campaign', 'career', 'Segment donor list', 'Send appeals', 'Thank every donor'],
    quotas: [['Donor Calls', 10, 'calls'], ['Thank-you Notes', 10, 'notes']],
    habits: [['Donor Research', 'mind', 30, 'mins'], ['Stewardship Writing', 'craft', 45, 'mins']],
    persona: 'calm-coach', theme: 'light', work: ['08:30', '17:30', '10:00', '16:00', '22:30', '06:30'],
    ai: ['claude', 'chatgpt'], mcp: ['Communication', 'Workspace & Docs'],
  },
  { id: 'city-council-staffer', label: 'Civic Policy Staffer', roleTitle: 'Local Government Policy Staffer',
    tagline: 'Briefings, resident enquiries, and agenda packets',
    mission: 'Help officials decide well with short briefings and clear agenda packets.',
    anchor: ['Council Agenda Cycle', 'career', 'Draft briefing memos', 'Answer resident enquiries', 'Finalize agenda packet'],
    quotas: [['Briefings Written', 4, 'briefings'], ['Resident Replies', 10, 'replies']],
    habits: [['Policy Reading', 'mind', 40, 'mins'], ['Memo Drafting', 'craft', 60, 'mins']],
    persona: 'conductor', theme: 'light', work: ['08:30', '17:30', '10:00', '16:00', '22:30', '06:30'],
    ai: ['claude', 'perplexity'], mcp: ['Workspace & Docs', 'Communication'],
  },
];

export const MORE_NONPROFIT_PRESETS = SEEDS.map((s) => buildRolePreset('Nonprofit & Civic Impact', s));

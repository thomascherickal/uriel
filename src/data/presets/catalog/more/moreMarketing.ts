import { buildRolePreset, type RoleSeed } from '../blueprint';

const SEEDS: RoleSeed[] = [
  { id: 'email-marketing-manager', label: 'Email Marketing Manager', roleTitle: 'Email & Lifecycle Marketer',
    tagline: 'Campaign calendars, segmentation, and deliverability',
    mission: 'Send useful campaigns on a steady calendar and learn from every send.',
    anchor: ['Quarterly Email Program', 'publishing', 'Plan campaign calendar', 'Build segments and tests', 'Report results'],
    quotas: [['Campaigns Sent', 3, 'campaigns'], ['A/B Tests Run', 2, 'tests']],
    habits: [['Copy Block', 'craft', 60, 'mins'], ['Metrics Check', 'mind', 15, 'mins']],
    persona: 'conductor', theme: 'light', work: ['08:30', '17:30', '10:00', '16:00', '22:30', '06:30'],
    ai: ['claude', 'chatgpt'], mcp: ['Communication', 'Data & Cloud'],
  },
  { id: 'content-strategist', label: 'Content Strategist', roleTitle: 'Content Strategy Lead',
    tagline: 'Editorial calendars, briefs, and content audits',
    mission: 'Plan content that serves real audience questions and ties to business goals.',
    anchor: ['Editorial Calendar Quarter', 'publishing', 'Audit existing content', 'Plan topic clusters', 'Publish pillar pieces'],
    quotas: [['Briefs Written', 4, 'briefs'], ['Pieces Published', 3, 'pieces']],
    habits: [['Writing & Editing Block', 'craft', 75, 'mins'], ['Analytics Review', 'mind', 20, 'mins']],
    persona: 'strategist', theme: 'light', work: ['08:30', '17:30', '10:00', '16:00', '22:30', '06:30'],
    ai: ['claude', 'perplexity'], mcp: ['Workspace & Docs', 'Design & Media'],
  },
];

export const MORE_MARKETING_PRESETS = SEEDS.map((s) => buildRolePreset('Marketing & Brand', s));

import { buildRolePreset, type RoleSeed } from '../blueprint';

const SEEDS: RoleSeed[] = [
  { id: 'operations-consultant', label: 'Operations Consultant', roleTitle: 'Process & Operations Advisor',
    tagline: 'Process maps, bottleneck fixes, and runbooks',
    mission: 'Remove waste from client operations with measurable process improvements.',
    anchor: ['Process Improvement Sprint', 'career', 'Map current process', 'Fix top three bottlenecks', 'Hand over runbook'],
    quotas: [['Process Maps Done', 3, 'maps'], ['Client Calls', 5, 'calls']],
    habits: [['Process Review Block', 'craft', 60, 'mins'], ['Progress Update', 'comms', 20, 'mins']],
    persona: 'conductor', theme: 'light', work: ['08:30', '17:30', '10:00', '16:00', '22:30', '06:30'],
    ai: ['claude', 'chatgpt'], mcp: ['Business & Ops', 'Workspace & Docs'],
  },
  { id: 'sustainability-advisor', label: 'Sustainability Advisor', roleTitle: 'Climate & Sustainability Advisor',
    tagline: 'Carbon baselines, reporting, and reduction roadmaps',
    mission: 'Help organizations measure their footprint and act on a realistic reduction plan.',
    anchor: ['Carbon Reduction Roadmap', 'career', 'Complete emissions baseline', 'Rank reduction levers', 'Publish roadmap'],
    quotas: [['Data Requests Closed', 5, 'requests'], ['Reports Drafted', 2, 'reports']],
    habits: [['Analysis Block', 'craft', 75, 'mins'], ['Outdoor Walk', 'fitness', 30, 'mins']],
    persona: 'calm-coach', theme: 'light', work: ['08:30', '17:30', '10:00', '16:00', '22:30', '06:30'],
    ai: ['claude', 'perplexity'], mcp: ['Data & Cloud', 'Workspace & Docs'],
  },
];

export const MORE_CONSULTING_PRESETS = SEEDS.map((s) => buildRolePreset('Consulting & Freelance', s));

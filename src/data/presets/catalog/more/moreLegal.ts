import { buildRolePreset, type RoleSeed } from '../blueprint';

const SEEDS: RoleSeed[] = [
  { id: 'employment-lawyer', label: 'Employment Lawyer', roleTitle: 'Employment & Labor Counsel',
    tagline: 'Policy reviews, disputes, and training for managers',
    mission: 'Give practical employment advice and settle disputes early with clear documentation.',
    anchor: ['Employment Compliance Review', 'career', 'Audit handbook and contracts', 'Resolve open disputes', 'Train managers'],
    quotas: [['Matters Advanced', 6, 'matters'], ['Policies Reviewed', 3, 'policies']],
    habits: [['Drafting Block', 'craft', 75, 'mins'], ['Client Updates', 'comms', 25, 'mins']],
    persona: 'conductor', theme: 'light', work: ['08:30', '17:30', '10:00', '16:00', '22:30', '06:30'],
    ai: ['claude', 'chatgpt'], mcp: ['Workspace & Docs', 'Business & Ops'],
  },
  { id: 'contracts-manager', label: 'Contracts Manager', roleTitle: 'In-house Contracts Manager',
    tagline: 'Templates, redlines, and renewal calendars',
    mission: 'Keep contract turnaround fast with strong templates and a clear renewal calendar.',
    anchor: ['Contract Playbook Rollout', 'career', 'Standardize templates', 'Clear redline backlog', 'Set renewal alerts'],
    quotas: [['Contracts Reviewed', 8, 'contracts'], ['Renewals Tracked', 5, 'renewals']],
    habits: [['Redline Block', 'craft', 60, 'mins'], ['Stakeholder Replies', 'comms', 25, 'mins']],
    persona: 'conductor', theme: 'light', work: ['08:30', '17:30', '10:00', '16:00', '22:30', '06:30'],
    ai: ['claude', 'gemini'], mcp: ['Workspace & Docs', 'Business & Ops'],
  },
];

export const MORE_LEGAL_PRESETS = SEEDS.map((s) => buildRolePreset('Legal', s));

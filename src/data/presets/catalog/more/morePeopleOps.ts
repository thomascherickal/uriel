import { buildRolePreset, type RoleSeed } from '../blueprint';

const SEEDS: RoleSeed[] = [
  { id: 'learning-development-partner', label: 'Learning & Development Partner', roleTitle: 'L&D Partner',
    tagline: 'Training calendars, skills maps, and manager coaching',
    mission: 'Grow team skills with a clear learning calendar and useful manager coaching.',
    anchor: ['Skills Development Program', 'career', 'Map team skills gaps', 'Launch training calendar', 'Measure impact'],
    quotas: [['Workshops Run', 2, 'workshops'], ['Manager Coaching Chats', 4, 'chats']],
    habits: [['Program Design Block', 'craft', 60, 'mins'], ['Learner Check-ins', 'comms', 25, 'mins']],
    persona: 'calm-coach', theme: 'light', work: ['08:30', '17:30', '10:00', '16:00', '22:30', '06:30'],
    ai: ['claude', 'gemini'], mcp: ['Workspace & Docs', 'Communication'],
  },
  { id: 'payroll-specialist', label: 'Payroll & Benefits Specialist', roleTitle: 'Payroll & Benefits Specialist',
    tagline: 'Payroll runs, benefit enrollments, and audit trails',
    mission: 'Run accurate payroll every cycle with clean records and fast answers to employees.',
    anchor: ['Payroll Accuracy Quarter', 'career', 'Close each payroll run', 'Reconcile benefits', 'Complete audit prep'],
    quotas: [['Payroll Runs Closed', 2, 'runs'], ['Employee Queries Resolved', 10, 'queries']],
    habits: [['Reconciliation Block', 'craft', 60, 'mins'], ['Inbox Triage', 'comms', 20, 'mins']],
    persona: 'conductor', theme: 'light', work: ['08:30', '17:30', '10:00', '16:00', '22:30', '06:30'],
    ai: ['claude', 'chatgpt'], mcp: ['Business & Ops', 'Workspace & Docs'],
  },
];

export const MORE_PEOPLE_OPS_PRESETS = SEEDS.map((s) => buildRolePreset('HR, Recruiting & People Ops', s));

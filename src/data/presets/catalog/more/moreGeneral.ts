import { buildRolePreset, type RoleSeed } from '../blueprint';

const SEEDS: RoleSeed[] = [
  { id: 'student-parent', label: 'Parent Studying Part-time', roleTitle: 'Working Parent & Part-time Student',
    tagline: 'Family routines, study blocks, and gentle weekly goals',
    mission: 'Make steady progress on a course while keeping family life calm and predictable.',
    anchor: ['Course Completion', 'career', 'Finish module readings', 'Submit two assignments', 'Sit final assessment'],
    quotas: [['Study Hours', 6, 'hours'], ['Family Planning Sessions', 1, 'sessions']],
    habits: [['Evening Study Block', 'craft', 45, 'mins'], ['Walk Together', 'fitness', 20, 'mins']],
    persona: 'calm-coach', theme: 'light', work: ['08:30', '17:30', '10:00', '16:00', '22:30', '06:30'],
    ai: ['claude', 'gemini'], mcp: ['Workspace & Docs', 'Communication'],
  },
  { id: 'side-project-builder', label: 'Side Project Builder', roleTitle: 'Evenings-and-Weekends Builder',
    tagline: 'Small weekly releases for a personal side project',
    mission: 'Ship a small useful improvement to a side project every week without burning out.',
    anchor: ['Side Project Launch', 'custom', 'Define the smallest launch', 'Build core feature', 'Share with first users'],
    quotas: [['Features Shipped', 1, 'features'], ['Notes Posted', 2, 'posts']],
    habits: [['Build Block', 'craft', 60, 'mins'], ['Shutdown Ritual', 'mind', 10, 'mins']],
    persona: 'conductor', theme: 'dark', work: ['08:30', '17:30', '10:00', '16:00', '22:30', '06:30'],
    ai: ['claude', 'chatgpt'], mcp: ['Engineering & DevOps', 'Workspace & Docs'],
  },
];

export const MORE_GENERAL_PRESETS = SEEDS.map((s) => buildRolePreset('General', s));

import { buildRolePreset, type RoleSeed } from '../blueprint';

const SEEDS: RoleSeed[] = [
  { id: 'cellist', label: 'Cellist', roleTitle: 'Professional Cellist',
    tagline: 'Repertoire, ensemble rehearsals, and recital preparation',
    mission: 'Prepare repertoire methodically and arrive at every performance calm and ready.',
    anchor: ['Recital Season', 'creative', 'Learn new repertoire', 'Complete ensemble rehearsals', 'Perform recital'],
    quotas: [['Practice Hours', 10, 'hours'], ['Recordings Reviewed', 3, 'takes']],
    habits: [['Technique & Scales', 'craft', 45, 'mins'], ['Repertoire Practice', 'craft', 75, 'mins']],
    persona: 'calm-coach', theme: 'dark', work: ['08:30', '17:30', '10:00', '16:00', '22:30', '06:30'],
    ai: ['claude', 'gemini'], mcp: ['Design & Media', 'Workspace & Docs'],
  },
  { id: 'dj-electronic-producer', label: 'DJ & Electronic Producer', roleTitle: 'DJ & Electronic Music Producer',
    tagline: 'Track production, set prep, and release schedule',
    mission: 'Finish tracks, prepare tight sets, and release on a steady schedule.',
    anchor: ['EP Release', 'creative', 'Finish four tracks', 'Mix and master', 'Release and promote'],
    quotas: [['Tracks Progressed', 3, 'tracks'], ['Mix Sessions', 3, 'sessions']],
    habits: [['Sound Design Block', 'craft', 75, 'mins'], ['Set Prep', 'craft', 45, 'mins']],
    persona: 'strategist', theme: 'dark', work: ['08:30', '17:30', '10:00', '16:00', '22:30', '06:30'],
    ai: ['gemini', 'claude'], mcp: ['Design & Media', 'Communication'],
  },
];

export const MORE_MUSICIANS_PRESETS = SEEDS.map((s) => buildRolePreset('Musicians', s));

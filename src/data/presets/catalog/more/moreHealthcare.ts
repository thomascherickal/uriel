import { buildRolePreset, type RoleSeed } from '../blueprint';

const SEEDS: RoleSeed[] = [
  { id: 'registered-nurse', label: 'Registered Nurse', roleTitle: 'Registered Nurse',
    tagline: 'Shift planning, continuing education, and burnout prevention',
    mission: 'Deliver safe patient care while protecting rest, learning, and recovery between shifts.',
    anchor: ['Continuing Education & Wellbeing', 'career', 'Complete required modules', 'Plan rest days around shifts', 'Update certifications'],
    quotas: [['Learning Modules Done', 2, 'modules'], ['Rest Days Protected', 2, 'days']],
    habits: [['Wind-down Routine', 'mind', 20, 'mins'], ['Stretch & Movement', 'fitness', 20, 'mins']],
    persona: 'calm-coach', theme: 'light', work: ['08:30', '17:30', '10:00', '16:00', '22:30', '06:30'],
    ai: ['claude', 'gemini'], mcp: ['Workspace & Docs', 'Communication'],
  },
  { id: 'mental-health-counselor', label: 'Mental Health Counselor', roleTitle: 'Licensed Counselor',
    tagline: 'Session notes, supervision, and self-care routines',
    mission: 'Support clients with well-kept notes, regular supervision, and sustainable self-care.',
    anchor: ['Practice & Supervision Cycle', 'career', 'Complete session notes on time', 'Attend supervision', 'Review treatment plans'],
    quotas: [['Sessions Held', 15, 'sessions'], ['Notes Completed', 15, 'notes']],
    habits: [['Reflective Journal', 'mind', 20, 'mins'], ['Outdoor Walk', 'fitness', 30, 'mins']],
    persona: 'calm-coach', theme: 'light', work: ['08:30', '17:30', '10:00', '16:00', '22:30', '06:30'],
    ai: ['claude', 'perplexity'], mcp: ['Workspace & Docs', 'Communication'],
  },
];

export const MORE_HEALTHCARE_PRESETS = SEEDS.map((s) => buildRolePreset('Healthcare & Wellness', s));

import { buildRolePreset, type RoleSeed } from '../blueprint';

const SEEDS: RoleSeed[] = [
  { id: 'university-lecturer', label: 'University Lecturer', roleTitle: 'University Lecturer',
    tagline: 'Lecture design, marking, and student office hours',
    mission: 'Teach clear lectures, mark on time, and keep students supported.',
    anchor: ['Semester Teaching Plan', 'career', 'Prepare all lecture slides', 'Set and moderate assessments', 'Return marked work'],
    quotas: [['Lectures Prepared', 3, 'lectures'], ['Scripts Marked', 20, 'scripts']],
    habits: [['Prep Block', 'craft', 75, 'mins'], ['Student Emails', 'comms', 25, 'mins']],
    persona: 'conductor', theme: 'light', work: ['08:30', '17:30', '10:00', '16:00', '22:30', '06:30'],
    ai: ['claude', 'chatgpt'], mcp: ['Workspace & Docs', 'Communication'],
  },
  { id: 'life-coach', label: 'Life Coach', roleTitle: 'Certified Life Coach',
    tagline: 'Client sessions, goal plans, and accountability check-ins',
    mission: 'Help clients set honest goals and keep moving with steady accountability.',
    anchor: ['Coaching Practice Growth', 'career', 'Onboard new clients', 'Run monthly progress reviews', 'Collect testimonials'],
    quotas: [['Coaching Sessions', 8, 'sessions'], ['Session Notes Written', 8, 'notes']],
    habits: [['Reflection Journal', 'mind', 20, 'mins'], ['Client Check-ins', 'comms', 25, 'mins']],
    persona: 'calm-coach', theme: 'light', work: ['08:30', '17:30', '10:00', '16:00', '22:30', '06:30'],
    ai: ['claude', 'gemini'], mcp: ['Workspace & Docs', 'Communication'],
  },
];

export const MORE_EDUCATION_PRESETS = SEEDS.map((s) => buildRolePreset('Education & Coaching', s));

import { buildRolePreset, type RoleSeed } from '../blueprint';

const SEEDS: RoleSeed[] = [
  { id: 'swimmer', label: 'Competitive Swimmer', roleTitle: 'Competitive Swimmer',
    tagline: 'Training blocks, technique video review, and meet taper',
    mission: 'Train in structured blocks, review technique, and arrive at meets fresh.',
    anchor: ['Championship Meet Prep', 'creative', 'Complete base block', 'Finish speed block', 'Taper and race'],
    quotas: [['Training Sessions', 8, 'sessions'], ['Video Reviews', 2, 'reviews']],
    habits: [['Pool Session', 'fitness', 90, 'mins'], ['Mobility & Recovery', 'fitness', 25, 'mins']],
    persona: 'commander', theme: 'light', work: ['08:30', '17:30', '10:00', '16:00', '22:30', '06:30'],
    ai: ['gemini', 'claude'], mcp: ['Workspace & Docs', 'Communication'],
  },
  { id: 'golf-pro', label: 'Golf Player', roleTitle: 'Competitive Amateur Golfer',
    tagline: 'Practice plans, course notes, and stats review',
    mission: 'Lower scores by practicing weaknesses and keeping honest round statistics.',
    anchor: ['Season Handicap Goal', 'creative', 'Practice short game', 'Play planned rounds', 'Review stats'],
    quotas: [['Practice Sessions', 4, 'sessions'], ['Rounds Played', 2, 'rounds']],
    habits: [['Short Game Practice', 'fitness', 60, 'mins'], ['Stats Review', 'mind', 15, 'mins']],
    persona: 'strategist', theme: 'light', work: ['08:30', '17:30', '10:00', '16:00', '22:30', '06:30'],
    ai: ['claude', 'gemini'], mcp: ['Workspace & Docs', 'Data & Cloud'],
  },
];

export const MORE_SPORTS_PRESETS = SEEDS.map((s) => buildRolePreset('Sports & Performance', s));

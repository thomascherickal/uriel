import { buildRolePreset, type RoleSeed } from '../blueprint';

const SEEDS: RoleSeed[] = [
  { id: 'brand-identity-designer', label: 'Brand Identity Designer', roleTitle: 'Brand Identity Designer',
    tagline: 'Logos, style guides, and launch-ready brand systems',
    mission: 'Deliver cohesive brand identities from discovery through a usable style guide.',
    anchor: ['Brand Identity Delivery', 'creative', 'Finish discovery and moodboard', 'Present logo routes', 'Deliver style guide'],
    quotas: [['Concepts Presented', 3, 'concepts'], ['Client Revisions Closed', 4, 'rounds']],
    habits: [['Sketch Block', 'craft', 75, 'mins'], ['Feedback Loop', 'comms', 20, 'mins']],
    persona: 'strategist', theme: 'light', work: ['08:30', '17:30', '10:00', '16:00', '22:30', '06:30'],
    ai: ['claude', 'gemini'], mcp: ['Design & Media', 'Workspace & Docs'],
  },
  { id: 'illustrator-children', label: 'Children’s Book Illustrator', roleTitle: 'Children’s Book Illustrator',
    tagline: 'Character sheets, spreads, and publisher deadlines',
    mission: 'Illustrate warm, consistent picture books and deliver every spread on time.',
    anchor: ['Picture Book Illustration', 'book', 'Finish character sheets', 'Complete rough spreads', 'Deliver final art'],
    quotas: [['Spreads Finished', 3, 'spreads'], ['Sketches Drawn', 10, 'sketches']],
    habits: [['Drawing Block', 'craft', 90, 'mins'], ['Gallery Study', 'mind', 20, 'mins']],
    persona: 'calm-coach', theme: 'light', work: ['08:30', '17:30', '10:00', '16:00', '22:30', '06:30'],
    ai: ['gemini', 'claude'], mcp: ['Design & Media', 'Workspace & Docs'],
  },
];

export const MORE_DESIGN_PRESETS = SEEDS.map((s) => buildRolePreset('Design & Visual Arts', s));

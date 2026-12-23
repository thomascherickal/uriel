import { buildRolePreset, type RoleSeed } from '../blueprint';

const SEEDS: RoleSeed[] = [
  { id: 'ux-product-owner', label: 'Product Owner', roleTitle: 'Agile Product Owner',
    tagline: 'Backlog refinement, acceptance criteria, and sprint goals',
    mission: 'Keep the backlog clear and every sprint aimed at a goal customers care about.',
    anchor: ['Release Planning Cycle', 'engineering', 'Refine top backlog items', 'Define sprint goals', 'Review release outcomes'],
    quotas: [['Stories Refined', 10, 'stories'], ['Stakeholder Demos', 1, 'demos']],
    habits: [['Backlog Grooming', 'craft', 45, 'mins'], ['Customer Feedback Review', 'mind', 25, 'mins']],
    persona: 'conductor', theme: 'light', work: ['08:30', '17:30', '10:00', '16:00', '22:30', '06:30'],
    ai: ['claude', 'chatgpt'], mcp: ['Workspace & Docs', 'Engineering & DevOps'],
  },
  { id: 'event-project-manager', label: 'Event Project Manager', roleTitle: 'Conference & Event Project Manager',
    tagline: 'Run sheets, vendors, and on-the-day contingency plans',
    mission: 'Deliver events smoothly with strong run sheets and calm on-the-day plans.',
    anchor: ['Flagship Event Delivery', 'career', 'Lock venue and vendors', 'Finish run sheet', 'Run event and debrief'],
    quotas: [['Vendor Confirmations', 5, 'vendors'], ['Checklist Reviews', 3, 'reviews']],
    habits: [['Planning Block', 'craft', 60, 'mins'], ['Vendor Follow-ups', 'comms', 25, 'mins']],
    persona: 'commander', theme: 'light', work: ['08:30', '17:30', '10:00', '16:00', '22:30', '06:30'],
    ai: ['claude', 'gemini'], mcp: ['Business & Ops', 'Communication'],
  },
];

export const MORE_PRODUCT_PRESETS = SEEDS.map((s) => buildRolePreset('Product & Project Mgmt', s));

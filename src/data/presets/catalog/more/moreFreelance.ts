import { buildRolePreset, type RoleSeed } from '../blueprint';

const SEEDS: RoleSeed[] = [
  { id: 'freelance-ux-writer', label: 'Freelance UX Writer', roleTitle: 'Freelance UX Writer',
    tagline: 'Microcopy, content design, and product voice guides',
    mission: 'Write clear product text that helps people finish tasks and trust the product.',
    anchor: ['Client Content Design Project', 'creative', 'Audit current copy', 'Draft new flows', 'Deliver voice guide'],
    quotas: [['Screens Written', 10, 'screens'], ['Client Reviews', 3, 'reviews']],
    habits: [['Writing Block', 'craft', 75, 'mins'], ['Inbox & Invoices', 'comms', 25, 'mins']],
    persona: 'conductor', theme: 'light', work: ['08:30', '17:30', '10:00', '16:00', '22:30', '06:30'],
    ai: ['claude', 'chatgpt'], mcp: ['Workspace & Docs', 'Design & Media'],
  },
  { id: 'freelance-data-scientist', label: 'Freelance Data Scientist', roleTitle: 'Freelance Data Scientist',
    tagline: 'Models, notebooks, and client-ready readouts',
    mission: 'Deliver reproducible models and clear readouts for each client project.',
    anchor: ['Client Model Delivery', 'engineering', 'Clean and explore data', 'Train and validate model', 'Present readout'],
    quotas: [['Experiments Run', 5, 'runs'], ['Client Updates', 2, 'updates']],
    habits: [['Modeling Block', 'craft', 90, 'mins'], ['Paper Reading', 'mind', 30, 'mins']],
    persona: 'strategist', theme: 'dark', work: ['08:30', '17:30', '10:00', '16:00', '22:30', '06:30'],
    ai: ['claude', 'gemini'], mcp: ['Data & Cloud', 'Engineering & DevOps'],
  },
];

export const MORE_FREELANCE_PRESETS = SEEDS.map((s) => buildRolePreset('Freelance', s));

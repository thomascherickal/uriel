import { buildRolePreset, type RoleSeed } from '../blueprint';

const SEEDS: RoleSeed[] = [
  { id: 'data-scientist-research', label: 'Research Data Scientist', roleTitle: 'Research Data Scientist',
    tagline: 'Experiment design, analysis code, and reproducible reports',
    mission: 'Produce trustworthy analyses with clean code and reproducible reports.',
    anchor: ['Analysis & Report Delivery', 'engineering', 'Define analysis plan', 'Run and validate analyses', 'Publish reproducible report'],
    quotas: [['Analyses Completed', 3, 'analyses'], ['Code Reviews', 3, 'reviews']],
    habits: [['Analysis Block', 'craft', 90, 'mins'], ['Literature Skim', 'mind', 30, 'mins']],
    persona: 'strategist', theme: 'dark', work: ['08:30', '17:30', '10:00', '16:00', '22:30', '06:30'],
    ai: ['claude', 'gemini'], mcp: ['Data & Cloud', 'Engineering & DevOps'],
  },
  { id: 'clinical-research-coordinator', label: 'Clinical Research Coordinator', roleTitle: 'Clinical Research Coordinator',
    tagline: 'Protocol tasks, visit schedules, and regulatory binders',
    mission: 'Keep studies on protocol with careful scheduling and complete, audit-ready records.',
    anchor: ['Study Milestone Delivery', 'career', 'Complete participant visits', 'Update regulatory binder', 'Close data queries'],
    quotas: [['Visits Completed', 8, 'visits'], ['Queries Resolved', 10, 'queries']],
    habits: [['Protocol Review', 'craft', 30, 'mins'], ['Data Entry Block', 'craft', 60, 'mins']],
    persona: 'conductor', theme: 'light', work: ['08:30', '17:30', '10:00', '16:00', '22:30', '06:30'],
    ai: ['claude', 'perplexity'], mcp: ['Workspace & Docs', 'Data & Cloud'],
  },
];

export const MORE_SCIENCE_PRESETS = SEEDS.map((s) => buildRolePreset('Science & Biotech', s));

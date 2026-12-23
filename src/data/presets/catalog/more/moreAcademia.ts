import { buildRolePreset, type RoleSeed } from '../blueprint';

const SEEDS: RoleSeed[] = [
  { id: 'thesis-writer', label: 'Thesis Writer', roleTitle: 'Master’s Thesis Writer',
    tagline: 'Chapter drafts, citation hygiene, and supervisor deadlines',
    mission: 'Finish a defensible thesis by writing every day and closing one chapter at a time.',
    anchor: ['Thesis Submission', 'book', 'Outline all chapters', 'Draft methods and results', 'Submit to supervisor'],
    quotas: [['Thesis Words', 2500, 'words'], ['Sources Annotated', 5, 'papers']],
    habits: [['Daily Writing Block', 'craft', 90, 'mins'], ['Walk & Reset', 'fitness', 30, 'mins']],
    persona: 'calm-coach', theme: 'light', work: ['08:30', '17:30', '10:00', '16:00', '22:30', '06:30'],
    ai: ['claude', 'perplexity'], mcp: ['Workspace & Docs', 'Data & Cloud'],
  },
  { id: 'exam-prep-student', label: 'Exam Prep Student', roleTitle: 'Competitive Exam Candidate',
    tagline: 'Syllabus coverage, mock tests, and error logs',
    mission: 'Cover the syllabus on schedule, review mistakes, and protect sleep before exam day.',
    anchor: ['Exam Readiness Plan', 'career', 'Finish syllabus first pass', 'Complete 10 mock tests', 'Revise error log twice'],
    quotas: [['Mock Tests Taken', 3, 'tests'], ['Chapters Revised', 6, 'chapters']],
    habits: [['Timed Practice Sprint', 'mind', 90, 'mins'], ['Exercise Break', 'fitness', 30, 'mins']],
    persona: 'commander', theme: 'dark', work: ['08:30', '17:30', '10:00', '16:00', '22:30', '06:30'],
    ai: ['gemini', 'claude'], mcp: ['Workspace & Docs', 'Communication'],
  },
];

export const MORE_ACADEMIA_PRESETS = SEEDS.map((s) => buildRolePreset('Academia & Students', s));

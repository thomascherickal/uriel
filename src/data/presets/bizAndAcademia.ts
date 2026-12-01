import { buildPreset, type RolePresetTemplate } from './types';

export const ACADEMIA_PRESETS: RolePresetTemplate[] = [
  buildPreset({
    id: 'research-scientist', category: 'Academia & Students', label: 'Research Scientist',
    tagline: 'Hypothesis design, experiments, ablations, paper writing & peer review', roleTitle: 'Research Scientist',
    project: ['Conference Paper Submission & Benchmark', 'engineering', '2027-01-25', 'Lock main table & ablations 10 days early.', [['Complete core experiments & ablations', '2026-12-22'], ['Draft full paper & repro script', '2027-01-18']]],
    quotas: [['Logged Experiment Runs', 5, 'runs'], ['Literature Papers Annotated', 4, 'papers']],
    habits: [['Deep Experiment & Lab Notebook', 'craft', 180, 'mins'], ['ArXiv Reading', 'mind', 45, 'mins']],
    blocks: [['08:30', '12:00', 'Experiments & Data Analysis', 'Research', true], ['13:30', '16:00', 'Manuscript Writing & Figures', 'Publication']],
  }),
  buildPreset({
    id: 'phd-scholar', category: 'Academia & Students', label: 'PhD Scholar',
    tagline: 'Dissertation chapters, advisor meetings, publications & teaching duties', roleTitle: 'PhD Candidate & Doctoral Researcher',
    project: ['Dissertation Chapter & Journal Manuscript', 'book', '2027-02-28', 'Consistent daily writing beats cramming.', [['Submit Chapter 3 draft to advisor', '2026-12-20'], ['Complete data analysis chapter', '2027-02-10']]],
    quotas: [['Dissertation Words Drafted', 3500, 'words'], ['Papers Synthesized', 5, 'papers']],
    habits: [['Daily Dissertation Writing', 'craft', 90, 'mins'], ['Movement & Decompression', 'fitness', 40, 'mins', '17:30']],
    blocks: [['08:00', '10:00', 'Dissertation Writing', 'Thesis', true], ['10:30', '13:30', 'Lab / Fieldwork / Analysis', 'Research']],
  }),
  buildPreset({
    id: 'school-student', category: 'Academia & Students', label: 'School Student',
    tagline: 'Exam prep, homework completion, concept mastery, sports & sleep', roleTitle: 'High School / Secondary Student',
    project: ['Term Exams & Science/Math Mastery Plan', 'custom', '2027-01-15', 'Active recall and timed past papers.', [['Finish Math & Science revision notes', '2026-12-20'], ['Complete 5 timed mock papers', '2027-01-10']]],
    quotas: [['Practice Tests / Problem Sets', 4, 'sets'], ['Flashcard Revision Sessions', 5, 'sessions']],
    habits: [['Focused Study & Homework', 'craft', 120, 'mins'], ['Outdoor Sports', 'fitness', 45, 'mins', '17:00']],
    blocks: [['15:30', '16:45', 'Homework & Class Review', 'Academics', true], ['17:00', '17:45', 'Sports & Activity', 'Fitness', true]],
  }),
  buildPreset({
    id: 'ug-student', category: 'Academia & Students', label: 'UG Student',
    tagline: 'Semester GPA, capstone projects, internship prep, DSA & clubs', roleTitle: 'Undergraduate (UG) Student',
    project: ['Semester Exams & Summer Internship Portfolio', 'career', '2027-01-20', 'Pair strong GPA with shipped portfolio projects.', [['Complete semester project & labs', '2026-12-18'], ['Finalize resume & 15 applications', '2027-01-15']]],
    quotas: [['Assignments / Labs', 3, 'tasks'], ['Internship / Skill Sessions', 4, 'sessions']],
    habits: [['Coursework & Skill Practice', 'craft', 120, 'mins'], ['Gym / Campus Run', 'fitness', 45, 'mins', '17:30']],
    blocks: [['14:30', '17:00', 'Assignments & Portfolio Build', 'Career', true], ['17:30', '18:15', 'Workout / Sports', 'Fitness', true]],
  }),
  buildPreset({
    id: 'pg-student', category: 'Academia & Students', label: 'PG Student',
    tagline: 'Graduate seminars, thesis/capstone research, specialization & placements', roleTitle: 'Postgraduate (PG / Master’s) Student',
    project: ['Master’s Thesis / Capstone & Placement', 'career', '2027-02-15', 'Turn thesis into showcase portfolio piece.', [['Defend thesis proposal', '2026-12-20'], ['Complete prototype & mock interviews', '2027-02-05']]],
    quotas: [['Seminar Readings & Critiques', 4, 'papers'], ['Thesis Sprint Milestones', 2, 'deliverables']],
    habits: [['Thesis Deep Specialization', 'craft', 150, 'mins'], ['Exercise & Reset', 'fitness', 40, 'mins', '17:00']],
    blocks: [['08:30', '11:30', 'Thesis / Capstone Deep Work', 'Research', true], ['18:00', '19:30', 'Career & Interview Prep', 'Placements']],
  }),
  buildPreset({
    id: 'research-scholar', category: 'Academia & Students', label: 'Research Scholar',
    tagline: 'Grant proposals, journal publications, literature synthesis & collaborations', roleTitle: 'Research Scholar & Academic Fellow',
    project: ['Peer-Reviewed Journal Paper & Grant Proposal', 'book', '2027-02-20', 'Citation-verified literature matrix & grant draft.', [['Complete systematic literature synthesis', '2026-12-24'], ['Submit journal paper & grant', '2027-02-15']]],
    quotas: [['Annotated Bibliography Entries', 6, 'entries'], ['Manuscript / Grant Pages', 8, 'pages']],
    habits: [['Focused Scholarly Writing', 'craft', 120, 'mins'], ['Daily Walk', 'fitness', 40, 'mins', '17:00']],
    blocks: [['08:00', '10:30', 'Scholarly Writing & Grant Drafting', 'Publication', true], ['11:00', '14:00', 'Experiments & Analysis', 'Research']],
  }),
];

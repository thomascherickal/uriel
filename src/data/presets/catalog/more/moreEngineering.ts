import { buildRolePreset, type RoleSeed } from '../blueprint';

const SEEDS: RoleSeed[] = [
  { id: 'site-reliability-engineer', label: 'Site Reliability Engineer', roleTitle: 'Site Reliability Engineer',
    tagline: 'SLOs, incident response, and capacity planning',
    mission: 'Keep services reliable through clear SLOs, calm incident handling, and automation.',
    anchor: ['Reliability Improvement Quarter', 'engineering', 'Define service SLOs', 'Automate top toil task', 'Run game day exercise'],
    quotas: [['Postmortems Written', 2, 'reports'], ['Runbooks Updated', 3, 'runbooks']],
    habits: [['Toil Reduction Block', 'craft', 90, 'mins'], ['Alert Review', 'mind', 20, 'mins']],
    persona: 'commander', theme: 'dark', work: ['08:30', '17:30', '10:00', '16:00', '22:30', '06:30'],
    ai: ['claude', 'ollama'], mcp: ['Engineering & DevOps', 'Data & Cloud'],
  },
  { id: 'embedded-engineer', label: 'Embedded Systems Engineer', roleTitle: 'Embedded Firmware Engineer',
    tagline: 'Firmware, board bring-up, and hardware test benches',
    mission: 'Ship stable firmware by testing on real hardware early and often.',
    anchor: ['Firmware Release', 'engineering', 'Complete board bring-up', 'Finish driver test suite', 'Tag release candidate'],
    quotas: [['Firmware Tests Passed', 10, 'tests'], ['Bugs Closed', 5, 'bugs']],
    habits: [['Bench Test Block', 'craft', 90, 'mins'], ['Code Review', 'mind', 30, 'mins']],
    persona: 'strategist', theme: 'dark', work: ['08:30', '17:30', '10:00', '16:00', '22:30', '06:30'],
    ai: ['claude', 'deepseek'], mcp: ['Engineering & DevOps', 'Workspace & Docs'],
  },
];

export const MORE_ENGINEERING_PRESETS = SEEDS.map((s) => buildRolePreset('Engineering & Security', s));

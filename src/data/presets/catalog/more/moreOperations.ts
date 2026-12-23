import { buildRolePreset, type RoleSeed } from '../blueprint';

const SEEDS: RoleSeed[] = [
  { id: '3d-print-maker', label: '3D Printing Maker', roleTitle: '3D Printing & Prototyping Maker',
    tagline: 'Print queues, design iterations, and small-batch sales',
    mission: 'Turn designs into reliable prints and finish small batch orders on time.',
    anchor: ['Maker Product Line', 'creative', 'Finalize design', 'Run test prints', 'Ship first batch'],
    quotas: [['Prints Completed', 8, 'prints'], ['Design Iterations', 3, 'iterations']],
    habits: [['Design Block', 'craft', 75, 'mins'], ['Printer Maintenance', 'custom', 20, 'mins']],
    persona: 'strategist', theme: 'dark', work: ['08:30', '17:30', '10:00', '16:00', '22:30', '06:30'],
    ai: ['claude', 'gemini'], mcp: ['Design & Media', 'Business & Ops'],
  },
  { id: 'facilities-manager', label: 'Facilities Manager', roleTitle: 'Facilities & Workplace Manager',
    tagline: 'Maintenance schedules, vendors, and safety checks',
    mission: 'Keep the workplace safe and comfortable with steady maintenance and clear vendor follow-up.',
    anchor: ['Facilities Readiness Quarter', 'career', 'Complete safety inspections', 'Review vendor contracts', 'Close maintenance backlog'],
    quotas: [['Work Orders Closed', 10, 'orders'], ['Safety Checks', 5, 'checks']],
    habits: [['Walk-through', 'mind', 30, 'mins'], ['Vendor Follow-ups', 'comms', 20, 'mins']],
    persona: 'conductor', theme: 'light', work: ['08:30', '17:30', '10:00', '16:00', '22:30', '06:30'],
    ai: ['claude', 'chatgpt'], mcp: ['Business & Ops', 'Workspace & Docs'],
  },
];

export const MORE_OPERATIONS_PRESETS = SEEDS.map((s) => buildRolePreset('Operations & Makers', s));

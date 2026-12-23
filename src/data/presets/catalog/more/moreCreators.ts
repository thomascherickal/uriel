import { buildRolePreset, type RoleSeed } from '../blueprint';

const SEEDS: RoleSeed[] = [
  { id: 'video-essayist', label: 'Video Essayist', roleTitle: 'Long-form Video Essayist',
    tagline: 'Research, scripts, and tight edits for essay videos',
    mission: 'Publish well-researched video essays on a steady monthly rhythm.',
    anchor: ['Video Essay Release', 'creative', 'Finish research notes', 'Write and record script', 'Edit and publish'],
    quotas: [['Videos Published', 1, 'videos'], ['Scripts Drafted', 2, 'scripts']],
    habits: [['Writing Block', 'craft', 90, 'mins'], ['Edit Pass', 'craft', 60, 'mins']],
    persona: 'strategist', theme: 'dark', work: ['08:30', '17:30', '10:00', '16:00', '22:30', '06:30'],
    ai: ['claude', 'gemini'], mcp: ['Design & Media', 'Workspace & Docs'],
  },
  { id: 'streamer', label: 'Live Streamer', roleTitle: 'Live Streaming Creator',
    tagline: 'Stream schedule, community chat, and highlight clips',
    mission: 'Stream on a reliable schedule and turn highlights into clips and community growth.',
    anchor: ['Channel Growth Quarter', 'creative', 'Set a fixed stream schedule', 'Publish weekly highlight clips', 'Reach next follower milestone'],
    quotas: [['Streams Hosted', 4, 'streams'], ['Clips Posted', 5, 'clips']],
    habits: [['Stream Prep', 'craft', 30, 'mins'], ['Community Replies', 'comms', 25, 'mins']],
    persona: 'conductor', theme: 'dark', work: ['08:30', '17:30', '10:00', '16:00', '22:30', '06:30'],
    ai: ['gemini', 'chatgpt'], mcp: ['Design & Media', 'Communication'],
  },
];

export const MORE_CREATORS_PRESETS = SEEDS.map((s) => buildRolePreset('Creators & Media', s));

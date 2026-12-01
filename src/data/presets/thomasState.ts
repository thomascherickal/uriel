import type { SupervisorState } from '../../types';
import { createDefaultMcpConnectors } from '../mcpCatalog';
import { createDefaultDailySchedule } from '../../services/scheduler';
import { createDefaultSleepTimer } from '../../services/sleepTimer';
import { syncMcpPermissionsForConnectedAi } from '../../services/mcpPermissions';
import { createDefaultAiProviders } from './aiDefaults';
import { THOMAS_PROJECTS, THOMAS_WEEKLY_QUOTAS } from './thomasCore';
import { THOMAS_DAILY_HABITS, THOMAS_LIVE_GMAIL_DIGEST, THOMAS_TIME_BLOCKS } from './thomasRhythm';

export function createThomasDefaultState(): SupervisorState {
  const aiProviders = createDefaultAiProviders();
  const mcpConnectors = syncMcpPermissionsForConnectedAi(
    aiProviders,
    createDefaultMcpConnectors(),
    '2026-12-01T15:15:00+05:30',
  );
  return {
    version: 1,
    updatedAt: '2026-12-01T15:15:00+05:30',
    theme: 'dark',
    profile: {
      name: 'Thomas Cherickal',
      email: 'thomascherickal@gmail.com',
      roleTitle: 'Book Author · Indie App Maker · Rust Systems Engineer · Violinist',
      presetId: 'thomas-polymath',
      selectedPresetIds: ['thomas-polymath'],
      timezone: 'Asia/Kolkata',
      workStart: '06:30',
      workEnd: '20:30',
      coachingPersona: 'conductor',
      briefSummary:
        'Book deadline Dec 31 (100p done); 2 apps/wk & 2 articles/wk; Rust Systems Dev US remote; Sentinel-RAG Dec 15; 600 skips + 4 PM muscle app; 2h violin; Gmail digest; Saturday reviews.',
      setupCompleted: true,
      customWidgets: {
        showCommandRail: true,
        showGmailDigest: true,
        showViolinTimer: true,
        showSkipCounter: true,
        showRustTrack: true,
        showWeeklyQuotas: true,
      },
    },
    projects: structuredClone(THOMAS_PROJECTS),
    weeklyQuotas: structuredClone(THOMAS_WEEKLY_QUOTAS),
    habits: structuredClone(THOMAS_DAILY_HABITS),
    timeBlocks: structuredClone(THOMAS_TIME_BLOCKS),
    gmailDigest: structuredClone(THOMAS_LIVE_GMAIL_DIGEST),
    mcpConnectors,
    aiProviders,
    saturdayReviews: [
      {
        id: 'sat-2026-11-28',
        weekOf: '2026-11-28',
        pillarScores: {
          'Book (Dec 31)': 65,
          'Sentinel-RAG (Dec 15)': 55,
          'Apps & Articles (2+2)': 80,
          'Rust Systems Track': 60,
          'Fitness (600 Skips + 4pm)': 90,
          'Violin (2h/day)': 85,
          'Gmail & Comms': 75,
        },
        wins: 'Crossed 100 manuscript pages; strong HackerNoon story traction; consistent 2h violin streak.',
        blockers: 'Book editing & marketing not started; Sentinel-RAG guardrails need focused 14-day push.',
        nextWeekTargets: '1. Edit pages 1–50. 2. Finish Sentinel-RAG hybrid retrieval. 3. Ship 2 apps + 2 articles.',
        createdAt: '2026-11-28T18:00:00+05:30',
      },
    ],
    dailySchedule: createDefaultDailySchedule(),
    sleepTimer: createDefaultSleepTimer(),
    focusSessions: [],
    gistSync: { gistId: '', githubToken: '', lastSyncedAt: null },
    paypalConfig: {
      paymentLink: 'https://www.paypal.com/paypalme/digital-supervisor-pro',
      monthlyPriceUsd: 19,
      annualPriceUsd: 149,
      merchantLabel: 'Digital Supervisor Pro (PayPal Checkout)',
    },
  };
}

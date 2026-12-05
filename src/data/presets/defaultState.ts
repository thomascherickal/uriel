import type { SupervisorState } from '../../types';
import { createDefaultMcpConnectors } from '../mcpCatalog';
import { createDefaultDailySchedule } from '../../services/scheduler';
import { createDefaultSleepTimer } from '../../services/sleepTimer';
import { detectSystemTimezone } from '../../services/autoPopulate';
import { syncMcpPermissionsForConnectedAi } from '../../services/mcpPermissions';
import { createDefaultAiProviders } from './aiDefaults';
import { THOMAS_PROJECTS, THOMAS_WEEKLY_QUOTAS } from './defaultCore';
import { THOMAS_DAILY_HABITS, THOMAS_LIVE_GMAIL_DIGEST, THOMAS_TIME_BLOCKS } from './defaultRhythm';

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
      name: 'Uriel User',
      email: 'owner@uriel.local',
      roleTitle: 'Creator · Software Engineer · Strategist',
      presetId: 'polymath-creator',
      selectedPresetIds: ['polymath-creator'],
      timezone: detectSystemTimezone(),
      workStart: '06:30',
      workEnd: '20:30',
      coachingPersona: 'conductor',
      briefSummary:
        'Sample workspace template with anchor deadlines, weekly output quotas, daily habits, prioritized email digest, and weekly Saturday reviews.',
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
        wins: 'Completed weekly milestones and maintained daily focus rhythm.',
        blockers: 'Tight deadline runway requires focused daily execution blocks.',
        nextWeekTargets: '1. Complete priority milestones. 2. Hit weekly shipping quotas. 3. Review daily habits.',
        createdAt: '2026-11-28T18:00:00+05:30',
      },
    ],
    dailySchedule: createDefaultDailySchedule(),
    sleepTimer: createDefaultSleepTimer(),
    focusSessions: [],
    gistSync: { gistId: '', githubToken: '', lastSyncedAt: null },
    paypalConfig: {
      paymentLink: 'https://paypal.me/9884452724',
      monthlyPriceUsd: 5,
      annualPriceUsd: 50,
      lifetimePriceUsd: 250,
      merchantLabel: 'Uriel Pro (PayPal Checkout)',
    },
  };
}

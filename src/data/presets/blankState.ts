import type { SupervisorState } from '../../types';
import { createDefaultMcpConnectors } from '../mcpCatalog';
import { createDefaultDailySchedule } from '../../services/scheduler';
import { createDefaultSleepTimer } from '../../services/sleepTimer';
import { createDefaultAiProviders } from './aiDefaults';
import { DEFAULT_DAILY_EMAIL_DIGEST } from './emailDigest';

export function createBlankSupervisorState(timezone = Intl.DateTimeFormat().resolvedOptions().timeZone): SupervisorState {
  return {
    version: 3,
    updatedAt: new Date().toISOString(),
    theme: 'dark',
    profile: {
      name: '',
      email: '',
      roleTitle: 'Personal Workspace',
      presetId: 'custom',
      selectedPresetIds: [],
      timezone,
      workStart: '09:00',
      workEnd: '18:00',
      coachingPersona: 'strategist',
      briefSummary: '',
      setupCompleted: false,
      customWidgets: {
        showCommandRail: true,
        showGmailDigest: false,
        showViolinTimer: false,
        showSkipCounter: false,
        showRustTrack: false,
        showWeeklyQuotas: true,
      },
    },
    projects: [],
    weeklyQuotas: [],
    habits: [],
    timeBlocks: [],
    gmailDigest: DEFAULT_DAILY_EMAIL_DIGEST,
    mcpConnectors: createDefaultMcpConnectors(),
    aiProviders: createDefaultAiProviders(),
    saturdayReviews: [],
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

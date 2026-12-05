import type { SupervisorState } from '../../types';
import { createDefaultMcpConnectors } from '../mcpCatalog';
import { createDefaultDailySchedule } from '../../services/scheduler';
import { createDefaultSleepTimer } from '../../services/sleepTimer';
import { detectDesktopNotificationsEnabled, detectPreferredTheme, detectSystemTimezone } from '../../services/autoPopulate';
import { createDefaultAiProviders } from './aiDefaults';

export function createBlankSupervisorState(timezone = detectSystemTimezone()): SupervisorState {
  const dailySchedule = { ...createDefaultDailySchedule(), desktopNotifications: detectDesktopNotificationsEnabled() };
  return {
    version: 3,
    updatedAt: new Date().toISOString(),
    theme: detectPreferredTheme(),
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
    gmailDigest: [],
    mcpConnectors: createDefaultMcpConnectors(),
    aiProviders: createDefaultAiProviders(),
    saturdayReviews: [],
    dailySchedule,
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

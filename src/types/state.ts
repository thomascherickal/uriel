import type { ThemeMode, UserProfile } from './core';
import type { WorkspaceCustomization } from './customization';
import type { SleepTimerConfig } from './sleep';
import type {
  AnchorProject,
  DailyHabit,
  FocusSession,
  TimeBlock,
  WeeklyQuota,
} from './goals';
import type {
  AiProviderConfig,
  GistSyncConfig,
  GmailDigestItem,
  McpConnector,
} from './integrations';

export interface SaturdayReview {
  id: string;
  weekOf: string;
  pillarScores: Record<string, number>;
  wins: string;
  blockers: string;
  nextWeekTargets: string;
  createdAt: string;
}

export interface DailyCheckInLog {
  id: string;
  date: string;
  completedAt: string;
  summary: string;
  goalsUpdatedCount: number;
}

export interface DailyScheduleConfig {
  enabled: boolean;
  timeOfDay: string;
  reviewTimeOfDay?: string;
  daysOfWeek: number[];
  autoOpenCheckIn: boolean;
  desktopNotifications: boolean;
  snoozeMinutes: number;
  lastTriggeredDate: string | null;
  lastReviewDate?: string | null;
  snoozedUntilIso: string | null;
  history: DailyCheckInLog[];
}

export interface PayPalConfig {
  paymentLink: string;
  monthlyPriceUsd: number;
  annualPriceUsd: number;
  lifetimePriceUsd?: number;
  merchantLabel: string;
}

export interface SupervisorState {
  version: number;
  updatedAt: string;
  theme: ThemeMode;
  profile: UserProfile;
  projects: AnchorProject[];
  weeklyQuotas: WeeklyQuota[];
  habits: DailyHabit[];
  timeBlocks: TimeBlock[];
  gmailDigest: GmailDigestItem[];
  mcpConnectors: McpConnector[];
  aiProviders: AiProviderConfig[];
  saturdayReviews: SaturdayReview[];
  dailySchedule: DailyScheduleConfig;
  sleepTimer?: SleepTimerConfig;
  focusSessions?: FocusSession[];
  gistSync?: GistSyncConfig;
  customization?: WorkspaceCustomization;
  paypalConfig: PayPalConfig;
}

export interface EncryptedVaultEnvelope {
  format: 'DSV-VAULT-V1';
  salt: string;
  iv: string;
  iterations: number;
  ciphertext: string;
  savedAt: string;
  ownerEmail: string;
}

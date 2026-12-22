import type { ThemeMode, UserProfile } from './core';
import type { WorkspaceCustomization } from './customization';
import type { SealedVaultEnvelope } from './accounts';
import type { SleepTimerConfig } from './sleep';
import type { AssistantMessage } from './chat';
import type { DayRecord, JournalEntry } from './history';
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
  /** Local day the habit and quota counters belong to. */
  progressDay?: string;
  history?: DayRecord[];
  journal?: JournalEntry[];
  assistantChat?: AssistantMessage[];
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

/** Plain local vault (ADR-0006): readable JSON, kept out of Git. */
export interface PlainVaultEnvelope {
  format: 'URIEL-VAULT-V2';
  savedAt: string;
  ownerEmail: string;
  state: SupervisorState;
}

/** Any vault Uriel can open: the current plain format or a legacy password-encrypted one. */
export type VaultEnvelope = PlainVaultEnvelope | EncryptedVaultEnvelope | SealedVaultEnvelope;

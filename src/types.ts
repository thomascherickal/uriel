export type ThemeMode = 'dark' | 'light';

export type FrequencyCadence =
  | 'once'
  | 'daily'
  | 'weekdays'
  | 'weekly'
  | 'biweekly'
  | 'monthly';

export type ScreenKey =
  | 'command'
  | 'goals'
  | 'habits'
  | 'inbox'
  | 'mcp'
  | 'ai'
  | 'saturday'
  | 'scheduler'
  | 'wizard'
  | 'settings';

export type PresetId =
  | 'thomas-polymath'
  | 'author'
  | 'indie-hacker'
  | 'software-engineer'
  | 'musician'
  | 'executive'
  | 'technical-content-creator'
  | 'social-media-manager'
  | 'cybersecurity-specialist'
  | 'devops-engineer'
  | 'cto'
  | 'ceo'
  | 'cio'
  | 'caio'
  | 'cfo'
  | 'youtuber'
  | 'social-media-influencer'
  | 'music-teacher'
  | 'forward-deployed-engineer'
  | 'ai-consultant'
  | 'generative-ai-consultant'
  | 'freelancer'
  | 'consultant'
  | 'research-scientist'
  | 'phd-scholar'
  | 'school-student'
  | 'ug-student'
  | 'pg-student'
  | 'research-scholar'
  | 'custom';

export interface AuthRecord {
  email: string;
  displayName: string;
  tier: 'owner' | 'pro' | 'enterprise';
  licenseKey: string;
  salt: string;
  hash: string;
  iterations: number;
  createdAt: string;
}

export interface UserProfile {
  name: string;
  email: string;
  roleTitle: string;
  presetId: PresetId;
  selectedPresetIds?: PresetId[];
  timezone: string;
  workStart: string; // HH:MM
  workEnd: string;   // HH:MM
  coachingPersona: 'commander' | 'conductor' | 'strategist' | 'calm-coach';
  briefSummary: string;
  setupCompleted: boolean;
  customWidgets: {
    showCommandRail: boolean;
    showGmailDigest: boolean;
    showViolinTimer: boolean;
    showSkipCounter: boolean;
    showRustTrack: boolean;
    showWeeklyQuotas: boolean;
  };
}

export interface MilestoneItem {
  id: string;
  title: string;
  dueDate: string;
  scheduledTime?: string; // HH:MM
  frequency?: FrequencyCadence;
  timeLimitMinutes?: number;
  done: boolean;
  priority: 'critical' | 'high' | 'medium';
  sourceNote?: string;
}

export interface AnchorProject {
  id: string;
  name: string;
  category: 'book' | 'engineering' | 'career' | 'publishing' | 'creative' | 'custom';
  deadline: string; // YYYY-MM-DD
  frequency?: FrequencyCadence;
  dailyTimeLimitMinutes?: number;
  targetLimit?: number;
  progressPct: number;
  currentMetricLabel: string;
  statusNote: string;
  milestones: MilestoneItem[];
}

export interface WeeklyQuota {
  id: string;
  label: string;
  targetPerWeek: number;
  maxCap?: number;
  frequency?: FrequencyCadence;
  scheduledTime?: string; // HH:MM
  completedThisWeek: number;
  unit: string;
  items: { id: string; title: string; status: 'planned' | 'in-progress' | 'shipped' }[];
}

export interface DailyHabit {
  id: string;
  label: string;
  category: 'fitness' | 'craft' | 'mind' | 'comms' | 'custom';
  targetValue: number;
  maxLimit?: number;
  currentValue: number;
  unit: string;
  frequency?: FrequencyCadence;
  segments?: number; // e.g., 4 sessions of 150 skips
  blockedTime?: string; // e.g., "16:00"
  durationMinutes?: number;
  notes?: string;
}

export interface TimeBlock {
  id: string;
  start: string; // HH:MM
  end: string;   // HH:MM
  title: string;
  pillar: string;
  frequency?: FrequencyCadence;
  maxDurationMinutes?: number;
  locked?: boolean;
  done?: boolean;
}

export interface GmailDigestItem {
  id: string;
  from: string;
  subject: string;
  date: string;
  priority: 'urgent' | 'high' | 'normal';
  pillarTag: string;
  actionRequired: string;
  handled: boolean;
}

export interface McpRecord {
  id: string;
  title: string;
  status: string;
  updatedAt: string;
  payload: string;
}

export interface McpConnector {
  id: string;
  name: string;
  category:
    | 'Workspace & Docs'
    | 'Engineering & DevOps'
    | 'Communication'
    | 'Design & Media'
    | 'Data & Cloud'
    | 'Business & Ops';
  description: string;
  mcpServerId: string;
  connected: boolean;
  permissionGranted: boolean;
  crudPermissions: {
    create: boolean;
    read: boolean;
    update: boolean;
    delete: boolean;
  };
  endpointUrl: string;
  apiKey: string; // Encrypted inside vault
  lastSyncedAt: string | null;
  records: McpRecord[];
}

export type AiProviderId =
  | 'claude'
  | 'chatgpt'
  | 'gemini'
  | 'grok'
  | 'perplexity'
  | 'mistral'
  | 'ollama';

export interface AiProviderConfig {
  id: AiProviderId;
  name: string;
  vendor: string;
  defaultModel: string;
  endpointUrl: string;
  apiKey: string; // Encrypted inside vault
  permissionGranted: boolean;
  isDefault: boolean;
  browserDirectSupported: boolean;
  lastTestedAt: string | null;
  customSystemDirective: string;
}

export interface SaturdayReview {
  id: string;
  weekOf: string; // YYYY-MM-DD
  pillarScores: Record<string, number>; // 0-100
  wins: string;
  blockers: string;
  nextWeekTargets: string;
  createdAt: string;
}

export interface DailyCheckInLog {
  id: string;
  date: string; // YYYY-MM-DD
  completedAt: string;
  summary: string;
  goalsUpdatedCount: number;
}

export interface DailyScheduleConfig {
  enabled: boolean;
  timeOfDay: string; // HH:MM (24-hour)
  daysOfWeek: number[]; // 0 (Sun) .. 6 (Sat)
  autoOpenCheckIn: boolean;
  desktopNotifications: boolean;
  snoozeMinutes: number;
  lastTriggeredDate: string | null;
  snoozedUntilIso: string | null;
  history: DailyCheckInLog[];
}

export interface PayPalConfig {
  paymentLink: string;
  monthlyPriceUsd: number;
  annualPriceUsd: number;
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

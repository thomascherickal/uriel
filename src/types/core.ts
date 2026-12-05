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
  | 'focus'
  | 'goals'
  | 'habits'
  | 'sleep'
  | 'inbox'
  | 'mcp'
  | 'ai'
  | 'saturday'
  | 'scheduler'
  | 'wizard'
  | 'settings';

export type PresetId = string;

export interface AuthRecord {
  email: string;
  displayName: string;
  tier: 'owner' | 'pro' | 'enterprise' | 'trial';
  licenseKey: string;
  salt: string;
  hash: string;
  iterations: number;
  createdAt: string;
  trialStartedAt?: string;
}

export interface UserProfile {
  name: string;
  email: string;
  roleTitle: string;
  presetId: PresetId;
  selectedPresetIds?: PresetId[];
  timezone: string;
  workStart: string;
  workEnd: string;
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

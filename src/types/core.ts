export type ThemeMode = 'light' | 'dark' | 'playful' | 'professional' | 'artistic' | 'techno';

export type UiMode = 'basic' | 'advanced';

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
  /** Optional name to greet the user by; the first word of `name` is used when empty. */
  preferredName?: string;
  /** Basic hides expert controls inside screens; Advanced shows everything. */
  uiMode?: UiMode;
  /** Hover/focus help text; on unless set to false. */
  showTooltips?: boolean;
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

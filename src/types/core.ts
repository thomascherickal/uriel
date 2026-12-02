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

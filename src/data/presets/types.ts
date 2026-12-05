import type { AiProviderId, AnchorProject, DailyHabit, McpConnector, PresetId, ThemeMode, TimeBlock, UserProfile, WeeklyQuota } from '../../types';

export const PRESET_CATEGORIES = [
  'Creators & Media',
  'Engineering & Security',
  'C-Suite & Leadership',
  'Consulting & Freelance',
  'Academia & Students',
  'General',
  'Healthcare & Wellness',
  'Finance & Investing',
  'Musicians',
  'Operations & Makers',
] as const;

export type PresetCategory = (typeof PRESET_CATEGORIES)[number];

export interface PresetAppCustomization {
  theme: ThemeMode;
  coachingPersona: UserProfile['coachingPersona'];
  workStart: string;
  workEnd: string;
  dailyCheckInTime: string;
  dailyReviewTime: string;
  bedtimeStart: string;
  bedtimeEnd: string;
  recommendedAiIds: AiProviderId[];
  recommendedMcpCategories: McpConnector['category'][];
  customWidgets: UserProfile['customWidgets'];
}

export interface RolePresetTemplate {
  id: PresetId;
  category: PresetCategory;
  label: string;
  tagline: string;
  roleTitle: string;
  detailedBrief: string;
  appCustomization: PresetAppCustomization;
  projects: AnchorProject[];
  weeklyQuotas: WeeklyQuota[];
  habits: DailyHabit[];
  timeBlocks: TimeBlock[];
}

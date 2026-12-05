import type { AiProviderId, AnchorProject, DailyHabit, McpConnector, PresetId, ScreenKey, SleepReminderStyle, ThemeMode, TimeBlock, UserProfile, WeeklyQuota, WorkspaceCustomization } from '../../types';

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
  'Sales & Revenue',
  'Marketing & Brand',
  'Design & Visual Arts',
  'Product & Project Mgmt',
  'Science & Biotech',
  'Education & Coaching',
  'Sports & Performance',
  'Trades & Field Craft',
  'Aviation, Marine & Logistics',
  'Hospitality, Culinary & Travel',
  'Legal',
  'Freelance',
  'Consultant',
  'Nonprofit & Civic Impact',
  'HR, Recruiting & People Ops',
] as const;

export type PresetCategory = (typeof PRESET_CATEGORIES)[number];

export interface PresetAppCustomization {
  theme: ThemeMode;
  coachingPersona: UserProfile['coachingPersona'];
  workStart: string;
  workEnd: string;
  dailyCheckInTime: string;
  dailyReviewTime: string;
  checkInDaysOfWeek: number[];
  bedtimeStart: string;
  bedtimeEnd: string;
  sleepReminderStyle: SleepReminderStyle;
  dimUiDuringSleep: boolean;
  windDownChecklist: string[];
  focusSprintMinutes: number;
  defaultLandingView: ScreenKey;
  saturdayPillars: string[];
  recommendedAiIds: AiProviderId[];
  recommendedMcpCategories: McpConnector['category'][];
  customWidgets: UserProfile['customWidgets'];
  workspace: WorkspaceCustomization;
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

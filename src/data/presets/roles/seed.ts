import type { AccentPalette, AiProviderId, AnchorProject, DailyHabit, EnabledModules, LayoutDensity, McpConnector, ScreenKey, ThemeMode, UserProfile } from '../../../types';

type Text = string;
type Hm = string; // "HH:MM", 24 hour
type Four<T> = [T, T, T, T];

/** One anchor project: name, category, and 4 milestones in the order they are due. */
export type SeedProject = [Text, AnchorProject['category'], Four<Text>];
/** A weekly quota: label, target per week, unit. */
export type SeedQuota = [Text, number, Text];
/** A daily habit: label, category, daily target, unit, and the time of day it is protected. */
export type SeedHabit = [Text, DailyHabit['category'], number, Text, Hm];
/** A role-specific KPI tile: label, target text, unit. */
export type SeedKpi = [Text, Text, Text];
/** A one-click quick action: button label, screen it opens, prompt it sends to the assistant. */
export type SeedAction = [Text, ScreenKey, Text];

/**
 * Everything that makes one role feel hand-built. Every field is required, so a role cannot ship half-customised.
 * `src/test/presets/` checks the counts, the times and that nothing is shared between roles.
 */
export interface RoleSeed {
  label: Text;
  /** Defaults to the label. */
  roleTitle?: Text;
  tagline: Text;
  mission: Text;
  /** Accent colour, layout density, colour theme and coaching persona. */
  look: [AccentPalette, LayoutDensity, ThemeMode, UserProfile['coachingPersona']];
  /** Command deck title, projects, quotas, habits, weekly review and inbox labels. */
  labels: [Text, Text, Text, Text, Text, Text];
  projects: [SeedProject, SeedProject];
  quotas: Four<SeedQuota>;
  habits: Four<SeedHabit>;
  /** Six time blocks for the working day, in order: deep work, execution, comms, learning, review, close-down. */
  blocks: [Text, Text, Text, Text, Text, Text];
  kpis: [SeedKpi, SeedKpi];
  actions: Four<SeedAction>;
  prompts: Four<Text>;
  /** The assistant's standing instruction for this role (at least 25 words). */
  directive: Text;
  inbox: [Text, Text, Text, Text, Text, Text];
  pillars: [Text, Text, Text, Text, Text, Text];
  windDown: Four<Text>;
  /** Work start, work end, daily check-in, daily review, bedtime start, bedtime end. */
  rhythm: [Hm, Hm, Hm, Hm, Hm, Hm];
  /** Focus sprint and break minutes. */
  sprint: [number, number];
  /** Days of the week (0 = Sunday) for the daily check-in. Defaults to every day. */
  days?: number[];
  /** The screen the workspace opens on. */
  landing: ScreenKey;
  ai: AiProviderId[];
  mcp: McpConnector['category'][];
  modules?: Partial<EnabledModules>;
  widgets?: Partial<UserProfile['customWidgets']>;
}

import type { ScreenKey } from './core';

export type AccentPalette =
  | 'brass'
  | 'cobalt'
  | 'emerald'
  | 'crimson'
  | 'violet'
  | 'amber'
  | 'slate'
  | 'rose';

export type LayoutDensity = 'compact' | 'comfortable' | 'spacious';

export const ACCENT_PALETTES: readonly AccentPalette[] = [
  'brass', 'cobalt', 'emerald', 'crimson', 'violet', 'amber', 'slate', 'rose',
] as const;

export const LAYOUT_DENSITIES: readonly LayoutDensity[] = [
  'compact', 'comfortable', 'spacious',
] as const;

export interface RoleKpiMetric {
  id: string;
  label: string;
  value: string;
  target: string;
  unit: string;
}

export interface RoleQuickAction {
  id: string;
  label: string;
  targetScreen: ScreenKey;
  prompt: string;
}

export interface WorkspaceLabels {
  commandTitle: string;
  projectsLabel: string;
  quotasLabel: string;
  habitsLabel: string;
  reviewLabel: string;
  inboxLabel: string;
}

export interface EnabledModules {
  commandRail: boolean;
  focusCockpit: boolean;
  quotas: boolean;
  habits: boolean;
  sleepTimer: boolean;
  scheduler: boolean;
  saturdayReview: boolean;
  inboxDigest: boolean;
  mcpHub: boolean;
}

export interface WorkspaceCustomization {
  presetId: string;
  accentPalette: AccentPalette;
  layoutDensity: LayoutDensity;
  focusSprintMinutes: number;
  breakMinutes: number;
  defaultLandingView: ScreenKey;
  labels: WorkspaceLabels;
  roleKpis: RoleKpiMetric[];
  quickActions: RoleQuickAction[];
  aiSystemDirective: string;
  aiQuickPrompts: string[];
  saturdayPillars: string[];
  inboxPriorityKeywords: string[];
  enabledModules: EnabledModules;
}

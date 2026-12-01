import type { ScreenKey, SupervisorState } from '../../types';

export function applySliceFromSnapshot(
  current: SupervisorState,
  saved: SupervisorState,
  screenKey: ScreenKey
): SupervisorState {
  switch (screenKey) {
    case 'focus':
      return { ...current, focusSessions: saved.focusSessions, projects: saved.projects, habits: saved.habits };
    case 'goals':
      return { ...current, projects: saved.projects, weeklyQuotas: saved.weeklyQuotas };
    case 'habits':
      return { ...current, habits: saved.habits, timeBlocks: saved.timeBlocks };
    case 'sleep':
      return { ...current, sleepTimer: saved.sleepTimer };
    case 'inbox':
      return { ...current, gmailDigest: saved.gmailDigest };
    case 'mcp':
      return { ...current, mcpConnectors: saved.mcpConnectors };
    case 'ai':
      return { ...current, aiProviders: saved.aiProviders };
    case 'saturday':
      return { ...current, saturdayReviews: saved.saturdayReviews };
    case 'scheduler':
      return { ...current, dailySchedule: saved.dailySchedule };
    case 'wizard':
    case 'settings':
      return {
        ...current,
        profile: saved.profile,
        paypalConfig: saved.paypalConfig,
        gistSync: saved.gistSync,
        theme: saved.theme,
      };
    default:
      return saved;
  }
}

export function resetSliceToDefaults(
  current: SupervisorState,
  defaults: SupervisorState,
  screenKey: ScreenKey
): SupervisorState {
  switch (screenKey) {
    case 'focus':
      return { ...current, focusSessions: [] };
    case 'goals':
      return { ...current, projects: defaults.projects, weeklyQuotas: defaults.weeklyQuotas };
    case 'habits':
      return { ...current, habits: defaults.habits, timeBlocks: defaults.timeBlocks };
    case 'sleep':
      return { ...current, sleepTimer: defaults.sleepTimer };
    case 'inbox':
      return { ...current, gmailDigest: defaults.gmailDigest };
    case 'mcp':
      return { ...current, mcpConnectors: defaults.mcpConnectors };
    case 'ai':
      return { ...current, aiProviders: defaults.aiProviders };
    case 'saturday':
      return { ...current, saturdayReviews: defaults.saturdayReviews };
    case 'scheduler':
      return { ...current, dailySchedule: defaults.dailySchedule };
    case 'wizard':
    case 'settings':
      return { ...current, profile: defaults.profile, paypalConfig: defaults.paypalConfig };
    default:
      return { ...defaults, theme: current.theme };
  }
}

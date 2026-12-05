import type { PresetId, SupervisorState } from '../../types';
import { createDefaultSleepTimer } from '../../services/sleepTimer';
import { syncMcpPermissionsForConnectedAi } from '../../services/mcpPermissions';
import { mergeRolePresets, ROLE_PRESETS } from './merge';

export function applyPresetCustomization(state: SupervisorState, presetIds: PresetId[]): SupervisorState {
  const merged = mergeRolePresets(presetIds);
  const primary = presetIds.map((id) => ROLE_PRESETS.find((r) => r.id === id)).find(Boolean);
  if (!primary) return { ...state, profile: { ...state.profile, roleTitle: merged.roleTitle, presetId: 'custom', selectedPresetIds: [] } };

  const c = primary.appCustomization;
  const aiSet = new Set(c.recommendedAiIds);
  const mcpCatSet = new Set(c.recommendedMcpCategories);

  const aiProviders = state.aiProviders.map((p) => ({
    ...p,
    isDefault: aiSet.has(p.id),
    permissionGranted: aiSet.has(p.id) || p.permissionGranted,
  }));
  const mcpBase = state.mcpConnectors.map((m) => {
    const enabled = mcpCatSet.has(m.category);
    return { ...m, connected: enabled, permissionGranted: enabled };
  });
  const mcpConnectors = syncMcpPermissionsForConnectedAi(aiProviders, mcpBase);

  return {
    ...state,
    theme: c.theme,
    profile: {
      ...state.profile,
      roleTitle: merged.roleTitle,
      presetId: primary.id,
      selectedPresetIds: presetIds,
      coachingPersona: c.coachingPersona,
      workStart: c.workStart,
      workEnd: c.workEnd,
      briefSummary: primary.detailedBrief,
      customWidgets: { ...c.customWidgets },
    },
    projects: merged.projects,
    weeklyQuotas: merged.weeklyQuotas,
    habits: merged.habits,
    timeBlocks: merged.timeBlocks,
    dailySchedule: {
      ...state.dailySchedule,
      timeOfDay: c.dailyCheckInTime,
      reviewTimeOfDay: c.dailyReviewTime,
    },
    sleepTimer: {
      ...(state.sleepTimer ?? createDefaultSleepTimer()),
      bedtimeStart: c.bedtimeStart,
      bedtimeEnd: c.bedtimeEnd,
    },
    aiProviders,
    mcpConnectors,
  };
}

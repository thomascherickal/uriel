import type { PresetId, SupervisorState, WorkspaceCustomization } from '../../types';
import { createDefaultSleepTimer } from '../../services/sleepTimer';
import { syncMcpPermissionsForConnectedAi } from '../../services/mcpPermissions';
import { createFallbackCustomization } from '../../services/customization/roleBuilder';
import { mergeRolePresets, ROLE_PRESETS } from './merge';

function cloneWorkspaceCustomization(c: WorkspaceCustomization): WorkspaceCustomization {
  return {
    ...c,
    labels: { ...c.labels },
    roleKpis: c.roleKpis.map((k) => ({ ...k })),
    quickActions: c.quickActions.map((a) => ({ ...a })),
    aiQuickPrompts: [...c.aiQuickPrompts],
    saturdayPillars: [...c.saturdayPillars],
    inboxPriorityKeywords: [...c.inboxPriorityKeywords],
    enabledModules: { ...c.enabledModules },
  };
}

export function applyPresetCustomization(state: SupervisorState, presetIds: PresetId[]): SupervisorState {
  const merged = mergeRolePresets(presetIds);
  const primary = presetIds.map((id) => ROLE_PRESETS.find((r) => r.id === id)).find(Boolean);
  if (!primary) {
    const profile = { ...state.profile, roleTitle: merged.roleTitle, presetId: 'custom', selectedPresetIds: [] };
    return { ...state, profile, customization: createFallbackCustomization(profile) };
  }

  const c = primary.appCustomization;
  const mcpCatSet = new Set(c.recommendedMcpCategories);
  const mcpBase = state.mcpConnectors.map((m) => {
    const enabled = mcpCatSet.has(m.category);
    return { ...m, connected: enabled, permissionGranted: enabled };
  });
  // AI providers default to NONE — never auto-connect Claude, Gemini, or any AI provider
  const mcpConnectors = syncMcpPermissionsForConnectedAi(state.aiProviders, mcpBase);
  const baseSleep = state.sleepTimer ?? createDefaultSleepTimer();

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
      daysOfWeek: [...c.checkInDaysOfWeek],
    },
    sleepTimer: {
      ...baseSleep,
      bedtimeStart: c.bedtimeStart,
      bedtimeEnd: c.bedtimeEnd,
      gentleStyle: c.sleepReminderStyle,
      dimUiDuringWindow: c.dimUiDuringSleep,
      checklist: c.windDownChecklist.map((title, i) => ({
        id: `${primary.id}-wd-${i + 1}`, title, detail: `${primary.label} wind-down step ${i + 1}`, done: false,
      })),
    },
    customization: cloneWorkspaceCustomization(c.workspace),
    mcpConnectors,
  };
}

export function resetCustomizationToRoleDefaults(state: SupervisorState, presetId?: PresetId): SupervisorState {
  const id = presetId ?? state.profile.presetId;
  const role = ROLE_PRESETS.find((r) => r.id === id);
  if (!role) return { ...state, customization: createFallbackCustomization(state.profile) };
  const c = role.appCustomization;
  return {
    ...state,
    theme: c.theme,
    profile: {
      ...state.profile,
      coachingPersona: c.coachingPersona,
      workStart: c.workStart,
      workEnd: c.workEnd,
      customWidgets: { ...c.customWidgets },
    },
    customization: cloneWorkspaceCustomization(c.workspace),
  };
}

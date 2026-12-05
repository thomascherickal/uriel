import type {
  EnabledModules, RoleKpiMetric, RoleQuickAction, SupervisorState,
  ThemeMode, UserProfile, WorkspaceCustomization, WorkspaceLabels,
} from '../../types';
import { createFallbackCustomization } from './roleBuilder';

export function resolveWorkspaceCustomization(state: SupervisorState): WorkspaceCustomization {
  return state.customization ?? createFallbackCustomization(state.profile);
}

export function patchCustomization(state: SupervisorState, patch: Partial<WorkspaceCustomization>): SupervisorState {
  return { ...state, customization: { ...resolveWorkspaceCustomization(state), ...patch } };
}

export function patchWorkspaceLabels(state: SupervisorState, labelPatch: Partial<WorkspaceLabels>): SupervisorState {
  const cur = resolveWorkspaceCustomization(state);
  return { ...state, customization: { ...cur, labels: { ...cur.labels, ...labelPatch } } };
}

export function upsertRoleKpi(state: SupervisorState, kpi: RoleKpiMetric): SupervisorState {
  const cur = resolveWorkspaceCustomization(state);
  const roleKpis = cur.roleKpis.some((k) => k.id === kpi.id) ? cur.roleKpis.map((k) => (k.id === kpi.id ? kpi : k)) : [...cur.roleKpis, kpi];
  return { ...state, customization: { ...cur, roleKpis } };
}

export function removeRoleKpi(state: SupervisorState, kpiId: string): SupervisorState {
  const cur = resolveWorkspaceCustomization(state);
  return { ...state, customization: { ...cur, roleKpis: cur.roleKpis.filter((k) => k.id !== kpiId) } };
}

export function upsertQuickAction(state: SupervisorState, action: RoleQuickAction): SupervisorState {
  const cur = resolveWorkspaceCustomization(state);
  const quickActions = cur.quickActions.some((a) => a.id === action.id) ? cur.quickActions.map((a) => (a.id === action.id ? action : a)) : [...cur.quickActions, action];
  return { ...state, customization: { ...cur, quickActions } };
}

export function removeQuickAction(state: SupervisorState, actionId: string): SupervisorState {
  const cur = resolveWorkspaceCustomization(state);
  return { ...state, customization: { ...cur, quickActions: cur.quickActions.filter((a) => a.id !== actionId) } };
}

export function setAiQuickPrompts(state: SupervisorState, prompts: string[]): SupervisorState {
  const clean = prompts.map((p) => p.trim()).filter(Boolean);
  return patchCustomization(state, { aiQuickPrompts: clean });
}

export function setSaturdayPillars(state: SupervisorState, pillars: string[]): SupervisorState {
  const clean = pillars.map((p) => p.trim()).filter(Boolean);
  return patchCustomization(state, { saturdayPillars: clean });
}

export function setInboxKeywords(state: SupervisorState, keywords: string[]): SupervisorState {
  const clean = Array.from(new Set(keywords.map((k) => k.trim().toLowerCase()).filter(Boolean)));
  return patchCustomization(state, { inboxPriorityKeywords: clean });
}

export function toggleEnabledModule(
  state: SupervisorState,
  moduleKey: keyof EnabledModules,
  enabled?: boolean,
): SupervisorState {
  const cur = resolveWorkspaceCustomization(state);
  const nextVal = enabled ?? !cur.enabledModules[moduleKey];
  return { ...state, customization: { ...cur, enabledModules: { ...cur.enabledModules, [moduleKey]: nextVal } } };
}

export function toggleCustomWidget(
  state: SupervisorState,
  widgetKey: keyof UserProfile['customWidgets'],
  enabled?: boolean,
): SupervisorState {
  const nextVal = enabled ?? !state.profile.customWidgets[widgetKey];
  return { ...state, profile: { ...state.profile, customWidgets: { ...state.profile.customWidgets, [widgetKey]: nextVal } } };
}

export function updateWorkspaceAppearance(
  state: SupervisorState,
  opts: { theme?: ThemeMode; coachingPersona?: UserProfile['coachingPersona']; workStart?: string; workEnd?: string },
): SupervisorState {
  return {
    ...state,
    theme: opts.theme ?? state.theme,
    profile: {
      ...state.profile,
      coachingPersona: opts.coachingPersona ?? state.profile.coachingPersona,
      workStart: opts.workStart ?? state.profile.workStart,
      workEnd: opts.workEnd ?? state.profile.workEnd,
    },
  };
}

export { CATEGORY_PROFILES, GENERAL_PROFILE, type CategoryProfile } from './categoryProfiles';
export { createFallbackCustomization, DEFAULT_ENABLED_MODULES } from './roleBuilder';
export {
  patchCustomization,
  patchWorkspaceLabels,
  removeQuickAction,
  removeRoleKpi,
  resolveWorkspaceCustomization,
  setAiQuickPrompts,
  setInboxKeywords,
  setSaturdayPillars,
  toggleCustomWidget,
  toggleEnabledModule,
  updateWorkspaceAppearance,
  upsertQuickAction,
  upsertRoleKpi,
} from './mutators';

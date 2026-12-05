export { CATEGORY_PROFILES, type CategoryProfile } from './categoryProfiles';
export { buildRoleWorkspaceCustomization, createFallbackCustomization, DEFAULT_ENABLED_MODULES } from './roleBuilder';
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

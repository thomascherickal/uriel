import { describe, expect, it } from 'vitest';
import { applyPresetCustomization, createBlankSupervisorState, PRESET_CATEGORIES, resetCustomizationToRoleDefaults, ROLE_PRESETS } from '../../data/presets';
import {
  CATEGORY_PROFILES, patchCustomization, patchWorkspaceLabels, removeQuickAction, removeRoleKpi,
  resolveWorkspaceCustomization, setAiQuickPrompts, setInboxKeywords, setSaturdayPillars,
  toggleCustomWidget, toggleEnabledModule, updateWorkspaceAppearance, upsertQuickAction, upsertRoleKpi,
} from '../../services/customization';
import { buildExplorerSections } from '../../services/explorerTree';
import { buildContextPrompt } from '../../lib/ai/prompt';

describe('Deep Role Customization & Full Editability Across All 200 Roles', () => {
  it('differentiates all 10 categories, covers fallbacks, and supports disabling every optional module', () => {
    const ws = ROLE_PRESETS.map((r) => r.appCustomization.workspace);
    expect(new Set(ws.map((w) => w.accentPalette)).size).toBeGreaterThanOrEqual(7);
    expect(new Set(ws.map((w) => w.layoutDensity)).size).toBe(3);
    expect(new Set(PRESET_CATEGORIES.map((c) => CATEGORY_PROFILES[c].labels.commandTitle)).size).toBe(10);
    expect(new Set(ws.map((w) => w.labels.commandTitle)).size).toBe(200);
    expect(new Set(ws.map((w) => w.aiSystemDirective)).size).toBe(200);

    const blank = createBlankSupervisorState();
    expect(resolveWorkspaceCustomization({ ...blank, customization: undefined }).accentPalette).toBe('brass');
    expect(resetCustomizationToRoleDefaults(blank, 'unknown-role-id').customization?.presetId).toBe(blank.profile.presetId);

    let allOff = blank;
    for (const k of ['commandRail', 'focusCockpit', 'quotas', 'habits', 'sleepTimer', 'scheduler', 'saturdayReview', 'inboxDigest', 'mcpHub'] as const) {
      allOff = toggleEnabledModule(allOff, k, false);
    }
    const minSections = buildExplorerSections(allOff);
    expect(minSections.find((s) => s.id === 'command')?.items).toHaveLength(1);
    expect(minSections.find((s) => s.id === 'mcp')?.countBadge).toBe('0');
    expect(toggleEnabledModule(allOff, 'mcpHub').customization?.enabledModules.mcpHub).toBe(true);
    expect(toggleCustomWidget(allOff, 'showRustTrack').profile.customWidgets.showRustTrack).toBe(!allOff.profile.customWidgets.showRustTrack);
    expect(updateWorkspaceAppearance(allOff, {}).theme).toBe(allOff.theme);
  });

  it.each(ROLE_PRESETS.map((preset) => [preset.category, preset.id, preset] as const))(
    '[%s] %s applies significant workspace customization and allows editing & resetting every setting',
    (category, _id, preset) => {
      const s = applyPresetCustomization(createBlankSupervisorState(), [preset.id]);
      const c = resolveWorkspaceCustomization(s);
      const own = preset.appCustomization.workspace;

      expect(c.presetId).toBe(preset.id);
      expect(c.accentPalette).toBe(own.accentPalette);
      expect(c.layoutDensity).toBe(own.layoutDensity);
      expect(c.labels).toEqual(own.labels);
      expect(c.roleKpis).toHaveLength(6);
      expect(c.quickActions).toHaveLength(5);
      expect(c.aiSystemDirective).toContain(CATEGORY_PROFILES[category].toneHint);
      expect(c.aiQuickPrompts).toHaveLength(5);
      expect(c.saturdayPillars).toHaveLength(6);
      expect(c.inboxPriorityKeywords).toHaveLength(6);

      const sections = buildExplorerSections(s);
      expect(sections.find((sec) => sec.id === 'command')?.items[0].label).toBe(own.labels.commandTitle);
      expect(sections.find((sec) => sec.id === 'projects')?.label).toBe(own.labels.projectsLabel);
      expect(sections.find((sec) => sec.id === 'system')?.items.some((i) => i.id === 'customization')).toBe(true);
      const prompt = buildContextPrompt(s, 'Plan my day');
      expect(prompt).toContain(c.aiSystemDirective);
      expect(prompt).toContain(`${c.focusSprintMinutes}m`);

      let edited = patchCustomization(s, {
        accentPalette: c.accentPalette === 'violet' ? 'emerald' : 'violet',
        layoutDensity: c.layoutDensity === 'spacious' ? 'compact' : 'spacious',
        focusSprintMinutes: 75, breakMinutes: 15, defaultLandingView: 'saturday',
        aiSystemDirective: `Custom directive for ${preset.id}`,
      });
      edited = patchWorkspaceLabels(edited, { commandTitle: `Custom ${preset.id} Hub`, reviewLabel: 'Custom Weekly Audit' });
      edited = upsertRoleKpi(edited, { ...c.roleKpis[0], value: '99' });
      edited = upsertRoleKpi(edited, { id: 'extra-kpi', label: 'Custom Metric', value: '1', target: '10', unit: 'pts' });
      expect(resolveWorkspaceCustomization(edited).roleKpis).toHaveLength(7);
      edited = removeRoleKpi(edited, 'extra-kpi');
      edited = upsertQuickAction(edited, { ...c.quickActions[0], label: 'Edited Action' });
      edited = upsertQuickAction(edited, { id: 'extra-qa', label: 'Extra Action', targetScreen: 'inbox', prompt: 'Check mail' });
      expect(resolveWorkspaceCustomization(edited).quickActions).toHaveLength(6);
      edited = removeQuickAction(edited, 'extra-qa');
      edited = setAiQuickPrompts(edited, ['Custom prompt A', '  ', 'Custom prompt B']);
      edited = setSaturdayPillars(edited, ['Pillar Alpha', 'Pillar Beta']);
      edited = setInboxKeywords(edited, ['VIP', 'vip', 'Escalation']);
      edited = toggleEnabledModule(edited, 'mcpHub', !c.enabledModules.mcpHub);
      edited = toggleCustomWidget(edited, 'showRustTrack', true);
      edited = updateWorkspaceAppearance(edited, { theme: s.theme === 'dark' ? 'light' : 'dark', coachingPersona: 'calm-coach', workStart: '07:00', workEnd: '15:00' });

      const ec = resolveWorkspaceCustomization(edited);
      expect([ec.focusSprintMinutes, ec.labels.commandTitle]).toEqual([75, `Custom ${preset.id} Hub`]);
      expect([ec.roleKpis[0].value, ec.quickActions[0].label]).toEqual(['99', 'Edited Action']);
      expect(ec.aiQuickPrompts).toEqual(['Custom prompt A', 'Custom prompt B']);
      expect(ec.saturdayPillars).toEqual(['Pillar Alpha', 'Pillar Beta']);
      expect(ec.inboxPriorityKeywords).toEqual(['vip', 'escalation']);
      expect(ec.enabledModules.mcpHub).toBe(!c.enabledModules.mcpHub);
      expect(edited.profile.customWidgets.showRustTrack).toBe(true);

      const reset = resetCustomizationToRoleDefaults(edited);
      expect(resolveWorkspaceCustomization(reset)).toEqual(c);
      expect([reset.theme, reset.profile.workStart]).toEqual([s.theme, s.profile.workStart]);
    }
  );
});

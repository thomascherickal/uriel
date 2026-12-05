import { describe, expect, it } from 'vitest';
import {
  applyPresetCustomization,
  createBlankSupervisorState,
  createDefaultAiProviders,
  PRESET_CATEGORIES,
  ROLE_PRESETS,
} from '../data/presets';

const countWords = (text: string): number => text.trim().split(/\s+/).filter(Boolean).length;

describe('25 Categories × 10 Roles = 250 Preset Roles, Deep Customization & Zero Default AIs', () => {
  it('defines 25 categories with 10 unique presets each (250 total) and defaults AIs to none', () => {
    expect(PRESET_CATEGORIES).toHaveLength(25);
    expect(PRESET_CATEGORIES).toContain('Musicians');
    expect(PRESET_CATEGORIES).toContain('Legal');
    expect(PRESET_CATEGORIES).toContain('Freelance');
    expect(PRESET_CATEGORIES).toContain('Consultant');
    expect(PRESET_CATEGORIES).toContain('Nonprofit & Civic Impact');
    expect(PRESET_CATEGORIES).toContain('HR, Recruiting & People Ops');
    expect(ROLE_PRESETS).toHaveLength(250);
    expect(new Set(ROLE_PRESETS.map((r) => r.id)).size).toBe(250);
    for (const cat of PRESET_CATEGORIES) {
      expect(ROLE_PRESETS.filter((r) => r.category === cat)).toHaveLength(10);
    }

    const aiDefaults = createDefaultAiProviders();
    expect(aiDefaults.filter((p) => p.isDefault)).toHaveLength(0);
    expect(aiDefaults.filter((p) => p.permissionGranted)).toHaveLength(0);
  });

  it('handles empty/unknown presets and missing sleepTimer cleanly', () => {
    const base = createBlankSupervisorState();
    const res = applyPresetCustomization(base, ['nonexistent']);
    expect(res.profile.presetId).toBe('custom');
    expect(res.profile.selectedPresetIds).toEqual([]);
    const noSleep = applyPresetCustomization({ ...base, sleepTimer: undefined }, ['author']);
    expect(noSleep.sleepTimer?.bedtimeStart).toBe('22:00');
  });

  it.each(ROLE_PRESETS.map((preset) => [preset.category, preset.id, preset] as const))(
    '[%s] %s has ~100-word brief, deep full-app customization, and zero auto-connected AIs',
    (_category, _id, preset) => {
      const words = countWords(preset.detailedBrief);
      expect(words).toBeGreaterThanOrEqual(75);
      expect(words).toBeLessThanOrEqual(145);
      expect(preset.detailedBrief.split('\n').filter((l) => l.startsWith('- '))).toHaveLength(4);

      const base = createBlankSupervisorState();
      const customized = applyPresetCustomization(base, [preset.id]);
      const c = preset.appCustomization;

      expect(customized.theme).toBe(c.theme);
      expect(customized.profile.presetId).toBe(preset.id);
      expect(customized.profile.roleTitle).toBe(preset.roleTitle);
      expect(customized.profile.coachingPersona).toBe(c.coachingPersona);
      expect(customized.profile.workStart).toBe(c.workStart);
      expect(customized.profile.workEnd).toBe(c.workEnd);
      expect(customized.profile.briefSummary).toBe(preset.detailedBrief);
      expect(customized.profile.customWidgets).toEqual(c.customWidgets);
      expect(customized.dailySchedule.timeOfDay).toBe(c.dailyCheckInTime);
      expect(customized.dailySchedule.reviewTimeOfDay).toBe(c.dailyReviewTime);
      expect(customized.dailySchedule.daysOfWeek).toEqual(c.checkInDaysOfWeek);
      expect(customized.sleepTimer?.bedtimeStart).toBe(c.bedtimeStart);
      expect(customized.sleepTimer?.bedtimeEnd).toBe(c.bedtimeEnd);
      expect(customized.sleepTimer?.gentleStyle).toBe(c.sleepReminderStyle);
      expect(customized.sleepTimer?.dimUiDuringWindow).toBe(c.dimUiDuringSleep);
      expect(customized.sleepTimer?.checklist).toHaveLength(3);
      expect(c.focusSprintMinutes).toBeGreaterThanOrEqual(25);
      expect(c.saturdayPillars).toHaveLength(5);

      // Zero default AIs — never auto-connect Claude, Gemini, or any other provider
      expect(customized.aiProviders.filter((a) => a.isDefault)).toHaveLength(0);
      expect(customized.aiProviders.filter((a) => a.permissionGranted)).toHaveLength(0);

      const connectedCats = new Set(customized.mcpConnectors.filter((m) => m.connected).map((m) => m.category));
      for (const mcpCat of c.recommendedMcpCategories) {
        expect(connectedCats.has(mcpCat)).toBe(true);
      }
      const isBlank = preset.id === 'custom';
      expect(customized.projects).toHaveLength(isBlank ? 0 : 1);
      expect(customized.weeklyQuotas).toHaveLength(isBlank ? 0 : 2);
      expect(customized.habits).toHaveLength(isBlank ? 0 : 2);
      expect(customized.timeBlocks).toHaveLength(isBlank ? 0 : 3);
    }
  );
});

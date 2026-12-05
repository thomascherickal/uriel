import { describe, expect, it } from 'vitest';
import {
  applyPresetCustomization,
  createBlankSupervisorState,
  PRESET_CATEGORIES,
  ROLE_PRESETS,
} from '../data/presets';

const countWords = (text: string): number => text.trim().split(/\s+/).filter(Boolean).length;

describe('10 Categories × 10 Roles = 100 Preset Roles & Full-App Customization', () => {
  it('defines exactly 10 categories (Musicians included, Legal removed) with 10 unique presets each', () => {
    expect(PRESET_CATEGORIES).toHaveLength(10);
    expect(PRESET_CATEGORIES).toContain('Musicians');
    expect(PRESET_CATEGORIES as readonly string[]).not.toContain('Legal, Policy & Civic');
    expect(ROLE_PRESETS).toHaveLength(100);
    expect(new Set(ROLE_PRESETS.map((r) => r.id)).size).toBe(100);
    for (const cat of PRESET_CATEGORIES) {
      expect(ROLE_PRESETS.filter((r) => r.category === cat)).toHaveLength(10);
    }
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
    '[%s] %s has an organized ~100-word bulleted brief and customizes the entire app',
    (_category, _id, preset) => {
      const words = countWords(preset.detailedBrief);
      expect(words).toBeGreaterThanOrEqual(75);
      expect(words).toBeLessThanOrEqual(135);
      const bulletLines = preset.detailedBrief.split('\n').filter((l) => l.startsWith('- '));
      expect(bulletLines).toHaveLength(4);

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
      expect(customized.sleepTimer?.bedtimeStart).toBe(c.bedtimeStart);
      expect(customized.sleepTimer?.bedtimeEnd).toBe(c.bedtimeEnd);

      const defaultAiIds = customized.aiProviders.filter((a) => a.isDefault).map((a) => a.id);
      for (const aiId of c.recommendedAiIds) {
        expect(defaultAiIds).toContain(aiId);
      }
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

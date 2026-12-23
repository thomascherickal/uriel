import { describe, expect, it } from 'vitest';
import {
  applyPresetCustomization,
  createBlankSupervisorState,
  createDefaultAiProviders,
  PRESET_CATEGORIES,
  ROLE_PRESETS,
} from '../../data/presets';

const countWords = (text: string): number => text.trim().split(/\s+/).filter(Boolean).length;

describe('10 Categories × 20 Roles = 200 Preset Roles, Deep Customization & Zero Default AIs', () => {
  it('defines 10 categories with 20 unique presets each (200 total) and defaults AIs to none', () => {
    expect(PRESET_CATEGORIES).toHaveLength(10);
    for (const kept of ['Musicians', 'Sports & Performance', 'Freelance', 'Consultant']) expect(PRESET_CATEGORIES).toContain(kept);
    for (const gone of ['Legal', 'General', 'Finance & Investing', 'Sales & Revenue']) expect(PRESET_CATEGORIES).not.toContain(gone);
    expect(ROLE_PRESETS).toHaveLength(200);
    expect(new Set(ROLE_PRESETS.map((r) => r.id)).size).toBe(200);
    for (const cat of PRESET_CATEGORIES) {
      expect(ROLE_PRESETS.filter((r) => r.category === cat)).toHaveLength(20);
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
    const noSleep = applyPresetCustomization({ ...base, sleepTimer: undefined }, ['book-author-publisher']);
    expect(noSleep.sleepTimer?.bedtimeStart).toBe(ROLE_PRESETS.find((r) => r.id === 'book-author-publisher')?.appCustomization.bedtimeStart);
  });

  it.each(ROLE_PRESETS.map((preset) => [preset.category, preset.id, preset] as const))(
    '[%s] %s has a five-line brief, deep full-app customization, and zero auto-connected AIs',
    (_category, _id, preset) => {
      const words = countWords(preset.detailedBrief);
      expect(words).toBeGreaterThanOrEqual(110);
      expect(words).toBeLessThanOrEqual(260);
      expect(preset.detailedBrief.split('\n').filter((l) => l.startsWith('- '))).toHaveLength(5);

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
      expect(customized.sleepTimer?.checklist).toHaveLength(4);
      expect(c.focusSprintMinutes).toBeGreaterThanOrEqual(20);
      expect(c.saturdayPillars).toHaveLength(6);

      // Zero default AIs — never auto-connect Claude, Gemini, or any other provider
      expect(customized.aiProviders.filter((a) => a.isDefault)).toHaveLength(0);
      expect(customized.aiProviders.filter((a) => a.permissionGranted)).toHaveLength(0);

      const connectedCats = new Set(customized.mcpConnectors.filter((m) => m.connected).map((m) => m.category));
      for (const mcpCat of c.recommendedMcpCategories) {
        expect(connectedCats.has(mcpCat)).toBe(true);
      }
      expect(customized.projects).toHaveLength(2);
      expect(customized.weeklyQuotas).toHaveLength(4);
      expect(customized.habits).toHaveLength(4);
      expect(customized.timeBlocks).toHaveLength(6);
    }
  );
});

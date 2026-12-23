import { describe, expect, it } from 'vitest';
import { ROLE_PRESETS } from '../../data/presets';
import { slug } from '../../data/presets/roles/workspace';
import { APPROVED_ROLES } from './approvedRoles';

const HM = /^([01]\d|2[0-3]):[0-5]\d$/;
const SCREENS = new Set(['command', 'focus', 'goals', 'habits', 'sleep', 'inbox', 'mcp', 'ai', 'saturday', 'scheduler', 'settings']);
const words = (t: string) => t.trim().split(/\s+/).length;
const distinct = (items: string[]) => new Set(items).size === items.length;
const text = (pick: (r: (typeof ROLE_PRESETS)[number]) => string) => ROLE_PRESETS.map(pick);
const mins = (hm: string) => Number(hm.slice(0, 2)) * 60 + Number(hm.slice(3));

describe.each(Object.entries(APPROVED_ROLES))('%s', (category, labels) => {
  it.each(labels)('%s is fully customised', (label) => {
    const p = ROLE_PRESETS.find((r) => r.label === label && r.category === category);
    expect(p, `missing role "${label}" in "${category}"`).toBeDefined();
    const r = p!;
    const c = r.appCustomization;
    const w = c.workspace;
    expect(r.id).toBe(slug(label));
    expect(r.tagline.length).toBeGreaterThanOrEqual(30);
    expect(words(r.detailedBrief)).toBeGreaterThanOrEqual(110);
    expect(r.projects).toHaveLength(2);
    for (const proj of r.projects) {
      expect(proj.milestones).toHaveLength(4);
      expect(distinct(proj.milestones.map((m) => m.title))).toBe(true);
      expect(proj.milestones.every((m) => words(m.title) >= 3)).toBe(true);
    }
    expect(r.weeklyQuotas).toHaveLength(4);
    expect(r.weeklyQuotas.every((q) => Number.isInteger(q.targetPerWeek) && q.targetPerWeek > 0)).toBe(true);
    expect(r.habits).toHaveLength(4);
    const [start, end] = [mins(c.workStart), mins(c.workEnd)];
    expect(HM.test(c.workStart) && HM.test(c.workEnd) && start < end).toBe(true);
    const times = r.habits.map((h) => h.blockedTime ?? '');
    expect(distinct(times) && times.every((t) => HM.test(t))).toBe(true);
    expect(r.timeBlocks).toHaveLength(6);
    expect(distinct(r.timeBlocks.map((b) => b.title))).toBe(true);
    const [ci, rv] = [mins(c.dailyCheckInTime), mins(c.dailyReviewTime)];
    expect(HM.test(c.dailyCheckInTime) && HM.test(c.dailyReviewTime) && ci >= start && ci < rv && rv <= end).toBe(true);
    expect(HM.test(c.bedtimeStart) && HM.test(c.bedtimeEnd) && c.bedtimeStart !== c.bedtimeEnd).toBe(true);
    expect(c.focusSprintMinutes).toBeGreaterThanOrEqual(20);
    expect(c.focusSprintMinutes).toBeLessThanOrEqual(90);
    expect(w.breakMinutes).toBeGreaterThanOrEqual(3);
    expect(w.breakMinutes).toBeLessThanOrEqual(20);
    expect(w.roleKpis).toHaveLength(6);
    expect(w.quickActions).toHaveLength(5);
    expect(w.quickActions.every((a) => SCREENS.has(a.targetScreen) && words(a.prompt) >= 6)).toBe(true);
    expect(distinct(w.quickActions.map((a) => a.label))).toBe(true);
    expect(w.aiQuickPrompts).toHaveLength(5);
    expect(distinct(w.aiQuickPrompts) && w.aiQuickPrompts.every((t) => words(t) >= 6)).toBe(true);
    expect(words(w.aiSystemDirective)).toBeGreaterThanOrEqual(30);
    expect(w.inboxPriorityKeywords).toHaveLength(6);
    expect(distinct(w.inboxPriorityKeywords)).toBe(true);
    expect(w.saturdayPillars).toHaveLength(6);
    expect(distinct(w.saturdayPillars)).toBe(true);
    expect(c.windDownChecklist).toHaveLength(4);
    expect(distinct(c.windDownChecklist)).toBe(true);
    expect(c.recommendedAiIds.length).toBeGreaterThanOrEqual(1);
    expect(c.recommendedMcpCategories.length).toBeGreaterThanOrEqual(1);
    expect(JSON.stringify(r)).not.toMatch(/todo|lorem|tbd|placeholder/i);
  });
});

describe('the whole catalogue', () => {
  it('is exactly 10 categories × 20 approved roles, each unique to its role', () => {
    const total = Object.values(APPROVED_ROLES).flat().length;
    expect(total).toBe(200);
    expect(ROLE_PRESETS).toHaveLength(200);
    expect(distinct(ROLE_PRESETS.map((r) => r.id))).toBe(true);
    expect(distinct(text((r) => r.appCustomization.workspace.aiSystemDirective))).toBe(true);
    expect(distinct(text((r) => r.appCustomization.workspace.labels.commandTitle))).toBe(true);
    expect(distinct(text((r) => r.projects[0].name))).toBe(true);
    expect(distinct(ROLE_PRESETS.flatMap((r) => r.appCustomization.workspace.aiQuickPrompts))).toBe(true);
  });
});

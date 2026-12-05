import type { AiProviderId, AnchorProject, DailyHabit, McpConnector, ThemeMode, UserProfile } from '../../../types';
import type { PresetAppCustomization, PresetCategory, RolePresetTemplate } from '../types';

export interface RoleSeed {
  id: string;
  label: string;
  roleTitle: string;
  tagline: string;
  mission: string;
  anchor: [string, AnchorProject['category'], string, string, string];
  quotas: [[string, number, string], [string, number, string]];
  habits: [[string, DailyHabit['category'], number, string], [string, DailyHabit['category'], number, string]];
  persona: UserProfile['coachingPersona'];
  theme: ThemeMode;
  work: [string, string, string, string, string, string];
  ai: AiProviderId[];
  mcp: McpConnector['category'][];
  widgets?: Partial<UserProfile['customWidgets']>;
  blankCanvas?: boolean;
}

export function buildRolePreset(category: PresetCategory, s: RoleSeed): RolePresetTemplate {
  const [aName, aCat, m1, m2, m3] = s.anchor;
  const [[q1Lbl, q1N, q1U], [q2Lbl, q2N, q2U]] = s.quotas;
  const [[h1Lbl, h1C, h1N, h1U], [h2Lbl, h2C, h2N, h2U]] = s.habits;
  const [workStart, workEnd, dailyCheckInTime, dailyReviewTime, bedtimeStart, bedtimeEnd] = s.work;
  const theme = s.theme;
  const coachingPersona = s.persona;
  const recommendedAiIds = s.ai;
  const recommendedMcpCategories = s.mcp;
  const customWidgets: UserProfile['customWidgets'] = {
    showCommandRail: true, showGmailDigest: true, showViolinTimer: false,
    showSkipCounter: false, showRustTrack: false, showWeeklyQuotas: true, ...s.widgets,
  };
  const appCustomization: PresetAppCustomization = {
    theme, coachingPersona, workStart, workEnd, dailyCheckInTime, dailyReviewTime,
    bedtimeStart, bedtimeEnd, recommendedAiIds, recommendedMcpCategories, customWidgets,
  };
  const detailedBrief = [
    `${s.label} (${s.roleTitle}) — ${s.mission}`,
    `- Flagship Anchor: Deliver ${aName} through verifiable milestones including ${m1}, ${m2}, and ${m3} with live slippage protection.`,
    `- Weekly Quotas: Sustain measurable shipping velocity via ${q1N} ${q1U}/week (${q1Lbl}) and ${q2N} ${q2U}/week (${q2Lbl}) audited every Saturday.`,
    `- Daily Rhythm: Protect non-negotiable habits (${h1Lbl} at ${h1N} ${h1U}; ${h2Lbl} at ${h2N} ${h2U}) across your ${workStart}–${workEnd} schedule.`,
    `- App Customization: Activates ${theme} theme, ${coachingPersona} coaching, ${dailyCheckInTime}/${dailyReviewTime} governance runs, ${bedtimeStart}–${bedtimeEnd} sleep timer, ${recommendedAiIds.join(' + ')} AI defaults, and ${recommendedMcpCategories.join(' + ')} MCP connectors.`,
  ].join('\n');

  if (s.blankCanvas) {
    return {
      id: s.id, category, label: s.label, tagline: s.tagline, roleTitle: s.roleTitle,
      detailedBrief, appCustomization, projects: [], weeklyQuotas: [], habits: [], timeBlocks: [],
    };
  }
  return {
    id: s.id, category, label: s.label, tagline: s.tagline, roleTitle: s.roleTitle,
    detailedBrief, appCustomization,
    projects: [{
      id: `preset-${s.id}-1`, name: aName, category: aCat, deadline: '2026-12-31',
      progressPct: 30, currentMetricLabel: `${m1} in progress`, statusNote: s.mission,
      milestones: [m1, m2, m3].map((title, i) => ({
        id: `${s.id}-m${i + 1}`, title, dueDate: i === 0 ? '2026-12-12' : i === 1 ? '2026-12-20' : '2026-12-30',
        done: false, priority: i === 0 ? 'critical' : 'high',
      })),
    }],
    weeklyQuotas: [
      { id: `q-${s.id}-1`, label: q1Lbl, targetPerWeek: q1N, completedThisWeek: 0, unit: q1U, items: [] },
      { id: `q-${s.id}-2`, label: q2Lbl, targetPerWeek: q2N, completedThisWeek: 0, unit: q2U, items: [] },
    ],
    habits: [
      { id: `h-${s.id}-1`, label: h1Lbl, category: h1C, targetValue: h1N, currentValue: 0, unit: h1U, blockedTime: dailyCheckInTime },
      { id: `h-${s.id}-2`, label: h2Lbl, category: h2C, targetValue: h2N, currentValue: 0, unit: h2U, blockedTime: dailyReviewTime },
    ],
    timeBlocks: [
      { id: `tb-${s.id}-1`, start: workStart, end: dailyCheckInTime, title: `Deep Work: ${aName}`, pillar: category, locked: true },
      { id: `tb-${s.id}-2`, start: dailyCheckInTime, end: dailyReviewTime, title: `Execution: ${q1Lbl}`, pillar: 'Quotas' },
      { id: `tb-${s.id}-3`, start: dailyReviewTime, end: workEnd, title: `Review & Habit: ${h2Lbl}`, pillar: 'Rhythm' },
    ],
  };
}

import type { AiProviderId, AnchorProject, DailyHabit, McpConnector, ScreenKey, SleepReminderStyle, ThemeMode, UserProfile } from '../../../types';
import type { PresetAppCustomization, PresetCategory, RolePresetTemplate } from '../types';
import { buildRoleWorkspaceCustomization } from '../../../services/customization/roleBuilder';
import { formatLocalDateOffset } from '../../../services/autoPopulate';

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
  sprintMins?: number;
  landing?: ScreenKey;
  blankCanvas?: boolean;
}

const SPRINT_BY_PERSONA: Record<UserProfile['coachingPersona'], number> = { commander: 45, conductor: 60, strategist: 50, 'calm-coach': 25 };
const SLEEP_STYLE: Record<UserProfile['coachingPersona'], SleepReminderStyle> = { commander: 'amber-chime', conductor: 'calm-banner', strategist: 'calm-banner', 'calm-coach': 'breathing-cue' };
const LANDING_BY_CAT: Record<AnchorProject['category'], ScreenKey> = { book: 'goals', engineering: 'focus', career: 'command', publishing: 'goals', creative: 'focus', custom: 'habits' };

export function buildRolePreset(category: PresetCategory, s: RoleSeed): RolePresetTemplate {
  const [aName, aCat, m1, m2, m3] = s.anchor;
  const [[q1Lbl, q1N, q1U], [q2Lbl, q2N, q2U]] = s.quotas;
  const [[h1Lbl, h1C, h1N, h1U], [h2Lbl, h2C, h2N, h2U]] = s.habits;
  const [workStart, workEnd, dailyCheckInTime, dailyReviewTime, bedtimeStart, bedtimeEnd] = s.work;
  const focusSprintMinutes = s.sprintMins ?? SPRINT_BY_PERSONA[s.persona];
  const sleepReminderStyle = SLEEP_STYLE[s.persona];
  const defaultLandingView = s.landing ?? LANDING_BY_CAT[aCat];
  const checkInDaysOfWeek = s.persona === 'calm-coach' ? [1, 2, 3, 4, 5] : [0, 1, 2, 3, 4, 5, 6];
  const windDownChecklist = [
    `Close ${aName} notes and log next step`,
    `Review tomorrow's ${workStart} first block`,
    `Complete ${h2Lbl} wind-down`,
  ];
  const saturdayPillars = [aName, q1Lbl, q2Lbl, h1Lbl, h2Lbl];
  const customWidgets: UserProfile['customWidgets'] = {
    showCommandRail: true, showGmailDigest: true, showViolinTimer: false,
    showSkipCounter: false, showRustTrack: false, showWeeklyQuotas: true, ...s.widgets,
  };
  const workspace = buildRoleWorkspaceCustomization(category, s, focusSprintMinutes, defaultLandingView, saturdayPillars);
  const appCustomization: PresetAppCustomization = {
    theme: s.theme, coachingPersona: s.persona, workStart, workEnd, dailyCheckInTime, dailyReviewTime,
    checkInDaysOfWeek, bedtimeStart, bedtimeEnd, sleepReminderStyle, dimUiDuringSleep: s.theme === 'dark',
    windDownChecklist, focusSprintMinutes, defaultLandingView, saturdayPillars,
    recommendedAiIds: s.ai, recommendedMcpCategories: s.mcp, customWidgets, workspace,
  };
  const detailedBrief = [
    `${s.label} (${s.roleTitle}) — ${s.mission}`,
    `- Flagship Anchor: Deliver ${aName} through verifiable milestones including ${m1}, ${m2}, and ${m3} with live slippage protection.`,
    `- Weekly Quotas: Sustain measurable output via ${q1N} ${q1U}/week (${q1Lbl}) and ${q2N} ${q2U}/week (${q2Lbl}) audited across Saturday pillars.`,
    `- Daily Rhythm: Protect habits (${h1Lbl}: ${h1N} ${h1U}; ${h2Lbl}: ${h2N} ${h2U}) with ${focusSprintMinutes}m focus sprints across ${workStart}–${workEnd}.`,
    `- App Customization: Configures ${s.theme} theme (${workspace.accentPalette}/${workspace.layoutDensity}), ${s.persona} coaching, ${workspace.labels.commandTitle}, ${dailyCheckInTime}/${dailyReviewTime} check-ins, ${bedtimeStart}–${bedtimeEnd} ${sleepReminderStyle} sleep timer, and ${s.mcp.join(' + ')} MCP tools.`,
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
      id: `preset-${s.id}-1`, name: aName, category: aCat, deadline: formatLocalDateOffset(30),
      progressPct: 30, currentMetricLabel: `${m1} in progress`, statusNote: s.mission,
      milestones: [m1, m2, m3].map((title, i) => ({
        id: `${s.id}-m${i + 1}`, title, dueDate: formatLocalDateOffset(i === 0 ? 7 : i === 1 ? 14 : 28),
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
      { id: `tb-${s.id}-1`, start: workStart, end: dailyCheckInTime, title: `Deep Work (${focusSprintMinutes}m): ${aName}`, pillar: category, locked: true },
      { id: `tb-${s.id}-2`, start: dailyCheckInTime, end: dailyReviewTime, title: `Execution: ${q1Lbl}`, pillar: 'Quotas' },
      { id: `tb-${s.id}-3`, start: dailyReviewTime, end: workEnd, title: `Review & Habit: ${h2Lbl}`, pillar: 'Rhythm' },
    ],
  };
}

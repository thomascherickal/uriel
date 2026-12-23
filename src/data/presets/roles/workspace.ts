import type { SleepReminderStyle, UserProfile, WorkspaceCustomization } from '../../../types';
import type { PresetAppCustomization, PresetCategory } from '../types';
import { CATEGORY_PROFILES } from '../../../services/customization/categoryProfiles';
import { DEFAULT_ENABLED_MODULES } from '../../../services/customization/roleBuilder';
import type { RoleSeed } from './seed';

const SLEEP: Record<UserProfile['coachingPersona'], SleepReminderStyle> = { commander: 'amber-chime', conductor: 'calm-banner', strategist: 'calm-banner', 'calm-coach': 'breathing-cue' };

export const slug = (label: string): string => label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function buildWorkspace(id: string, category: PresetCategory, s: RoleSeed): WorkspaceCustomization {
  const cat = CATEGORY_PROFILES[category];
  const [accentPalette, layoutDensity] = s.look;
  const [sprint, rest] = s.sprint;
  const [[q1, q1n, q1u], [q2, q2n, q2u]] = s.quotas;
  const [h1, , h1n, h1u] = s.habits[0];
  const [command, projects, quotas, habits, review, inbox] = s.labels;
  const landing = s.landing;
  return {
    presetId: id, accentPalette, layoutDensity, focusSprintMinutes: sprint, breakMinutes: rest, defaultLandingView: landing,
    labels: { commandTitle: command, projectsLabel: projects, quotasLabel: quotas, habitsLabel: habits, reviewLabel: review, inboxLabel: inbox },
    roleKpis: [
      { id: `${id}-kpi-1`, label: q1, value: '0', target: `${q1n}`, unit: `${q1u}/wk` },
      { id: `${id}-kpi-2`, label: q2, value: '0', target: `${q2n}`, unit: `${q2u}/wk` },
      { id: `${id}-kpi-3`, label: h1, value: '0', target: `${h1n}`, unit: `${h1u}/day` },
      ...s.kpis.map(([label, target, unit], i) => ({ id: `${id}-kpi-${i + 4}`, label, value: '0', target, unit })),
      { id: `${id}-kpi-6`, label: 'Focus Sprint Cadence', value: `${sprint}`, target: `${rest}m break`, unit: 'mins' },
    ],
    quickActions: [
      ...s.actions.map(([label, targetScreen, prompt], i) => ({ id: `${id}-qa-${i + 1}`, label, targetScreen, prompt })),
      { id: `${id}-qa-5`, label: `Prep ${review}`, targetScreen: 'saturday', prompt: `Summarize wins, blockers and next targets for ${s.roleTitle ?? s.label}.` },
    ],
    aiSystemDirective: `${s.directive} ${cat.toneHint}`,
    aiQuickPrompts: [...s.prompts, `Triage my ${inbox} for ${s.inbox.slice(0, 3).join(', ')} signals.`],
    saturdayPillars: [...s.pillars], inboxPriorityKeywords: [...s.inbox],
    enabledModules: { ...DEFAULT_ENABLED_MODULES, ...cat.modules, ...s.modules },
  };
}

export function buildAppCustomization(id: string, category: PresetCategory, s: RoleSeed): PresetAppCustomization {
  const [workStart, workEnd, dailyCheckInTime, dailyReviewTime, bedtimeStart, bedtimeEnd] = s.rhythm;
  const [, , theme, persona] = s.look;
  const workspace = buildWorkspace(id, category, s);
  return {
    theme, coachingPersona: persona, workStart, workEnd, dailyCheckInTime, dailyReviewTime,
    checkInDaysOfWeek: s.days ?? [0, 1, 2, 3, 4, 5, 6], bedtimeStart, bedtimeEnd,
    sleepReminderStyle: SLEEP[persona], dimUiDuringSleep: theme === 'dark',
    windDownChecklist: [...s.windDown], focusSprintMinutes: s.sprint[0], defaultLandingView: workspace.defaultLandingView,
    saturdayPillars: [...s.pillars], recommendedAiIds: s.ai, recommendedMcpCategories: s.mcp,
    customWidgets: {
      showCommandRail: true, showGmailDigest: true, showViolinTimer: false, showSkipCounter: false,
      showRustTrack: false, showWeeklyQuotas: true, ...s.widgets,
    },
    workspace,
  };
}

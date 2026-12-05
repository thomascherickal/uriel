import type { EnabledModules, ScreenKey, UserProfile, WorkspaceCustomization } from '../../types';
import type { PresetCategory } from '../../data/presets/types';
import type { RoleSeed } from '../../data/presets/catalog/blueprint';
import { CATEGORY_PROFILES } from './categoryProfiles';

export const DEFAULT_ENABLED_MODULES: EnabledModules = {
  commandRail: true, focusCockpit: true, quotas: true, habits: true, sleepTimer: true,
  scheduler: true, saturdayReview: true, inboxDigest: true, mcpHub: true,
};

function extractRoleKeywords(seed: RoleSeed): string[] {
  const tokens = `${seed.label} ${seed.anchor[0]} ${seed.quotas[0][0]}`
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !['with', 'plan', 'from', 'your', 'weekly', 'daily', 'first', 'year', 'target'].includes(w));
  return Array.from(new Set(tokens)).slice(0, 3);
}

export function buildRoleWorkspaceCustomization(
  category: PresetCategory,
  s: RoleSeed,
  focusSprintMinutes: number,
  defaultLandingView: ScreenKey,
  saturdayPillars: string[],
): WorkspaceCustomization {
  const cat = CATEGORY_PROFILES[category];
  const [aName, , m1, m2] = s.anchor;
  const [[q1Lbl, q1N, q1U], [q2Lbl, q2N, q2U]] = s.quotas;
  const [[h1Lbl, , h1N, h1U], [h2Lbl]] = s.habits;
  const inboxPriorityKeywords = Array.from(new Set([...cat.inboxKeywords, ...extractRoleKeywords(s)])).slice(0, 6);

  return {
    presetId: s.id,
    accentPalette: cat.accentPalette,
    layoutDensity: cat.layoutDensity,
    focusSprintMinutes,
    breakMinutes: cat.breakMinutes,
    defaultLandingView,
    labels: { ...cat.labels },
    roleKpis: [
      { id: `${s.id}-kpi-1`, label: q1Lbl, value: '0', target: `${q1N}`, unit: `${q1U}/wk` },
      { id: `${s.id}-kpi-2`, label: h1Lbl, value: '0', target: `${h1N}`, unit: `${h1U}/day` },
      { id: `${s.id}-kpi-3`, label: 'Focus Sprint Cadence', value: `${focusSprintMinutes}`, target: `${cat.breakMinutes}m break`, unit: 'mins' },
    ],
    quickActions: [
      { id: `${s.id}-qa-1`, label: `Start ${focusSprintMinutes}m Sprint: ${m1}`, targetScreen: 'focus', prompt: `Plan my ${focusSprintMinutes}m sprint for ${m1} on ${aName}.` },
      { id: `${s.id}-qa-2`, label: `Audit ${q1Lbl} & ${q2Lbl}`, targetScreen: 'goals', prompt: `Audit my weekly pace for ${q1Lbl} (${q1N} ${q1U}) and ${q2Lbl} (${q2N} ${q2U}).` },
      { id: `${s.id}-qa-3`, label: `Prep ${cat.labels.reviewLabel}`, targetScreen: 'saturday', prompt: `Summarize wins, blockers, and next targets for ${s.roleTitle}.` },
    ],
    aiSystemDirective: `Act as a specialized ${s.roleTitle} digital assistant (${category}, persona: ${s.persona}). Mission: ${s.mission} ${cat.toneHint} Anchor priority: ${aName} (${m1} -> ${m2}). Protect ${h1Lbl} and ${h2Lbl}.`,
    aiQuickPrompts: [
      `Prioritize my next ${focusSprintMinutes}m block for ${aName} (${m1}).`,
      `Check slippage risk across ${q1Lbl} (${q1N} ${q1U}/wk) and ${q2Lbl} (${q2N} ${q2U}/wk).`,
      `Triage my ${cat.labels.inboxLabel} for ${inboxPriorityKeywords.slice(0, 3).join(', ')} signals.`,
    ],
    saturdayPillars: [...saturdayPillars],
    inboxPriorityKeywords,
    enabledModules: { ...DEFAULT_ENABLED_MODULES, ...cat.modules },
  };
}

export function createFallbackCustomization(profile: UserProfile): WorkspaceCustomization {
  const cat = CATEGORY_PROFILES.General;
  return {
    presetId: profile.presetId,
    accentPalette: cat.accentPalette,
    layoutDensity: cat.layoutDensity,
    focusSprintMinutes: 25,
    breakMinutes: cat.breakMinutes,
    defaultLandingView: 'command',
    labels: { ...cat.labels },
    roleKpis: [
      { id: 'fallback-kpi-1', label: 'Daily Deep Work', value: '0', target: '2', unit: 'blocks/day' },
      { id: 'fallback-kpi-2', label: 'Weekly Quotas', value: '0', target: '4', unit: 'items/wk' },
      { id: 'fallback-kpi-3', label: 'Focus Sprint Cadence', value: '25', target: '10m break', unit: 'mins' },
    ],
    quickActions: [
      { id: 'fallback-qa-1', label: 'Start 25m Focus Sprint', targetScreen: 'focus', prompt: 'Plan my next 25m focus sprint.' },
      { id: 'fallback-qa-2', label: 'Review Anchor Goals', targetScreen: 'goals', prompt: 'Audit my active anchor goals and deadlines.' },
      { id: 'fallback-qa-3', label: 'Open Saturday Review', targetScreen: 'saturday', prompt: 'Draft my weekly progress summary.' },
    ],
    aiSystemDirective: `Act as a focused Digital Assistant for ${profile.roleTitle} (persona: ${profile.coachingPersona}). ${cat.toneHint}`,
    aiQuickPrompts: [
      'Rank my top 3 milestones for today.',
      'Audit my daily habits and schedule alignment.',
      'Summarize urgent items in my email digest.',
    ],
    saturdayPillars: ['Anchor Goals', 'Weekly Quotas', 'Daily Habits', 'Inbox Triage', 'Sleep & Recovery'],
    inboxPriorityKeywords: [...cat.inboxKeywords],
    enabledModules: { ...DEFAULT_ENABLED_MODULES },
  };
}

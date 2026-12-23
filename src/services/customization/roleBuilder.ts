import type { EnabledModules, UserProfile, WorkspaceCustomization } from '../../types';
import { GENERAL_PROFILE } from './categoryProfiles';

export const DEFAULT_ENABLED_MODULES: EnabledModules = {
  commandRail: true, focusCockpit: true, quotas: true, habits: true, sleepTimer: true,
  scheduler: true, saturdayReview: true, inboxDigest: true, mcpHub: true,
};

export function createFallbackCustomization(profile: UserProfile): WorkspaceCustomization {
  const cat = GENERAL_PROFILE;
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

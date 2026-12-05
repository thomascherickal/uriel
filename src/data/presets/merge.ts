import type { AnchorProject, DailyHabit, PresetId, TimeBlock, WeeklyQuota } from '../../types';
import type { RolePresetTemplate } from './types';
import { ALL_100_ROLE_PRESETS } from './catalog';

export const ROLE_PRESETS: RolePresetTemplate[] = ALL_100_ROLE_PRESETS;

function dedupeById<T extends { id: string }>(items: T[]): T[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}

export function mergeRolePresets(presetIds: PresetId[]): {
  roleTitle: string;
  projects: AnchorProject[];
  weeklyQuotas: WeeklyQuota[];
  habits: DailyHabit[];
  timeBlocks: TimeBlock[];
} {
  const chosen = presetIds
    .map((id) => ROLE_PRESETS.find((r) => r.id === id))
    .filter((r): r is RolePresetTemplate => Boolean(r));
  if (chosen.length === 0) {
    return { roleTitle: 'Personal Uriel', projects: [], weeklyQuotas: [], habits: [], timeBlocks: [] };
  }
  const titles = Array.from(
    new Set(chosen.filter((r) => r.id !== 'custom' || chosen.length === 1).map((r) => r.roleTitle))
  );
  return {
    roleTitle: titles.join(' · '),
    projects: dedupeById(chosen.flatMap((r) => r.projects)),
    weeklyQuotas: dedupeById(chosen.flatMap((r) => r.weeklyQuotas)),
    habits: dedupeById(chosen.flatMap((r) => r.habits)),
    timeBlocks: dedupeById(chosen.flatMap((r) => r.timeBlocks)).sort((a, b) => a.start.localeCompare(b.start)),
  };
}

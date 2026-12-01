import type { AnchorProject, DailyHabit, PresetId, TimeBlock, WeeklyQuota } from '../../types';
import type { RolePresetTemplate } from './types';
import { THOMAS_PROJECTS, THOMAS_WEEKLY_QUOTAS } from './thomasCore';
import { THOMAS_DAILY_HABITS, THOMAS_TIME_BLOCKS } from './thomasRhythm';
import { CREATOR_PRESETS } from './creators';
import { TECH_AND_EXEC_PRESETS } from './techAndExec';
import { BIZ_PRESETS } from './biz';
import { ACADEMIA_PRESETS } from './bizAndAcademia';

export const ROLE_PRESETS: RolePresetTemplate[] = [
  {
    id: 'thomas-polymath',
    category: 'General',
    label: 'Polymath Creator (Thomas)',
    tagline: 'Book launch + Sentinel-RAG + 2 apps/2 articles + Rust + 600 skips + 4 PM workout + 2h violin',
    roleTitle: 'Book Author · Indie App Maker · Rust Systems Engineer · Violinist',
    projects: THOMAS_PROJECTS,
    weeklyQuotas: THOMAS_WEEKLY_QUOTAS,
    habits: THOMAS_DAILY_HABITS,
    timeBlocks: THOMAS_TIME_BLOCKS,
  },
  ...CREATOR_PRESETS,
  ...TECH_AND_EXEC_PRESETS,
  ...BIZ_PRESETS,
  ...ACADEMIA_PRESETS,
  {
    id: 'custom',
    category: 'General',
    label: 'Blank Custom Canvas',
    tagline: 'Start from zero and tailor every milestone, habit, and MCP tool',
    roleTitle: 'Personal Digital Supervisor',
    projects: [],
    weeklyQuotas: [],
    habits: [],
    timeBlocks: [],
  },
];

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
    return { roleTitle: 'Personal Digital Supervisor', projects: [], weeklyQuotas: [], habits: [], timeBlocks: [] };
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

import type { AnchorProject, DailyHabit, PresetId, TimeBlock, WeeklyQuota } from '../../types';

export type PresetCategory =
  | 'Creators & Media'
  | 'Engineering & Security'
  | 'C-Suite & Leadership'
  | 'Consulting & Freelance'
  | 'Academia & Students'
  | 'General';

export interface RolePresetTemplate {
  id: PresetId;
  category: PresetCategory;
  label: string;
  tagline: string;
  roleTitle: string;
  projects: AnchorProject[];
  weeklyQuotas: WeeklyQuota[];
  habits: DailyHabit[];
  timeBlocks: TimeBlock[];
}

export interface CompactPresetSpec {
  id: PresetId;
  category: PresetCategory;
  label: string;
  tagline: string;
  roleTitle: string;
  project: [string, AnchorProject['category'], string, string, [string, string][]];
  quotas: [string, number, string][];
  habits: [string, DailyHabit['category'], number, string, string?][];
  blocks: [string, string, string, string, boolean?][];
}

export function buildPreset(s: CompactPresetSpec): RolePresetTemplate {
  const [pName, pCat, pDue, pNote, ms] = s.project;
  return {
    id: s.id,
    category: s.category,
    label: s.label,
    tagline: s.tagline,
    roleTitle: s.roleTitle,
    projects: [
      {
        id: `preset-${s.id}-1`,
        name: pName,
        category: pCat,
        deadline: pDue,
        progressPct: 35,
        currentMetricLabel: pNote,
        statusNote: pNote,
        milestones: ms.map(([title, dueDate], idx) => ({
          id: `${s.id}-m${idx + 1}`,
          title,
          dueDate,
          done: false,
          priority: idx === 0 ? 'critical' : 'high',
        })),
      },
    ],
    weeklyQuotas: s.quotas.map(([label, targetPerWeek, unit], idx) => ({
      id: `q-${s.id}-${idx + 1}`,
      label,
      targetPerWeek,
      completedThisWeek: 0,
      unit,
      items: [],
    })),
    habits: s.habits.map(([label, category, targetValue, unit, blockedTime], idx) => ({
      id: `h-${s.id}-${idx + 1}`,
      label,
      category,
      targetValue,
      currentValue: 0,
      unit,
      blockedTime,
    })),
    timeBlocks: s.blocks.map(([start, end, title, pillar, locked], idx) => ({
      id: `tb-${s.id}-${idx + 1}`,
      start,
      end,
      title,
      pillar,
      locked,
    })),
  };
}

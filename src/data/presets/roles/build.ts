import type { RolePresetTemplate, PresetCategory } from '../types';
import { buildBrief } from './brief';
import { layoutBlocks } from './layout';
import type { RoleSeed } from './seed';
import { buildHabits, buildProjects, buildQuotas } from './work';
import { buildAppCustomization, slug } from './workspace';

/** Turns one hand-written role seed into a full preset: projects, quotas, habits, time blocks and workspace settings. */
export function buildRole(category: PresetCategory, s: RoleSeed): RolePresetTemplate {
  const id = slug(s.label);
  const appCustomization = buildAppCustomization(id, category, s);
  return {
    id, category, label: s.label, tagline: s.tagline, roleTitle: s.roleTitle ?? s.label,
    detailedBrief: buildBrief(s, appCustomization), appCustomization,
    projects: buildProjects(id, s.mission, s.projects),
    weeklyQuotas: buildQuotas(id, s.quotas),
    habits: buildHabits(id, s.habits),
    timeBlocks: layoutBlocks(id, s.rhythm[0], s.rhythm[1], s.blocks),
  };
}

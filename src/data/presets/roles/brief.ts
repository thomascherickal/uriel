import type { PresetAppCustomization } from '../types';
import type { RoleSeed } from './seed';

/** The text shown under the role in the setup wizard: what the role gets, in five lines. */
export function buildBrief(s: RoleSeed, c: PresetAppCustomization): string {
  const [[p1], [p2]] = s.projects;
  const [workStart, workEnd] = s.rhythm;
  const q = s.quotas.map(([label, n, unit]) => `${label} (${n} ${unit})`).join(', ');
  const h = s.habits.map(([label, , n, unit, time]) => `${label} ${n} ${unit} at ${time}`).join('; ');
  return [
    `${s.label} (${s.roleTitle ?? s.label}) — ${s.mission}`,
    `- Anchor Projects: ${p1} and ${p2}, each with four dated milestones and live slippage protection.`,
    `- Weekly Quotas: ${q}.`,
    `- Daily Habits: ${h}, inside ${workStart}–${workEnd} with ${s.sprint[0]}m focus sprints and ${s.sprint[1]}m breaks.`,
    `- Workspace: ${c.theme} theme (${c.workspace.accentPalette}/${c.workspace.layoutDensity}), ${c.coachingPersona} coaching, "${c.workspace.labels.commandTitle}", six KPIs, five quick actions and five assistant prompts.`,
    `- Rhythm: ${c.dailyCheckInTime} check-in, ${c.dailyReviewTime} review, ${c.bedtimeStart}–${c.bedtimeEnd} sleep timer with a ${c.windDownChecklist.length}-step wind-down, and ${s.mcp.join(' + ')} tools.`,
  ].join('\n');
}

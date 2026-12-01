import type { AnchorProject, SlippageLevel, SlippageReport } from '../types';
import { daysUntilDeadline } from './supervisorState';

export function evaluateProjectSlippage(
  project: AnchorProject,
  now: Date = new Date()
): SlippageReport {
  const daysLeft = daysUntilDeadline(project.deadline, now);
  const openMilestones = project.milestones.filter((m) => !m.done);
  const overdueCount = openMilestones.filter(
    (m) => daysUntilDeadline(m.dueDate, now) < 0
  ).length;
  const remainingMilestones = openMilestones.length;
  const weeksLeft = Math.max(0.25, daysLeft / 7);
  const requiredPacePerWeek = Number((remainingMilestones / weeksLeft).toFixed(1));

  let level: SlippageLevel = 'on-track';
  let reason = 'Pace is healthy relative to remaining runway.';

  if (remainingMilestones === 0) {
    level = 'on-track';
    reason = 'All milestones completed.';
  } else if (daysLeft < 0 || overdueCount > 0) {
    level = 'red';
    reason =
      daysLeft < 0
        ? `Deadline passed (${Math.abs(daysLeft)}d overdue).`
        : `${overdueCount} milestone(s) past due date.`;
  } else if (requiredPacePerWeek >= 3 || (daysLeft <= 14 && project.progressPct < 50)) {
    level = 'red';
    reason = `High velocity risk: ${requiredPacePerWeek} milestones/wk required (${daysLeft}d left).`;
  } else if (requiredPacePerWeek >= 1.5 || (daysLeft <= 30 && project.progressPct < 55)) {
    level = 'amber';
    reason = `Watch closely: ${requiredPacePerWeek} milestones/wk needed (${daysLeft}d left).`;
  }

  return {
    projectId: project.id,
    projectName: project.name,
    deadline: project.deadline,
    daysLeft,
    overdueCount,
    remainingMilestones,
    requiredPacePerWeek,
    level,
    reason,
  };
}

export function evaluateAllSlippage(
  projects: AnchorProject[],
  now: Date = new Date()
): SlippageReport[] {
  const rank: Record<SlippageLevel, number> = { red: 0, amber: 1, 'on-track': 2 };
  return projects
    .map((p) => evaluateProjectSlippage(p, now))
    .sort((a, b) => rank[a.level] - rank[b.level] || a.daysLeft - b.daysLeft);
}

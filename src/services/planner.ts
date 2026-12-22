import type { SupervisorState, TimeBlock } from '../types';
import { evaluateAllSlippage } from './slippage';
import { getLocalDateKey } from './scheduler/scheduleMath';
import { resolveWorkspaceCustomization } from './customization/mutators';

interface Task { id: string; title: string; pillar: string; minutes: number }
type Span = [number, number];

const toMins = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
const toTime = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

/** What deserves time today: the riskiest projects' next milestones, then unfinished timed habits. */
function tasks(state: SupervisorState, now: Date): Task[] {
  const sprint = resolveWorkspaceCustomization(state).focusSprintMinutes;
  const work = evaluateAllSlippage(state.projects, now).flatMap((report) => {
    const next = state.projects.find((p) => p.id === report.projectId)!.milestones
      .filter((m) => !m.done)
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];
    return next ? [{ id: next.id, title: next.title, pillar: report.projectName, minutes: next.timeLimitMinutes ?? sprint }] : [];
  });
  const habits = state.habits
    .filter((h) => h.durationMinutes && !h.blockedTime && h.currentValue < h.targetValue)
    .map((h) => ({ id: h.id, title: h.label, pillar: 'Habit', minutes: h.durationMinutes! }));
  return [...work, ...habits];
}

/**
 * Fits today's tasks into free working time, with a break after each. It works around every
 * existing block, or with `insideOpen` only around locked and already planned ones.
 */
export function buildDayPlan(state: SupervisorState, now = new Date(), insideOpen = false): TimeBlock[] {
  const today = getLocalDateKey(now);
  const rest = resolveWorkspaceCustomization(state).breakMinutes;
  const current = now.getHours() * 60 + now.getMinutes();
  const from = Math.max(toMins(state.profile.workStart), Math.ceil(current / 15) * 15);
  const until = toMins(state.profile.workEnd);
  const busy: Span[] = state.timeBlocks.filter((b) => !insideOpen || b.locked || b.plannedFor).map((b) => [toMins(b.start), toMins(b.end)]);
  const taken = new Set(state.timeBlocks.map((b) => b.title));
  const plan: TimeBlock[] = [];
  for (const task of tasks(state, now).filter((t) => !taken.has(t.title))) {
    let start = from;
    for (const [a, b] of [...busy].sort((x, y) => x[0] - y[0])) {
      if (start + task.minutes <= a) break;
      if (start < b) start = b;
    }
    const end = start + task.minutes;
    if (end > until) continue;
    busy.push([start, end + rest]);
    plan.push({ id: `plan-${today}-${task.id}`, start: toTime(start), end: toTime(end), title: task.title, pillar: task.pillar, frequency: 'once', plannedFor: today });
  }
  return plan;
}

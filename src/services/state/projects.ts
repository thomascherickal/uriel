import { withNextOccurrence } from '../repeat';
import type { AnchorProject, FrequencyCadence, MilestoneItem, SupervisorState } from '../../types';

export const FREQUENCY_OPTIONS: Array<{ value: FrequencyCadence; label: string }> = [
  { value: 'once', label: 'One-Time' },
  { value: 'daily', label: 'Daily' },
  { value: 'weekdays', label: 'Weekdays (Mon–Fri)' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'biweekly', label: 'Bi-Weekly' },
  { value: 'monthly', label: 'Monthly' },
];

export function daysUntilDeadline(dateStr: string, now: Date = new Date()): number {
  const target = new Date(`${dateStr}T23:59:59`);
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export function toggleMilestoneInState(
  state: SupervisorState,
  projectId: string,
  milestoneId: string
): SupervisorState {
  return {
    ...state,
    projects: state.projects.map((p) => {
      if (p.id !== projectId) return p;
      const toggled = p.milestones.map((m) => (m.id === milestoneId ? { ...m, done: !m.done } : m));
      const milestones = withNextOccurrence(toggled, toggled.find((m) => m.id === milestoneId));
      const doneCount = milestones.filter((m) => m.done).length;
      const progressPct = milestones.length ? Math.round((doneCount / milestones.length) * 100) : p.progressPct;
      return { ...p, milestones, progressPct };
    }),
  };
}

export function addMilestoneInState(
  state: SupervisorState,
  projectId: string,
  title: string,
  idSuffix: string = String(Date.now())
): SupervisorState {
  const cleanTitle = title.trim();
  if (!cleanTitle) return state;
  return {
    ...state,
    projects: state.projects.map((p) =>
      p.id !== projectId
        ? p
        : { ...p, milestones: [...p.milestones, { id: `ms-${idSuffix}`, title: cleanTitle, dueDate: p.deadline, done: false, priority: 'high' }] }
    ),
  };
}

export function updateProjectInState(
  state: SupervisorState,
  projectId: string,
  patch: Partial<Pick<AnchorProject, 'name' | 'deadline' | 'frequency' | 'dailyTimeLimitMinutes' | 'targetLimit'>>
): SupervisorState {
  return { ...state, projects: state.projects.map((p) => (p.id === projectId ? { ...p, ...patch } : p)) };
}

export function updateMilestoneInState(
  state: SupervisorState,
  projectId: string,
  milestoneId: string,
  patch: Partial<Pick<MilestoneItem, 'title' | 'dueDate' | 'scheduledTime' | 'frequency' | 'timeLimitMinutes' | 'priority'>>
): SupervisorState {
  return {
    ...state,
    projects: state.projects.map((p) =>
      p.id !== projectId
        ? p
        : { ...p, milestones: p.milestones.map((m) => (m.id === milestoneId ? { ...m, ...patch } : m)) }
    ),
  };
}

export function deleteMilestoneInState(
  state: SupervisorState,
  projectId: string,
  milestoneId: string
): SupervisorState {
  return {
    ...state,
    projects: state.projects.map((p) => {
      if (p.id !== projectId) return p;
      const milestones = p.milestones.filter((m) => m.id !== milestoneId);
      const doneCount = milestones.filter((m) => m.done).length;
      return { ...p, milestones, progressPct: milestones.length ? Math.round((doneCount / milestones.length) * 100) : 0 };
    }),
  };
}

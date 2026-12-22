import type {
  AnchorProject,
  DailyHabit,
  FocusSession,
  MilestoneItem,
  SaturdayReview,
  SupervisorState,
  WeeklyQuota,
} from '../types';
import { dayOf, mergeHistory, rolloverState } from './rollover';
import { mergeJournal } from './journalMerge'; import { mergeChat } from './chatMerge';

function unionById<T extends { id: string }>(
  local: T[],
  remote: T[],
  mergeItem: (a: T, b: T) => T
): T[] {
  const map = new Map<string, T>();
  for (const item of local) map.set(item.id, item);
  for (const item of remote) {
    const existing = map.get(item.id);
    map.set(item.id, existing ? mergeItem(existing, item) : item);
  }
  return [...map.values()];
}

function mergeMilestones(a: MilestoneItem[], b: MilestoneItem[]): MilestoneItem[] {
  return unionById(a, b, (x, y) => ({
    ...x,
    ...y,
    done: x.done || y.done,
  }));
}

function mergeProjects(local: AnchorProject[], remote: AnchorProject[]): AnchorProject[] {
  return unionById(local, remote, (a, b) => {
    const milestones = mergeMilestones(a.milestones, b.milestones);
    const doneCount = milestones.filter((m) => m.done).length;
    const computedPct = milestones.length
      ? Math.round((doneCount / milestones.length) * 100)
      : Math.max(a.progressPct, b.progressPct);
    return {
      ...a,
      ...b,
      milestones,
      progressPct: Math.max(a.progressPct, b.progressPct, computedPct),
    };
  });
}

function mergeHabits(local: DailyHabit[], remote: DailyHabit[]): DailyHabit[] {
  return unionById(local, remote, (a, b) => ({
    ...a,
    ...b,
    currentValue: Math.max(a.currentValue, b.currentValue),
  }));
}

function mergeQuotas(local: WeeklyQuota[], remote: WeeklyQuota[]): WeeklyQuota[] {
  return unionById(local, remote, (a, b) => ({
    ...a,
    ...b,
    completedThisWeek: Math.max(a.completedThisWeek, b.completedThisWeek),
  }));
}

export function mergeVaultStates(
  localState: SupervisorState,
  remoteState: SupervisorState
): SupervisorState {
  // Bring both copies to the same day first, so yesterday's counts cannot win over today's.
  const day = [dayOf(localState), dayOf(remoteState)].sort()[1];
  const local = rolloverState(localState, day);
  const remote = rolloverState(remoteState, day);
  const newest = remote.updatedAt > local.updatedAt ? remote : local;
  const saturdayReviews = unionById<SaturdayReview>(local.saturdayReviews, remote.saturdayReviews, (a, b) => (b.createdAt > a.createdAt ? b : a))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const focusSessions = unionById<FocusSession>(
    local.focusSessions ?? [],
    remote.focusSessions ?? [],
    (a, b) => (b.completedAt > a.completedAt ? b : a)
  ).sort((a, b) => b.completedAt.localeCompare(a.completedAt));

  return {
    ...newest,
    updatedAt: new Date().toISOString(),
    projects: mergeProjects(local.projects, remote.projects),
    habits: mergeHabits(local.habits, remote.habits),
    weeklyQuotas: mergeQuotas(local.weeklyQuotas, remote.weeklyQuotas),
    saturdayReviews, focusSessions,
    // Added on either device: keep both. Ticked off on either stays ticked.
    timeBlocks: unionById(local.timeBlocks, remote.timeBlocks, (a, b) => ({ ...a, ...b, done: a.done || b.done })).sort((a, b) => a.start.localeCompare(b.start)),
    gmailDigest: unionById(local.gmailDigest, remote.gmailDigest, (a, b) => ({ ...a, ...b, handled: a.handled || b.handled })),
    progressDay: day,
    history: mergeHistory(local.history, remote.history),
    journal: mergeJournal(local.journal, remote.journal), assistantChat: mergeChat(local.assistantChat, remote.assistantChat),
  };
}

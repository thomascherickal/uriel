import type {
  DailyHabit,
  GmailDigestItem,
  SaturdayReview,
  SupervisorState,
  TimeBlock,
  WeeklyQuota,
} from '../../types';

export function formatTimerDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
}

export function toggleTimeBlockInState(state: SupervisorState, blockId: string): SupervisorState {
  return { ...state, timeBlocks: state.timeBlocks.map((tb) => (tb.id === blockId ? { ...tb, done: !tb.done } : tb)) };
}

export function updateTimeBlockInState(
  state: SupervisorState,
  blockId: string,
  patch: Partial<Pick<TimeBlock, 'start' | 'end' | 'title' | 'pillar' | 'frequency' | 'maxDurationMinutes' | 'locked'>>
): SupervisorState {
  const updated = state.timeBlocks
    .map((tb) => (tb.id === blockId ? { ...tb, ...patch } : tb))
    .sort((a, b) => a.start.localeCompare(b.start));
  return { ...state, timeBlocks: updated };
}

export function addTimeBlockInState(
  state: SupervisorState,
  block: Omit<TimeBlock, 'id'> & { id?: string }
): SupervisorState {
  const title = block.title.trim();
  if (!title) return state;
  const nextBlock: TimeBlock = { ...block, id: block.id ?? `tb-${Date.now()}`, title };
  return { ...state, timeBlocks: [...state.timeBlocks, nextBlock].sort((a, b) => a.start.localeCompare(b.start)) };
}

export function deleteTimeBlockInState(state: SupervisorState, blockId: string): SupervisorState {
  return { ...state, timeBlocks: state.timeBlocks.filter((tb) => tb.id !== blockId) };
}

export function incrementQuotaInState(state: SupervisorState, quotaId: string): SupervisorState {
  return {
    ...state,
    weeklyQuotas: state.weeklyQuotas.map((item) =>
      item.id === quotaId ? { ...item, completedThisWeek: item.completedThisWeek + 1 } : item
    ),
  };
}

export function updateQuotaInState(
  state: SupervisorState,
  quotaId: string,
  patch: Partial<Pick<WeeklyQuota, 'label' | 'targetPerWeek' | 'maxCap' | 'frequency' | 'scheduledTime' | 'unit'>>
): SupervisorState {
  return { ...state, weeklyQuotas: state.weeklyQuotas.map((q) => (q.id === quotaId ? { ...q, ...patch } : q)) };
}

export function updateHabitInState(
  state: SupervisorState,
  habitId: string,
  patch: Partial<Pick<DailyHabit, 'label' | 'targetValue' | 'maxLimit' | 'unit' | 'frequency' | 'segments' | 'blockedTime' | 'durationMinutes'>>
): SupervisorState {
  return { ...state, habits: state.habits.map((h) => (h.id === habitId ? { ...h, ...patch } : h)) };
}

export function toggleGmailHandledInState(state: SupervisorState, mailId: string): SupervisorState {
  return { ...state, gmailDigest: state.gmailDigest.map((g) => (g.id === mailId ? { ...g, handled: !g.handled } : g)) };
}

export function addGmailDigestItemInState(
  state: SupervisorState,
  input: { subject: string; from: string; actionRequired: string; id?: string; date?: string }
): SupervisorState {
  const subject = input.subject.trim();
  if (!subject) return state;
  const item: GmailDigestItem = {
    id: input.id ?? `mail-${Date.now()}`,
    from: input.from.trim() || 'Manual Entry',
    subject,
    date: input.date ?? new Date().toLocaleString(),
    priority: 'high',
    pillarTag: 'Priority',
    actionRequired: input.actionRequired.trim() || 'Review & reply.',
    handled: false,
  };
  return { ...state, gmailDigest: [item, ...state.gmailDigest] };
}

export function addSaturdayReviewInState(state: SupervisorState, review: SaturdayReview): SupervisorState {
  return { ...state, saturdayReviews: [review, ...state.saturdayReviews] };
}

import type { FrequencyCadence, MilestoneItem } from '../types';

const STEP_DAYS: Partial<Record<FrequencyCadence, number>> = { daily: 1, weekdays: 1, weekly: 7, biweekly: 14 };

function nextDate(date: string, frequency: FrequencyCadence): string {
  const d = new Date(`${date}T00:00:00Z`);
  if (frequency === 'monthly') {
    const day = d.getUTCDate();
    d.setUTCMonth(d.getUTCMonth() + 1, 1);
    const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
    d.setUTCDate(Math.min(day, last));
  } else {
    d.setUTCDate(d.getUTCDate() + STEP_DAYS[frequency]!);
    // A weekday repeat that lands on Saturday or Sunday moves to Monday.
    const weekend: Record<number, number> = { 6: 2, 0: 1 };
    if (frequency === 'weekdays') d.setUTCDate(d.getUTCDate() + (weekend[d.getUTCDay()] ?? 0));
  }
  return d.toISOString().slice(0, 10);
}

/** When a repeating milestone is ticked off, queues its next occurrence (once). */
export function withNextOccurrence(milestones: MilestoneItem[], finished: MilestoneItem | undefined): MilestoneItem[] {
  if (!finished?.done || !finished.frequency || finished.frequency === 'once' || !finished.dueDate) return milestones;
  const dueDate = nextDate(finished.dueDate, finished.frequency);
  if (milestones.some((m) => m.title === finished.title && m.dueDate === dueDate)) return milestones;
  return [...milestones, { ...finished, id: `${finished.id.split('@')[0]}@${dueDate}`, dueDate, done: false }];
}

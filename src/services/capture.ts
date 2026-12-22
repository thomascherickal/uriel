import type { SupervisorState } from '../types';
import { addMilestoneInState, updateMilestoneInState } from './supervisorState';
import { getLocalDateKey } from './scheduler/scheduleMath';

const WEEKDAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

/** Turns "friday", "tomorrow" or "2026-12-31" into a date. A weekday means the next one after today. */
export function parseDue(word: string, now = new Date()): string {
  const lower = word.toLowerCase();
  if (/^\d{4}-/.test(lower)) return lower;
  const weekday = WEEKDAYS.indexOf(lower);
  const ahead = weekday >= 0 ? ((weekday - now.getDay() + 6) % 7) + 1 : lower === 'tomorrow' ? 1 : 0;
  return getLocalDateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() + ahead));
}

/** Adds to the first habit whose name contains the keyword. */
export function logHabit(state: SupervisorState, keyword: string, amount: number): { nextState: SupervisorState; message: string } {
  const habit = state.habits.find((h) => h.label.toLowerCase().includes(keyword.toLowerCase()));
  if (!habit) return { nextState: state, message: `No habit matching "${keyword}" found` };
  const habits = state.habits.map((h) => (h.id === habit.id ? { ...h, currentValue: h.currentValue + amount } : h));
  return { nextState: { ...state, habits }, message: `Logged +${amount} ${habit.unit} on ${habit.label}` };
}

/** "Draft chapter 3 to Book" goes to the project named Book; otherwise the whole text is the title. */
export function addCapturedMilestone(state: SupervisorState, text: string, dueDate?: string): SupervisorState | null {
  const split = /^(.+)\s+to\s+(.+)$/i.exec(text);
  const named = split && state.projects.find((p) => p.name.toLowerCase().includes(split[2].toLowerCase()));
  const project = named || state.projects[0];
  if (!project) return null;
  const next = addMilestoneInState(state, project.id, named ? split[1] : text);
  const added = next.projects.find((p) => p.id === project.id)!.milestones.at(-1)!;
  return dueDate ? updateMilestoneInState(next, project.id, added.id, { dueDate }) : next;
}

import type { SupervisorState } from '../types';
import type { ExplorerNodeTarget } from './explorer/types';

export interface SearchHit { id: string; kind: string; text: string; target: ExplorerNodeTarget }

const hit = (id: string, kind: string, text: string, target: ExplorerNodeTarget): SearchHit => ({ id, kind, text, target });

/** Every word of the query must appear, anywhere in the item. */
export function searchState(state: SupervisorState, query: string): SearchHit[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const all: SearchHit[] = [
    ...state.projects.flatMap((p) => {
      const target: ExplorerNodeTarget = { kind: 'project', projectId: p.id };
      return [hit(p.id, 'Project', `${p.name} ${p.statusNote}`, target), ...p.milestones.map((m) => hit(`${p.id}:${m.id}`, 'Milestone', `${m.title} (${m.dueDate})`, target))];
    }),
    ...state.habits.map((h) => hit(h.id, 'Habit', `${h.label} ${h.notes ?? ''}`, { kind: 'habits' })),
    ...state.timeBlocks.map((b) => hit(b.id, 'Time block', `${b.start} ${b.title}`, { kind: 'day-blocks' })),
    ...state.saturdayReviews.map((r) => hit(r.id, 'Review', `${r.weekOf} ${r.wins} ${r.blockers} ${r.nextWeekTargets}`, { kind: 'saturday' })),
    ...(state.journal ?? []).map((j) => hit(`journal:${j.date}`, 'Journal', `${j.date} ${j.text}`, { kind: 'journal' })),
  ];
  return all.filter((h) => words.every((w) => h.text.toLowerCase().includes(w))).slice(0, 50);
}

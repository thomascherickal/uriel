import type { JournalEntry } from '../types';

/** One note per day. Where both devices wrote that day, neither text is dropped. */
export function mergeJournal(local: JournalEntry[] = [], remote: JournalEntry[] = []): JournalEntry[] {
  const days = new Map(local.map((e) => [e.date, e]));
  for (const entry of remote) {
    const mine = days.get(entry.date);
    if (!mine || entry.text.includes(mine.text)) days.set(entry.date, entry);
    else if (!mine.text.includes(entry.text)) {
      const [first, second] = mine.updatedAt <= entry.updatedAt ? [mine, entry] : [entry, mine];
      days.set(entry.date, { date: entry.date, text: `${first.text}\n${second.text}`, updatedAt: second.updatedAt });
    }
  }
  return [...days.values()].sort((a, b) => b.date.localeCompare(a.date));
}

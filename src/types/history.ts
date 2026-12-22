export interface ProgressEntry {
  id: string;
  value: number;
  target: number;
}

/** What was achieved on one day, kept before the counters reset. */
export interface DayRecord {
  date: string;
  habits: ProgressEntry[];
  quotas: ProgressEntry[];
}

export interface JournalEntry {
  date: string;
  text: string;
  updatedAt: string;
}

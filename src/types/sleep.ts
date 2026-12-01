export type SleepReminderStyle = 'amber-chime' | 'calm-banner' | 'breathing-cue';

export interface SleepChecklistItem {
  id: string;
  title: string;
  detail: string;
  done: boolean;
}

export interface SleepTimerConfig {
  enabled: boolean;
  bedtimeStart: string;
  bedtimeEnd: string;
  reminderIntervalMinutes: number;
  snoozeMinutes: number;
  gentleStyle: SleepReminderStyle;
  dimUiDuringWindow: boolean;
  customMessage: string;
  snoozedUntilIso: string | null;
  lastRemindedAtIso: string | null;
  dismissedForDate: string | null;
  checklist: SleepChecklistItem[];
}

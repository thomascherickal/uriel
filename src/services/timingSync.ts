import type { SupervisorState } from '../types';
import { createDefaultDailySchedule } from './scheduler/scheduleMath';

export function syncGlobalTimings(prev: SupervisorState, next: SupervisorState): SupervisorState {
  let timeBlocks = next.timeBlocks;
  let habits = next.habits;
  // Older vaults may lack schedule fields (e.g. history); fill them from the defaults.
  const dailySchedule = { ...createDefaultDailySchedule(), ...next.dailySchedule };

  // 1. Habit blockedTime changed -> propagate to matching TimeBlock start
  for (const h of next.habits) {
    const oldH = prev.habits.find((x) => x.id === h.id);
    if (oldH && h.blockedTime && oldH.blockedTime !== h.blockedTime) {
      timeBlocks = timeBlocks.map((b) => (b.start === oldH.blockedTime ? { ...b, start: h.blockedTime! } : b));
    }
  }

  // 2. TimeBlock start changed -> propagate to matching Habit blockedTime & DailySchedule
  for (const b of next.timeBlocks) {
    const oldB = prev.timeBlocks.find((x) => x.id === b.id);
    if (oldB && oldB.start !== b.start) {
      habits = habits.map((h) => (h.blockedTime && h.blockedTime === oldB.start ? { ...h, blockedTime: b.start } : h));
      if (dailySchedule.timeOfDay === oldB.start) dailySchedule.timeOfDay = b.start;
      if (dailySchedule.reviewTimeOfDay === oldB.start) dailySchedule.reviewTimeOfDay = b.start;
    }
  }

  // 3. DailySchedule check-in / review time changed -> propagate to matching TimeBlock start
  if (prev.dailySchedule.timeOfDay !== dailySchedule.timeOfDay) {
    timeBlocks = timeBlocks.map((b) =>
      b.start === prev.dailySchedule.timeOfDay ? { ...b, start: dailySchedule.timeOfDay } : b
    );
  }
  if (prev.dailySchedule.reviewTimeOfDay && dailySchedule.reviewTimeOfDay && prev.dailySchedule.reviewTimeOfDay !== dailySchedule.reviewTimeOfDay) {
    timeBlocks = timeBlocks.map((b) =>
      b.start === prev.dailySchedule.reviewTimeOfDay ? { ...b, start: dailySchedule.reviewTimeOfDay! } : b
    );
  }

  return { ...next, timeBlocks, habits, dailySchedule };
}

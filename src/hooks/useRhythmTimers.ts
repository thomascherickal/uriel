import { useEffect, useState } from 'react';
import type { DailyScheduleConfig, SleepTimerConfig } from '../types';
import {
  fireBrowserNotification, shouldTriggerDailyCheckIn, shouldTriggerDailyReview,
} from '../services/scheduler';
import { isWithinSleepWindow, shouldTriggerSleepReminder } from '../services/sleepTimer';

interface UseRhythmTimersArgs {
  active: boolean;
  schedule: DailyScheduleConfig;
  sleepTimer: SleepTimerConfig;
  onTriggerCheckIn: (mode: 'checkin' | 'review') => void;
}

export function useRhythmTimers({
  active, schedule, sleepTimer, onTriggerCheckIn,
}: UseRhythmTimersArgs) {
  const [showSleepBanner, setShowSleepBanner] = useState(false);
  const [inSleepWindow, setInSleepWindow] = useState(false);

  useEffect(() => {
    if (!active) return;
    const tick = () => {
      const now = new Date();
      if (shouldTriggerDailyCheckIn(schedule, now)) {
        if (schedule.desktopNotifications) fireBrowserNotification('Digital Supervisor', `10:00 AM Daily Check-In (${schedule.timeOfDay})`);
        onTriggerCheckIn('checkin');
      } else if (shouldTriggerDailyReview(schedule, now)) {
        if (schedule.desktopNotifications) fireBrowserNotification('Digital Supervisor', `4:00 PM Daily Review (${schedule.reviewTimeOfDay ?? '16:00'})`);
        onTriggerCheckIn('review');
      }
      setInSleepWindow(isWithinSleepWindow(sleepTimer, now));
      setShowSleepBanner(shouldTriggerSleepReminder(sleepTimer, now));
    };
    tick();
    const id = window.setInterval(tick, 15_000);
    return () => window.clearInterval(id);
  }, [active, schedule, sleepTimer, onTriggerCheckIn]);

  return { showSleepBanner, inSleepWindow };
}

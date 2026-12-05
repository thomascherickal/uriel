import React from 'react';
import type { AnchorProject, DailyHabit, DailyScheduleConfig, SleepTimerConfig, TimeBlock, WeeklyQuota } from '../../types';
import { Phase2ProjectsEditor } from './Phase2ProjectsEditor';
import { Phase3QuotasEditor } from './Phase3QuotasEditor';
import { Phase4HabitsScheduleEditor } from './Phase4HabitsScheduleEditor';

interface PhaseGoalsQuotasHabitsProps {
  step: 1 | 2 | 3;
  projects: AnchorProject[];
  quotas: WeeklyQuota[];
  habits: DailyHabit[];
  timeBlocks: TimeBlock[];
  workStart: string;
  dailySchedule: DailyScheduleConfig;
  sleepTimer: SleepTimerConfig;
  onProjects: (next: AnchorProject[]) => void;
  onQuotas: (next: WeeklyQuota[]) => void;
  onHabits: (next: DailyHabit[]) => void;
  onTimeBlocks: (next: TimeBlock[]) => void;
  onDailySchedule: (next: DailyScheduleConfig) => void;
  onSleepTimer: (next: SleepTimerConfig) => void;
}

export const PhaseGoalsQuotasHabits: React.FC<PhaseGoalsQuotasHabitsProps> = (props) => {
  if (props.step === 1) return <Phase2ProjectsEditor projects={props.projects} onProjects={props.onProjects} />;
  if (props.step === 2) return <Phase3QuotasEditor quotas={props.quotas} onQuotas={props.onQuotas} />;
  return (
    <Phase4HabitsScheduleEditor
      habits={props.habits} timeBlocks={props.timeBlocks} workStart={props.workStart}
      dailySchedule={props.dailySchedule} sleepTimer={props.sleepTimer}
      onHabits={props.onHabits} onTimeBlocks={props.onTimeBlocks}
      onDailySchedule={props.onDailySchedule} onSleepTimer={props.onSleepTimer}
    />
  );
};

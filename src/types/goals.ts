import type { FrequencyCadence } from './core';

export interface MilestoneItem {
  id: string;
  title: string;
  dueDate: string;
  scheduledTime?: string;
  frequency?: FrequencyCadence;
  timeLimitMinutes?: number;
  done: boolean;
  priority: 'critical' | 'high' | 'medium';
  sourceNote?: string;
}

export interface AnchorProject {
  id: string;
  name: string;
  category: 'book' | 'engineering' | 'career' | 'publishing' | 'creative' | 'custom';
  deadline: string;
  frequency?: FrequencyCadence;
  dailyTimeLimitMinutes?: number;
  targetLimit?: number;
  progressPct: number;
  currentMetricLabel: string;
  statusNote: string;
  milestones: MilestoneItem[];
}

export interface WeeklyQuota {
  id: string;
  label: string;
  targetPerWeek: number;
  maxCap?: number;
  frequency?: FrequencyCadence;
  scheduledTime?: string;
  completedThisWeek: number;
  unit: string;
  items: { id: string; title: string; status: 'planned' | 'in-progress' | 'shipped' }[];
}

export interface DailyHabit {
  id: string;
  label: string;
  category: 'fitness' | 'craft' | 'mind' | 'comms' | 'custom';
  targetValue: number;
  maxLimit?: number;
  currentValue: number;
  unit: string;
  frequency?: FrequencyCadence;
  segments?: number;
  blockedTime?: string;
  durationMinutes?: number;
  notes?: string;
}

export interface TimeBlock {
  id: string;
  start: string;
  end: string;
  title: string;
  pillar: string;
  frequency?: FrequencyCadence;
  maxDurationMinutes?: number;
  /** Set on blocks from the Today Planner, which are removed once that day is over. */
  plannedFor?: string;
  locked?: boolean;
  done?: boolean;
}

export interface FocusSession {
  id: string;
  targetType: 'project' | 'habit';
  targetId: string;
  targetLabel: string;
  durationMinutes: number;
  distractions: number;
  completedAt: string;
  notes?: string;
}

export type SlippageLevel = 'on-track' | 'amber' | 'red';

export interface SlippageReport {
  projectId: string;
  projectName: string;
  deadline: string;
  daysLeft: number;
  overdueCount: number;
  remainingMilestones: number;
  requiredPacePerWeek: number;
  level: SlippageLevel;
  reason: string;
}

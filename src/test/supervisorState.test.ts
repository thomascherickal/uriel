import { describe, expect, it } from 'vitest';
import {
  addGmailDigestItemInState, addMilestoneInState, addSaturdayReviewInState, addTimeBlockInState,
  daysUntilDeadline, deleteMilestoneInState, deleteTimeBlockInState, formatTimerDuration, FREQUENCY_OPTIONS,
  incrementQuotaInState, toggleGmailHandledInState, toggleMilestoneInState, toggleTimeBlockInState,
  updateHabitInState, updateMilestoneInState, updateProjectInState, updateQuotaInState, updateTimeBlockInState,
} from '../services/supervisorState';
import { createThomasDefaultState } from '../data/presets';

describe('supervisorState core mutations', () => {
  it('computes deadlines, timer format, and toggles/adds/deletes milestones', () => {
    expect(FREQUENCY_OPTIONS).toHaveLength(6);
    expect(daysUntilDeadline('2026-12-15', new Date('2026-12-01T12:00:00Z'))).toBeGreaterThanOrEqual(14);
    expect(typeof daysUntilDeadline('2026-12-31')).toBe('number');
    expect(formatTimerDuration(-5)).toBe('00:00:00');
    expect(formatTimerDuration(3661)).toBe('01:01:01');

    const state = createThomasDefaultState();
    const book = state.projects[0];
    expect(toggleMilestoneInState(state, book.id, book.milestones[0].id).projects[0].milestones[0].done).toBe(true);
    expect(toggleMilestoneInState({ ...state, projects: [{ ...book, milestones: [], progressPct: 42 }] }, book.id, 'x').projects[0].progressPct).toBe(42);
    expect(addMilestoneInState(state, book.id, '   ')).toBe(state);
    expect(addMilestoneInState(state, book.id, 'New', 'fix').projects[0].milestones.some((m) => m.id === 'ms-fix')).toBe(true);
    expect(addMilestoneInState(state, book.id, 'Auto').projects[0].milestones.length).toBe(book.milestones.length + 1);
    expect(deleteMilestoneInState(state, book.id, book.milestones[0].id).projects[0].milestones).toHaveLength(book.milestones.length - 1);
    expect(deleteMilestoneInState({ ...state, projects: [{ ...book, milestones: [book.milestones[0]] }] }, book.id, book.milestones[0].id).projects[0].progressPct).toBe(0);
  });

  it('updates timing, frequency, limits, quotas, habits, time blocks, Gmail, and Saturday reviews', () => {
    const state = createThomasDefaultState();
    const book = state.projects[0];
    expect(updateProjectInState(state, book.id, { deadline: '2027-01-15', dailyTimeLimitMinutes: 150 }).projects[0].dailyTimeLimitMinutes).toBe(150);
    expect(updateMilestoneInState(state, book.id, book.milestones[0].id, { scheduledTime: '08:30', timeLimitMinutes: 90 }).projects[0].milestones[0].timeLimitMinutes).toBe(90);
    expect(toggleTimeBlockInState(state, state.timeBlocks[0].id).timeBlocks[0].done).toBe(!state.timeBlocks[0].done);
    expect(updateTimeBlockInState(state, state.timeBlocks[0].id, { start: '21:00', locked: true }).timeBlocks.at(-1)?.id).toBe(state.timeBlocks[0].id);
    expect(addTimeBlockInState(state, { start: '06:00', end: '06:30', title: '  ', pillar: 'T' })).toBe(state);
    expect(addTimeBlockInState(state, { start: '05:30', end: '06:00', title: 'Read', pillar: 'M' }).timeBlocks[0].title).toBe('Read');
    expect(addTimeBlockInState(state, { id: 'tb-c', start: '05:00', end: '05:30', title: 'Prep', pillar: 'M' }).timeBlocks[0].id).toBe('tb-c');
    expect(deleteTimeBlockInState(state, state.timeBlocks[0].id).timeBlocks).toHaveLength(state.timeBlocks.length - 1);
    expect(incrementQuotaInState(state, state.weeklyQuotas[0].id).weeklyQuotas[0].completedThisWeek).toBe(1);
    expect(updateQuotaInState(state, state.weeklyQuotas[0].id, { targetPerWeek: 3, maxCap: 5 }).weeklyQuotas[0].maxCap).toBe(5);
    expect(updateHabitInState(state, state.habits[0].id, { targetValue: 750, blockedTime: '16:15' }).habits[0].targetValue).toBe(750);
    expect(toggleGmailHandledInState(state, state.gmailDigest[0].id).gmailDigest[0].handled).toBe(true);
    expect(addGmailDigestItemInState(state, { subject: '  ', from: '', actionRequired: '' })).toBe(state);
    expect(addGmailDigestItemInState(state, { subject: 'Alert', from: '', actionRequired: '' }).gmailDigest[0].from).toBe('Manual Entry');
    expect(addGmailDigestItemInState(state, { id: 'm1', subject: 'S', from: 'a@b', actionRequired: 'R', date: '2026-12-01' }).gmailDigest[0].id).toBe('m1');
    expect(addSaturdayReviewInState(state, { id: 'sat-n', weekOf: '2026-12-05', pillarScores: { Book: 90 }, wins: 'W', blockers: 'B', nextWeekTargets: 'T', createdAt: '2026-12-05' }).saturdayReviews[0].id).toBe('sat-n');
  });
});

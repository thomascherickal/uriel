import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createBlankSupervisorState, createThomasDefaultState } from '../data/presets';
import { syncGlobalTimings } from '../services/timingSync';
import { AiAssistantDrawer } from '../components/assistant/AiAssistantDrawer';
import { SetupWizard } from '../components/SetupWizard';

describe('Global Timing Sync & Always-Visible AI Assistant Pane', () => {
  it('propagates habit blockedTime, TimeBlock start, and DailySchedule edits globally', () => {
    const base = createThomasDefaultState();
    const withScheduleBlocks = {
      ...base,
      habits: base.habits.map((h, i) => (i === 0 ? { ...h, blockedTime: '16:00' } : h)),
      timeBlocks: [
        ...base.timeBlocks,
        { id: 'tb-checkin', start: '10:00', end: '10:15', title: 'Daily Check-In', pillar: 'core' as const, locked: true },
        { id: 'tb-review', start: '16:00', end: '16:15', title: 'Daily Review', pillar: 'core' as const, locked: true },
      ],
    };

    // 1. Habit blockedTime change -> updates matching TimeBlock start
    const habitUpdated = {
      ...withScheduleBlocks,
      habits: withScheduleBlocks.habits.map((h) => (h.blockedTime === '16:00' ? { ...h, blockedTime: '17:30' } : h)),
    };
    const synced1 = syncGlobalTimings(withScheduleBlocks, habitUpdated);
    expect(synced1.timeBlocks.some((b) => b.start === '17:30')).toBe(true);

    // 2. TimeBlock start change -> updates matching Habit blockedTime & DailySchedule
    const blockUpdated = {
      ...withScheduleBlocks,
      timeBlocks: withScheduleBlocks.timeBlocks.map((b) =>
        b.id === 'tb-checkin' ? { ...b, start: '09:30' } : b.id === 'tb-review' ? { ...b, start: '18:00' } : b
      ),
    };
    const synced2 = syncGlobalTimings(withScheduleBlocks, blockUpdated);
    expect(synced2.dailySchedule?.timeOfDay).toBe('09:30');
    expect(synced2.dailySchedule?.reviewTimeOfDay).toBe('18:00');
    expect(synced2.habits.some((h) => h.blockedTime === '18:00')).toBe(true);

    // 3. DailySchedule timeOfDay & reviewTimeOfDay change -> updates matching TimeBlocks
    const schedUpdated = {
      ...withScheduleBlocks,
      dailySchedule: { ...withScheduleBlocks.dailySchedule!, timeOfDay: '08:45', reviewTimeOfDay: '19:15' },
    };
    const synced3 = syncGlobalTimings(withScheduleBlocks, schedUpdated);
    expect(synced3.timeBlocks.find((b) => b.id === 'tb-checkin')?.start).toBe('08:45');
    expect(synced3.timeBlocks.find((b) => b.id === 'tb-review')?.start).toBe('19:15');
  });

  it('renders docked AI Assistant pane with provider switcher and submits contextual Q&A', async () => {
    const user = userEvent.setup();
    const state = createThomasDefaultState();
    render(<AiAssistantDrawer state={state} activeLabel="Daily Schedule" onClose={vi.fn()} />);

    expect(screen.getByLabelText('AI Assistant')).toBeInTheDocument();
    expect(screen.getByText(/Context: Daily Schedule/i)).toBeInTheDocument();

    const select = screen.getByLabelText('Select AI Assistant engine');
    await user.selectOptions(select, 'llamacpp');
    expect((select as HTMLSelectElement).value).toBe('llamacpp');

    await user.type(screen.getByPlaceholderText(/Ask AI Assistant/i), 'What is slipping?');
    await user.click(screen.getByLabelText('Send question'));
    expect(await screen.findByText('What is slipping?')).toBeInTheDocument();

    const blank = createBlankSupervisorState();
    expect(blank.projects).toHaveLength(0);
    expect(blank.habits).toHaveLength(0);
    expect(blank.weeklyQuotas).toHaveLength(0);
    expect(blank.timeBlocks).toHaveLength(0);
    expect(blank.profile.setupCompleted).toBe(false);

    const onApply = vi.fn();
    const onFinish = vi.fn();
    render(<SetupWizard state={blank} onApplyWizard={onApply} onFinish={onFinish} />);
    expect(screen.getByRole('heading', { name: /6-Phase Personal Uriel Setup/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /6\. AI & Persona/i }));
    await user.click(screen.getByRole('button', { name: /Generate My Uriel/i }));
    expect(onApply).toHaveBeenCalledTimes(1);
    expect(onFinish).toHaveBeenCalledTimes(1);
  });
});

import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { DailyHabit, TimeBlock } from '../../types';
import { createThomasDefaultState } from '../../data/presets';
import { createDefaultDailySchedule } from '../../services/scheduler/scheduleMath';
import { CommandRail } from '../../components/CommandRail';
import { HabitsView } from '../../components/HabitsView';
import { ManualDayBlocksCard } from '../../components/ManualDayBlocksCard';
import { SchedulerView } from '../../components/SchedulerView';
import { deepSweep } from './fieldHelpers';

afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });
const base = createThomasDefaultState();
const btn = (label: RegExp | string) => screen.getAllByRole('button', { name: label })[0];

describe('CommandRail', () => {
  it('ticks the clock, flags Saturday and toggles both inline editors', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 19, 9, 0));
    render(<CommandRail state={base} onToggleTimeBlock={vi.fn()} onToggleMilestone={vi.fn()} onUpdateTimeBlock={vi.fn()} onUpdateMilestone={vi.fn()} />);
    act(() => { vi.advanceTimersByTime(1000); });
    expect(screen.getByText(/SATURDAY GOAL DAY/)).toBeInTheDocument();
    for (const name of [/Edit timing and limits for/, /Edit time block/]) {
      fireEvent.click(btn(name)); fireEvent.click(btn(name));
      fireEvent.click(btn(name)); fireEvent.click(screen.getByRole('button', { name: /Done/ }));
      expect(screen.queryByRole('button', { name: /Done/ })).toBeNull();
    }
  });
});

function HabitsHost() {
  const [habits, setHabits] = useState<DailyHabit[]>(base.habits.map((h) => ({ ...h, maxLimit: 9, blockedTime: '07:00' })));
  return <HabitsView habits={habits} onChange={setHabits} />;
}

describe('HabitsView', () => {
  it('edits limits, closes editors and adds habits with default units', () => {
    const { container } = render(<HabitsHost />);
    deepSweep(container);
    fireEvent.click(btn(/Edit timing, frequency and limits/)); fireEvent.click(btn(/Edit timing, frequency and limits/));
    const form = container.querySelector('form')!;
    fireEvent.submit(form);
    const before = screen.getAllByText(/\+ Log/).length;
    fireEvent.change(screen.getByPlaceholderText('e.g., Rust Reading'), { target: { value: 'Chess' } });
    form.querySelectorAll('input').forEach((i) => { if (i.type !== 'number' && i !== form.querySelector('input')) fireEvent.change(i, { target: { value: '' } }); });
    fireEvent.submit(form);
    fireEvent.change(screen.getByPlaceholderText('e.g., Rust Reading'), { target: { value: 'Go' } });
    fireEvent.change(form.querySelector('input[type="time"]')!, { target: { value: '05:30' } });
    fireEvent.submit(form);
    expect(screen.getAllByText(/\+ Log/).length).toBe(before + 2);
  });
});

function BlocksHost() {
  const [blocks, setBlocks] = useState<TimeBlock[]>(base.timeBlocks.slice(0, 1).map((b) => ({ ...b, maxDurationMinutes: 30 })));
  return <ManualDayBlocksCard blocks={blocks} onAdd={(b) => setBlocks((p) => [...p, { ...b, id: `n${p.length}` }])}
    onUpdate={(id, patch) => setBlocks((p) => p.map((b) => (b.id === id ? { ...b, ...patch } : b)))} onDelete={(id) => setBlocks((p) => p.filter((b) => b.id !== id))} />;
}

describe('ManualDayBlocksCard', () => {
  it('ignores untitled blocks and edits every field of a block', () => {
    const { container } = render(<BlocksHost />);
    fireEvent.click(screen.getByRole('button', { name: 'Add time block' }));
    expect(screen.getByText(/1 Blocks/)).toBeInTheDocument();
    fireEvent.click(container.querySelector('button[aria-expanded="false"]')!);
    const card = container.querySelectorAll('.grid-4')[1] as HTMLElement;
    const [start, end, title, max] = Array.from(card.querySelectorAll('input'));
    fireEvent.change(start, { target: { value: '05:00' } }); fireEvent.change(end, { target: { value: '05:45' } });
    fireEvent.change(title, { target: { value: 'Run' } }); fireEvent.change(max, { target: { value: '' } });
    fireEvent.change(max, { target: { value: '40' } });
    expect(screen.getByText(/05:00–05:45 · Run/)).toBeInTheDocument();
    deepSweep(container);
  });
});

describe('SchedulerView', () => {
  it('reads permission, enables desktop alerts when granted and lists history', async () => {
    vi.stubGlobal('Notification', { permission: 'default', requestPermission: vi.fn().mockResolvedValue('granted') });
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const onChange = vi.fn();
    const history = [{ id: 'h1', date: '2026-12-20', completedAt: '10:01', summary: 'Shipped', goalsUpdatedCount: 3 }];
    render(<SchedulerView schedule={{ ...createDefaultDailySchedule(), history, lastTriggeredDate: '2026-12-20' }} onChange={onChange} onRunNow={vi.fn()} />);
    act(() => { vi.advanceTimersByTime(1000); });
    expect(screen.getByText(/Last check-in: 2026-12-20/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Request Permission/ }));
    await waitFor(() => expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ desktopNotifications: true })));
  });
});

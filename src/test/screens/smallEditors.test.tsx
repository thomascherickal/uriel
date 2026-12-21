import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { createThomasDefaultState } from '../../data/presets';
import { RailInlineEditors } from '../../components/rail/RailInlineEditors';
import { CheckInFields } from '../../components/CheckInFields';
import { ScreenPersistenceBar } from '../../components/ScreenPersistenceBar';
import { exerciseAll } from '../ui/exerciser';

const s = createThomasDefaultState();
const block = s.timeBlocks[0];
const milestone = { ...s.projects[0].milestones[0], projectId: s.projects[0].id };

describe('RailInlineEditors', () => {
  it('edits milestone and time block timing, frequency and limits, including clearing optional values', () => {
    const onM = vi.fn(); const onB = vi.fn(); const closeM = vi.fn(); const closeB = vi.fn();
    const view = (b: typeof block, m: typeof milestone) => <RailInlineEditors editingBlock={b} editingMilestone={m} onCloseBlock={closeB} onCloseMilestone={closeM} onUpdateMilestone={onM} onUpdateTimeBlock={onB} />;
    const { container, rerender } = render(view({ ...block, frequency: undefined, maxDurationMinutes: undefined }, { ...milestone, frequency: undefined, scheduledTime: undefined, timeLimitMinutes: undefined }));
    exerciseAll(container, 1);
    expect(closeM).toHaveBeenCalled(); expect(closeB).toHaveBeenCalled();
    expect(onM).toHaveBeenCalledWith(milestone.projectId, milestone.id, { timeLimitMinutes: 3 });
    expect(onB).toHaveBeenCalledWith(block.id, { maxDurationMinutes: 3 });
    rerender(view({ ...block, maxDurationMinutes: 50 }, { ...milestone, scheduledTime: '08:00', timeLimitMinutes: 30 }));
    const [, mTime, mLimit, , , bLimit] = Array.from(container.querySelectorAll('input'));
    fireEvent.change(mTime, { target: { value: '' } });
    fireEvent.change(mLimit, { target: { value: '' } });
    fireEvent.change(bLimit, { target: { value: '' } });
    expect(onM).toHaveBeenCalledWith(milestone.projectId, milestone.id, { scheduledTime: undefined });
    expect(onM).toHaveBeenCalledWith(milestone.projectId, milestone.id, { timeLimitMinutes: undefined });
    expect(onB).toHaveBeenCalledWith(block.id, { maxDurationMinutes: undefined });
  });

  it('shows set values and renders nothing without an update handler', () => {
    const { container, rerender } = render(<RailInlineEditors editingBlock={{ ...block, frequency: 'weekly', maxDurationMinutes: 50, locked: true }} editingMilestone={{ ...milestone, frequency: 'daily', scheduledTime: '08:00', timeLimitMinutes: 30 }} onCloseBlock={vi.fn()} onCloseMilestone={vi.fn()} onUpdateMilestone={vi.fn()} onUpdateTimeBlock={vi.fn()} />);
    expect(screen.getByDisplayValue('08:00')).toBeInTheDocument();
    expect(screen.getByDisplayValue('50')).toBeInTheDocument();
    rerender(<RailInlineEditors editingBlock={block} editingMilestone={milestone} onCloseBlock={vi.fn()} onCloseMilestone={vi.fn()} />);
    expect(container.innerHTML).toBe('');
  });
});

describe('CheckInFields', () => {
  it('updates only the edited project, quota and habit, never below zero', () => {
    const onP = vi.fn(); const onQ = vi.fn(); const onH = vi.fn();
    const { container } = render(<CheckInFields projects={s.projects.slice(0, 2)} quotas={s.weeklyQuotas.slice(0, 2)} habits={s.habits.slice(0, 2)} onProjectsChange={onP} onQuotasChange={onQ} onHabitsChange={onH} />);
    exerciseAll(container, 1);
    expect(onP.mock.calls[0][0][0].progressPct).toBe(3);
    expect(onP.mock.calls[0][0][1]).toBe(s.projects[1]);
    const numbers = container.querySelectorAll('input[type="number"]');
    fireEvent.change(numbers[0], { target: { value: '-4' } });
    fireEvent.change(numbers[numbers.length - 1], { target: { value: '-4' } });
    expect(onQ.mock.calls.at(-1)![0][0].completedThisWeek).toBe(0);
    expect(onH.mock.calls.at(-1)![0][1].currentValue).toBe(0);
    expect(onQ.mock.calls.at(-1)![0][1]).toBe(s.weeklyQuotas[1]);
  });

  it('hides empty quota and habit sections', () => {
    render(<CheckInFields projects={[]} quotas={[]} habits={[]} onProjectsChange={vi.fn()} onQuotasChange={vi.fn()} onHabitsChange={vi.fn()} />);
    expect(screen.queryByText(/Weekly Publishing Quotas/)).toBeNull();
    expect(screen.queryByText(/Non-Negotiable Habits/)).toBeNull();
  });
});

describe('ScreenPersistenceBar', () => {
  it('runs every persistence action for the current screen and shows save status', () => {
    const fns = { onSaveSlice: vi.fn(), onLoadSlice: vi.fn(), onResetSlice: vi.fn(), onExportDiskVault: vi.fn(), onImportDiskVault: vi.fn() };
    const { rerender } = render(<ScreenPersistenceBar screenKey="habits" screenLabel="Habits" lastSavedAt={null} statusMessage={null} {...fns} />);
    expect(screen.getByText('Unsaved session')).toBeInTheDocument();
    for (const b of screen.getAllByRole('button')) fireEvent.click(b);
    for (const fn of Object.values(fns)) expect(fn).toHaveBeenCalledTimes(1);
    expect(fns.onSaveSlice).toHaveBeenCalledWith('habits');
    rerender(<ScreenPersistenceBar screenKey="habits" screenLabel="Habits" lastSavedAt="2026-12-21T10:00:00Z" statusMessage={null} {...fns} />);
    expect(screen.getByText(/^Saved /)).toBeInTheDocument();
    rerender(<ScreenPersistenceBar screenKey="habits" screenLabel="Habits" lastSavedAt="2026-12-21T10:00:00Z" statusMessage="Done!" {...fns} />);
    expect(screen.getByText('Done!')).toBeInTheDocument();
  });
});

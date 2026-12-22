import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { createBlankSupervisorState } from '../../data/presets';
import { DetailPaneRouter } from '../../components/explorer/DetailPaneRouter';
import { SaturdayReport } from '../../components/SaturdayReport';
import type { SupervisorState } from '../../types';

beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date(2026, 11, 22, 8, 0)); });
afterEach(() => vi.useRealTimers());

const state = (): SupervisorState => {
  const s = createBlankSupervisorState();
  return { ...s, timeBlocks: [], projects: [], habits: [{ id: 'read', label: 'Read', category: 'custom', targetValue: 1, currentValue: 0, unit: 'x', durationMinutes: 30 }] };
};

describe('planner and review views', () => {
  it('adds accepted plan blocks to the day', () => {
    let next = state();
    const props = { target: { kind: 'day-blocks' }, state: next, onChangeState: (u: (s: SupervisorState) => SupervisorState) => { next = u(next); } };
    render(<DetailPaneRouter {...(props as unknown as React.ComponentProps<typeof DetailPaneRouter>)} />);
    fireEvent.click(screen.getByText('Plan my day'));
    fireEvent.click(screen.getByText('Add 1 to today'));
    expect(next.timeBlocks.map((b) => b.title)).toEqual(['Read']);
  });
  it('drafts the Saturday review from the week', () => {
    render(<SaturdayReport state={state()} onAddReview={vi.fn()} />);
    fireEvent.click(screen.getByText('Fill from the last 7 days'));
    expect(screen.getByDisplayValue(/0 focus sessions/)).toBeInTheDocument();
  });
});

import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createThomasDefaultState } from '../../data/presets';
import { CommandRail } from '../../components/CommandRail';

afterEach(() => { vi.useRealTimers(); });

describe('CommandRail on a weekday', () => {
  it('does not flag Saturday goal day, whatever day the suite runs on', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 22, 9, 0));
    render(<CommandRail state={createThomasDefaultState()} onToggleTimeBlock={vi.fn()} onToggleMilestone={vi.fn()} onUpdateTimeBlock={vi.fn()} onUpdateMilestone={vi.fn()} />);
    expect(screen.queryByText(/SATURDAY GOAL DAY/)).toBeNull();
  });
});

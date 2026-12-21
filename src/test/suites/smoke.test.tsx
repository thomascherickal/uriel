import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../../App';
import { createThomasDefaultState } from '../../data/presets';

describe('Smoke Tests — Critical Boot & Default Invariants', () => {
  it('boots default state with 16 opt-in AI providers, 108 MCP connectors, 10am/4pm schedule, and sleep timer', () => {
    const state = createThomasDefaultState();
    expect(state.theme).toBe('dark');
    expect(state.aiProviders).toHaveLength(16);
    expect(state.aiProviders.filter((p) => p.isDefault).map((p) => p.id)).toEqual([]);
    expect(state.mcpConnectors.length).toBeGreaterThanOrEqual(108);
    expect(state.dailySchedule.timeOfDay).toBe('10:00');
    expect(state.dailySchedule.reviewTimeOfDay).toBe('16:00');
    expect(state.sleepTimer?.bedtimeStart).toBe('22:30');
    expect(state.sleepTimer?.bedtimeEnd).toBe('06:30');
  });

  it('mounts App on the splash screen with dark art and compass icon by default and toggles theme cleanly', async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(screen.getByRole('heading', { name: 'URIEL' })).toBeInTheDocument();
    expect(screen.getByAltText(/starry sky/i)).toBeInTheDocument();
    expect(screen.getByAltText(/Uriel compass icon/i)).toHaveAttribute('src', '/icons/icon-dark.svg');

    await user.click(screen.getByRole('button', { name: /Toggle light and dark theme/i }));
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(screen.getByAltText(/Uriel compass icon/i)).toHaveAttribute('src', '/icons/icon-light.svg');
  });
});

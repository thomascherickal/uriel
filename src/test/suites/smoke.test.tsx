import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../App';
import { SPLASH_THEME_CYCLE_MS } from '../../components/SplashScreen';
import { createThomasDefaultState } from '../../data/presets';
import { THEMES } from '../../data/themes';

describe('Smoke Tests — Critical Boot & Default Invariants', () => {
  afterEach(() => vi.useRealTimers());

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

  it('mounts App on the splash screen without a mode selector and auto-cycles all six themes', () => {
    vi.useFakeTimers();
    const { container } = render(<App />);
    expect(screen.getByRole('heading', { name: 'URIEL' })).toBeInTheDocument();
    expect(screen.getByAltText(/starry sky/i)).toBeInTheDocument();
    expect(screen.getByAltText(/Uriel icon/i)).toHaveAttribute('src', '/icons/icon.svg');
    expect(screen.queryByRole('button', { name: /Toggle light and dark theme/i })).toBeNull();

    const splash = container.querySelector('.splash-screen');
    expect(splash).toHaveAttribute('data-theme', 'dark');
    act(() => { vi.advanceTimersByTime(SPLASH_THEME_CYCLE_MS); });
    expect(splash).toHaveAttribute('data-theme', THEMES[2].id);
  });
});

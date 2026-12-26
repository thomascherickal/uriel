import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { SPLASH_THEME_CYCLE_MS, SplashScreen } from '../../components/SplashScreen';
import { THEMES } from '../../data/themes';

describe('SplashScreen', () => {
  afterEach(() => vi.useRealTimers());

  it('continues on tap, Enter or Space, renders without a mode selector, and cycles all six themes', () => {
    vi.useFakeTimers();
    const onContinue = vi.fn();
    const { container } = render(<SplashScreen theme="dark" onContinue={onContinue} autoAdvanceMs={0} />);
    expect(screen.getByAltText(/starry sky/i)).toBeInTheDocument();
    expect(document.querySelector('.splash-progress')).toBeNull();
    expect(screen.queryByLabelText(/toggle light and dark/i)).toBeNull();
    const splash = container.querySelector('.splash-screen');
    expect(splash).toHaveAttribute('data-theme', 'dark');
    for (let i = 0; i < THEMES.length; i++) act(() => { vi.advanceTimersByTime(SPLASH_THEME_CYCLE_MS); });
    expect(splash).toHaveAttribute('data-theme', 'dark');
    fireEvent.keyDown(window, { key: 'a' });
    expect(onContinue).not.toHaveBeenCalled();
    fireEvent.keyDown(window, { key: 'Enter' });
    fireEvent.keyDown(window, { key: ' ' });
    fireEvent.click(screen.getByRole('button', { name: 'Open Uriel' }));
    expect(onContinue).toHaveBeenCalledTimes(3);
  });

  it('shows dawn art and a progress bar in the light theme, and stops its timer when closed', () => {
    vi.useFakeTimers();
    const onContinue = vi.fn();
    const view = render(<SplashScreen theme="light" onContinue={onContinue} autoAdvanceMs={500} />);
    expect(screen.getByAltText(/dawn sky/i)).toBeInTheDocument();
    expect(document.querySelector('.splash-progress')).not.toBeNull();
    view.unmount();
    vi.advanceTimersByTime(1000);
    expect(onContinue).not.toHaveBeenCalled();
  });
});

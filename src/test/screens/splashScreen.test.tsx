import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { SplashScreen } from '../../components/SplashScreen';

describe('SplashScreen', () => {
  afterEach(() => vi.useRealTimers());

  it('continues on tap, Enter or Space, but not on other keys or the theme button', () => {
    const onContinue = vi.fn(); const onToggle = vi.fn();
    render(<SplashScreen theme="dark" onToggleTheme={onToggle} onContinue={onContinue} autoAdvanceMs={0} />);
    expect(screen.getByAltText(/starry sky/i)).toBeInTheDocument();
    expect(document.querySelector('.splash-progress')).toBeNull();
    fireEvent.click(screen.getByLabelText('Toggle light and dark theme'));
    expect(onToggle).toHaveBeenCalled();
    expect(onContinue).not.toHaveBeenCalled();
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
    const view = render(<SplashScreen theme="light" onToggleTheme={vi.fn()} onContinue={onContinue} autoAdvanceMs={500} />);
    expect(screen.getByAltText(/dawn sky/i)).toBeInTheDocument();
    expect(screen.getByLabelText('Toggle light and dark theme')).toHaveTextContent('Dark');
    expect(document.querySelector('.splash-progress')).not.toBeNull();
    view.unmount();
    vi.advanceTimersByTime(1000);
    expect(onContinue).not.toHaveBeenCalled();
  });
});

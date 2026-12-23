import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { ThemePicker } from '../../components/shell/ThemePicker';
import { SplashScreen } from '../../components/SplashScreen';
import { AppSidebar } from '../../components/shell/AppSidebar';

describe('ThemePicker', () => {
  it('lists six themes and reports a change', () => {
    const onSetTheme = vi.fn();
    render(<ThemePicker theme="dark" onSetTheme={onSetTheme} id="pick" />);
    expect(screen.getAllByRole('option')).toHaveLength(6);
    fireEvent.change(screen.getByLabelText('Colour theme'), { target: { value: 'techno' } });
    expect(onSetTheme).toHaveBeenCalledWith('techno');
  });

  it('uses the scheme of a theme for the splash art', () => {
    const { container } = render(<SplashScreen theme="playful" onToggleTheme={vi.fn()} onContinue={vi.fn()} autoAdvanceMs={0} />);
    expect(container.querySelector('img')?.getAttribute('src')).toContain('splash-light.svg');
    expect(screen.getByRole('button', { name: /toggle light and dark/i })).toHaveTextContent('Dark');
  });

  it('shows the current and next theme on the sidebar button', () => {
    const props = { profileName: 'T', screen: 'dashboard', unhandledMailCount: 0, mcpCount: 0, canInstallPwa: false, onSelectScreen: vi.fn(), onInstallPwa: vi.fn(), onToggleTheme: vi.fn(), onLockVault: vi.fn() } as unknown;
    render(<AppSidebar {...(props as unknown as React.ComponentProps<typeof AppSidebar>)} theme="artistic" />);
    expect(screen.getByText('Artistic → Techno')).toBeTruthy();
  });
});

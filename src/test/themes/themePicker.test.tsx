import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { ThemePicker } from '../../components/shell/ThemePicker';
import { SplashScreen } from '../../components/SplashScreen';
import { AppSidebar } from '../../components/shell/AppSidebar';
import { TopbarActions } from '../../components/shell/TopbarActions';
import { createBlankSupervisorState } from '../../data/presets';

describe('ThemePicker', () => {
  it('lists six themes and reports a change', () => {
    const onSetTheme = vi.fn();
    render(<ThemePicker theme="dark" onSetTheme={onSetTheme} id="pick" />);
    expect(screen.getAllByRole('option')).toHaveLength(6);
    fireEvent.change(screen.getByLabelText('Colour theme'), { target: { value: 'techno' } });
    expect(onSetTheme).toHaveBeenCalledWith('techno');
  });

  it('uses the scheme of a theme for the splash art without a mode selector', () => {
    const { container } = render(<SplashScreen theme="playful" onContinue={vi.fn()} autoAdvanceMs={0} />);
    expect(container.querySelector('img')?.getAttribute('src')).toContain('splash-light.svg');
    expect(screen.queryByRole('button', { name: /toggle light and dark/i })).toBeNull();
  });

  it('shows the current and next theme on sidebar and topbar cycle buttons', () => {
    const props = { profileName: 'T', screen: 'dashboard', unhandledMailCount: 0, mcpCount: 0, canInstallPwa: false, onSelectScreen: vi.fn(), onInstallPwa: vi.fn(), onToggleTheme: vi.fn(), onLockVault: vi.fn() } as unknown;
    render(<AppSidebar {...(props as unknown as React.ComponentProps<typeof AppSidebar>)} theme="artistic" />);
    expect(screen.getByText('Artistic → Techno')).toBeTruthy();

    const onCycle = vi.fn();
    const state = createBlankSupervisorState();
    render(
      <TopbarActions
        theme="playful" aiProviders={state.aiProviders} pendingVoiceAction={null}
        onOpenPalette={vi.fn()} onOpenAssistant={vi.fn()} onVoiceTranscript={vi.fn()}
        onVoiceError={vi.fn()} onConfirmVoice={vi.fn()} onCancelVoice={vi.fn()}
        onToggleTheme={vi.fn()} onCycleTheme={onCycle} uiMode="basic" onToggleMode={vi.fn()}
        showTooltips onToggleTooltips={vi.fn()} onSetTheme={vi.fn()}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Cycle theme' }));
    expect(onCycle).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Playful → Professional')).toBeTruthy();
  });
});

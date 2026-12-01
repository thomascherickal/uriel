import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createThomasDefaultState } from '../data/presets';
import { AppSidebar } from '../components/shell/AppSidebar';
import { CommandDashboard } from '../components/views/CommandDashboard';
import { SleepTimerView } from '../components/sleep/SleepTimerView';
import { SleepReminderBanner } from '../components/sleep/SleepReminderBanner';
import { createDefaultSleepTimer } from '../services/sleepTimer';

describe('Hierarchical Tree UI, Theme Compass Icon, and Sleep Timer', () => {
  it('renders hierarchical sidebar with theme-reactive compass icon', async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <AppSidebar
        profileName="Thomas" screen="command" theme="dark" unhandledMailCount={2} mcpCount={38} canInstallPwa={false}
        onSelectScreen={vi.fn()} onInstallPwa={vi.fn()} onToggleTheme={vi.fn()} onLockVault={vi.fn()}
      />
    );
    expect(screen.getByAltText(/Digital Supervisor compass icon/i)).toHaveAttribute('src', '/icons/icon-dark.svg');
    await user.click(screen.getByRole('button', { name: /Goals & Health/i }));
    expect(screen.queryByRole('button', { name: /Sleep Timer/i })).not.toBeInTheDocument();

    rerender(
      <AppSidebar
        profileName="Thomas" screen="sleep" theme="light" unhandledMailCount={0} mcpCount={38} canInstallPwa={false}
        onSelectScreen={vi.fn()} onInstallPwa={vi.fn()} onToggleTheme={vi.fn()} onLockVault={vi.fn()}
      />
    );
    expect(screen.getByAltText(/Digital Supervisor compass icon/i)).toHaveAttribute('src', '/icons/icon-light.svg');
  });

  it('expands CommandDashboard tree sub-cards and SleepTimerView controls', async () => {
    const user = userEvent.setup();
    const state = createThomasDefaultState();
    render(<CommandDashboard state={state} onToggleMilestone={vi.fn()} onIncrementQuota={vi.fn()} onNavigate={vi.fn()} />);
    expect(screen.getByText(/Anchor Projects & Deadlines/i)).toBeInTheDocument();
    expect(screen.getByText(/Milestones Breakdown/i)).toBeInTheDocument();

    const onSleepChange = vi.fn();
    const sleepCfg = createDefaultSleepTimer();
    render(<SleepTimerView config={sleepCfg} theme="dark" onChange={onSleepChange} />);
    await user.click(screen.getByRole('button', { name: /Mark Winding Down/i }));
    expect(onSleepChange).toHaveBeenCalledTimes(1);

    const onSnooze = vi.fn();
    render(<SleepReminderBanner config={sleepCfg} onSnooze={onSnooze} onAcknowledge={vi.fn()} onOpenSettings={vi.fn()} />);
    await user.click(screen.getAllByRole('button', { name: /Snooze 15m/i }).at(-1)!);
    expect(onSnooze).toHaveBeenCalledTimes(1);
  });
});

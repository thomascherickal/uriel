import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createThomasDefaultState } from '../data/presets';
import { SchedulerView } from '../components/SchedulerView';
import { DailyCheckInModal } from '../components/DailyCheckInModal';
import { CommandRail } from '../components/CommandRail';
import { StandaloneBuilderCard } from '../components/StandaloneBuilderCard';
import { FocusCockpit } from '../components/focus/FocusCockpit';
import { CommandPaletteModal } from '../components/command/CommandPaletteModal';
import { EncryptedSyncCard } from '../components/sync/EncryptedSyncCard';

describe('Power Features UI Components', () => {
  it('renders SchedulerView, DailyCheckInModal, CommandRail editors, and StandaloneBuilderCard', async () => {
    const user = userEvent.setup();
    const state = createThomasDefaultState();
    const onRun = vi.fn();
    render(<SchedulerView schedule={state.dailySchedule} onChange={vi.fn()} onRunNow={onRun} />);
    await user.click(screen.getByRole('button', { name: /Run Goal Check-In Now/i }));
    expect(onRun).toHaveBeenCalledTimes(1);

    const onComplete = vi.fn();
    render(<DailyCheckInModal scheduledTime="20:00" snoozeMinutes={15} projects={state.projects} quotas={state.weeklyQuotas} habits={state.habits} onComplete={onComplete} onSnooze={vi.fn()} onDismiss={vi.fn()} />);
    await user.click(screen.getByRole('button', { name: /Save Today's Goal Progress/i }));
    expect(onComplete).toHaveBeenCalledTimes(1);

    render(<CommandRail state={state} onToggleTimeBlock={vi.fn()} onToggleMilestone={vi.fn()} onUpdateTimeBlock={vi.fn()} onUpdateMilestone={vi.fn()} />);
    await user.click(screen.getAllByRole('button', { name: /Edit time block/i })[0]);
    expect(screen.getByText(/Edit Time Block/i)).toBeInTheDocument();

    render(<StandaloneBuilderCard state={state} canInstallPwa={true} onTriggerPwaInstall={vi.fn()} />);
    await user.click(screen.getByRole('button', { name: /Download Standalone Offline App/i }));
    expect(screen.getByText(/Exported .*standalone\.html/i)).toBeInTheDocument();
  });

  it('renders FocusCockpit, CommandPaletteModal, and EncryptedSyncCard', async () => {
    const user = userEvent.setup();
    const state = createThomasDefaultState();
    const onChange = vi.fn();
    render(<FocusCockpit state={state} initialMinutes={25} onChangeState={onChange} />);
    await user.click(screen.getByRole('button', { name: /Complete & Credit/i }));
    expect(onChange).toHaveBeenCalledTimes(1);

    const onExec = vi.fn();
    render(<CommandPaletteModal onExecute={onExec} onClose={vi.fn()} />);
    await user.click(screen.getByRole('button', { name: /\+150 skips/i }));
    await user.click(screen.getByRole('button', { name: /^Run$/i }));
    expect(onExec).toHaveBeenCalledTimes(1);

    const onPush = vi.fn().mockResolvedValue(undefined);
    render(<EncryptedSyncCard config={{ gistId: '', githubToken: 'ghp_x', lastSyncedAt: null }} onChangeConfig={vi.fn()} onPushGist={onPush} onPullAndMergeGist={vi.fn().mockResolvedValue(undefined)} onMergeLocalDiskFile={vi.fn().mockResolvedValue(undefined)} />);
    await user.click(screen.getByRole('button', { name: /Push Vault to Private Gist/i }));
    expect(onPush).toHaveBeenCalledTimes(1);
  });
});

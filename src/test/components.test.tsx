import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createThomasDefaultState } from '../data/presets';
import { VaultReloadModal } from '../components/VaultReloadModal';
import { ScreenPersistenceBar } from '../components/ScreenPersistenceBar';
import { SetupWizard } from '../components/SetupWizard';
import { AiHub } from '../components/AiHub';
import { McpHub } from '../components/McpHub';
import { SchedulerView } from '../components/SchedulerView';
import { DailyCheckInModal } from '../components/DailyCheckInModal';
import { CommandRail } from '../components/CommandRail';
import { StandaloneBuilderCard } from '../components/StandaloneBuilderCard';

describe('UI Components Integration', () => {
  it('renders VaultReloadModal with store/vault.dsv permission button', async () => {
    const user = userEvent.setup();
    const onStore = vi.fn();
    render(
      <VaultReloadModal
        ownerEmail="thomascherickal@gmail.com"
        hasStoreVaultFile={true}
        hasIndexedDbSnapshot={true}
        savedAt="2026-12-01T16:00:00.000Z"
        busy={false}
        error={null}
        onApproveStoreVault={onStore}
        onApproveIndexedDb={vi.fn()}
        onApproveDiskFile={vi.fn()}
        onDeclineStartFresh={vi.fn()}
      />
    );
    await user.click(screen.getByRole('button', { name: /Decrypt & Reload store\/vault\.dsv/i }));
    expect(onStore).toHaveBeenCalledTimes(1);
  });

  it('triggers Save, Load, Reset on ScreenPersistenceBar', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    const onLoad = vi.fn();
    const onReset = vi.fn();
    render(
      <ScreenPersistenceBar
        screenKey="command"
        screenLabel="Command Center"
        lastSavedAt={null}
        statusMessage={null}
        onSaveSlice={onSave}
        onLoadSlice={onLoad}
        onResetSlice={onReset}
        onExportDiskVault={vi.fn()}
        onImportDiskVault={vi.fn()}
      />
    );
    await user.click(screen.getByRole('button', { name: /Save Screen/i }));
    await user.click(screen.getByRole('button', { name: /Load Screen/i }));
    await user.click(screen.getByRole('button', { name: /Reset/i }));
    expect(onSave).toHaveBeenCalledWith('command');
    expect(onLoad).toHaveBeenCalledWith('command');
    expect(onReset).toHaveBeenCalledWith('command');
  });

  it('supports multi-role selection in SetupWizard Phase 1', async () => {
    const user = userEvent.setup();
    const state = createThomasDefaultState();
    render(
      <SetupWizard state={state} onApplyWizard={vi.fn()} onFinish={vi.fn()} />
    );
    await user.click(screen.getByRole('button', { name: /CTO/i }));
    await user.click(screen.getByRole('button', { name: /CAIO/i }));
    expect(screen.getByText(/3 Selected/i)).toBeInTheDocument();
  });

  it('shows Claude + Gemini dual defaults in AiHub and 32 tools in McpHub', () => {
    const state = createThomasDefaultState();
    render(<AiHub state={state} onChangeProviders={vi.fn()} />);
    expect(screen.getByText(/Defaults: Claude \+ Gemini/i)).toBeInTheDocument();

    render(<McpHub connectors={state.mcpConnectors} onChange={vi.fn()} />);
    expect(screen.getByText(/32 Tools Registered/i)).toBeInTheDocument();
  });

  it('renders SchedulerView and DailyCheckInModal and saves progress', async () => {
    const user = userEvent.setup();
    const state = createThomasDefaultState();
    const onRunNow = vi.fn();
    render(
      <SchedulerView
        schedule={state.dailySchedule}
        onChange={vi.fn()}
        onRunNow={onRunNow}
      />
    );
    await user.click(screen.getByRole('button', { name: /Run Goal Check-In Now/i }));
    expect(onRunNow).toHaveBeenCalledTimes(1);

    const onComplete = vi.fn();
    render(
      <DailyCheckInModal
        scheduledTime="20:00"
        snoozeMinutes={15}
        projects={state.projects}
        quotas={state.weeklyQuotas}
        habits={state.habits}
        onComplete={onComplete}
        onSnooze={vi.fn()}
        onDismiss={vi.fn()}
      />
    );
    await user.click(screen.getByRole('button', { name: /Save Today's Goal Progress/i }));
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('opens inline timing/frequency/limit editors in CommandRail', async () => {
    const user = userEvent.setup();
    const state = createThomasDefaultState();
    const onUpdateTimeBlock = vi.fn();
    const onUpdateMilestone = vi.fn();
    render(
      <CommandRail
        state={state}
        onToggleTimeBlock={vi.fn()}
        onToggleMilestone={vi.fn()}
        onUpdateTimeBlock={onUpdateTimeBlock}
        onUpdateMilestone={onUpdateMilestone}
      />
    );
    const editButtons = screen.getAllByRole('button', { name: /Edit time block/i });
    await user.click(editButtons[0]);
    expect(screen.getByText(/Edit Time Block/i)).toBeInTheDocument();
  });

  it('exports standalone offline HTML app from StandaloneBuilderCard', async () => {
    const user = userEvent.setup();
    const state = createThomasDefaultState();
    render(
      <StandaloneBuilderCard
        state={state}
        canInstallPwa={true}
        onTriggerPwaInstall={vi.fn()}
      />
    );
    await user.click(
      screen.getByRole('button', { name: /Download Standalone Offline App/i })
    );
    expect(screen.getByText(/Exported .*standalone\.html/i)).toBeInTheDocument();
  });
});

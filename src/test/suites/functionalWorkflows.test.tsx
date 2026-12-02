import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createThomasDefaultState } from '../../data/presets';
import { DailyCheckInModal } from '../../components/DailyCheckInModal';
import { InboxView } from '../../components/views/InboxView';
import { SaturdayReport } from '../../components/SaturdayReport';
import { SettingsView } from '../../components/views/SettingsView';

describe('Functional Tests — Check-In, Inbox, Saturday Report & Settings Workflows', () => {
  it('completes, snoozes, and dismisses the Daily Check-In modal', async () => {
    const user = userEvent.setup();
    const state = createThomasDefaultState();
    const onComplete = vi.fn();
    const onSnooze = vi.fn();
    const onDismiss = vi.fn();
    render(
      <DailyCheckInModal
        scheduledTime="10:00" snoozeMinutes={15}
        projects={state.projects} quotas={state.weeklyQuotas} habits={state.habits}
        onComplete={onComplete} onSnooze={onSnooze} onDismiss={onDismiss}
      />
    );
    await user.click(screen.getByRole('button', { name: /Snooze/i }));
    expect(onSnooze).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole('button', { name: /^Close$/i }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole('button', { name: /Save Today's Goal Progress/i }));
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('toggles Gmail digest handled state and adds a new actionable item', async () => {
    const user = userEvent.setup();
    const state = createThomasDefaultState();
    const onToggle = vi.fn();
    const onAdd = vi.fn();
    render(<InboxView email="owner@uriel.app" items={state.gmailDigest} onToggleHandled={onToggle} onAdd={onAdd} />);
    expect(state.gmailDigest).toHaveLength(30);
    expect(screen.getByRole('button', { name: /All \(30\)/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Urgent \(5\)/i }));
    expect(screen.getAllByRole('button', { name: /Handled|Reopen/i })).toHaveLength(5);
    await user.click(screen.getByRole('button', { name: /All \(30\)/i }));

    const handledBtns = screen.getAllByRole('button', { name: /Handled|Reopen/i });
    await user.click(handledBtns[0]);
    expect(onToggle).toHaveBeenCalledWith(state.gmailDigest[0].id);

    await user.type(screen.getByPlaceholderText(/Important email/i), 'Publisher proof ready');
    await user.type(screen.getByPlaceholderText(/sender@domain\.com/i), 'editor@press.io');
    await user.type(screen.getByPlaceholderText(/Next step/i), 'Approve final galley');
    await user.click(screen.getByRole('button', { name: /^Add$/i }));
    expect(onAdd).toHaveBeenCalledWith({ subject: 'Publisher proof ready', from: 'editor@press.io', actionRequired: 'Approve final galley' });
  });

  it('saves a Saturday Report review and updates Settings toggles', async () => {
    const user = userEvent.setup();
    const state = createThomasDefaultState();
    const onAddReview = vi.fn();
    render(<SaturdayReport state={state} onAddReview={onAddReview} />);

    await user.click(screen.getByRole('button', { name: /Log Saturday Review & Lock Goals/i }));
    expect(onAddReview).toHaveBeenCalledTimes(1);

    const onChangeState = vi.fn();
    render(
      <SettingsView
        state={state} canInstallPwa={false} onTriggerPwaInstall={vi.fn()}
        onChangeState={onChangeState} onPushGist={vi.fn()} onPullAndMergeGist={vi.fn()} onMergeLocalDiskFile={vi.fn()}
      />
    );
    await user.click(screen.getByLabelText(/Pin Live Daily Command Rail/i));
    expect(onChangeState).toHaveBeenCalled();
  });
});

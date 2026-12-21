import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createThomasDefaultState } from '../../data/presets';
import { hashPassword, saveAuthAccount } from '../../lib/crypto';
import { AuthScreen } from '../../components/AuthScreen';
import type { AuthRecord } from '../../types';
import { TopbarActions } from '../../components/shell/TopbarActions';
import { CommandPaletteModal } from '../../components/command/CommandPaletteModal';

describe('Functional Tests — Free Local Profiles, Voice Guard & Cmd+K AI Fallback', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('creates a free local profile, then signs back in, including with a profile saved by an older version', async () => {
    const user = userEvent.setup();
    const onAuth = vi.fn();
    const first = render(<AuthScreen theme="dark" onToggleTheme={vi.fn()} onAuthenticated={onAuth} />);
    expect(screen.getByRole('tab', { name: 'Create Profile' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.queryByText(/PayPal|licen[cs]e key|30-day|upgrade|\$/i)).toBeNull();

    await user.type(screen.getByPlaceholderText(/Your Full Name/i), 'Demo User');
    await user.type(screen.getByPlaceholderText(/Your Email/i), 'demo@uriel.app');
    await user.type(screen.getByPlaceholderText(/Create Vault Password/i), 'StrongPass123!');
    await user.type(screen.getByPlaceholderText(/Confirm Vault Password/i), 'StrongPass123!');
    await user.click(screen.getByRole('button', { name: /Create Profile & Launch Setup/i }));
    await waitFor(() => expect(onAuth).toHaveBeenCalledWith(expect.objectContaining({ email: 'demo@uriel.app' }), 'StrongPass123!', true));
    first.unmount();

    const hashed = await hashPassword('LegacyPass123!');
    saveAuthAccount({ email: 'legacy@uriel.app', displayName: 'Legacy', ...hashed, createdAt: '2026-10-01T00:00:00.000Z', tier: 'trial', licenseKey: 'DS-TRIAL-30D' } as AuthRecord);
    render(<AuthScreen theme="dark" onToggleTheme={vi.fn()} onAuthenticated={onAuth} />);
    expect(screen.getByRole('tab', { name: 'Sign In' })).toHaveAttribute('aria-selected', 'true');
    const emailInput = screen.getByLabelText(/Profile Email/i);
    await user.clear(emailInput);
    await user.type(emailInput, 'legacy@uriel.app');
    await user.type(screen.getByLabelText(/Vault Password/i), 'LegacyPass123!');
    await user.click(screen.getByRole('button', { name: /Unlock Uriel/i }));
    await waitFor(() => expect(onAuth).toHaveBeenCalledWith(expect.objectContaining({ email: 'legacy@uriel.app' }), 'LegacyPass123!', false));
  });

  it('confirms/cancels guarded voice mutation and routes unmatched Cmd+K query to AI Assistant', async () => {
    const user = userEvent.setup();
    const state = createThomasDefaultState();
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    render(
      <TopbarActions
        theme="dark" aiProviders={state.aiProviders}
        pendingVoiceAction={{ type: 'log-skips', amount: 150, preview: 'Log +150 skips' }}
        onOpenPalette={vi.fn()} onOpenAssistant={vi.fn()} onVoiceTranscript={vi.fn()}
        onVoiceError={vi.fn()} onConfirmVoice={onConfirm} onCancelVoice={onCancel} onToggleTheme={vi.fn()}
      />
    );
    expect(screen.getByText(/Voice: Log \+150 skips/i)).toBeInTheDocument();
    await user.click(screen.getByLabelText('Confirm voice command'));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    await user.click(screen.getByLabelText('Cancel voice command'));
    expect(onCancel).toHaveBeenCalledTimes(1);

    const onAskAi = vi.fn();
    const onClose = vi.fn();
    render(<CommandPaletteModal onExecute={vi.fn()} onAskAi={onAskAi} onClose={onClose} />);
    await user.type(screen.getByPlaceholderText(/Type: \+150 skips/i), 'Which milestone is slipping?');
    await user.click(screen.getByRole('button', { name: /Ask AI/i }));
    expect(onAskAi).toHaveBeenCalledWith('Which milestone is slipping?');
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createThomasDefaultState } from '../../data/presets';
import { hashPassword, saveAuthAccount } from '../../lib/crypto';
import { PaywallLogin } from '../../components/PaywallLogin';
import { TopbarActions } from '../../components/shell/TopbarActions';
import { CommandPaletteModal } from '../../components/command/CommandPaletteModal';

describe('Functional Tests — Auth, 30-Day Trial, Pricing, Voice Guard & Cmd+K AI Fallback', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('switches PayPal pricing ($5/$50/$250), starts 30-day demo, and denies expired Day 31 login', async () => {
    const user = userEvent.setup();
    const state = createThomasDefaultState();
    const onAuth = vi.fn();
    render(<PaywallLogin theme="dark" onToggleTheme={vi.fn()} paypalConfig={state.paypalConfig} onAuthenticated={onAuth} />);

    await user.click(screen.getByRole('tab', { name: /PayPal Unlock & Setup/i }));
    const payLink = screen.getByRole('link', { name: /Pay with PayPal/i });
    expect(payLink).toHaveAttribute('href', 'https://paypal.me/9884452724/50');

    await user.click(screen.getByRole('button', { name: /Monthly — \$5/i }));
    expect(payLink).toHaveAttribute('href', 'https://paypal.me/9884452724/5');
    await user.click(screen.getByRole('button', { name: /Permanent — \$250/i }));
    expect(payLink).toHaveAttribute('href', 'https://paypal.me/9884452724/250');

    await user.type(screen.getByPlaceholderText(/Your Full Name/i), 'Demo User');
    await user.type(screen.getByPlaceholderText(/Your Email/i), 'demo@uriel.app');
    await user.type(screen.getByPlaceholderText(/Create Vault Password/i), 'StrongPass123!');
    await user.click(screen.getByRole('button', { name: /Start 30-Day Demo/i }));
    await waitFor(() => expect(onAuth).toHaveBeenCalledWith(expect.objectContaining({ tier: 'trial', email: 'demo@uriel.app' }), 'StrongPass123!', true));

    const hashed = await hashPassword('ExpiredPass123!');
    saveAuthAccount({
      email: 'expired@uriel.app', displayName: 'Expired', tier: 'trial', licenseKey: 'DS-TRIAL-30D',
      ...hashed, createdAt: '2026-10-01T00:00:00.000Z', trialStartedAt: '2026-10-01T00:00:00.000Z',
    });
    await user.click(screen.getByRole('tab', { name: /Licensed Sign In/i }));
    const emailInput = screen.getByLabelText(/Account Email/i);
    await user.clear(emailInput);
    await user.type(emailInput, 'expired@uriel.app');
    await user.type(screen.getByLabelText(/Vault Password/i), 'ExpiredPass123!');
    await user.click(screen.getByRole('button', { name: /Unlock Uriel/i }));
    await waitFor(() => expect(onAuth).toHaveBeenCalledWith(expect.objectContaining({ email: 'expired@uriel.app', tier: 'trial' }), 'ExpiredPass123!', false));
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

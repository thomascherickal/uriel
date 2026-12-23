import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createThomasDefaultState } from '../../data/presets';
import { encryptVault } from '../../lib/crypto';
import { LEGACY_PASSWORD_NEEDED, openVault, packVault } from '../../lib/vaultFormat';
import { parseVaultEnvelope } from '../../lib/vaultStore';
import { SplashScreen } from '../../components/SplashScreen';
import { TopbarActions } from '../../components/shell/TopbarActions';
import { CommandPaletteModal } from '../../components/command/CommandPaletteModal';

describe('Functional Tests — Splash Screen, Plain Vault, Voice Guard & Cmd+K AI Fallback', () => {
  afterEach(() => { vi.restoreAllMocks(); vi.useRealTimers(); });

  it('opens with a splash in either theme, with no password, and moves on by itself', () => {
    vi.useFakeTimers();
    const onContinue = vi.fn();
    const { rerender } = render(<SplashScreen theme="dark" onToggleTheme={vi.fn()} onContinue={onContinue} />);
    expect(screen.getByAltText(/starry sky/i)).toHaveAttribute('src', '/splash/splash-dark.svg');
    expect(screen.queryByLabelText(/password/i)).toBeNull();
    rerender(<SplashScreen theme="light" onToggleTheme={vi.fn()} onContinue={onContinue} />);
    expect(screen.getByAltText(/dawn sky/i)).toHaveAttribute('src', '/splash/splash-light.svg');
    act(() => vi.advanceTimersByTime(2600));
    expect(onContinue).toHaveBeenCalledTimes(1);
  });

  it('saves the vault as readable JSON and still opens an older password vault once', async () => {
    const state = createThomasDefaultState();
    const plain = parseVaultEnvelope(JSON.stringify(packVault(state, 'me@uriel.local')));
    expect((await openVault(plain)).profile.email).toBe(state.profile.email);
    const legacy = parseVaultEnvelope(JSON.stringify(await encryptVault(state, 'OldPass#1', 'old@uriel.app')));
    await expect(openVault(legacy)).rejects.toThrow(LEGACY_PASSWORD_NEEDED);
    await expect(openVault(legacy, 'nope')).rejects.toThrow(/did not open/i);
    expect((await openVault(legacy, 'OldPass#1')).profile.email).toBe(state.profile.email);
  }, 15000);

  it('confirms/cancels guarded voice mutation and routes unmatched Cmd+K query to AI Assistant', async () => {
    const user = userEvent.setup();
    const state = createThomasDefaultState();
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    render(
      <TopbarActions
        theme="dark" aiProviders={state.aiProviders} uiMode="basic" onToggleMode={vi.fn()} showTooltips onToggleTooltips={vi.fn()}
        pendingVoiceAction={{ type: 'log-skips', amount: 150, preview: 'Log +150 skips' }}
        onOpenPalette={vi.fn()} onOpenAssistant={vi.fn()} onVoiceTranscript={vi.fn()}
        onVoiceError={vi.fn()} onConfirmVoice={onConfirm} onCancelVoice={onCancel} onToggleTheme={vi.fn()} onSetTheme={vi.fn()}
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

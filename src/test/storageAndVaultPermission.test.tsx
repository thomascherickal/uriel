import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { loadLegacyProfileEmails } from '../lib/crypto';
import { VaultReloadModal } from '../components/VaultReloadModal';

describe('localStorage error checking & file vault creation permission', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('recovers gracefully when localStorage.getItem throws or holds corrupt JSON', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementationOnce(() => {
      throw new DOMException('Storage disabled', 'SecurityError');
    });
    expect(loadLegacyProfileEmails()).toEqual([]);

    localStorage.setItem('ds_auth_accounts_v1', '{not-valid-json');
    expect(loadLegacyProfileEmails()).toEqual([]);
  });

  it('asks for an old vault password only when an older vault needs it', async () => {
    const user = userEvent.setup();
    const onStore = vi.fn(); const onIdb = vi.fn(); const onDisk = vi.fn();
    render(<VaultReloadModal ownerEmail="me@uriel.local" hasStoreVaultFile hasIndexedDbSnapshot savedAt={null} busy={false} error="old" needsLegacyPassword onApproveStoreVault={onStore} onApproveIndexedDb={onIdb} onApproveDiskFile={onDisk} onDeclineStartFresh={vi.fn()} />);
    await user.click(screen.getByRole('button', { name: /Reload store\/vault\.dsv/i }));
    await user.click(screen.getByRole('button', { name: /Pick Another/i }));
    expect(onStore).toHaveBeenCalledWith(undefined);
    expect(onDisk).toHaveBeenCalledWith(undefined);
    await user.type(screen.getByPlaceholderText(/older version of Uriel/i), 'old-pass');
    await user.click(screen.getByRole('button', { name: /Reload Browser Vault/i }));
    await user.click(screen.getByRole('button', { name: /Pick Another/i }));
    expect(onIdb).toHaveBeenCalledWith('old-pass');
    expect(onDisk).toHaveBeenCalledWith('old-pass');
  });

  it('prompts for explicit permission to create a new file vault when none exists', async () => {
    const user = userEvent.setup();
    const onCreate = vi.fn();
    const onDecline = vi.fn();
    render(
      <VaultReloadModal
        ownerEmail="owner@uriel.local"
        hasStoreVaultFile={false}
        hasIndexedDbSnapshot={false}
        savedAt={null}
        busy={false}
        error={null}
        onApproveStoreVault={vi.fn()}
        onApproveIndexedDb={vi.fn()}
        onApproveDiskFile={vi.fn()}
        onApproveCreateVault={onCreate}
        onDeclineStartFresh={onDecline}
      />
    );

    const createBtn = screen.getByRole('button', { name: /Create a New store\/vault\.dsv/i });
    expect(createBtn).toBeInTheDocument();
    await user.click(createBtn);
    expect(onCreate).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: /Skip Reload/i }));
    expect(onDecline).toHaveBeenCalledTimes(1);
  });
});

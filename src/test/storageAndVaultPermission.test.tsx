import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DEFAULT_OWNER_AUTH, loadAuthAccounts, saveAuthAccount } from '../lib/crypto';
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
    expect(loadAuthAccounts()).toEqual([DEFAULT_OWNER_AUTH]);

    localStorage.setItem('ds_auth_accounts_v1', '{not-valid-json');
    expect(loadAuthAccounts()).toEqual([DEFAULT_OWNER_AUTH]);
  });

  it('propagates QuotaExceededError when localStorage.setItem fails', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError');
    });
    expect(() => saveAuthAccount(DEFAULT_OWNER_AUTH)).toThrow(/Quota exceeded/i);
  });

  it('prompts for explicit permission to create a new file vault when none exists', async () => {
    const user = userEvent.setup();
    const onCreate = vi.fn();
    const onDecline = vi.fn();
    render(
      <VaultReloadModal
        ownerEmail="thomascherickal@gmail.com"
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

    const createBtn = screen.getByRole('button', { name: /Grant Permission: Create New Encrypted store\/vault\.dsv/i });
    expect(createBtn).toBeInTheDocument();
    await user.click(createBtn);
    expect(onCreate).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: /Skip Reload/i }));
    expect(onDecline).toHaveBeenCalledTimes(1);
  });
});

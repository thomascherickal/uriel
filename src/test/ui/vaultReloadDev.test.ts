import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';

const ensure = vi.fn();
vi.mock('../../lib/vaultStore', () => ({ ensureDefaultPersistentVault: ensure, readDefaultStoreVault: vi.fn() }));

describe('useVaultReload in dev mode', () => {
  afterEach(() => { vi.unstubAllEnvs(); vi.resetModules(); });

  it('boots the owner session and initializes a minimal vault', async () => {
    vi.stubEnv('MODE', 'development');
    vi.resetModules();
    ensure.mockResolvedValueOnce({ created: true, savedAt: 'S' });
    const { useVaultReload } = await import('../../hooks/useVaultReload');
    const saved = vi.fn(); const flash = vi.fn();
    const { result } = renderHook(() => useVaultReload(vi.fn(), vi.fn(), saved, flash));
    expect(result.current.account?.email).toBe('owner@uriel.local');
    await waitFor(() => expect(saved).toHaveBeenCalledWith('S'));
  });

  it('ignores an existing vault and swallows init errors', async () => {
    vi.stubEnv('MODE', 'development');
    vi.resetModules();
    ensure.mockResolvedValueOnce({ created: false });
    const { useVaultReload } = await import('../../hooks/useVaultReload');
    const saved = vi.fn();
    renderHook(() => useVaultReload(vi.fn(), vi.fn(), saved, vi.fn()));
    await waitFor(() => expect(ensure).toHaveBeenCalled());
    ensure.mockRejectedValueOnce(new Error('x'));
    vi.resetModules();
    const again = await import('../../hooks/useVaultReload');
    renderHook(() => again.useVaultReload(vi.fn(), vi.fn(), saved, vi.fn()));
    await waitFor(() => expect(ensure).toHaveBeenCalledTimes(2));
    expect(saved).not.toHaveBeenCalled();
  });
});

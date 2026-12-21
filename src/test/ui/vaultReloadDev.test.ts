import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderHook } from '@testing-library/react';

describe('useVaultReload in dev mode', () => {
  afterEach(() => { vi.unstubAllEnvs(); });

  it('uses the developer profile and the dev vault password for older dev vaults', async () => {
    vi.stubEnv('MODE', 'development');
    const { useVaultReload } = await import('../../hooks/useVaultReload');
    const { result } = renderHook(() => useVaultReload(vi.fn(), vi.fn(), vi.fn(), vi.fn()));
    expect(result.current.account.email).toBe('owner@uriel.local');
    expect(result.current.legacyPassword).toBe('dev-creator-session');
    expect(result.current.started).toBe(false);
  });
});
